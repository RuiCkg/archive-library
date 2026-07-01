import type { ArchiveKind, ArchiveStatus } from '@archive/shared';
import { BookOpen, Clapperboard, MonitorPlay, type LucideIcon } from 'lucide-react';

export type ArchiveTheme = {
  kind: ArchiveKind;
  title: string;
  eyebrow: string;
  description: string;
  addLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  Icon: LucideIcon;
  gradient: string;
  accent: string;
  statuses: Array<{ label: string; value: ArchiveStatus }>;
};

export const archiveThemes: Record<ArchiveKind, ArchiveTheme> = {
  movie: {
    kind: 'movie',
    title: 'Movie Nights',
    eyebrow: 'Tiny theater',
    description: 'A velvet-lit place for the films you watched together, loved, or saved for later.',
    addLabel: 'Add movie',
    emptyTitle: 'No movie memories yet',
    emptyDescription: 'Start with a favorite film, a date-night pick, or the one you keep quoting.',
    Icon: Clapperboard,
    gradient: 'from-pink-100 via-rose-50 to-orange-50',
    accent: 'text-archive-rose',
    statuses: [
      { label: 'Watched', value: 'watched' },
      { label: 'Plan to Watch', value: 'plan_to_watch' },
    ],
  },
  tv: {
    kind: 'tv',
    title: 'Cozy Shows',
    eyebrow: 'Streaming room',
    description: 'Keep track of slow-burn comfort shows, shared obsessions, and unfinished seasons.',
    addLabel: 'Add show',
    emptyTitle: 'No shows on the sofa yet',
    emptyDescription: 'Add the series you are watching now or the one that became part of your routine.',
    Icon: MonitorPlay,
    gradient: 'from-amber-100 via-pink-50 to-violet-100',
    accent: 'text-archive-amber',
    statuses: [
      { label: 'Watching', value: 'watching' },
      { label: 'Completed', value: 'completed' },
      { label: 'Dropped', value: 'dropped' },
    ],
  },
  book: {
    kind: 'book',
    title: 'Little Library',
    eyebrow: 'Bookshelf',
    description: 'A warm shelf for finished pages, quiet thoughts, and stories worth returning to.',
    addLabel: 'Add book',
    emptyTitle: 'The shelf is waiting',
    emptyDescription: 'Add a finished book, a current read, or something you want to read together.',
    Icon: BookOpen,
    gradient: 'from-emerald-100 via-teal-50 to-pink-50',
    accent: 'text-archive-forest',
    statuses: [
      { label: 'Reading', value: 'reading' },
      { label: 'Finished', value: 'finished' },
      { label: 'Want to Read', value: 'want_to_read' },
    ],
  },
};

export function formatStatus(status: ArchiveStatus) {
  return status
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatDate(value: string | null) {
  if (!value) {
    return 'Not dated yet';
  }

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}
