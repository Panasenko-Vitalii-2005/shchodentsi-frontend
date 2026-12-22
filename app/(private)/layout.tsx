import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import RequireAuth from '@/components/RequireAuth/RequireAuth';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <RequireAuth>{children}</RequireAuth>
      <Footer />
    </>
  );
}
