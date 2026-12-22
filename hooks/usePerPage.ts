'use client';

import { useEffect, useState } from 'react';

interface PerPageConfig {
  mobile: number;
  tablet: number;
  desktop: number;
}

const DESKTOP_QUERY = '(min-width: 1440px)';
const TABLET_QUERY = '(min-width: 768px)';

export function usePerPage({ mobile, tablet, desktop }: PerPageConfig): number | null {
  const [perPage, setPerPage] = useState<number | null>(null);

  useEffect(() => {
    const desktopMql = window.matchMedia(DESKTOP_QUERY);
    const tabletMql = window.matchMedia(TABLET_QUERY);

    const update = () => {
      if (desktopMql.matches) {
        setPerPage(desktop);
      } else if (tabletMql.matches) {
        setPerPage(tablet);
      } else {
        setPerPage(mobile);
      }
    };

    update();
    desktopMql.addEventListener('change', update);
    tabletMql.addEventListener('change', update);

    return () => {
      desktopMql.removeEventListener('change', update);
      tabletMql.removeEventListener('change', update);
    };
  }, [mobile, tablet, desktop]);

  return perPage;
}
