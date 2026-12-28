import type { Metadata } from 'next';
import ProfileContainer from '@/components/ProfilePage/ProfileContainer';

export const metadata: Metadata = {
  title: 'Мій профіль',
};

export default function ProfileRoute() {
  return <ProfileContainer />;
}
