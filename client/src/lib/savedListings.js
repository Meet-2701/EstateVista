import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'estatevista_saved_listings';
const CHANGE_EVENT = 'estatevista:saved-changed';

export function getSavedListingIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleSavedListingId(listingId) {
  if (!listingId) return [];
  const current = getSavedListingIds();
  const exists = current.includes(listingId);
  const next = exists ? current.filter((id) => id !== listingId) : [...current, listingId];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function useSavedListings() {
  const [savedIds, setSavedIds] = useState(() => getSavedListingIds());

  useEffect(() => {
    const sync = () => setSavedIds(getSavedListingIds());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds]);

  const toggleSaved = useCallback((id) => {
    const updated = toggleSavedListingId(id);
    setSavedIds(updated);
    return updated.includes(id);
  }, []);

  return {
    savedIds,
    savedCount: savedIds.length,
    isSaved,
    toggleSaved,
  };
}
