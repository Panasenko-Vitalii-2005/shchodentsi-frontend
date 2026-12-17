import { notFound } from 'next/navigation';

interface AuthPageProps {
  params: Promise<{ authType: string }>;
}

export default async function AuthPage({ params }: AuthPageProps) {
  const { authType } = await params;

  if (authType !== 'login' && authType !== 'register') {
    notFound();
  }

  return (
    <main>
      <h1>{authType === 'login' ? 'Login' : 'Register'}</h1>
    </main>
  );
}
