import {
  AppointmentModel,
  AvailabilityRuleModel,
  NailServiceModel,
  UserModel,
} from '@shyama/database';
import {
  DEFAULT_TIMEZONE,
  type AdminAppointmentActionInput,
  type AdminAppointmentRowDto,
  type AdminAvailabilityUpdateInput,
  type AppointmentStatus,
  type AvailabilityRuleDto,
  type PaginationMeta,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { buildPaginationMeta } from './query-helpers';

const IST_OFFSET = '+05:30';

/**
 * Admin appointment review, conflict prevention when approving/rescheduling,
 * and AvailabilityRule management.
 */
export class AdminAppointmentService {
  async listAppointments(params: {
    page: number;
    limit: number;
    status?: AppointmentStatus;
    date?: string;
  }): Promise<{ items: AdminAppointmentRowDto[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = {};
    if (params.status) {
      filter.status = params.status;
    }
    if (params.date) {
      const dayStart = new Date(`${params.date}T00:00:00${IST_OFFSET}`);
      const dayEnd = new Date(`${params.date}T23:59:59${IST_OFFSET}`);
      filter.startAt = { $gte: dayStart, $lte: dayEnd };
    }

    const skip = (params.page - 1) * params.limit;
    const [docs, total] = await Promise.all([
      AppointmentModel.find(filter).sort({ startAt: 1, createdAt: -1 }).skip(skip).limit(params.limit).lean(),
      AppointmentModel.countDocuments(filter),
    ]);

    const customerIds = Array.from(new Set(docs.map((d) => d.customerId.toString())));
    const serviceIds = Array.from(new Set(docs.map((d) => d.serviceId.toString())));

    const [customers, services] = await Promise.all([
      customerIds.length > 0 ? UserModel.find({ _id: { $in: customerIds } }).lean() : [],
      serviceIds.length > 0 ? NailServiceModel.find({ _id: { $in: serviceIds } }).lean() : [],
    ]);

    const customerMap = new Map(
      customers.map((c) => [
        c._id.toString(),
        { id: c._id.toString(), fullName: c.fullName, phoneNumber: c.phoneNumber },
      ])
    );
    const serviceMap = new Map(
      services.map((s) => [
        s._id.toString(),
        {
          id: s._id.toString(),
          name: s.name,
          category: s.category,
          priceInr: s.priceInr,
          durationMinutes: s.durationMinutes,
        },
      ])
    );

    return {
      items: docs.map((doc) => ({
        id: doc._id.toString(),
        customerId: doc.customerId.toString(),
        serviceId: doc.serviceId.toString(),
        startAt: doc.startAt.toISOString(),
        endAt: doc.endAt.toISOString(),
        status: doc.status,
        ...(doc.customerNotes ? { customerNotes: doc.customerNotes } : {}),
        ...(doc.adminNotes ? { adminNotes: doc.adminNotes } : {}),
        ...(doc.proposedStartAt ? { proposedStartAt: doc.proposedStartAt.toISOString() } : {}),
        ...(doc.proposedEndAt ? { proposedEndAt: doc.proposedEndAt.toISOString() } : {}),
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
        customer: customerMap.get(doc.customerId.toString()),
        service: serviceMap.get(doc.serviceId.toString()),
      })),
      meta: buildPaginationMeta(params.page, params.limit, total),
    };
  }

  async updateAppointmentStatus(
    appointmentId: string,
    input: AdminAppointmentActionInput
  ): Promise<AdminAppointmentRowDto> {
    const doc = await AppointmentModel.findById(appointmentId);
    if (!doc) {
      throw AppError.notFound('Appointment not found');
    }

    const service = await NailServiceModel.findById(doc.serviceId).lean();
    const durationMs = (service?.durationMinutes ?? 60) * 60 * 1000;

    let nextStart = doc.startAt;
    let nextEnd = doc.endAt;

    if (input.proposedDate && input.proposedStartTime) {
      const candidateStart = new Date(
        `${input.proposedDate}T${input.proposedStartTime}:00${IST_OFFSET}`
      );
      const candidateEnd = new Date(candidateStart.getTime() + durationMs);

      if (input.status === 'Reschedule Requested') {
        doc.proposedStartAt = candidateStart;
        doc.proposedEndAt = candidateEnd;
      } else if (input.status === 'Confirmed') {
        nextStart = candidateStart;
        nextEnd = candidateEnd;
      }
    } else if (input.status === 'Reschedule Requested') {
      throw AppError.badRequest(
        'Provide proposedDate and proposedStartTime when proposing an alternative time'
      );
    }

    // Recheck overlapping Confirmed appointments cleanly before approving
    if (input.status === 'Confirmed') {
      const conflict = await AppointmentModel.exists({
        _id: { $ne: doc._id },
        status: 'Confirmed',
        startAt: { $lt: nextEnd },
        endAt: { $gt: nextStart },
      });

      if (conflict) {
        throw AppError.conflict(
          'Another confirmed appointment already overlaps this time slot',
          'APPOINTMENT_CONFLICT'
        );
      }

      doc.startAt = nextStart;
      doc.endAt = nextEnd;
    }

    doc.status = input.status;
    if (input.adminNotes !== undefined) {
      doc.adminNotes = input.adminNotes;
    }

    await doc.save();

    const customer = await UserModel.findById(doc.customerId).lean();
    return {
      id: doc._id.toString(),
      customerId: doc.customerId.toString(),
      serviceId: doc.serviceId.toString(),
      startAt: doc.startAt.toISOString(),
      endAt: doc.endAt.toISOString(),
      status: doc.status,
      ...(doc.customerNotes ? { customerNotes: doc.customerNotes } : {}),
      ...(doc.adminNotes ? { adminNotes: doc.adminNotes } : {}),
      ...(doc.proposedStartAt ? { proposedStartAt: doc.proposedStartAt.toISOString() } : {}),
      ...(doc.proposedEndAt ? { proposedEndAt: doc.proposedEndAt.toISOString() } : {}),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
      ...(customer
        ? {
            customer: {
              id: customer._id.toString(),
              fullName: customer.fullName,
              phoneNumber: customer.phoneNumber,
            },
          }
        : {}),
      ...(service
        ? {
            service: {
              id: service._id.toString(),
              name: service.name,
              category: service.category,
              priceInr: service.priceInr,
              durationMinutes: service.durationMinutes,
            },
          }
        : {}),
    };
  }

  async getAvailabilityRules(): Promise<AvailabilityRuleDto> {
    const doc = await AvailabilityRuleModel.findOne({ singletonKey: 'default' }).lean();
    if (!doc) {
      return {
        id: 'default',
        timezone: DEFAULT_TIMEZONE,
        weeklyHours: Array.from({ length: 7 }, (_, dayOfWeek) => ({
          dayOfWeek,
          isOpen: dayOfWeek !== 0,
          openTime: '11:00',
          closeTime: '19:30',
          breaks: [{ startTime: '14:00', endTime: '14:45' }],
        })),
        unavailableDates: [],
      };
    }

    return {
      id: doc._id.toString(),
      timezone: doc.timezone,
      weeklyHours: doc.weeklyHours.map((w) => ({
        dayOfWeek: w.dayOfWeek,
        isOpen: w.isOpen,
        openTime: w.openTime,
        closeTime: w.closeTime,
        breaks: w.breaks.map((b) => ({ startTime: b.startTime, endTime: b.endTime })),
      })),
      unavailableDates: doc.unavailableDates.map((d) => ({
        date: d.date,
        ...(d.reason ? { reason: d.reason } : {}),
      })),
    };
  }

  async updateAvailabilityRules(
    input: AdminAvailabilityUpdateInput
  ): Promise<AvailabilityRuleDto> {
    const updated = await AvailabilityRuleModel.findOneAndUpdate(
      { singletonKey: 'default' },
      {
        $set: {
          timezone: input.timezone,
          weeklyHours: input.weeklyHours,
          unavailableDates: input.unavailableDates,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    return {
      id: updated._id.toString(),
      timezone: updated.timezone,
      weeklyHours: updated.weeklyHours.map((w) => ({
        dayOfWeek: w.dayOfWeek,
        isOpen: w.isOpen,
        openTime: w.openTime,
        closeTime: w.closeTime,
        breaks: w.breaks.map((b) => ({ startTime: b.startTime, endTime: b.endTime })),
      })),
      unavailableDates: updated.unavailableDates.map((d) => ({
        date: d.date,
        ...(d.reason ? { reason: d.reason } : {}),
      })),
    };
  }
}
