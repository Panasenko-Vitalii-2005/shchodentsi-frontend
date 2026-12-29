'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import MessageNoStories from '@/components/MessageNoStories/MessageNoStories';
import { MESSAGE_NO_STORIES } from '@/components/MessageNoStories/messages';
import type { ProfileArticlesState, ProfilePageProps, ProfileTab } from '@/types/profile';
import styles from './ProfilePage.module.css';

export type { ProfileArticlesState, ProfilePageProps, ProfileTab } from '@/types/profile';

const tabs: { value: ProfileTab; label: string }[] = [
  { value: 'saved', label: 'Збережені статті' },
  { value: 'mine', label: 'Мої статті' },
];

function ArticlesPanel({ tab, state }: { tab: ProfileTab; state: ProfileArticlesState }) {
  switch (state.status) {
    case 'ready':
      return state.content;
    case 'empty':
      return <MessageNoStories {...MESSAGE_NO_STORIES[tab]} />;
    case 'loading':
      return (
        <div className={styles.state} role="status">
          <span className={styles.spinner} aria-hidden="true" />
          <p>Завантажуємо статті…</p>
        </div>
      );
    case 'error':
      return (
        <div className={styles.state}>
          <p role="alert">Не вдалося завантажити статті. Спробуйте ще раз.</p>
          {state.onRetry && (
            <button type="button" className={styles.retry} onClick={state.onRetry}>
              Спробувати ще раз
            </button>
          )}
        </div>
      );
    case 'idle':
      return (
        <p className={styles.idle}>
          {tab === 'saved' ? 'Тут будуть ваші збережені статті.' : 'Тут будуть ваші публікації.'}
        </p>
      );
  }
}

export default function ProfilePage({
  authorInfo,
  articles,
  activeTab: controlledTab,
  initialTab = 'saved',
  onTabChange,
}: ProfilePageProps) {
  const [localTab, setLocalTab] = useState<ProfileTab>(initialTab);
  const activeTab = controlledTab ?? localTab;
  const tabRefs = useRef<Partial<Record<ProfileTab, HTMLButtonElement | null>>>({});
  const id = useId();

  function selectTab(tab: ProfileTab) {
    if (tab === activeTab) return;
    if (controlledTab === undefined) setLocalTab(tab);
    onTabChange?.(tab);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, tab: ProfileTab) {
    const index = tabs.findIndex(({ value }) => value === tab);
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIndex].value;
    selectTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1 className={authorInfo ? styles.visuallyHidden : styles.title}>Мій профіль</h1>
        {authorInfo && <div className={styles.author}>{authorInfo}</div>}

        <div className={styles.tabs} role="tablist" aria-label="Статті профілю">
          {tabs.map(({ value, label }) => (
            <button
              key={value}
              ref={(element) => {
                tabRefs.current[value] = element;
              }}
              id={`${id}-${value}-tab`}
              type="button"
              role="tab"
              className={styles.tab}
              aria-selected={activeTab === value}
              aria-controls={`${id}-${value}-panel`}
              tabIndex={activeTab === value ? 0 : -1}
              onClick={() => selectTab(value)}
              onKeyDown={(event) => handleTabKeyDown(event, value)}
            >
              {label}
            </button>
          ))}
        </div>

        {tabs.map(({ value }) => {
          const state = articles?.[value] ?? { status: 'idle' };

          return (
            <section
              key={value}
              id={`${id}-${value}-panel`}
              className={styles.panel}
              role="tabpanel"
              aria-labelledby={`${id}-${value}-tab`}
              aria-busy={state.status === 'loading'}
              hidden={activeTab !== value}
              tabIndex={0}
            >
              {activeTab === value && <ArticlesPanel tab={value} state={state} />}
            </section>
          );
        })}
      </div>
    </main>
  );
}
