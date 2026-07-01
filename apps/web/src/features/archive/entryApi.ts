import type {
  CreateEntryRequest,
  EntryDetailResponse,
  EntryListResponse,
  UpdateEntryRequest,
} from '@archive/shared';

import { apiRequest } from '../../lib/api';

type EntryQuery = {
  kind?: string;
  status?: string;
  search?: string;
  limit?: number;
};

function toSearchParams(query: EntryQuery) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params.set(key, String(value));
    }
  });

  const search = params.toString();
  return search ? `?${search}` : '';
}

export function getEntries(token: string, query: EntryQuery = {}) {
  return apiRequest<EntryListResponse>(`/entries${toSearchParams(query)}`, {
    token,
  });
}

export function getEntry(token: string, id: string) {
  return apiRequest<EntryDetailResponse>(`/entries/${id}`, {
    token,
  });
}

export function createEntry(token: string, input: CreateEntryRequest) {
  return apiRequest<EntryDetailResponse>('/entries', {
    method: 'POST',
    token,
    body: JSON.stringify(input),
  });
}

export function updateEntry(token: string, id: string, input: UpdateEntryRequest) {
  return apiRequest<EntryDetailResponse>(`/entries/${id}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(input),
  });
}

export function deleteEntry(token: string, id: string) {
  return apiRequest<void>(`/entries/${id}`, {
    method: 'DELETE',
    token,
  });
}
