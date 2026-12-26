import crypto from 'node:crypto';
import type { CloudinaryUploadSignatureDto } from '@shyama/shared';
import type { AppEnv } from '../config/env';
import { AppError } from '../errors/app-error';

/**
 * Generates short-lived Cloudinary signed upload parameters without exposing API secrets.
 */
export class MediaService {
  constructor(private readonly env: AppEnv) {}

  createCloudinarySignature(folderSegment: string): CloudinaryUploadSignatureDto {
    if (
      !this.env.CLOUDINARY_CLOUD_NAME ||
      !this.env.CLOUDINARY_API_KEY ||
      !this.env.CLOUDINARY_API_SECRET
    ) {
      throw new AppError({
        statusCode: 503,
        code: 'SERVICE_UNAVAILABLE',
        message: 'Cloudinary upload credentials are not configured on the backend',
      });
    }

    const folder = `shyama/${folderSegment}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${this.env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

    return {
      cloudName: this.env.CLOUDINARY_CLOUD_NAME,
      apiKey: this.env.CLOUDINARY_API_KEY,
      timestamp,
      signature,
      folder,
    };
  }
}
