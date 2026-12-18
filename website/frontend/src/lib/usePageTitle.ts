import { useEffect } from 'react';

/** Sets the browser tab title: "Inception (2010) · Kinora", or just "Kinora" for null. */
export function usePageTitle(title: string | null | undefined) {
  useEffect(() => {
    document.title = title ? `${title} · Kinora` : 'Kinora';
  }, [title]);
}
