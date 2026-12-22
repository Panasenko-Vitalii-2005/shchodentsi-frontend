import { notFound } from 'next/navigation';
import RegisterPage from '@/components/RegisterPage/RegisterPage';

interface AuthPageProps {
  params: Promise<{ authType: string }>;
}

export default async function AuthPage({ params }: AuthPageProps) {
  const { authType } = await params;

  if (authType !== 'login' && authType !== 'register') {
    notFound();
  }

  if (authType === 'register') {
    return <RegisterPage />;
  }

  return (
    <main>
      <h1>Login</h1>
    </main>
  );
}
