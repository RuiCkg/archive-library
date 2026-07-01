import type { ArchiveKind, MetadataSearchResult } from '@archive/shared';
import { HttpError } from '../utils/httpError.js';
import { env } from '../config/env.js';

const tmdbBaseUrl = 'https://api.themoviedb.org/3';
const tmdbImageBaseUrl = 'https://image.tmdb.org/t/p/w500';
const googleBooksBaseUrl = 'https://www.googleapis.com/books/v1/volumes';

type TmdbSearchResult = {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
};

type TmdbSearchResponse = {
  results?: TmdbSearchResult[];
};

type GoogleBookVolume = {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    publishedDate?: string;
    description?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    pageCount?: number;
    categories?: string[];
    averageRating?: number;
  };
};

type GoogleBooksResponse = {
  items?: GoogleBookVolume[];
};

function yearFromDate(value?: string) {
  if (!value) {
    return null;
  }

  const year = Number(value.slice(0, 4));
  return Number.isFinite(year) ? year : null;
}

function tmdbAuthUrl(path: string, query: string) {
  const url = new URL(`${tmdbBaseUrl}${path}`);
  url.searchParams.set('query', query);
  url.searchParams.set('include_adult', 'false');
  url.searchParams.set('language', 'en-US');
  url.searchParams.set('page', '1');

  if (env.TMDB_API_KEY && !env.TMDB_API_KEY.startsWith('ey')) {
    url.searchParams.set('api_key', env.TMDB_API_KEY);
  }

  return url;
}

async function searchTmdb(kind: Extract<ArchiveKind, 'movie' | 'tv'>, query: string) {
  if (!env.TMDB_API_KEY) {
    throw new HttpError(503, 'TMDB search is not configured yet. Add TMDB_API_KEY to the API env.');
  }

  const path = kind === 'movie' ? '/search/movie' : '/search/tv';
  const response = await fetch(tmdbAuthUrl(path, query), {
    headers: env.TMDB_API_KEY.startsWith('ey')
      ? {
          Authorization: `Bearer ${env.TMDB_API_KEY}`,
        }
      : undefined,
  });

  if (!response.ok) {
    throw new HttpError(response.status, 'TMDB search failed. Check TMDB_API_KEY in the API env.');
  }

  const data = (await response.json()) as TmdbSearchResponse;

  return (data.results ?? []).slice(0, 10).map<MetadataSearchResult>((item) => {
    const title = kind === 'movie' ? item.title : item.name;
    const originalTitle = kind === 'movie' ? item.original_title : item.original_name;
    const date = kind === 'movie' ? item.release_date : item.first_air_date;

    return {
      kind,
      title: title ?? 'Untitled',
      originalTitle: originalTitle ?? null,
      coverImageUrl: item.poster_path ? `${tmdbImageBaseUrl}${item.poster_path}` : null,
      releaseYear: yearFromDate(date),
      overview: item.overview ?? null,
      externalSource: 'tmdb',
      externalId: String(item.id),
      externalMetadata: item,
    };
  });
}

export async function searchMovies(query: string) {
  return searchTmdb('movie', query);
}

export async function searchTvShows(query: string) {
  return searchTmdb('tv', query);
}

export async function searchBooks(query: string) {
  const url = new URL(googleBooksBaseUrl);
  url.searchParams.set('q', query);
  url.searchParams.set('maxResults', '10');
  url.searchParams.set('printType', 'books');

  if (env.GOOGLE_BOOKS_API_KEY) {
    url.searchParams.set('key', env.GOOGLE_BOOKS_API_KEY);
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new HttpError(
      response.status,
      'Google Books search failed. Add GOOGLE_BOOKS_API_KEY to the API env if quota is limited.',
    );
  }

  const data = (await response.json()) as GoogleBooksResponse;

  return (data.items ?? []).map<MetadataSearchResult>((item) => {
    const volume = item.volumeInfo;
    const imageUrl = volume?.imageLinks?.thumbnail ?? volume?.imageLinks?.smallThumbnail ?? null;

    return {
      kind: 'book',
      title: volume?.title ?? 'Untitled',
      originalTitle: volume?.authors?.join(', ') ?? null,
      coverImageUrl: imageUrl?.replace('http://', 'https://') ?? null,
      releaseYear: yearFromDate(volume?.publishedDate),
      overview: volume?.description ?? null,
      externalSource: 'google_books',
      externalId: item.id,
      authors: volume?.authors ?? [],
      externalMetadata: item,
    };
  });
}
