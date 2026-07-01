import type { Request, Response } from 'express';

import {
  createEntrySchema,
  entryIdParamsSchema,
  entryListQuerySchema,
  updateEntrySchema,
} from '../schemas/entry.schemas.js';
import {
  createArchiveEntry,
  deleteArchiveEntry,
  getEntries,
  getEntry,
  getHighestRatedEntries,
  getRecentEntries,
  updateArchiveEntry,
} from '../services/entry.service.js';
import { HttpError } from '../utils/httpError.js';
import { requireUser } from '../utils/requireUser.js';

export async function listEntries(request: Request, response: Response) {
  const user = requireUser(request);
  const parsedQuery = entryListQuerySchema.safeParse(request.query);

  if (!parsedQuery.success) {
    throw new HttpError(400, 'Entry filters are invalid.', parsedQuery.error.flatten());
  }

  const entries = await getEntries({
    userId: user.id,
    ...parsedQuery.data,
  });

  response.status(200).json({
    data: {
      entries,
    },
  });
}

export async function getEntryById(request: Request, response: Response) {
  const user = requireUser(request);
  const parsedParams = entryIdParamsSchema.safeParse(request.params);

  if (!parsedParams.success) {
    throw new HttpError(400, 'Entry id is invalid.', parsedParams.error.flatten());
  }

  const entry = await getEntry(user.id, parsedParams.data.id);

  response.status(200).json({
    data: {
      entry,
    },
  });
}

export async function createEntry(request: Request, response: Response) {
  const user = requireUser(request);
  const parsedBody = createEntrySchema.safeParse(request.body);

  if (!parsedBody.success) {
    throw new HttpError(400, 'Entry details are invalid.', parsedBody.error.flatten());
  }

  const entry = await createArchiveEntry(user.id, parsedBody.data);

  response.status(201).json({
    data: {
      entry,
    },
  });
}

export async function updateEntry(request: Request, response: Response) {
  const user = requireUser(request);
  const parsedParams = entryIdParamsSchema.safeParse(request.params);
  const parsedBody = updateEntrySchema.safeParse(request.body);

  if (!parsedParams.success) {
    throw new HttpError(400, 'Entry id is invalid.', parsedParams.error.flatten());
  }

  if (!parsedBody.success) {
    throw new HttpError(400, 'Entry details are invalid.', parsedBody.error.flatten());
  }

  const entry = await updateArchiveEntry(user.id, parsedParams.data.id, parsedBody.data);

  response.status(200).json({
    data: {
      entry,
    },
  });
}

export async function deleteEntry(request: Request, response: Response) {
  const user = requireUser(request);
  const parsedParams = entryIdParamsSchema.safeParse(request.params);

  if (!parsedParams.success) {
    throw new HttpError(400, 'Entry id is invalid.', parsedParams.error.flatten());
  }

  await deleteArchiveEntry(user.id, parsedParams.data.id);

  response.status(204).send();
}

export async function listRecent(request: Request, response: Response) {
  const user = requireUser(request);
  const parsedQuery = entryListQuerySchema.pick({ limit: true }).safeParse(request.query);

  if (!parsedQuery.success) {
    throw new HttpError(400, 'Entry filters are invalid.', parsedQuery.error.flatten());
  }

  const entries = await getRecentEntries(user.id, parsedQuery.data.limit);

  response.status(200).json({
    data: {
      entries,
    },
  });
}

export async function listHighestRated(request: Request, response: Response) {
  const user = requireUser(request);
  const parsedQuery = entryListQuerySchema.pick({ limit: true }).safeParse(request.query);

  if (!parsedQuery.success) {
    throw new HttpError(400, 'Entry filters are invalid.', parsedQuery.error.flatten());
  }

  const entries = await getHighestRatedEntries(user.id, parsedQuery.data.limit);

  response.status(200).json({
    data: {
      entries,
    },
  });
}
