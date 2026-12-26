import {
  GalleryModel,
  NailPortfolioModel,
  NailServiceModel,
  PopUpEventModel,
} from '@shyama/database';
import type {
  GalleryItemDto,
  NailPortfolioItemDto,
  NailServiceDto,
  PaginationMeta,
  PopUpEventDto,
  PublicEventsQueryInput,
  PublicGalleryQueryInput,
  PublicNailServicesQueryInput,
  PublicPortfolioQueryInput,
} from '@shyama/shared';
import { buildPaginationMeta, escapeRegex } from './query-helpers';

/**
 * Public read service for Private Nail Studio menu, portfolio, Pop-up events, and Gallery.
 */
export class PublicStudioService {
  async listNailServices(query: PublicNailServicesQueryInput): Promise<{
    items: NailServiceDto[];
    meta: PaginationMeta;
  }> {
    const filter: Record<string, unknown> = { isPublished: true };
    if (query.category) {
      filter.category = query.category;
    }
    if (query.availableOnly) {
      filter.isAvailable = true;
    }
    if (query.search) {
      const safe = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ name: safe }, { category: safe }, { description: safe }];
    }

    const skip = (query.page - 1) * query.limit;
    const [docs, total] = await Promise.all([
      NailServiceModel.find(filter).sort({ sortOrder: 1, name: 1 }).skip(skip).limit(query.limit).lean(),
      NailServiceModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => ({
        id: doc._id.toString(),
        name: doc.name,
        category: doc.category,
        description: doc.description,
        priceInr: doc.priceInr,
        durationMinutes: doc.durationMinutes,
        images: [...doc.images],
        isAvailable: doc.isAvailable,
        isPublished: doc.isPublished,
      })),
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async listNailPortfolio(query: PublicPortfolioQueryInput): Promise<{
    items: NailPortfolioItemDto[];
    meta: PaginationMeta;
  }> {
    const filter: Record<string, unknown> = { isPublished: true };
    if (query.category) {
      filter.category = query.category;
    }
    if (query.search) {
      const safe = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ title: safe }, { category: safe }, { caption: safe }];
    }

    const skip = (query.page - 1) * query.limit;
    const [docs, total] = await Promise.all([
      NailPortfolioModel.find(filter).sort({ sortOrder: 1, createdAt: -1 }).skip(skip).limit(query.limit).lean(),
      NailPortfolioModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => ({
        id: doc._id.toString(),
        title: doc.title,
        category: doc.category,
        imageUrl: doc.imageUrl,
        ...(doc.caption ? { caption: doc.caption } : {}),
        sortOrder: doc.sortOrder,
        isPublished: doc.isPublished,
      })),
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async listEvents(query: PublicEventsQueryInput): Promise<{
    items: PopUpEventDto[];
    meta: PaginationMeta;
  }> {
    const filter: Record<string, unknown> = { isPublished: true };
    if (query.bucket === 'upcoming') {
      filter.status = { $in: ['Upcoming', 'Live'] };
    } else if (query.bucket === 'past') {
      filter.status = { $in: ['Completed', 'Cancelled'] };
    }

    if (query.search) {
      const safe = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ title: safe }, { venue: safe }, { address: safe }];
    }

    const sortDir = query.bucket === 'past' ? -1 : 1;
    const skip = (query.page - 1) * query.limit;
    const [docs, total] = await Promise.all([
      PopUpEventModel.find(filter).sort({ startDate: sortDir, startTime: 1 }).skip(skip).limit(query.limit).lean(),
      PopUpEventModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => ({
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
      })),
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async listGallery(query: PublicGalleryQueryInput): Promise<{
    items: GalleryItemDto[];
    meta: PaginationMeta;
  }> {
    const filter: Record<string, unknown> = { isPublished: true };
    if (query.category) {
      filter.category = query.category;
    }
    if (query.search) {
      const safe = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ title: safe }, { caption: safe }];
    }

    const skip = (query.page - 1) * query.limit;
    const [docs, total] = await Promise.all([
      GalleryModel.find(filter).sort({ sortOrder: 1, createdAt: -1 }).skip(skip).limit(query.limit).lean(),
      GalleryModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => ({
        id: doc._id.toString(),
        title: doc.title,
        category: doc.category,
        imageUrl: doc.imageUrl,
        ...(doc.caption ? { caption: doc.caption } : {}),
        sortOrder: doc.sortOrder,
        isPublished: doc.isPublished,
      })),
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }
}
