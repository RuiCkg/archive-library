import type { ArchiveEntry, ArchiveKind, ArchiveStatus, CreateEntryRequest } from '@archive/shared';
import { motion } from 'framer-motion';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';

import { EntryCard } from '../features/archive/EntryCard';
import { EntryForm } from '../features/archive/EntryForm';
import { archiveThemes } from '../features/archive/archiveLabels';
import { useEntries, useEntryMutations } from '../features/archive/useEntries';

type ArchivePageProps = {
  kind: ArchiveKind;
};

type FormMode = {
  entry?: ArchiveEntry | null;
} | null;

export function ArchivePage({ kind }: ArchivePageProps) {
  const theme = archiveThemes[kind];
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ArchiveStatus | 'all'>('all');
  const [formMode, setFormMode] = useState<FormMode>(null);
  const entriesQuery = useEntries({
    kind,
    status,
    search,
  });
  const mutations = useEntryMutations();
  const entries = entriesQuery.data ?? [];
  const mutationError =
    mutations.createEntry.error?.message ??
    mutations.updateEntry.error?.message ??
    mutations.deleteEntry.error?.message ??
    null;
  const isSubmitting = mutations.createEntry.isPending || mutations.updateEntry.isPending;

  const ratedEntries = useMemo(() => entries.filter((entry) => entry.rating !== null), [entries]);
  const averageRating = ratedEntries.length
    ? ratedEntries.reduce((sum, entry) => sum + (entry.rating ?? 0), 0) / ratedEntries.length
    : null;

  async function handleSubmit(input: CreateEntryRequest) {
    if (formMode?.entry) {
      await mutations.updateEntry.mutateAsync({
        id: formMode.entry.id,
        input,
      });
    } else {
      await mutations.createEntry.mutateAsync(input);
    }

    setFormMode(null);
  }

  async function handleDelete(entry: ArchiveEntry) {
    const confirmed = window.confirm(`Delete "${entry.title}" from this little archive?`);

    if (confirmed) {
      await mutations.deleteEntry.mutateAsync(entry.id);
    }
  }

  return (
    <section className="min-h-[calc(100vh-73px)]">
      <div className={`border-b border-pink-200/70 bg-gradient-to-br ${theme.gradient}`}>
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[1fr_360px]">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-archive-rose">{theme.eyebrow}</p>
            <h1 className="mt-4 font-display text-5xl leading-tight text-archive-cocoa md:text-7xl">
              {theme.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-archive-cocoa/70">{theme.description}</p>
            <button
              type="button"
              onClick={() => setFormMode({ entry: null })}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-archive-rose px-5 py-3 text-sm font-medium text-white shadow-sm shadow-pink-200 transition hover:bg-pink-600"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {theme.addLabel}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-lg border border-pink-200 bg-white/70 p-5 shadow-sm backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-archive-cocoa/50">Saved</p>
              <p className="mt-2 font-display text-4xl text-archive-cocoa">{entries.length}</p>
            </div>
            <div className="rounded-lg border border-pink-200 bg-white/70 p-5 shadow-sm backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-archive-cocoa/50">Average</p>
              <p className="mt-2 font-display text-4xl text-archive-cocoa">
                {averageRating ? averageRating.toFixed(1) : '-'}
              </p>
            </div>
            <div className="rounded-lg border border-pink-200 bg-white/70 p-5 shadow-sm backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-archive-cocoa/50">Rated</p>
              <p className="mt-2 font-display text-4xl text-archive-cocoa">{ratedEntries.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col gap-4 border-b border-pink-200/70 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 items-center gap-3 rounded-lg border border-pink-200 bg-white/80 px-4 py-3 shadow-sm">
            <Search className="h-4 w-4 text-archive-rose" aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-transparent text-sm text-archive-cocoa outline-none placeholder:text-archive-cocoa/45"
              placeholder="Search this shelf"
            />
          </div>
          <label className="flex items-center gap-3 rounded-lg border border-pink-200 bg-white/80 px-4 py-3 shadow-sm">
            <SlidersHorizontal className="h-4 w-4 text-archive-rose" aria-hidden="true" />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as ArchiveStatus | 'all')}
              className="bg-transparent text-sm text-archive-cocoa outline-none"
            >
              <option value="all">All statuses</option>
              {theme.statuses.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {entriesQuery.isLoading ? (
          <div className="grid gap-5 py-8 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-lg border border-pink-200 bg-white/70"
              />
            ))}
          </div>
        ) : null}

        {entriesQuery.isError ? (
          <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-6">
            <p className="font-display text-2xl text-archive-cocoa">Could not reach the archive</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-archive-cocoa/70">
              The page is ready, but the API could not return entries right now. This matches the
              current local Supabase TLS issue; once the backend can query the database, this view
              will fill itself in.
            </p>
          </div>
        ) : null}

        {!entriesQuery.isLoading && !entriesQuery.isError && entries.length === 0 ? (
          <div className="mt-8 rounded-lg border border-dashed border-pink-200 bg-white/70 p-10 text-center shadow-sm">
            <theme.Icon className={`mx-auto h-12 w-12 ${theme.accent}`} aria-hidden="true" />
            <h2 className="mt-5 font-display text-3xl text-archive-cocoa">{theme.emptyTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-archive-cocoa/65">
              {theme.emptyDescription}
            </p>
            <button
              type="button"
              onClick={() => setFormMode({ entry: null })}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-archive-rose px-5 py-3 text-sm font-medium text-white transition hover:bg-pink-600"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {theme.addLabel}
            </button>
          </div>
        ) : null}

        {entries.length > 0 ? (
          <div className="grid gap-5 py-8 sm:grid-cols-2 lg:grid-cols-4">
            {entries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03, duration: 0.25 }}
              >
                <EntryCard entry={entry} onDelete={handleDelete} onEdit={(item) => setFormMode({ entry: item })} />
              </motion.div>
            ))}
          </div>
        ) : null}
      </div>

      {formMode ? (
        <EntryForm
          entry={formMode.entry}
          error={mutationError}
          isSubmitting={isSubmitting}
          kind={kind}
          onClose={() => setFormMode(null)}
          onSubmit={handleSubmit}
        />
      ) : null}
    </section>
  );
}
