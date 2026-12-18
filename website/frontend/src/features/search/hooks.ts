import { useCallback, useEffect, useState } from 'react';

export function useDebounced<T>(value: T, delay: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return v;
}

const KEY = 'kinora.recentSearches';

/** The last six searches, kept on this device only. */
export function useRecentSearches() {
  const [items, setItems] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '[]');
    } catch {
      return [];
    }
  });

  const save = (next: string[]) => {
    setItems(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const add = useCallback((term: string) => {
    const t = term.trim();
    if (t.length < 2) return;
    setItems((cur) => {
      const next = [t, ...cur.filter((c) => c.toLowerCase() !== t.toLowerCase())].slice(0, 6);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { items, add, clear: () => save([]) };
}
