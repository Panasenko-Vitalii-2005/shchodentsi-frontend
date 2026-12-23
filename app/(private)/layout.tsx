import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import AuthGuard from '@/components/AuthGuard/AuthGuard';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <Header />
      {children}
      <Footer />
    </AuthGuard>
  );
}
