import type { PaginationMeta } from '@shyama/shared';

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildPaginationMeta(page: number, limit: number, total: number): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function mapToRecord(
  mapLike: Map<string, string> | Record<string, string> | undefined
): Record<string, string> {
  if (!mapLike) return {};
  if (mapLike instanceof Map) {
    return Object.fromEntries(mapLike.entries());
  }
  return { ...mapLike };
}
