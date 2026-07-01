import type { ArchiveEntry, ArchiveKind } from '@archive/shared';
import { BookOpen, Clapperboard, MonitorPlay, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

import { archiveThemes, formatDate } from '../features/archive/archiveLabels';
import { useEntries } from '../features/archive/useEntries';

const statCards: Array<{ kind: ArchiveKind; label: string; href: string }> = [
  { kind: 'movie', label: 'Movies', href: '/movies' },
  { kind: 'tv', label: 'TV Shows', href: '/tv' },
  { kind: 'book', label: 'Books', href: '/books' },
];

const icons = {
  movie: Clapperboard,
  tv: MonitorPlay,
  book: BookOpen,
} satisfies Record<ArchiveKind, typeof Clapperboard>;

function getMonthlyActivity(entries: ArchiveEntry[]) {
  const months = new Map<string, number>();

  entries.forEach((entry) => {
    const date = entry.dateCompleted ?? entry.createdAt;
    const key = new Intl.DateTimeFormat('en', {
      month: 'short',
      year: '2-digit',
    }).format(new Date(date));
    months.set(key, (months.get(key) ?? 0) + 1);
  });

  return [...months.entries()].slice(0, 6);
}

export function DashboardPage() {
  const entriesQuery = useEntries({ limit: 100 });
  const entries = entriesQuery.data ?? [];
  const ratedEntries = entries.filter((entry) => entry.rating !== null);
  const averageRating = ratedEntries.length
    ? ratedEntries.reduce((sum, entry) => sum + (entry.rating ?? 0), 0) / ratedEntries.length
    : null;
  const highestRated = [...ratedEntries].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 4);
  const recentlyAdded = [...entries]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 4);
  const recentlyFinished = entries
    .filter((entry) => entry.dateCompleted)
    .sort((a, b) => Date.parse(b.dateCompleted ?? '') - Date.parse(a.dateCompleted ?? ''))
    .slice(0, 4);
  const monthlyActivity = getMonthlyActivity(entries);

  return (
    <section className="mx-auto min-h-[calc(100vh-73px)] max-w-7xl px-6 py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-archive-rose">For the two of you</p>
          <h1 className="mt-4 font-display text-5xl leading-tight text-archive-cocoa md:text-7xl">
            A little map of everything you saved.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-archive-cocoa/70">
            Your dashboard gathers films, shows, and books into one warm place for patterns,
            favorites, and recently finished memories.
          </p>
        </div>

        <div className="rounded-lg border border-pink-200 bg-white/80 p-6 shadow-lg shadow-pink-100/70">
          <Sparkles className="h-7 w-7 text-archive-amber" aria-hidden="true" />
          <p className="mt-5 text-sm uppercase tracking-[0.2em] text-archive-cocoa/50">Average rating</p>
          <p className="mt-2 font-display text-5xl text-archive-cocoa">
            {averageRating ? averageRating.toFixed(1) : '-'}
          </p>
          <p className="mt-3 text-sm leading-6 text-archive-cocoa/65">
            A tiny signal of what made the shelf glow brightest.
          </p>
        </div>
      </div>

      {entriesQuery.isError ? (
        <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-6">
          <p className="font-display text-2xl text-archive-cocoa">Dashboard is waiting on the API</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-archive-cocoa/70">
            The interface is ready, but local Supabase runtime queries are currently blocked by the
            Windows TLS issue we saw in Phase 4.
          </p>
        </div>
      ) : null}

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {statCards.map((card) => {
          const Icon = icons[card.kind];
          const count = entries.filter((entry) => entry.kind === card.kind).length;

          return (
            <Link
              key={card.kind}
              to={card.href}
              className={`rounded-lg border border-pink-200 bg-gradient-to-br ${archiveThemes[card.kind].gradient} p-6 shadow-lg shadow-pink-100/70 transition hover:-translate-y-1 hover:border-pink-300`}
            >
              <Icon className={`h-7 w-7 ${archiveThemes[card.kind].accent}`} aria-hidden="true" />
              <p className="mt-8 text-sm uppercase tracking-[0.2em] text-archive-cocoa/50">{card.label}</p>
              <p className="mt-2 font-display text-5xl text-archive-cocoa">{count}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <DashboardList title="Recently added" entries={recentlyAdded} empty="New memories will appear here." />
        <DashboardList
          title="Recently finished"
          entries={recentlyFinished}
          empty="Finished dates will make this list sparkle."
        />
        <DashboardList title="Highest rated" entries={highestRated} empty="Ratings will reveal the favorites." />
      </div>

      <div className="mt-10 rounded-lg border border-pink-200 bg-white/80 p-6 shadow-lg shadow-pink-100/70">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-archive-cocoa/50">Monthly activity</p>
            <h2 className="mt-2 font-display text-3xl text-archive-cocoa">Little timeline</h2>
          </div>
          <Star className="h-6 w-6 text-archive-amber" aria-hidden="true" />
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(monthlyActivity.length ? monthlyActivity : [['Waiting', 0]]).map(([month, count]) => (
            <div key={month} className="rounded-md border border-pink-100 bg-pink-50/70 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-archive-cocoa/50">{month}</p>
              <p className="mt-3 font-display text-3xl text-archive-cocoa">{count}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DashboardList({
  empty,
  entries,
  title,
}: {
  empty: string;
  entries: ArchiveEntry[];
  title: string;
}) {
  return (
    <section className="rounded-lg border border-pink-200 bg-white/80 p-5 shadow-lg shadow-pink-100/70">
      <h2 className="font-display text-3xl text-archive-cocoa">{title}</h2>
      <div className="mt-5 space-y-3">
        {entries.length ? (
          entries.map((entry) => (
            <Link
              key={`${title}-${entry.id}`}
              to={`/${entry.kind === 'tv' ? 'tv' : `${entry.kind}s`}/${entry.id}`}
              className="block rounded-md border border-pink-100 bg-pink-50/60 p-4 transition hover:bg-pink-100/70"
            >
              <p className="font-medium text-archive-cocoa">{entry.title}</p>
              <p className="mt-1 text-sm text-archive-cocoa/55">
                {entry.rating ? `${entry.rating.toFixed(1)} stars` : formatDate(entry.dateCompleted)}
              </p>
            </Link>
          ))
        ) : (
          <p className="rounded-md border border-dashed border-pink-200 p-4 text-sm leading-6 text-archive-cocoa/55">
            {empty}
          </p>
        )}
      </div>
    </section>
  );
}
