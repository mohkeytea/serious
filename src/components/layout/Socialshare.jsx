import { Share2, MessageCircle, Instagram, Music2, Facebook, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { getSocialShareUrls } from '../../utils/helpers';

export default function SocialShare({ product }) {
  const [copied, setCopied] = useState(false);
  const baseUrl = window.location.origin;
  const urls = getSocialShareUrls(product, baseUrl);
  const productUrl = `${baseUrl}/products/${product.id}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(productUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const socials = [
    { icon: <MessageCircle size={16} />, label: 'WhatsApp', href: urls.whatsapp, color: 'bg-green-500/20 text-green-400 hover:bg-green-500/30' },
    { icon: <Instagram size={16} />, label: 'Instagram', href: null, color: 'bg-pink-500/20 text-pink-400 hover:bg-pink-500/30', note: 'Open IG' },
    { icon: <Music2 size={16} />, label: 'TikTok', href: null, color: 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30', note: 'Open TikTok' },
    { icon: <Facebook size={16} />, label: 'Facebook', href: urls.facebook, color: 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30' },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm text-white/50">
        <Share2 size={14} />
        <span>Share this product</span>
      </div>
      <div className="flex gap-2 flex-wrap">
        {socials.map((s) => (
          s.href ? (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${s.color}`}
            >
              {s.icon}
              {s.label}
            </a>
          ) : (
            <button
              key={s.label}
              onClick={() => window.open(s.href || '#', '_blank')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${s.color}`}
            >
              {s.icon}
              {s.label}
            </button>
          )
        ))}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/10 text-white/60 hover:bg-white/20 transition-all"
        >
          {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
          {copied ? 'Copied!' : 'Copy Link'}
        </button>
      </div>
    </div>
  );
}