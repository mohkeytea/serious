import Header from './Header';
import Footer from './Footer';
import WhatsAppButton from '../social/WhatsAppButton';

export default function StoreLayout({ children }) {
  return (
    <div className="min-h-screen bg-black text-white">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}