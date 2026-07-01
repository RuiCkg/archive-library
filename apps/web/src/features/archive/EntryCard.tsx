import type { ArchiveEntry } from '@archive/shared';
import { CalendarDays, Pencil, Star, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { archiveThemes, formatDate, formatStatus } from './archiveLabels';

type EntryCardProps = {
  entry: ArchiveEntry;
  onEdit(entry: ArchiveEntry): void;
  onDelete(entry: ArchiveEntry): void;
};

export function EntryCard({ entry, onDelete, onEdit }: EntryCardProps) {
  const theme = archiveThemes[entry.kind];
  const detailPath = `/${entry.kind === 'tv' ? 'tv' : `${entry.kind}s`}/${entry.id}`;

  return (
    <article className="group overflow-hidden rounded-lg border border-pink-200 bg-white/85 shadow-lg shadow-pink-100/70 transition hover:-translate-y-1 hover:border-pink-300 hover:shadow-pink-200/80">
      <Link to={detailPath} className="block">
        <div className={`relative aspect-[4/5] bg-gradient-to-br ${theme.gradient}`}>
          {entry.coverImageUrl ? (
            <img
              src={entry.coverImageUrl}
              alt={entry.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <theme.Icon className={`h-11 w-11 ${theme.accent}`} aria-hidden="true" />
              <p className="mt-4 font-display text-3xl text-archive-cocoa">{entry.title}</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-white/90 to-transparent p-4">
            <span className="rounded-full bg-white/75 px-3 py-1 text-xs text-archive-cocoa shadow-sm backdrop-blur">
              {formatStatus(entry.status)}
            </span>
          </div>
        </div>
      </Link>

      <div className="space-y-4 p-4">
        <div>
          <Link to={detailPath} className="font-display text-2xl text-archive-cocoa hover:text-archive-rose">
            {entry.title}
          </Link>
          <p className="mt-1 text-sm text-archive-cocoa/55">{entry.releaseYear ?? 'Year unknown'}</p>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm text-archive-cocoa/70">
          <span className="inline-flex items-center gap-2">
            <Star className="h-4 w-4 text-archive-amber" aria-hidden="true" />
            {entry.rating ? `${entry.rating.toFixed(1)} / 5` : 'No rating'}
          </span>
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-archive-rose" aria-hidden="true" />
            {formatDate(entry.dateCompleted)}
          </span>
        </div>

        {entry.thoughts ? (
          <p className="line-clamp-3 text-sm leading-6 text-archive-cocoa/70">{entry.thoughts}</p>
        ) : (
          <p className="text-sm italic leading-6 text-archive-cocoa/45">A little note can go here later.</p>
        )}

        <div className="flex justify-end gap-2 border-t border-pink-100 pt-3">
          <button
            type="button"
            onClick={() => onEdit(entry)}
            className="rounded-full p-2 text-archive-cocoa/55 transition hover:bg-pink-50 hover:text-archive-rose"
            aria-label={`Edit ${entry.title}`}
            title="Edit"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(entry)}
            className="rounded-full p-2 text-archive-cocoa/55 transition hover:bg-red-50 hover:text-red-600"
            aria-label={`Delete ${entry.title}`}
            title="Delete"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
