'use client';

import { useEffect, useState } from 'react';

interface PerPageConfig {
  mobile: number;
  tablet: number;
  desktop: number;
}

export function usePerPage({ mobile, tablet, desktop }: PerPageConfig): number | null {
  const [perPage, setPerPage] = useState<number | null>(null);

  useEffect(() => {
    if (window.matchMedia('(min-width: 1440px)').matches) {
      setPerPage(desktop);
    } else if (window.matchMedia('(min-width: 768px)').matches) {
      setPerPage(tablet);
    } else {
      setPerPage(mobile);
    }
  }, [mobile, tablet, desktop]);

  return perPage;
}
