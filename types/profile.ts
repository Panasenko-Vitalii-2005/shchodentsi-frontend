import type { ReactNode } from 'react';

export type ProfileTab = 'saved' | 'mine';

export type ProfileArticlesState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; onRetry?: () => void }
  | { status: 'empty' }
  | { status: 'ready'; content: ReactNode };

interface ProfilePageContentProps {
  /** Shared AuthorInfo; the API container supplies its data. */
  authorInfo?: ReactNode;
  articles?: Partial<Record<ProfileTab, ProfileArticlesState>>;
}

export type ProfilePageProps = ProfilePageContentProps &
  (
    | {
        activeTab: ProfileTab;
        onTabChange: (tab: ProfileTab) => void;
        initialTab?: never;
      }
    | {
        activeTab?: never;
        initialTab?: ProfileTab;
        onTabChange?: (tab: ProfileTab) => void;
      }
  );
