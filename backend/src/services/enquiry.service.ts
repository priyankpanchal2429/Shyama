import crypto from 'node:crypto';
import { EnquiryModel, ProductModel, UserModel } from '@shyama/database';
import {
  buildWhatsAppEnquiryUrl,
  type EnquiryCreateInput,
  type EnquiryDto,
  type PaginationMeta,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { buildPaginationMeta } from './query-helpers';
import type { SettingsService } from './settings.service';

function generateEnquiryReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ENQ-${datePart}-${randomPart}`;
}

/**
 * Records WhatsApp jewellery enquiries cleanly without altering inventory quantities.
 */
export class EnquiryService {
  constructor(private readonly settingsService: SettingsService) {}

  async createEnquiry(
    input: EnquiryCreateInput,
    optionalCustomerId?: string
  ): Promise<{ enquiry: EnquiryDto; whatsappUrl: string }> {
    const product = await ProductModel.findOne({
      _id: input.productId,
      isPublished: true,
      isArchived: false,
    }).lean();

    if (!product) {
      throw AppError.notFound('Jewellery product not found');
    }

    const variant = product.variants.find(
      (v) => v.isActive && v._id.toString() === input.variantId
    );
    if (!variant) {
      throw AppError.badRequest('Selected product variant is unavailable');
    }

    const effectivePrice = variant.salePriceInr ?? variant.priceInr;
    const customer = optionalCustomerId
      ? await UserModel.findById(optionalCustomerId).lean()
      : null;

    const referenceCode = generateEnquiryReference();

    const created = await EnquiryModel.create({
      referenceCode,
      ...(customer ? { customerId: customer._id } : {}),
      ...(customer ? { customerName: customer.fullName } : {}),
      ...(customer ? { customerPhone: customer.phoneNumber } : {}),
      productId: product._id,
      productName: product.name,
      sku: variant.sku,
      variantLabel: variant.label,
      priceInr: effectivePrice,
      productUrl: input.productUrl,
      status: 'New',
    });

    const settings = await this.settingsService.getPublicSettings();
    const whatsappUrl = buildWhatsAppEnquiryUrl({
      whatsappNumber: settings.whatsappNumber,
      productName: product.name,
      sku: variant.sku,
      variantLabel: variant.label,
      priceInr: effectivePrice,
      productUrl: input.productUrl,
      referenceCode,
      ...(customer ? { customerName: customer.fullName } : {}),
    });

    return {
      enquiry: {
        id: created._id.toString(),
        referenceCode: created.referenceCode,
        ...(created.customerId ? { customerId: created.customerId.toString() } : {}),
        ...(created.customerName ? { customerName: created.customerName } : {}),
        ...(created.customerPhone ? { customerPhone: created.customerPhone } : {}),
        productId: created.productId.toString(),
        productName: created.productName,
        sku: created.sku,
        variantLabel: created.variantLabel,
        priceInr: created.priceInr,
        productUrl: created.productUrl,
        status: created.status,
        createdAt: created.createdAt.toISOString(),
      },
      whatsappUrl,
    };
  }

  async listCustomerEnquiries(
    customerId: string,
    params: { page: number; limit: number }
  ): Promise<{ items: EnquiryDto[]; meta: PaginationMeta }> {
    const filter = { customerId };
    const skip = (params.page - 1) * params.limit;

    const [docs, total] = await Promise.all([
      EnquiryModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(params.limit).lean(),
      EnquiryModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => ({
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
        createdAt: doc.createdAt.toISOString(),
      })),
      meta: buildPaginationMeta(params.page, params.limit, total),
    };
  }
}
