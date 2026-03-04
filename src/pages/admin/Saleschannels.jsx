import { useState } from 'react';
import {
  MessageCircle, Instagram, Music2, Facebook, Globe,
  ExternalLink, Copy, Check, Share2, ShoppingBag,
} from 'lucide-react';

const BASE_URL = window.location.origin;
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254700000000';
const IG_HANDLE = import.meta.env.VITE_INSTAGRAM_HANDLE || 'seriusdenim';
const TIKTOK_HANDLE = import.meta.env.VITE_TIKTOK_HANDLE || 'seriusdenim';

const CHANNELS = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: <MessageCircle size={24} />,
    color: 'text-green-400',
    bg: 'bg-green-500/10 border-green-500/20',
    status: 'active',
    description: 'Direct ordering via WhatsApp. Customers can message, browse, and order.',
    link: `https://wa.me/${WHATSAPP_NUMBER}`,
    actions: [
      { label: 'Open WhatsApp Business', href: `https://wa.me/${WHATSAPP_NUMBER}`, external: true },
    ],
    guide: [
      'Set up your WhatsApp Business profile with catalog',
      'Use the floating button on your store — it\'s already connected',
      'Customers can order via WhatsApp from any product page',
      'Orders tagged as "whatsapp" appear in your admin orders',
    ],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: <Instagram size={24} />,
    color: 'text-pink-400',
    bg: 'bg-pink-500/10 border-pink-500/20',
    status: 'setup',
    description: 'Link your bio to the store. Tag products in posts to drive traffic.',
    link: `https://instagram.com/${IG_HANDLE}`,
    actions: [
      { label: 'Open Instagram', href: `https://instagram.com/${IG_HANDLE}`, external: true },
      { label: 'Set Up Instagram Shop', href: 'https://business.instagram.com/shopping', external: true },
    ],
    guide: [
      'Update your bio link to your store URL',
      'Use "Link in bio" in every product post',
      'Tag products in posts with your store link',
      'Share reels of your denims to drive traffic',
    ],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: <Music2 size={24} />,
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10 border-cyan-500/20',
    status: 'setup',
    description: 'Link your TikTok bio to the store. Drive traffic via product showcase videos.',
    link: `https://tiktok.com/@${TIKTOK_HANDLE}`,
    actions: [
      { label: 'Open TikTok', href: `https://tiktok.com/@${TIKTOK_HANDLE}`, external: true },
      { label: 'TikTok Shop Setup', href: 'https://seller.tiktok.com', external: true },
    ],
    guide: [
      'Add your store link to your TikTok bio',
      'Create "try-on" and "styling" videos',
      'Use trending sounds with denim content',
      'Post consistently 3-5 times a week',
    ],
  },
  {
    id: 'facebook',
    name: 'Facebook / Meta',
    icon: <Facebook size={24} />,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    status: 'setup',
    description: 'Facebook Shop and Marketplace integration. Run Meta ads to your store.',
    actions: [
      { label: 'Facebook Business Suite', href: 'https://business.facebook.com', external: true },
      { label: 'Meta Ads Manager', href: 'https://adsmanager.facebook.com', external: true },
    ],
    guide: [
      'Create a Facebook Page for SERIUS Denim',
      'Set up Facebook Shop & link your catalog',
      'Connect Meta Pixel to your store domain',
      'Run targeted ads to Kenyan denim buyers',
    ],
  },
  {
    id: 'website',
    name: 'Web Store',
    icon: <Globe size={24} />,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
    status: 'active',
    description: 'Your primary storefront. All social channels funnel here.',
    link: BASE_URL,
    actions: [
      { label: 'View Store', href: BASE_URL, external: true },
    ],
    guide: [
      'Share your store link across all channels',
      'Use the product share buttons on each product page',
      'Enable SEO metadata for each product',
    ],
  },
];

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/50 hover:text-white transition-all"
    >
      {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
      {copied ? 'Copied!' : 'Copy Link'}
    </button>
  );
}

export default function SalesChannels() {
  const storeUrl = BASE_URL;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Sales Channels</h1>
        <p className="text-sm text-white/40">Manage your multi-channel commerce setup</p>
      </div>

      {/* Store URL */}
      <div className="bg-amber-400/5 border border-amber-400/20 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <Globe size={20} className="text-amber-400 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-white mb-1">Your Store URL</p>
            <p className="text-sm text-white/50 mb-3">Share this across all your social channels</p>
            <div className="flex items-center gap-2 flex-wrap">
              <code className="text-xs text-amber-400 bg-black/30 px-3 py-2 rounded-lg break-all">{storeUrl}</code>
              <CopyButton text={storeUrl} />
            </div>
          </div>
        </div>
      </div>

      {/* Channel Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {CHANNELS.map((ch) => (
          <div key={ch.id} className={`border rounded-2xl p-5 ${ch.bg}`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={ch.color}>{ch.icon}</div>
                <div>
                  <h3 className="font-bold text-white">{ch.name}</h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    ch.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {ch.status === 'active' ? '● Active' : '◌ Setup Required'}
                  </span>
                </div>
              </div>
              {ch.link && <CopyButton text={ch.link} />}
            </div>

            <p className="text-sm text-white/50 mb-4">{ch.description}</p>

            {/* Setup Guide */}
            <div className="mb-4">
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2">Setup Guide</p>
              <ul className="space-y-1.5">
                {ch.guide.map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-white/50">
                    <span className="w-4 h-4 rounded-full bg-white/10 shrink-0 flex items-center justify-center text-[9px] mt-0.5">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              {ch.actions.map((action) => (
                <a
                  key={action.label}
                  href={action.href}
                  target={action.external ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${ch.color} bg-white/5 border-white/10 hover:bg-white/10`}
                >
                  <ExternalLink size={12} />
                  {action.label}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}