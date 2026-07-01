import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';

export type EntryKind = 'MOVIE' | 'TV_SHOW' | 'BOOK';
export type EntryStatus =
  | 'WATCHED'
  | 'PLAN_TO_WATCH'
  | 'WATCHING'
  | 'COMPLETED'
  | 'DROPPED'
  | 'READING'
  | 'FINISHED'
  | 'WANT_TO_READ';
export type ExternalSource = 'TMDB' | 'GOOGLE_BOOKS' | 'MANUAL';

export type ReviewRecord = {
  id: string;
  userId: string;
  entryId: string;
  rating: number | null;
  thoughts: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type EntryWithReview = {
  id: string;
  userId: string;
  kind: EntryKind;
  status: EntryStatus;
  title: string;
  originalTitle: string | null;
  coverImageUrl: string | null;
  releaseYear: number | null;
  dateCompleted: Date | null;
  externalSource: ExternalSource;
  externalId: string | null;
  externalMetadata: unknown | null;
  createdAt: Date;
  updatedAt: Date;
  reviews: ReviewRecord[];
};

export type EntryFilters = {
  userId: string;
  kind?: EntryKind;
  status?: EntryStatus;
  search?: string;
  limit: number;
};

export type CreateEntryRecordInput = {
  userId: string;
  kind: EntryKind;
  status: EntryStatus;
  title: string;
  originalTitle?: string | null;
  coverImageUrl?: string | null;
  releaseYear?: number | null;
  dateCompleted?: Date | null;
  externalSource: ExternalSource;
  externalId?: string | null;
  externalMetadata?: unknown | null;
  rating?: number | null;
  thoughts?: string | null;
};

export type UpdateEntryRecordInput = Partial<Omit<CreateEntryRecordInput, 'userId'>>;

type StoredEntry = Omit<
  EntryWithReview,
  'createdAt' | 'dateCompleted' | 'externalMetadata' | 'updatedAt' | 'reviews'
> & {
  createdAt: string;
  dateCompleted: string | null;
  externalMetadata: unknown | null;
  updatedAt: string;
  reviews: Array<Omit<ReviewRecord, 'createdAt' | 'updatedAt'> & {
    createdAt: string;
    updatedAt: string;
  }>;
};

const fileEntriesPath = join(process.cwd(), '.data', 'entries.json');

async function readFileEntries(): Promise<EntryWithReview[]> {
  try {
    const rawEntries = await readFile(fileEntriesPath, 'utf8');
    const entries = JSON.parse(rawEntries) as StoredEntry[];

    return entries.map((entry) => ({
      ...entry,
      createdAt: new Date(entry.createdAt),
      dateCompleted: entry.dateCompleted ? new Date(entry.dateCompleted) : null,
      updatedAt: new Date(entry.updatedAt),
      reviews: entry.reviews.map((review) => ({
        ...review,
        createdAt: new Date(review.createdAt),
        updatedAt: new Date(review.updatedAt),
      })),
    }));
  } catch {
    return [];
  }
}

async function writeFileEntries(entries: EntryWithReview[]) {
  await mkdir(dirname(fileEntriesPath), { recursive: true });
  await writeFile(fileEntriesPath, JSON.stringify(entries, null, 2));
}

export async function listEntries(filters: EntryFilters): Promise<EntryWithReview[]> {
  const entries = await readFileEntries();
  const search = filters.search?.toLowerCase();

  return entries
    .filter((entry) => entry.userId === filters.userId)
    .filter((entry) => !filters.kind || entry.kind === filters.kind)
    .filter((entry) => !filters.status || entry.status === filters.status)
    .filter((entry) => !search || entry.title.toLowerCase().includes(search))
    .sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
    .slice(0, filters.limit);
}

export async function findEntryById(userId: string, id: string): Promise<EntryWithReview | null> {
  const entries = await readFileEntries();

  return entries.find((entry) => entry.userId === userId && entry.id === id) ?? null;
}

export async function createEntry(input: CreateEntryRecordInput): Promise<EntryWithReview> {
  const entries = await readFileEntries();
  const now = new Date();
  const entryId = randomUUID();
  const reviewId = randomUUID();
  const entry: EntryWithReview = {
    id: entryId,
    userId: input.userId,
    kind: input.kind,
    status: input.status,
    title: input.title,
    originalTitle: input.originalTitle ?? null,
    coverImageUrl: input.coverImageUrl ?? null,
    releaseYear: input.releaseYear ?? null,
    dateCompleted: input.dateCompleted ?? null,
    externalSource: input.externalSource,
    externalId: input.externalId ?? null,
    externalMetadata: input.externalMetadata ?? null,
    createdAt: now,
    updatedAt: now,
    reviews: [
      {
        id: reviewId,
        userId: input.userId,
        entryId,
        rating: input.rating ?? null,
        thoughts: input.thoughts ?? null,
        createdAt: now,
        updatedAt: now,
      },
    ],
  };

  entries.push(entry);
  await writeFileEntries(entries);

  return entry;
}

export async function updateEntry(
  userId: string,
  id: string,
  input: UpdateEntryRecordInput,
): Promise<EntryWithReview | null> {
  const entries = await readFileEntries();
  const entryIndex = entries.findIndex((entry) => entry.userId === userId && entry.id === id);
  const existingEntry = entries.find((entry) => entry.userId === userId && entry.id === id);

  if (entryIndex === -1 || !existingEntry) {
    return null;
  }

  const now = new Date();
  const nextEntry: EntryWithReview = {
    ...existingEntry,
    kind: input.kind ?? existingEntry.kind,
    status: input.status ?? existingEntry.status,
    title: input.title ?? existingEntry.title,
    originalTitle: 'originalTitle' in input ? input.originalTitle ?? null : existingEntry.originalTitle,
    coverImageUrl: 'coverImageUrl' in input ? input.coverImageUrl ?? null : existingEntry.coverImageUrl,
    releaseYear: 'releaseYear' in input ? input.releaseYear ?? null : existingEntry.releaseYear,
    dateCompleted: 'dateCompleted' in input ? input.dateCompleted ?? null : existingEntry.dateCompleted,
    externalSource: input.externalSource ?? existingEntry.externalSource,
    externalId: 'externalId' in input ? input.externalId ?? null : existingEntry.externalId,
    externalMetadata:
      'externalMetadata' in input ? input.externalMetadata ?? null : existingEntry.externalMetadata,
    updatedAt: now,
    reviews: existingEntry.reviews.length
      ? existingEntry.reviews.map((review, index) =>
          index === 0
            ? {
                ...review,
                rating: 'rating' in input ? input.rating ?? null : review.rating,
                thoughts: 'thoughts' in input ? input.thoughts ?? null : review.thoughts,
                updatedAt: now,
              }
            : review,
        )
      : [
          {
            id: randomUUID(),
            userId,
            entryId: id,
            rating: input.rating ?? null,
            thoughts: input.thoughts ?? null,
            createdAt: now,
            updatedAt: now,
          },
        ],
  };

  entries[entryIndex] = nextEntry;
  await writeFileEntries(entries);

  return nextEntry;
}

export async function deleteEntry(userId: string, id: string): Promise<boolean> {
  const entries = await readFileEntries();
  const nextEntries = entries.filter((entry) => !(entry.userId === userId && entry.id === id));

  await writeFileEntries(nextEntries);

  return nextEntries.length !== entries.length;
}

export async function listRecentEntries(userId: string, limit: number): Promise<EntryWithReview[]> {
  const entries = await readFileEntries();

  return entries
    .filter((entry) => entry.userId === userId)
    .sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
    .slice(0, limit);
}

export async function listHighestRatedEntries(
  userId: string,
  limit: number,
): Promise<EntryWithReview[]> {
  const entries = await readFileEntries();

  return entries
    .filter((entry) => entry.userId === userId && entry.reviews[0]?.rating !== null)
    .sort((first, second) => (second.reviews[0]?.rating ?? 0) - (first.reviews[0]?.rating ?? 0))
    .slice(0, limit);
}
