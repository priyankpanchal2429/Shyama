import { AppointmentModel, NailModel, StoreModel } from '@shyama/database';
import type { AvailableTimeSlotDto } from '@shyama/shared';
import { AppError } from '../errors/app-error';

const SLOT_STEP_MINUTES = 30;
const IST_OFFSET_SUFFIX = '+05:30';

function parseHhMmToMinutes(hhmm: string): number {
  const [hoursStr, minsStr] = hhmm.split(':');
  return Number(hoursStr) * 60 + Number(minsStr);
}

function formatMinutesToHhMm(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function dateToUtcTimestamp(dateStr: string, minutesSinceMidnight: number): Date {
  const hhmm = formatMinutesToHhMm(minutesSinceMidnight);
  return new Date(`${dateStr}T${hhmm}:00${IST_OFFSET_SUFFIX}`);
}

function resolveDayOfWeek(dateStr: string): number {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  return new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr))).getUTCDay();
}

function intervalsOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && aEnd > bStart;
}

/**
 * Computes valid studio booking slots in IST from AvailabilityRule, breaks, holidays,
 * service duration, and Confirmed appointments without auto-confirming bookings.
 */
export class AvailabilityService {
  async getAvailableSlots(params: {
    date: string;
    serviceId: string;
  }): Promise<AvailableTimeSlotDto[]> {
    const service = await NailModel.findOne({
      _id: params.serviceId,
      kind: 'service',
      isPublished: true,
      isAvailable: true,
    }).lean();

    if (!service || !service.durationMinutes) {
      throw AppError.notFound('Selected nail service is currently unavailable');
    }

    const store = await StoreModel.findOne({ singletonKey: 'default' }).select('availability').lean();
    const rule = store?.availability;
    if (!rule) {
      return [];
    }

    const isUnavailableHoliday = rule.unavailableDates.some((d) => d.date === params.date);
    if (isUnavailableHoliday) {
      return [];
    }

    const dow = resolveDayOfWeek(params.date);
    const dayConfig = rule.weeklyHours.find((d) => d.dayOfWeek === dow);
    if (!dayConfig || !dayConfig.isOpen) {
      return [];
    }

    const openMins = parseHhMmToMinutes(dayConfig.openTime);
    const closeMins = parseHhMmToMinutes(dayConfig.closeTime);
    const durationMins = service.durationMinutes;

    if (closeMins - openMins < durationMins) {
      return [];
    }

    const dayOpenUtc = dateToUtcTimestamp(params.date, openMins);
    const dayCloseUtc = dateToUtcTimestamp(params.date, closeMins);

    const confirmedAppointments = await AppointmentModel.find({
      status: 'Confirmed',
      startAt: { $lt: dayCloseUtc },
      endAt: { $gt: dayOpenUtc },
    })
      .select('startAt endAt')
      .lean();

    const parsedBreaks = dayConfig.breaks.map((b) => ({
      start: parseHhMmToMinutes(b.startTime),
      end: parseHhMmToMinutes(b.endTime),
    }));

    const nowMs = Date.now();
    const slots: AvailableTimeSlotDto[] = [];

    for (let cursor = openMins; cursor + durationMins <= closeMins; cursor += SLOT_STEP_MINUTES) {
      const endCursor = cursor + durationMins;

      const hitsBreak = parsedBreaks.some((brk) =>
        intervalsOverlap(cursor, endCursor, brk.start, brk.end)
      );
      if (hitsBreak) continue;

      const slotStartUtc = dateToUtcTimestamp(params.date, cursor);
      const slotEndUtc = dateToUtcTimestamp(params.date, endCursor);

      if (slotStartUtc.getTime() <= nowMs) {
        continue;
      }

      const hitsConfirmedBooking = confirmedAppointments.some((appt) =>
        intervalsOverlap(
          slotStartUtc.getTime(),
          slotEndUtc.getTime(),
          appt.startAt.getTime(),
          appt.endAt.getTime()
        )
      );
      if (hitsConfirmedBooking) continue;

      slots.push({
        startTime: formatMinutesToHhMm(cursor),
        endTime: formatMinutesToHhMm(endCursor),
        startAt: slotStartUtc.toISOString(),
        endAt: slotEndUtc.toISOString(),
      });
    }

    return slots;
  }

  async assertSlotBookable(params: {
    date: string;
    slotStartTime: string;
    serviceId: string;
  }): Promise<AvailableTimeSlotDto> {
    const slots = await this.getAvailableSlots({
      date: params.date,
      serviceId: params.serviceId,
    });
    const matched = slots.find((slot) => slot.startTime === params.slotStartTime);
    if (!matched) {
      throw AppError.conflict(
        'Selected time slot is no longer available. Please choose another time.',
        'APPOINTMENT_CONFLICT'
      );
    }
    return matched;
  }
}
