import type {
  ArchiveEntry,
  ArchiveKind,
  ArchiveStatus,
  CreateEntryRequest,
  ExternalSource,
  MetadataSearchResult,
} from '@archive/shared';
import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '../auth/AuthContext';
import { archiveThemes } from './archiveLabels';
import { searchMetadata } from './searchApi';

type EntryFormProps = {
  kind: ArchiveKind;
  entry?: ArchiveEntry | null;
  isSubmitting: boolean;
  error?: string | null;
  onClose(): void;
  onSubmit(input: CreateEntryRequest): void;
};

function toDateInput(value: string | null | undefined) {
  return value ? value.slice(0, 10) : '';
}

export function EntryForm({ entry, error, isSubmitting, kind, onClose, onSubmit }: EntryFormProps) {
  const theme = archiveThemes[kind];
  const defaultStatus = theme.statuses[0]?.value ?? 'watched';
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<ArchiveStatus>(defaultStatus);
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [releaseYear, setReleaseYear] = useState('');
  const [dateCompleted, setDateCompleted] = useState('');
  const [rating, setRating] = useState('');
  const [thoughts, setThoughts] = useState('');
  const [externalId, setExternalId] = useState('');
  const [externalSource, setExternalSource] = useState<ExternalSource>(
    kind === 'book' ? 'google_books' : 'tmdb',
  );
  const [externalMetadata, setExternalMetadata] = useState<unknown | null>(null);
  const [metadataQuery, setMetadataQuery] = useState('');
  const { token } = useAuth();
  const metadataSearch = useQuery({
    queryKey: ['metadata-search', kind, metadataQuery],
    queryFn: async () => {
      if (!token) {
        throw new Error('You need to be logged in.');
      }

      const response = await searchMetadata(token, kind, metadataQuery);
      return response.data.results;
    },
    enabled: Boolean(token && metadataQuery.trim().length >= 2),
  });

  useEffect(() => {
    setTitle(entry?.title ?? '');
    setStatus(entry?.status ?? defaultStatus);
    setCoverImageUrl(entry?.coverImageUrl ?? '');
    setReleaseYear(entry?.releaseYear ? String(entry.releaseYear) : '');
    setDateCompleted(toDateInput(entry?.dateCompleted));
    setRating(entry?.rating ? String(entry.rating) : '');
    setThoughts(entry?.thoughts ?? '');
    setExternalId(entry?.externalId ?? '');
    setExternalSource(entry?.externalSource ?? (kind === 'book' ? 'google_books' : 'tmdb'));
    setExternalMetadata(entry?.externalMetadata ?? null);
  }, [defaultStatus, entry]);

  const previewUrl = useMemo(() => coverImageUrl.trim(), [coverImageUrl]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onSubmit({
      kind,
      status,
      title,
      coverImageUrl: coverImageUrl.trim() || null,
      releaseYear: releaseYear ? Number(releaseYear) : null,
      dateCompleted: dateCompleted ? new Date(dateCompleted).toISOString() : null,
      externalSource,
      externalId: externalId.trim() || null,
      externalMetadata,
      rating: rating ? Number(rating) : null,
      thoughts: thoughts.trim() || null,
    });
  }

  function applyMetadata(result: MetadataSearchResult) {
    setTitle(result.title);
    setCoverImageUrl(result.coverImageUrl ?? '');
    setReleaseYear(result.releaseYear ? String(result.releaseYear) : '');
    setExternalId(result.externalId);
    setExternalSource(result.externalSource);
    setExternalMetadata(result.externalMetadata);
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-pink-100/75 px-4 py-8 backdrop-blur-sm">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-lg border border-pink-200 bg-archive-panel shadow-2xl shadow-pink-200/70 md:grid-cols-[320px_1fr]">
        <div className={`min-h-80 bg-gradient-to-br ${theme.gradient} p-6`}>
          <button
            type="button"
            onClick={onClose}
            className="mb-8 rounded-full border border-pink-200 bg-white/70 p-2 text-archive-cocoa transition hover:bg-pink-50"
            aria-label="Close form"
            title="Close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          {previewUrl ? (
            <img
              src={previewUrl}
              alt=""
              className="mx-auto aspect-[4/5] max-h-96 rounded-md object-cover shadow-2xl"
            />
          ) : (
            <div className="flex aspect-[4/5] max-h-96 flex-col items-center justify-center rounded-md border border-pink-200 bg-white/55 p-6 text-center">
              <theme.Icon className={`h-12 w-12 ${theme.accent}`} aria-hidden="true" />
              <p className="mt-5 font-display text-3xl text-archive-cocoa">
                {entry ? 'Update this memory' : theme.addLabel}
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-archive-rose">
              {entry ? 'Edit keepsake' : 'New keepsake'}
            </p>
            <h2 className="mt-2 font-display text-4xl text-archive-cocoa">
              {entry ? entry.title : theme.addLabel}
            </h2>
          </div>

          <div className="rounded-lg border border-pink-200 bg-pink-50/70 p-4">
            <label className="block">
              <span className="text-sm font-medium text-archive-cocoa">
                Find it for me
              </span>
              <div className="mt-2 flex items-center gap-3 rounded-md border border-pink-200 bg-white px-4 py-3">
                <Search className="h-4 w-4 text-archive-rose" aria-hidden="true" />
                <input
                  value={metadataQuery}
                  onChange={(event) => setMetadataQuery(event.target.value)}
                  className="w-full bg-transparent text-sm text-archive-cocoa outline-none placeholder:text-archive-cocoa/45"
                  placeholder={
                    kind === 'book'
                      ? 'Search a title or author'
                      : kind === 'tv'
                        ? 'Search a show title'
                        : 'Search a movie title'
                  }
                />
              </div>
            </label>

            {metadataSearch.isLoading ? (
              <p className="mt-3 text-sm text-archive-cocoa/60">Searching the shelves...</p>
            ) : null}

            {metadataSearch.isError ? (
              <p className="mt-3 text-sm text-red-600">
                {metadataSearch.error.message}
              </p>
            ) : null}

            {metadataSearch.data?.length ? (
              <div className="mt-4 grid max-h-80 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                {metadataSearch.data.map((result) => (
                  <button
                    key={`${result.externalSource}-${result.externalId}`}
                    type="button"
                    onClick={() => applyMetadata(result)}
                    className="grid grid-cols-[56px_1fr] gap-3 rounded-md border border-pink-200 bg-white p-3 text-left transition hover:border-archive-rose hover:bg-pink-50"
                  >
                    {result.coverImageUrl ? (
                      <img
                        src={result.coverImageUrl}
                        alt=""
                        className="h-20 w-14 rounded object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-14 items-center justify-center rounded bg-archive-blush">
                        <theme.Icon className="h-5 w-5 text-archive-rose" aria-hidden="true" />
                      </div>
                    )}
                    <span>
                      <span className="block font-medium text-archive-cocoa">{result.title}</span>
                      <span className="mt-1 block text-xs text-archive-cocoa/55">
                        {result.releaseYear ?? 'Year unknown'}
                        {result.authors?.length ? ` · ${result.authors.join(', ')}` : ''}
                      </span>
                      {result.overview ? (
                        <span className="mt-2 line-clamp-2 block text-xs leading-5 text-archive-cocoa/60">
                          {result.overview}
                        </span>
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block md:col-span-2">
              <span className="text-sm text-archive-cocoa/75">Title</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
                required
              />
            </label>

            <label className="block">
              <span className="text-sm text-archive-cocoa/75">Status</span>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as ArchiveStatus)}
                className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
              >
                {theme.statuses.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm text-archive-cocoa/75">Rating</span>
              <input
                value={rating}
                onChange={(event) => setRating(event.target.value)}
                className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
                inputMode="decimal"
                max="5"
                min="0"
                step="0.5"
                type="number"
              />
            </label>

            <label className="block">
              <span className="text-sm text-archive-cocoa/75">Release year</span>
              <input
                value={releaseYear}
                onChange={(event) => setReleaseYear(event.target.value)}
                className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
                inputMode="numeric"
                type="number"
              />
            </label>

            <label className="block">
              <span className="text-sm text-archive-cocoa/75">Date completed</span>
              <input
                value={dateCompleted}
                onChange={(event) => setDateCompleted(event.target.value)}
                className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
                type="date"
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-archive-cocoa/75">Cover image URL</span>
              <input
                value={coverImageUrl}
                onChange={(event) => setCoverImageUrl(event.target.value)}
                className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
                placeholder="https://..."
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-archive-cocoa/75">
                {kind === 'book' ? 'Google Books ID' : 'TMDB ID'}
              </span>
              <input
                value={externalId}
                onChange={(event) => setExternalId(event.target.value)}
                className="mt-2 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-archive-cocoa/75">A note for later</span>
              <textarea
                value={thoughts}
                onChange={(event) => setThoughts(event.target.value)}
                className="mt-2 min-h-36 w-full rounded-md border border-pink-200 bg-white px-4 py-3 text-archive-cocoa outline-none transition focus:border-archive-rose"
              />
            </label>
          </div>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="flex justify-end gap-3 border-t border-pink-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-pink-200 bg-white px-5 py-3 text-sm text-archive-cocoa transition hover:bg-pink-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-archive-rose px-5 py-3 text-sm font-medium text-white transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : entry ? 'Save changes' : 'Save memory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
