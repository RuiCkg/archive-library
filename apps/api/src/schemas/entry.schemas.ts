import { archiveKinds, archiveStatuses, externalSources } from '@archive/shared';
import { z } from 'zod';

const kindSchema = z.enum(archiveKinds);
const statusSchema = z.enum(archiveStatuses);
const externalSourceSchema = z.enum(externalSources);

const allowedStatusesByKind = {
  movie: ['watched', 'plan_to_watch'],
  tv: ['watching', 'completed', 'dropped'],
  book: ['reading', 'finished', 'want_to_read'],
} as const;

const nullableUrlSchema = z
  .string()
  .trim()
  .url('Cover image must be a valid URL.')
  .nullable()
  .optional();

const nullableTextSchema = z.string().trim().min(1).nullable().optional();

export const entryIdParamsSchema = z.object({
  id: z.string().min(1),
});

export const entryListQuerySchema = z.object({
  kind: kindSchema.optional(),
  status: statusSchema.optional(),
  search: z.string().trim().min(1).max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

const entryBodyBaseSchema = z.object({
  kind: kindSchema,
  status: statusSchema,
  title: z.string().trim().min(1, 'Title is required.').max(240),
  originalTitle: nullableTextSchema,
  coverImageUrl: nullableUrlSchema,
  releaseYear: z.number().int().min(1800).max(2200).nullable().optional(),
  dateCompleted: z.string().datetime().nullable().optional(),
  externalSource: externalSourceSchema.default('manual'),
  externalId: nullableTextSchema,
  externalMetadata: z.unknown().nullable().optional(),
  rating: z.number().min(0).max(5).multipleOf(0.5).nullable().optional(),
  thoughts: z.string().trim().max(10_000).nullable().optional(),
});

function statusMatchesKind(input: { kind?: string; status?: string }) {
  if (!input.kind || !input.status) {
    return true;
  }

  return allowedStatusesByKind[input.kind as keyof typeof allowedStatusesByKind]?.includes(
    input.status as never,
  );
}

export const createEntrySchema = entryBodyBaseSchema.refine(statusMatchesKind, {
  message: 'Status is not valid for this archive type.',
  path: ['status'],
});

export const updateEntrySchema = entryBodyBaseSchema.partial().refine(statusMatchesKind, {
  message: 'Status is not valid for this archive type.',
  path: ['status'],
});
