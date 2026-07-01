import type { ArchiveKind, ArchiveStatus, CreateEntryRequest, UpdateEntryRequest } from '@archive/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../auth/AuthContext';
import { createEntry, deleteEntry, getEntries, updateEntry } from './entryApi';

type UseEntriesOptions = {
  kind?: ArchiveKind;
  status?: ArchiveStatus | 'all';
  search?: string;
  limit?: number;
};

export function entriesQueryKey(options: UseEntriesOptions = {}) {
  return ['entries', options] as const;
}

export function useEntries(options: UseEntriesOptions = {}) {
  const { token } = useAuth();
  const normalizedOptions = {
    ...options,
    status: options.status === 'all' ? undefined : options.status,
  };

  return useQuery({
    queryKey: entriesQueryKey(normalizedOptions),
    queryFn: async () => {
      if (!token) {
        throw new Error('You need to be logged in.');
      }

      const response = await getEntries(token, normalizedOptions);
      return response.data.entries;
    },
    enabled: Boolean(token),
  });
}

export function useEntryMutations() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const invalidateEntries = async () => {
    await queryClient.invalidateQueries({ queryKey: ['entries'] });
  };

  return {
    createEntry: useMutation({
      mutationFn: async (input: CreateEntryRequest) => {
        if (!token) {
          throw new Error('You need to be logged in.');
        }

        const response = await createEntry(token, input);
        return response.data.entry;
      },
      onSuccess: invalidateEntries,
    }),
    updateEntry: useMutation({
      mutationFn: async ({ id, input }: { id: string; input: UpdateEntryRequest }) => {
        if (!token) {
          throw new Error('You need to be logged in.');
        }

        const response = await updateEntry(token, id, input);
        return response.data.entry;
      },
      onSuccess: invalidateEntries,
    }),
    deleteEntry: useMutation({
      mutationFn: async (id: string) => {
        if (!token) {
          throw new Error('You need to be logged in.');
        }

        await deleteEntry(token, id);
      },
      onSuccess: invalidateEntries,
    }),
  };
}
