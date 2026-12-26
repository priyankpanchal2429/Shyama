import { NailModel, PopUpEventModel, StoreModel } from '@shyama/database';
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
    const filter: Record<string, unknown> = { kind: 'service', isPublished: true };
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
      NailModel.find(filter).sort({ sortOrder: 1, name: 1 }).skip(skip).limit(query.limit).lean(),
      NailModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => ({
        id: doc._id.toString(),
        name: doc.name ?? 'Nail Service',
        category: doc.category,
        description: doc.description ?? '',
        priceInr: doc.priceInr ?? 0,
        durationMinutes: doc.durationMinutes ?? 60,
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
    const filter: Record<string, unknown> = { kind: 'portfolio', isPublished: true };
    if (query.category) {
      filter.category = query.category;
    }
    if (query.search) {
      const safe = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ title: safe }, { category: safe }, { caption: safe }];
    }

    const skip = (query.page - 1) * query.limit;
    const [docs, total] = await Promise.all([
      NailModel.find(filter)
        .sort({ sortOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .lean(),
      NailModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => ({
        id: doc._id.toString(),
        title: doc.title ?? 'Lookbook Piece',
        category: doc.category,
        imageUrl: doc.imageUrl ?? '',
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
      PopUpEventModel.find(filter)
        .sort({ startDate: sortDir, startTime: 1 })
        .skip(skip)
        .limit(query.limit)
        .lean(),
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
    const store = await StoreModel.findOne({ singletonKey: 'default' }).select('gallery').lean();
    const allItems = store?.gallery ?? [];

    const searchLower = query.search?.trim().toLowerCase();
    const filtered = allItems
      .filter((item) => item.isPublished)
      .filter((item) => !query.category || item.category === query.category)
      .filter((item) => {
        if (!searchLower) return true;
        return (
          item.title.toLowerCase().includes(searchLower) ||
          (item.caption ?? '').toLowerCase().includes(searchLower)
        );
      })
      .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.getTime() - a.createdAt.getTime());

    const total = filtered.length;
    const skip = (query.page - 1) * query.limit;
    const sliced = filtered.slice(skip, skip + query.limit);

    return {
      items: sliced.map((doc) => ({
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
