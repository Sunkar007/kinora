import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { CommandPalette } from './CommandPalette';

const SearchContext = createContext<{ open: () => void }>({ open: () => {} });

export const useSearchPalette = () => useContext(SearchContext);

/** Owns the palette's open state and the global shortcuts: ⌘K / Ctrl+K and "/". */
export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <SearchContext.Provider value={{ open }}>
      {children}
      <CommandPalette open={isOpen} onClose={() => setOpen(false)} />
    </SearchContext.Provider>
  );
}
