import { AppointmentModel, NailModel } from '@shyama/database';
import type {
  AppointmentCreateInput,
  CustomerAppointmentDto,
  PaginationMeta,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import type { AvailabilityService } from './availability.service';
import { buildPaginationMeta } from './query-helpers';

/**
 * Customer appointment workflow: creates Pending booking requests, lists customer history,
 * and allows customer-owned cancellations without auto-confirming bookings.
 */
export class AppointmentService {
  constructor(private readonly availabilityService: AvailabilityService) {}

  async createBookingRequest(
    customerId: string,
    input: AppointmentCreateInput
  ): Promise<CustomerAppointmentDto> {
    const slot = await this.availabilityService.assertSlotBookable({
      date: input.date,
      slotStartTime: input.slotStartTime,
      serviceId: input.serviceId,
    });

    const service = await NailModel.findOne({ _id: input.serviceId, kind: 'service' }).lean();
    if (!service) {
      throw AppError.notFound('Selected nail service not found');
    }

    const created = await AppointmentModel.create({
      customerId,
      serviceId: input.serviceId,
      startAt: new Date(slot.startAt),
      endAt: new Date(slot.endAt),
      status: 'Pending',
      ...(input.customerNotes ? { customerNotes: input.customerNotes } : {}),
    });

    return {
      id: created._id.toString(),
      customerId: created.customerId.toString(),
      serviceId: created.serviceId.toString(),
      startAt: created.startAt.toISOString(),
      endAt: created.endAt.toISOString(),
      status: created.status,
      ...(created.customerNotes ? { customerNotes: created.customerNotes } : {}),
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
      service: {
        id: service._id.toString(),
        name: service.name ?? 'Nail Service',
        category: service.category,
        priceInr: service.priceInr ?? 0,
        durationMinutes: service.durationMinutes ?? 60,
      },
    };
  }

  async listCustomerAppointments(
    customerId: string,
    params: { page: number; limit: number }
  ): Promise<{ items: CustomerAppointmentDto[]; meta: PaginationMeta }> {
    const filter = { customerId };
    const skip = (params.page - 1) * params.limit;

    const [docs, total] = await Promise.all([
      AppointmentModel.find(filter).sort({ startAt: -1, createdAt: -1 }).skip(skip).limit(params.limit).lean(),
      AppointmentModel.countDocuments(filter),
    ]);

    const serviceIds = Array.from(new Set(docs.map((d) => d.serviceId.toString())));
    const services =
      serviceIds.length > 0
        ? await NailModel.find({ _id: { $in: serviceIds }, kind: 'service' }).lean()
        : [];
    const serviceMap = new Map(
      services.map((svc) => [
        svc._id.toString(),
        {
          id: svc._id.toString(),
          name: svc.name ?? 'Nail Service',
          category: svc.category,
          priceInr: svc.priceInr ?? 0,
          durationMinutes: svc.durationMinutes ?? 60,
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
        service: serviceMap.get(doc.serviceId.toString()),
      })),
      meta: buildPaginationMeta(params.page, params.limit, total),
    };
  }

  async cancelCustomerAppointment(
    customerId: string,
    appointmentId: string
  ): Promise<CustomerAppointmentDto> {
    const doc = await AppointmentModel.findOne({ _id: appointmentId, customerId });
    if (!doc) {
      throw AppError.notFound('Appointment not found');
    }

    if (doc.status === 'Completed' || doc.status === 'Rejected' || doc.status === 'Cancelled') {
      throw AppError.conflict(`Cannot cancel an appointment with status ${doc.status}`);
    }

    doc.status = 'Cancelled';
    await doc.save();

    const service = await NailModel.findOne({ _id: doc.serviceId, kind: 'service' }).lean();
    return {
      id: doc._id.toString(),
      customerId: doc.customerId.toString(),
      serviceId: doc.serviceId.toString(),
      startAt: doc.startAt.toISOString(),
      endAt: doc.endAt.toISOString(),
      status: doc.status,
      ...(doc.customerNotes ? { customerNotes: doc.customerNotes } : {}),
      ...(doc.adminNotes ? { adminNotes: doc.adminNotes } : {}),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
      ...(service
        ? {
            service: {
              id: service._id.toString(),
              name: service.name ?? 'Nail Service',
              category: service.category,
              priceInr: service.priceInr ?? 0,
              durationMinutes: service.durationMinutes ?? 60,
            },
          }
        : {}),
    };
  }
}
