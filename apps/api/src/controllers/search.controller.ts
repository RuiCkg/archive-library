import type { Request, Response } from 'express';

import { searchQuerySchema } from '../schemas/search.schemas.js';
import { searchBooks, searchMovies, searchTvShows } from '../services/search.service.js';
import { HttpError } from '../utils/httpError.js';

async function parseSearchQuery(request: Request) {
  const parsedQuery = searchQuerySchema.safeParse(request.query);

  if (!parsedQuery.success) {
    throw new HttpError(400, 'Search query is invalid.', parsedQuery.error.flatten());
  }

  return parsedQuery.data.q;
}

export async function searchMovieMetadata(request: Request, response: Response) {
  const query = await parseSearchQuery(request);
  const results = await searchMovies(query);

  response.status(200).json({
    data: {
      results,
    },
  });
}

export async function searchTvMetadata(request: Request, response: Response) {
  const query = await parseSearchQuery(request);
  const results = await searchTvShows(query);

  response.status(200).json({
    data: {
      results,
    },
  });
}

export async function searchBookMetadata(request: Request, response: Response) {
  const query = await parseSearchQuery(request);
  const results = await searchBooks(query);

  response.status(200).json({
    data: {
      results,
    },
  });
}
