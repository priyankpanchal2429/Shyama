import { Types } from 'mongoose';
import {
  EnquiryModel,
  PopUpEventModel,
  StoreModel,
  ensureSingletonDefaults,
} from '@shyama/database';
import type {
  AdminBusinessSettingsUpdateInput,
  AdminEnquiryUpdateInput,
  AdminEventCreateInput,
  AdminEventUpdateInput,
  AdminGalleryCreateInput,
  AdminGalleryUpdateInput,
  BusinessSettingsDto,
  EnquiryDto,
  EnquiryStatus,
  GalleryItemDto,
  PaginationMeta,
  PopUpEventDto,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { buildPaginationMeta, escapeRegex } from './query-helpers';

function slugify(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Admin CRUD service for Pop-up Events, Enquiries, and unified Store document
 * (Gallery + Business Settings).
 */
export class AdminOperationsService {
  private async getOrCreateStore() {
    await ensureSingletonDefaults();
    const store = await StoreModel.findOne({ singletonKey: 'default' });
    if (!store) throw AppError.notFound('Store configuration missing');
    return store;
  }

  async listEvents(): Promise<PopUpEventDto[]> {
    const docs = await PopUpEventModel.find({}).sort({ startDate: -1 }).lean();
    return docs.map((doc) => ({
      id: doc._id.toString(),
      title: doc.title,
      slug: doc.slug,
      startDate: doc.startDate,
      endDate: doc.endDate,
      startTime: doc.startTime,
      endTime: doc.endTime,
      venue: doc.venue,
      address: doc.address,
      googleMapsUrl: doc.googleMapsUrl,
      images: [...doc.images],
      featuredCollections: [...doc.featuredCollections],
      status: doc.status,
      isPublished: doc.isPublished,
    }));
  }

  async createEvent(input: AdminEventCreateInput): Promise<PopUpEventDto> {
    const slug = input.slug ? slugify(input.slug) : slugify(input.title);
    if (!slug) {
      throw AppError.badRequest('Unable to generate valid slug from event title');
    }
    const created = await PopUpEventModel.create({
      ...input,
      slug,
    });
    return {
      id: created._id.toString(),
      title: created.title,
      slug: created.slug,
      startDate: created.startDate,
      endDate: created.endDate,
      startTime: created.startTime,
      endTime: created.endTime,
      venue: created.venue,
      address: created.address,
      googleMapsUrl: created.googleMapsUrl,
      images: [...created.images],
      featuredCollections: [...created.featuredCollections],
      status: created.status,
      isPublished: created.isPublished,
    };
  }

  async updateEvent(id: string, input: AdminEventUpdateInput): Promise<PopUpEventDto> {
    const doc = await PopUpEventModel.findById(id);
    if (!doc) throw AppError.notFound('Pop-up event not found');

    if (input.title !== undefined) doc.title = input.title;
    if (input.slug !== undefined) doc.slug = slugify(input.slug);
    if (input.startDate !== undefined) doc.startDate = input.startDate;
    if (input.endDate !== undefined) doc.endDate = input.endDate;
    if (input.startTime !== undefined) doc.startTime = input.startTime;
    if (input.endTime !== undefined) doc.endTime = input.endTime;
    if (input.venue !== undefined) doc.venue = input.venue;
    if (input.address !== undefined) doc.address = input.address;
    if (input.googleMapsUrl !== undefined) doc.googleMapsUrl = input.googleMapsUrl;
    if (input.images !== undefined) doc.images = input.images;
    if (input.featuredCollections !== undefined) {
      doc.featuredCollections = input.featuredCollections;
    }
    if (input.status !== undefined) doc.status = input.status;
    if (input.isPublished !== undefined) doc.isPublished = input.isPublished;

    await doc.save();
    return {
      id: doc._id.toString(),
      title: doc.title,
      slug: doc.slug,
      startDate: doc.startDate,
      endDate: doc.endDate,
      startTime: doc.startTime,
      endTime: doc.endTime,
      venue: doc.venue,
      address: doc.address,
      googleMapsUrl: doc.googleMapsUrl,
      images: [...doc.images],
      featuredCollections: [...doc.featuredCollections],
      status: doc.status,
      isPublished: doc.isPublished,
    };
  }

  async listEnquiries(params: {
    page: number;
    limit: number;
    status?: EnquiryStatus;
    search?: string;
  }): Promise<{ items: EnquiryDto[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = {};
    if (params.status) filter.status = params.status;
    if (params.search) {
      const safe = new RegExp(escapeRegex(params.search), 'i');
      filter.$or = [
        { referenceCode: safe },
        { productName: safe },
        { sku: safe },
        { customerName: safe },
        { customerPhone: safe },
      ];
    }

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
        ...(doc.internalNotes ? { internalNotes: doc.internalNotes } : {}),
        createdAt: doc.createdAt.toISOString(),
      })),
      meta: buildPaginationMeta(params.page, params.limit, total),
    };
  }

  async updateEnquiry(id: string, input: AdminEnquiryUpdateInput): Promise<EnquiryDto> {
    const doc = await EnquiryModel.findById(id);
    if (!doc) throw AppError.notFound('Enquiry record not found');

    doc.status = input.status;
    if (input.internalNotes !== undefined) {
      doc.internalNotes = input.internalNotes;
    }
    await doc.save();

    return {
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
    };
  }

  async listGallery(): Promise<GalleryItemDto[]> {
    const store = await StoreModel.findOne({ singletonKey: 'default' }).select('gallery').lean();
    const docs = [...(store?.gallery ?? [])].sort(
      (a, b) => a.sortOrder - b.sortOrder || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return docs.map((doc) => ({
      id: doc._id.toString(),
      title: doc.title,
      category: doc.category,
      imageUrl: doc.imageUrl,
      ...(doc.caption ? { caption: doc.caption } : {}),
      sortOrder: doc.sortOrder,
      isPublished: doc.isPublished,
    }));
  }

  async createGalleryItem(input: AdminGalleryCreateInput): Promise<GalleryItemDto> {
    const store = await this.getOrCreateStore();
    const id = new Types.ObjectId();
    const now = new Date();
    store.gallery.push({
      _id: id,
      title: input.title,
      category: input.category,
      imageUrl: input.imageUrl,
      ...(input.caption ? { caption: input.caption } : {}),
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
      createdAt: now,
      updatedAt: now,
    });
    await store.save();

    return {
      id: id.toString(),
      title: input.title,
      category: input.category,
      imageUrl: input.imageUrl,
      ...(input.caption ? { caption: input.caption } : {}),
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    };
  }

  async updateGalleryItem(id: string, input: AdminGalleryUpdateInput): Promise<GalleryItemDto> {
    const store = await this.getOrCreateStore();
    const doc = store.gallery.find((g) => g._id.toString() === id);
    if (!doc) throw AppError.notFound('Gallery item not found');

    if (input.title !== undefined) doc.title = input.title;
    if (input.category !== undefined) doc.category = input.category;
    if (input.imageUrl !== undefined) doc.imageUrl = input.imageUrl;
    if (input.caption !== undefined) doc.caption = input.caption;
    if (input.sortOrder !== undefined) doc.sortOrder = input.sortOrder;
    if (input.isPublished !== undefined) doc.isPublished = input.isPublished;

    await store.save();
    return {
      id: doc._id.toString(),
      title: doc.title,
      category: doc.category,
      imageUrl: doc.imageUrl,
      ...(doc.caption ? { caption: doc.caption } : {}),
      sortOrder: doc.sortOrder,
      isPublished: doc.isPublished,
    };
  }

  async deleteGalleryItem(id: string): Promise<void> {
    const store = await this.getOrCreateStore();
    const before = store.gallery.length;
    store.gallery = store.gallery.filter((g) => g._id.toString() !== id);
    if (store.gallery.length === before) {
      throw AppError.notFound('Gallery item not found');
    }
    await store.save();
  }

  async getBusinessSettings(): Promise<BusinessSettingsDto> {
    const doc = await StoreModel.findOne({ singletonKey: 'default' }).lean();
    return {
      businessName: doc?.businessName ?? 'Shyama Nails & Jewels',
      logoUrl: doc?.logoUrl ?? '/brand/shyama-logo.png',
      whatsappNumber: doc?.whatsappNumber ?? '+919712121627',
      studioAddress:
        doc?.studioAddress ?? 'Private Studio — Address configurable in Settings',
      contactPhone: doc?.contactPhone ?? '+919712121627',
      ...(doc?.contactEmail ? { contactEmail: doc.contactEmail } : {}),
      timezone: doc?.timezone ?? 'Asia/Kolkata',
      currency: doc?.currency ?? 'INR',
      allowInternationalPhones: doc?.allowInternationalPhones ?? false,
      allowNegativeInventory: doc?.allowNegativeInventory ?? false,
      socialLinks: {
        ...(doc?.socialLinks?.instagram ? { instagram: doc.socialLinks.instagram } : {}),
        ...(doc?.socialLinks?.facebook ? { facebook: doc.socialLinks.facebook } : {}),
        ...(doc?.socialLinks?.youtube ? { youtube: doc.socialLinks.youtube } : {}),
      },
      updatedAt: doc?.updatedAt ? doc.updatedAt.toISOString() : new Date().toISOString(),
    };
  }

  async updateBusinessSettings(
    input: AdminBusinessSettingsUpdateInput,
    adminId: string
  ): Promise<BusinessSettingsDto> {
    await ensureSingletonDefaults();
    const updated = await StoreModel.findOneAndUpdate(
      { singletonKey: 'default' },
      {
        $set: {
          businessName: input.businessName,
          logoUrl: input.logoUrl,
          whatsappNumber: input.whatsappNumber,
          studioAddress: input.studioAddress,
          contactPhone: input.contactPhone,
          contactEmail: input.contactEmail || undefined,
          timezone: input.timezone,
          currency: input.currency,
          allowInternationalPhones: input.allowInternationalPhones,
          allowNegativeInventory: input.allowNegativeInventory,
          socialLinks: {
            instagram: input.socialLinks.instagram || undefined,
            facebook: input.socialLinks.facebook || undefined,
            youtube: input.socialLinks.youtube || undefined,
          },
          updatedByAdminId: adminId,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    return {
      businessName: updated.businessName,
      logoUrl: updated.logoUrl,
      whatsappNumber: updated.whatsappNumber,
      studioAddress: updated.studioAddress,
      contactPhone: updated.contactPhone,
      ...(updated.contactEmail ? { contactEmail: updated.contactEmail } : {}),
      timezone: updated.timezone,
      currency: updated.currency,
      allowInternationalPhones: updated.allowInternationalPhones,
      allowNegativeInventory: updated.allowNegativeInventory,
      socialLinks: {
        ...(updated.socialLinks?.instagram ? { instagram: updated.socialLinks.instagram } : {}),
        ...(updated.socialLinks?.facebook ? { facebook: updated.socialLinks.facebook } : {}),
        ...(updated.socialLinks?.youtube ? { youtube: updated.socialLinks.youtube } : {}),
      },
      updatedAt: updated.updatedAt.toISOString(),
    };
  }
}
