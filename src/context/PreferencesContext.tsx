import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const WISHLIST_STORAGE_KEY = 'highland_timber_wishlist_v1';
export const MAX_COMPARE_ROOMS = 3;

interface PreferencesContextValue {
  wishlistIds: string[];
  compareIds: string[];
  isWishlisted: (roomId: string) => boolean;
  isCompared: (roomId: string) => boolean;
  toggleWishlist: (roomId: string) => boolean;
  toggleCompare: (roomId: string) => 'added' | 'removed' | 'limit';
  clearCompare: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function loadWishlist(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<string[]>(loadWishlist);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  const isWishlisted = (roomId: string) => wishlistIds.includes(roomId);
  const isCompared = (roomId: string) => compareIds.includes(roomId);

  const toggleWishlist = (roomId: string): boolean => {
    const exists = wishlistIds.includes(roomId);
    setWishlistIds((prev) =>
      exists ? prev.filter((id) => id !== roomId) : [...prev, roomId],
    );
    return !exists;
  };

  const toggleCompare = (roomId: string): 'added' | 'removed' | 'limit' => {
    if (compareIds.includes(roomId)) {
      setCompareIds((prev) => prev.filter((id) => id !== roomId));
      return 'removed';
    }
    if (compareIds.length >= MAX_COMPARE_ROOMS) {
      return 'limit';
    }
    setCompareIds((prev) => [...prev, roomId]);
    return 'added';
  };

  const clearCompare = () => setCompareIds([]);

  return (
    <PreferencesContext.Provider
      value={{
        wishlistIds,
        compareIds,
        isWishlisted,
        isCompared,
        toggleWishlist,
        toggleCompare,
        clearCompare,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return ctx;
}
