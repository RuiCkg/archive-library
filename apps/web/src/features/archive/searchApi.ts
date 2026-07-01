import type { ArchiveKind, MetadataSearchResponse } from '@archive/shared';

import { apiRequest } from '../../lib/api';

const searchPathByKind = {
  movie: '/search/movies',
  tv: '/search/tv',
  book: '/search/books',
} satisfies Record<ArchiveKind, string>;

export function searchMetadata(token: string, kind: ArchiveKind, query: string) {
  const params = new URLSearchParams({
    q: query,
  });

  return apiRequest<MetadataSearchResponse>(`${searchPathByKind[kind]}?${params.toString()}`, {
    token,
  });
}
