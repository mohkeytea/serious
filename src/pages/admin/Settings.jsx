import { useState } from 'react';
import { Save, Store, MessageCircle, Bell } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    storeName: 'SERIUS Denim',
    storeEmail: 'hello@seriusdenim.com',
    whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '',
    instagramHandle: import.meta.env.VITE_INSTAGRAM_HANDLE || '',
    tiktokHandle: import.meta.env.VITE_TIKTOK_HANDLE || '',
    currency: 'KES',
    deliveryFeeStandard: '200',
    deliveryFeeExpress: '500',
    freeDeliveryThreshold: '3000',
  });

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSave = () => {
    // In production, save to Firestore store settings
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black text-white">Settings</h1>
        <p className="text-sm text-white/40">Configure your store</p>
      </div>

      {/* Store Info */}
      <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5 space-y-4">
        <h2 className="font-bold text-white flex items-center gap-2"><Store size={16} className="text-amber-400" /> Store Info</h2>
        <Input label="Store Name" value={form.storeName} onChange={set('storeName')} />
        <Input label="Contact Email" type="email" value={form.storeEmail} onChange={set('storeEmail')} />
        <Input label="Currency" value={form.currency} onChange={set('currency')} hint="ISO currency code (e.g. KES, USD)" />
      </div>

      {/* Social Links */}
      <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5 space-y-4">
        <h2 className="font-bold text-white flex items-center gap-2"><MessageCircle size={16} className="text-amber-400" /> Social Channels</h2>
        <Input label="WhatsApp Number" placeholder="254700000000" value={form.whatsappNumber} onChange={set('whatsappNumber')} hint="Include country code, no + or spaces" />
        <Input label="Instagram Handle" placeholder="seriusdenim" value={form.instagramHandle} onChange={set('instagramHandle')} hint="Without the @" />
        <Input label="TikTok Handle" placeholder="seriusdenim" value={form.tiktokHandle} onChange={set('tiktokHandle')} hint="Without the @" />
      </div>

      {/* Delivery */}
      <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5 space-y-4">
        <h2 className="font-bold text-white flex items-center gap-2"><Bell size={16} className="text-amber-400" /> Delivery Rates</h2>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Standard Delivery (KES)" type="number" value={form.deliveryFeeStandard} onChange={set('deliveryFeeStandard')} />
          <Input label="Express Delivery (KES)" type="number" value={form.deliveryFeeExpress} onChange={set('deliveryFeeExpress')} />
        </div>
        <Input label="Free Delivery Threshold (KES)" type="number" value={form.freeDeliveryThreshold} onChange={set('freeDeliveryThreshold')} hint="Orders above this amount get free delivery" />
      </div>

      {/* Firebase Config Note */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-5">
        <p className="text-sm font-bold text-blue-400 mb-2">🔥 Firebase & Environment Variables</p>
        <p className="text-xs text-white/50 leading-relaxed">
          To connect to Firebase, create a <code className="text-amber-400">.env</code> file in your project root with your Firebase config. 
          See the <code className="text-amber-400">SETUP.md</code> file for full instructions.
        </p>
      </div>

      <Button variant="primary" onClick={handleSave}>
        <Save size={16} />
        {saved ? 'Saved!' : 'Save Settings'}
      </Button>
    </div>
  );
}