import { Link } from 'react-router-dom';
import { Instagram, Music2, Facebook, MessageCircle, Mail } from 'lucide-react';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254700000000';
const INSTAGRAM_HANDLE = import.meta.env.VITE_INSTAGRAM_HANDLE || 'seriusdenim';
const TIKTOK_HANDLE = import.meta.env.VITE_TIKTOK_HANDLE || 'seriusdenim';

export default function Footer() {
  const socials = [
    {
      icon: <MessageCircle size={20} />,
      label: 'WhatsApp',
      href: `https://wa.me/${WHATSAPP_NUMBER}`,
      color: 'hover:text-green-400',
    },
    {
      icon: <Instagram size={20} />,
      label: 'Instagram',
      href: `https://instagram.com/${INSTAGRAM_HANDLE}`,
      color: 'hover:text-pink-400',
    },
    {
      icon: <Music2 size={20} />,
      label: 'TikTok',
      href: `https://tiktok.com/@${TIKTOK_HANDLE}`,
      color: 'hover:text-cyan-400',
    },
    {
      icon: <Facebook size={20} />,
      label: 'Facebook',
      href: 'https://facebook.com/',
      color: 'hover:text-blue-400',
    },
  ];

  return (
    <footer className="bg-black border-t border-white/8 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <span className="font-black text-2xl tracking-[0.15em] text-white">
              SER<span className="text-amber-400">IUS</span>
            </span>
            <p className="mt-3 text-sm text-white/40 leading-relaxed">
              Premium denim wear, crafted for the streets. Quality that speaks before you do.
            </p>
            <div className="flex gap-3 mt-4">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-2 rounded-xl bg-white/5 text-white/50 ${s.color} transition-colors`}
                  aria-label={s.label}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-4">Shop</h4>
            <ul className="space-y-2">
              {['All Products', 'Men', 'Women', 'New Arrivals', 'Sale'].map((item) => (
                <li key={item}>
                  <Link
                    to={`/products?category=${item.toLowerCase()}`}
                    className="text-sm text-white/50 hover:text-amber-400 transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-4">Support</h4>
            <ul className="space-y-2">
              {['Sizing Guide', 'Track Order', 'Returns', 'FAQ', 'Contact Us'].map((item) => (
                <li key={item}>
                  <Link
                    to="/contact"
                    className="text-sm text-white/50 hover:text-amber-400 transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-4">Contact</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-white/50 hover:text-green-400 transition-colors"
                >
                  <MessageCircle size={14} />
                  WhatsApp Us
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@seriusdenim.com"
                  className="flex items-center gap-2 text-sm text-white/50 hover:text-amber-400 transition-colors"
                >
                  <Mail size={14} />
                  hello@seriusdenim.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/30">© {new Date().getFullYear()} SERIUS Denim. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/privacy" className="text-xs text-white/30 hover:text-white/60 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-xs text-white/30 hover:text-white/60 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}