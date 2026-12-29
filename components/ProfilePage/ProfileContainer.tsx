'use client';

import { useState } from 'react';
import HabbitsArticles from '@/components/HabbitsArticles/HabbitsArticles';
import { useArticlesList } from '@/hooks/useArticlesList';
import { fetchProfileArticles } from '@/lib/api/profile';
import type { ProfileArticlesState, ProfileTab } from '@/types/profile';
import ProfilePage from './ProfilePage';

export default function ProfileContainer() {
  const [activeTab, setActiveTab] = useState<ProfileTab>('saved');
  const list = useArticlesList({
    queryKey: ['profile-articles', activeTab],
    fetchPage: (page) => fetchProfileArticles(activeTab, page),
  });

  let state: ProfileArticlesState;
  if (list.isLoading) state = { status: 'loading' };
  else if (list.isError) state = { status: 'error' };
  else if (list.isEmpty) state = { status: 'empty' };
  else state = { status: 'ready', content: <HabbitsArticles {...list.listProps} /> };

  return (
    <ProfilePage
      activeTab={activeTab}
      onTabChange={setActiveTab}
      articles={{ [activeTab]: state }}
    />
  );
}
