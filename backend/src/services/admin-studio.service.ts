import { NailPortfolioModel, NailServiceModel } from '@shyama/database';
import type {
  AdminNailPortfolioCreateInput,
  AdminNailPortfolioUpdateInput,
  AdminNailServiceCreateInput,
  AdminNailServiceUpdateInput,
  NailPortfolioItemDto,
  NailServiceDto,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';

/**
 * Admin CRUD service for Private Nail Studio services and lookbook portfolio photographs.
 */
export class AdminStudioService {
  async listNailServices(): Promise<NailServiceDto[]> {
    const docs = await NailServiceModel.find({}).sort({ sortOrder: 1, name: 1 }).lean();
    return docs.map((doc) => ({
      id: doc._id.toString(),
      name: doc.name,
      category: doc.category,
      description: doc.description,
      priceInr: doc.priceInr,
      durationMinutes: doc.durationMinutes,
      images: [...doc.images],
      isAvailable: doc.isAvailable,
      isPublished: doc.isPublished,
    }));
  }

  async createNailService(input: AdminNailServiceCreateInput): Promise<NailServiceDto> {
    const created = await NailServiceModel.create(input);
    return {
      id: created._id.toString(),
      name: created.name,
      category: created.category,
      description: created.description,
      priceInr: created.priceInr,
      durationMinutes: created.durationMinutes,
      images: [...created.images],
      isAvailable: created.isAvailable,
      isPublished: created.isPublished,
    };
  }

  async updateNailService(id: string, input: AdminNailServiceUpdateInput): Promise<NailServiceDto> {
    const doc = await NailServiceModel.findById(id);
    if (!doc) {
      throw AppError.notFound('Nail service not found');
    }
    if (input.name !== undefined) doc.name = input.name;
    if (input.category !== undefined) doc.category = input.category;
    if (input.description !== undefined) doc.description = input.description;
    if (input.priceInr !== undefined) doc.priceInr = input.priceInr;
    if (input.durationMinutes !== undefined) doc.durationMinutes = input.durationMinutes;
    if (input.images !== undefined) doc.images = input.images;
    if (input.isAvailable !== undefined) doc.isAvailable = input.isAvailable;
    if (input.isPublished !== undefined) doc.isPublished = input.isPublished;
    if (input.sortOrder !== undefined) doc.sortOrder = input.sortOrder;

    await doc.save();
    return {
      id: doc._id.toString(),
      name: doc.name,
      category: doc.category,
      description: doc.description,
      priceInr: doc.priceInr,
      durationMinutes: doc.durationMinutes,
      images: [...doc.images],
      isAvailable: doc.isAvailable,
      isPublished: doc.isPublished,
    };
  }

  async deleteNailService(id: string): Promise<void> {
    const deleted = await NailServiceModel.findByIdAndDelete(id);
    if (!deleted) {
      throw AppError.notFound('Nail service not found');
    }
  }

  async listNailPortfolio(): Promise<NailPortfolioItemDto[]> {
    const docs = await NailPortfolioModel.find({}).sort({ sortOrder: 1, createdAt: -1 }).lean();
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

  async createNailPortfolioItem(
    input: AdminNailPortfolioCreateInput
  ): Promise<NailPortfolioItemDto> {
    const created = await NailPortfolioModel.create(input);
    return {
      id: created._id.toString(),
      title: created.title,
      category: created.category,
      imageUrl: created.imageUrl,
      ...(created.caption ? { caption: created.caption } : {}),
      sortOrder: created.sortOrder,
      isPublished: created.isPublished,
    };
  }

  async updateNailPortfolioItem(
    id: string,
    input: AdminNailPortfolioUpdateInput
  ): Promise<NailPortfolioItemDto> {
    const doc = await NailPortfolioModel.findById(id);
    if (!doc) {
      throw AppError.notFound('Portfolio item not found');
    }
    if (input.title !== undefined) doc.title = input.title;
    if (input.category !== undefined) doc.category = input.category;
    if (input.imageUrl !== undefined) doc.imageUrl = input.imageUrl;
    if (input.caption !== undefined) doc.caption = input.caption;
    if (input.sortOrder !== undefined) doc.sortOrder = input.sortOrder;
    if (input.isPublished !== undefined) doc.isPublished = input.isPublished;

    await doc.save();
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

  async deleteNailPortfolioItem(id: string): Promise<void> {
    const deleted = await NailPortfolioModel.findByIdAndDelete(id);
    if (!deleted) {
      throw AppError.notFound('Portfolio item not found');
    }
  }
}
