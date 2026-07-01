import type {
  ArchiveEntry,
  ArchiveKind,
  ArchiveStatus,
  CreateEntryRequest,
  ExternalSource,
  UpdateEntryRequest,
} from '@archive/shared';

import {
  createEntry,
  deleteEntry,
  findEntryById,
  listEntries,
  listHighestRatedEntries,
  listRecentEntries,
  updateEntry,
  type CreateEntryRecordInput,
  type EntryKind,
  type EntryStatus,
  type ExternalSource as EntryExternalSource,
  type EntryWithReview,
  type UpdateEntryRecordInput,
} from '../repositories/entry.repository.js';
import { HttpError } from '../utils/httpError.js';

const kindToRecord = {
  movie: 'MOVIE',
  tv: 'TV_SHOW',
  book: 'BOOK',
} satisfies Record<ArchiveKind, EntryKind>;

const kindFromRecord = {
  MOVIE: 'movie',
  TV_SHOW: 'tv',
  BOOK: 'book',
} satisfies Record<EntryKind, ArchiveKind>;

const statusToRecord = {
  watched: 'WATCHED',
  plan_to_watch: 'PLAN_TO_WATCH',
  watching: 'WATCHING',
  completed: 'COMPLETED',
  dropped: 'DROPPED',
  reading: 'READING',
  finished: 'FINISHED',
  want_to_read: 'WANT_TO_READ',
} satisfies Record<ArchiveStatus, EntryStatus>;

const statusFromRecord = {
  WATCHED: 'watched',
  PLAN_TO_WATCH: 'plan_to_watch',
  WATCHING: 'watching',
  COMPLETED: 'completed',
  DROPPED: 'dropped',
  READING: 'reading',
  FINISHED: 'finished',
  WANT_TO_READ: 'want_to_read',
} satisfies Record<EntryStatus, ArchiveStatus>;

const sourceToRecord = {
  tmdb: 'TMDB',
  google_books: 'GOOGLE_BOOKS',
  manual: 'MANUAL',
} satisfies Record<ExternalSource, EntryExternalSource>;

const sourceFromRecord = {
  TMDB: 'tmdb',
  GOOGLE_BOOKS: 'google_books',
  MANUAL: 'manual',
} satisfies Record<EntryExternalSource, ExternalSource>;

const allowedStatusesByKind = {
  movie: ['watched', 'plan_to_watch'],
  tv: ['watching', 'completed', 'dropped'],
  book: ['reading', 'finished', 'want_to_read'],
} satisfies Record<ArchiveKind, ArchiveStatus[]>;

type ListEntriesInput = {
  userId: string;
  kind?: ArchiveKind;
  status?: ArchiveStatus;
  search?: string;
  limit: number;
};

function assertStatusMatchesKind(kind: ArchiveKind, status: ArchiveStatus) {
  const allowedStatuses: readonly ArchiveStatus[] = allowedStatusesByKind[kind];

  if (!allowedStatuses.includes(status)) {
    throw new HttpError(400, 'Status is not valid for this archive type.');
  }
}

function toDate(value: string | null | undefined): Date | null | undefined {
  if (value === undefined || value === null) {
    return value;
  }

  return new Date(value);
}

function serializeEntry(entry: EntryWithReview): ArchiveEntry {
  const review = entry.reviews[0];

  return {
    id: entry.id,
    kind: kindFromRecord[entry.kind],
    status: statusFromRecord[entry.status],
    title: entry.title,
    originalTitle: entry.originalTitle,
    coverImageUrl: entry.coverImageUrl,
    releaseYear: entry.releaseYear,
    dateCompleted: entry.dateCompleted?.toISOString() ?? null,
    externalSource: sourceFromRecord[entry.externalSource],
    externalId: entry.externalId,
    externalMetadata: entry.externalMetadata,
    rating: review?.rating ?? null,
    thoughts: review?.thoughts ?? null,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
  };
}

function toCreateRecord(userId: string, input: CreateEntryRequest): CreateEntryRecordInput {
  assertStatusMatchesKind(input.kind, input.status);

  return {
    userId,
    kind: kindToRecord[input.kind],
    status: statusToRecord[input.status],
    title: input.title,
    originalTitle: input.originalTitle,
    coverImageUrl: input.coverImageUrl,
    releaseYear: input.releaseYear,
    dateCompleted: toDate(input.dateCompleted),
    externalSource: sourceToRecord[input.externalSource ?? 'manual'],
    externalId: input.externalId,
    externalMetadata: input.externalMetadata,
    rating: input.rating,
    thoughts: input.thoughts,
  };
}

function toUpdateRecord(
  existingEntry: ArchiveEntry,
  input: UpdateEntryRequest,
): UpdateEntryRecordInput {
  const nextKind = input.kind ?? existingEntry.kind;
  const nextStatus = input.status ?? existingEntry.status;
  assertStatusMatchesKind(nextKind, nextStatus);

  return {
    kind: input.kind ? kindToRecord[input.kind] : undefined,
    status: input.status ? statusToRecord[input.status] : undefined,
    title: input.title,
    originalTitle: input.originalTitle,
    coverImageUrl: input.coverImageUrl,
    releaseYear: input.releaseYear,
    dateCompleted: toDate(input.dateCompleted),
    externalSource: input.externalSource ? sourceToRecord[input.externalSource] : undefined,
    externalId: input.externalId,
    externalMetadata: input.externalMetadata,
    rating: input.rating,
    thoughts: input.thoughts,
  };
}

export async function getEntries(input: ListEntriesInput) {
  const entries = await listEntries({
    userId: input.userId,
    kind: input.kind ? kindToRecord[input.kind] : undefined,
    status: input.status ? statusToRecord[input.status] : undefined,
    search: input.search,
    limit: input.limit,
  });

  return entries.map(serializeEntry);
}

export async function getEntry(userId: string, id: string) {
  const entry = await findEntryById(userId, id);

  if (!entry) {
    throw new HttpError(404, 'Archive entry not found.');
  }

  return serializeEntry(entry);
}

export async function createArchiveEntry(userId: string, input: CreateEntryRequest) {
  return serializeEntry(await createEntry(toCreateRecord(userId, input)));
}

export async function updateArchiveEntry(userId: string, id: string, input: UpdateEntryRequest) {
  const existingEntry = await getEntry(userId, id);
  const updatedEntry = await updateEntry(userId, id, toUpdateRecord(existingEntry, input));

  if (!updatedEntry) {
    throw new HttpError(404, 'Archive entry not found.');
  }

  return serializeEntry(updatedEntry);
}

export async function deleteArchiveEntry(userId: string, id: string) {
  const wasDeleted = await deleteEntry(userId, id);

  if (!wasDeleted) {
    throw new HttpError(404, 'Archive entry not found.');
  }
}

export async function getRecentEntries(userId: string, limit: number) {
  return (await listRecentEntries(userId, limit)).map(serializeEntry);
}

export async function getHighestRatedEntries(userId: string, limit: number) {
  const entries = await listHighestRatedEntries(userId, limit);

  return entries
    .map(serializeEntry)
    .sort((first, second) => (second.rating ?? 0) - (first.rating ?? 0));
}
