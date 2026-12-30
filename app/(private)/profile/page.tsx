import type { Metadata } from 'next';
import ProfilePage from '@/components/ProfilePage/ProfilePage';

export const metadata: Metadata = {
  title: 'Мій профіль',
};

export default function ProfileRoute() {
  return <ProfilePage />;
}
