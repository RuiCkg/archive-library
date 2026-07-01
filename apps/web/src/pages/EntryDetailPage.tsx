import type { ArchiveKind } from '@archive/shared';
import { CalendarDays, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { archiveThemes, formatDate, formatStatus } from '../features/archive/archiveLabels';
import { getEntry } from '../features/archive/entryApi';
import { useAuth } from '../features/auth/AuthContext';

function kindFromPath(pathKind: string | undefined): ArchiveKind {
  if (pathKind === 'movies') {
    return 'movie';
  }

  if (pathKind === 'books') {
    return 'book';
  }

  return 'tv';
}

export function EntryDetailPage() {
  const params = useParams();
  const { token } = useAuth();
  const kind = kindFromPath(params.kind);
  const theme = archiveThemes[kind];
  const entryQuery = useQuery({
    queryKey: ['entry', params.id],
    queryFn: async () => {
      if (!token || !params.id) {
        throw new Error('Entry details are unavailable.');
      }

      const response = await getEntry(token, params.id);
      return response.data.entry;
    },
    enabled: Boolean(token && params.id),
  });
  const entry = entryQuery.data;

  return (
    <section className={`min-h-[calc(100vh-73px)] bg-gradient-to-br ${theme.gradient}`}>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <Link
          to={kind === 'tv' ? '/tv' : `/${kind}s`}
          className="text-sm text-archive-cocoa/70 transition hover:text-archive-rose"
        >
          Back to {theme.title}
        </Link>

        {entryQuery.isLoading ? (
          <div className="mt-10 h-[520px] animate-pulse rounded-lg border border-pink-200 bg-white/70" />
        ) : null}

        {entryQuery.isError ? (
          <div className="mt-10 rounded-lg border border-amber-200 bg-amber-50 p-6">
            <p className="font-display text-2xl text-archive-cocoa">Could not load this memory</p>
            <p className="mt-2 text-sm leading-6 text-archive-cocoa/70">
              The detail page is ready, but the API did not return this entry right now.
            </p>
          </div>
        ) : null}

        {entry ? (
          <div className="mt-10 grid gap-8 lg:grid-cols-[360px_1fr]">
            <div className="overflow-hidden rounded-lg border border-pink-200 bg-white/80 shadow-2xl shadow-pink-100/70">
              {entry.coverImageUrl ? (
                <img src={entry.coverImageUrl} alt={entry.title} className="aspect-[4/5] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/5] flex-col items-center justify-center p-8 text-center">
                  <theme.Icon className={`h-14 w-14 ${theme.accent}`} aria-hidden="true" />
                  <p className="mt-5 font-display text-4xl text-archive-cocoa">{entry.title}</p>
                </div>
              )}
            </div>

            <article className="rounded-lg border border-pink-200 bg-white/80 p-6 shadow-xl shadow-pink-100/70 backdrop-blur">
              <p className="text-sm uppercase tracking-[0.28em] text-archive-rose">
                {formatStatus(entry.status)}
              </p>
              <h1 className="mt-4 font-display text-6xl leading-tight text-archive-cocoa">{entry.title}</h1>
              <p className="mt-3 text-archive-cocoa/60">{entry.releaseYear ?? 'Release year unknown'}</p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-md border border-pink-100 bg-pink-50/70 p-4">
                  <Star className="h-5 w-5 text-archive-amber" aria-hidden="true" />
                  <p className="mt-3 text-sm uppercase tracking-[0.18em] text-archive-cocoa/50">My rating</p>
                  <p className="mt-1 font-display text-3xl text-archive-cocoa">
                    {entry.rating ? `${entry.rating.toFixed(1)} / 5` : 'Not rated'}
                  </p>
                </div>
                <div className="rounded-md border border-pink-100 bg-pink-50/70 p-4">
                  <CalendarDays className="h-5 w-5 text-archive-rose" aria-hidden="true" />
                  <p className="mt-3 text-sm uppercase tracking-[0.18em] text-archive-cocoa/50">Finished</p>
                  <p className="mt-1 font-display text-3xl text-archive-cocoa">
                    {formatDate(entry.dateCompleted)}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <p className="text-sm uppercase tracking-[0.18em] text-archive-cocoa/50">My thoughts</p>
                <p className="mt-3 whitespace-pre-wrap text-lg leading-8 text-archive-cocoa/75">
                  {entry.thoughts ?? 'No note yet. This one is waiting for a small memory.'}
                </p>
              </div>
            </article>
          </div>
        ) : null}
      </div>
    </section>
  );
}
