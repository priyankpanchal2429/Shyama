import { AppointmentModel, EnquiryModel, NailModel, UserModel } from '@shyama/database';
import type {
  AdminCustomerDetailDto,
  PaginationMeta,
  UserDto,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { toUserDto } from './mappers';
import { buildPaginationMeta, escapeRegex } from './query-helpers';

/**
 * Admin customer inspection and account activation controls.
 * Never exposes customer password hashes or authentication tokens.
 */
export class AdminCustomerService {
  async listCustomers(params: {
    page: number;
    limit: number;
    search?: string;
  }): Promise<{ items: UserDto[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = {};
    if (params.search) {
      const safe = new RegExp(escapeRegex(params.search), 'i');
      filter.$or = [{ fullName: safe }, { phoneNumber: safe }, { userId: safe }];
    }

    const skip = (params.page - 1) * params.limit;
    const [docs, total] = await Promise.all([
      UserModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(params.limit),
      UserModel.countDocuments(filter),
    ]);

    return {
      items: docs.map(toUserDto),
      meta: buildPaginationMeta(params.page, params.limit, total),
    };
  }

  async getCustomerDetail(customerId: string): Promise<AdminCustomerDetailDto> {
    const user = await UserModel.findById(customerId);
    if (!user) {
      throw AppError.notFound('Customer account not found');
    }

    const [apptDocs, enquiryDocs] = await Promise.all([
      AppointmentModel.find({ customerId: user._id }).sort({ startAt: -1 }).limit(50).lean(),
      EnquiryModel.find({ customerId: user._id }).sort({ createdAt: -1 }).limit(50).lean(),
    ]);

    const serviceIds = Array.from(new Set(apptDocs.map((a) => a.serviceId.toString())));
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
      user: toUserDto(user),
      appointments: apptDocs.map((doc) => ({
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
      enquiries: enquiryDocs.map((doc) => ({
        id: doc._id.toString(),
        referenceCode: doc.referenceCode,
        ...(doc.customerId ? { customerId: doc.customerId.toString() } : {}),
        ...(doc.customerName ? { customerName: doc.customerName } : {}),
        ...(doc.customerPhone ? { customerPhone: doc.customerPhone } : {}),
        productId: doc.productId.toString(),
        productName: doc.productName,
        sku: doc.sku,
        variantLabel: doc.variantLabel,
        priceInr: doc.priceInr,
        productUrl: doc.productUrl,
        status: doc.status,
        ...(doc.internalNotes ? { internalNotes: doc.internalNotes } : {}),
        createdAt: doc.createdAt.toISOString(),
      })),
    };
  }

  async setCustomerStatus(customerId: string, isActive: boolean): Promise<UserDto> {
    const user = await UserModel.findById(customerId);
    if (!user) {
      throw AppError.notFound('Customer account not found');
    }
    user.isActive = isActive;
    await user.save();
    return toUserDto(user);
  }
}
