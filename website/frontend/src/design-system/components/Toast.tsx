import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import styles from './Toast.module.css';

interface ToastItem {
  id: number;
  message: string;
  /** Toasts with the same key replace each other instead of stacking (for example repeated rating changes). */
  key?: string;
  action?: { label: string; onClick: () => void };
}

const ToastContext = createContext<(t: Omit<ToastItem, 'id'>) => void>(() => {});

export const useToast = () => useContext(ToastContext);

/** Short confirmations with an optional action (for example "Undo"). Announced politely. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);

  const show = useCallback((t: Omit<ToastItem, 'id'>) => {
    const id = next.current++;
    setItems((cur) => [...cur.filter((i) => !t.key || i.key !== t.key).slice(-2), { ...t, id }]);
    window.setTimeout(() => setItems((cur) => cur.filter((i) => i.id !== id)), 5000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={styles.region} role="status" aria-live="polite">
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.div
              key={t.key ?? t.id}
              className={styles.toast}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
              transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <span>{t.message}</span>
              {t.action && (
                <button
                  className={styles.action}
                  onClick={() => {
                    t.action!.onClick();
                    setItems((cur) => cur.filter((i) => i.id !== t.id));
                  }}
                >
                  {t.action.label}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
