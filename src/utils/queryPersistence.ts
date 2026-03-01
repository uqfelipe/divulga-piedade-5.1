/**
 * Persistent cache for React Query data.
 * Stores serialized query results in localStorage so the app
 * can render instantly on subsequent visits (no white screen).
 */

import { logger } from './logger';

const CACHE_PREFIX = 'rq-cache:';
const MAX_CACHE_AGE = 30 * 60 * 1000; // 30 minutes
const MAX_ENTRIES = 30;

interface CacheEntry<T = unknown> {
  data: T;
  timestamp: number;
}

/** Save query data to localStorage */
export function persistQueryData<T>(key: string, data: T): void {
  try {
    const entry: CacheEntry<T> = { data, timestamp: Date.now() };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
    pruneOldEntries();
  } catch (e) {
    logger.error('Failed to persist query cache:', e);
  }
}

/** Retrieve cached query data from localStorage (returns undefined if expired) */
export function getPersistedQueryData<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return undefined;

    const entry: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() - entry.timestamp > MAX_CACHE_AGE) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return undefined;
    }

    return entry.data;
  } catch {
    return undefined;
  }
}

/** Remove oldest entries when we exceed MAX_ENTRIES */
function pruneOldEntries(): void {
  try {
    const entries: { key: string; timestamp: number }[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(CACHE_PREFIX)) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const { timestamp } = JSON.parse(raw);
            entries.push({ key, timestamp });
          }
        } catch {
          localStorage.removeItem(key!);
        }
      }
    }

    if (entries.length > MAX_ENTRIES) {
      entries.sort((a, b) => a.timestamp - b.timestamp);
      const toRemove = entries.slice(0, entries.length - MAX_ENTRIES);
      toRemove.forEach(e => localStorage.removeItem(e.key));
    }
  } catch {
    // Fail silently
  }
}
