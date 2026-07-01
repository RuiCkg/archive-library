export const archiveKinds = ['movie', 'tv', 'book'] as const;

export type ArchiveKind = (typeof archiveKinds)[number];

export const movieStatuses = ['watched', 'plan_to_watch'] as const;
export const tvStatuses = ['watching', 'completed', 'dropped'] as const;
export const bookStatuses = ['reading', 'finished', 'want_to_read'] as const;
export const archiveStatuses = [...movieStatuses, ...tvStatuses, ...bookStatuses] as const;
export const externalSources = ['tmdb', 'google_books', 'manual'] as const;

export type MovieStatus = (typeof movieStatuses)[number];
export type TvStatus = (typeof tvStatuses)[number];
export type BookStatus = (typeof bookStatuses)[number];
export type ArchiveStatus = (typeof archiveStatuses)[number];
export type ExternalSource = (typeof externalSources)[number];

export type ApiEnvelope<TData> = {
  data: TData;
};

export type ApiErrorResponse = {
  message: string;
  details?: unknown;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export type AuthResponse = ApiEnvelope<{
  user: AuthUser;
  token: string;
}>;

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
};

export type ArchiveEntry = {
  id: string;
  kind: ArchiveKind;
  status: ArchiveStatus;
  title: string;
  originalTitle: string | null;
  coverImageUrl: string | null;
  releaseYear: number | null;
  dateCompleted: string | null;
  externalSource: ExternalSource;
  externalId: string | null;
  externalMetadata: unknown | null;
  rating: number | null;
  thoughts: string | null;
  createdAt: string;
  updatedAt: string;
};

export type EntryListResponse = ApiEnvelope<{
  entries: ArchiveEntry[];
}>;

export type EntryDetailResponse = ApiEnvelope<{
  entry: ArchiveEntry;
}>;

export type CreateEntryRequest = {
  kind: ArchiveKind;
  status: ArchiveStatus;
  title: string;
  originalTitle?: string | null;
  coverImageUrl?: string | null;
  releaseYear?: number | null;
  dateCompleted?: string | null;
  externalSource?: ExternalSource;
  externalId?: string | null;
  externalMetadata?: unknown | null;
  rating?: number | null;
  thoughts?: string | null;
};

export type UpdateEntryRequest = Partial<CreateEntryRequest>;

export type MetadataSearchResult = {
  kind: ArchiveKind;
  title: string;
  originalTitle: string | null;
  coverImageUrl: string | null;
  releaseYear: number | null;
  overview: string | null;
  externalSource: ExternalSource;
  externalId: string;
  authors?: string[];
  externalMetadata: unknown;
};

export type MetadataSearchResponse = ApiEnvelope<{
  results: MetadataSearchResult[];
}>;
