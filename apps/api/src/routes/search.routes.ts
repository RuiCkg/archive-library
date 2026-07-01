import { Router } from 'express';

import {
  searchBookMetadata,
  searchMovieMetadata,
  searchTvMetadata,
} from '../controllers/search.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const searchRouter = Router();

searchRouter.use(asyncHandler(authenticate));

searchRouter.get('/movies', asyncHandler(searchMovieMetadata));
searchRouter.get('/tv', asyncHandler(searchTvMetadata));
searchRouter.get('/books', asyncHandler(searchBookMetadata));
