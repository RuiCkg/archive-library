import { Router } from 'express';

import {
  createEntry,
  deleteEntry,
  getEntryById,
  listEntries,
  listHighestRated,
  listRecent,
  updateEntry,
} from '../controllers/entry.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const entryRouter = Router();

entryRouter.use(asyncHandler(authenticate));

entryRouter.get('/recent', asyncHandler(listRecent));
entryRouter.get('/highest-rated', asyncHandler(listHighestRated));
entryRouter.get('/', asyncHandler(listEntries));
entryRouter.post('/', asyncHandler(createEntry));
entryRouter.get('/:id', asyncHandler(getEntryById));
entryRouter.patch('/:id', asyncHandler(updateEntry));
entryRouter.delete('/:id', asyncHandler(deleteEntry));
