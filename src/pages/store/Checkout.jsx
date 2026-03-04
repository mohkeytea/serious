import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, ShoppingBag, ChevronRight, MapPin, User, Phone } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { createOrder } from '../../services/orders';
import { formatPrice, buildWhatsAppOrderMessage, getWhatsAppUrl } from '../../utils/helpers';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254700000000';

const DELIVERY_OPTIONS = [
  { value: 'standard', label: 'Standard Delivery (2-3 days) — KES 200', cost: 200 },
  { value: 'express', label: 'Express Delivery (Next day) — KES 500', cost: 500 },
  { value: 'pickup', label: 'Pickup (Nairobi CBD) — FREE', cost: 0 },
];

const PAYMENT_OPTIONS = [
  { value: 'mpesa', label: 'M-Pesa' },
  { value: 'whatsapp', label: 'Pay via WhatsApp (COD)' },
  { value: 'card', label: 'Card Payment' },
];

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: profile?.displayName || '',
    phone: profile?.phone || '',
    email: profile?.email || user?.email || '',
    address: '',
    county: '',
    delivery: 'standard',
    payment: 'whatsapp',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  if (items.length === 0) {
    navigate('/products');
    return null;
  }

  const selectedDelivery = DELIVERY_OPTIONS.find((d) => d.value === form.delivery);
  const deliveryCost = selectedDelivery?.cost || 0;
  const grandTotal = total + deliveryCost;

  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name) e.name = 'Name is required';
    if (!form.phone) e.phone = 'Phone is required';
    if (form.delivery !== 'pickup' && !form.address) e.address = 'Address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const order = await createOrder({
        items,
        subtotal: total,
        deliveryCost,
        total: grandTotal,
        customer: { name: form.name, phone: form.phone, email: form.email },
        shipping: { address: form.address, county: form.county, method: form.delivery },
        payment: form.payment,
        notes: form.notes,
        customerId: user?.uid || 'guest',
        channel: 'website',
      });

      if (form.payment === 'whatsapp') {
        const msg = buildWhatsAppOrderMessage(items, grandTotal, form.name);
        window.open(getWhatsAppUrl(WHATSAPP_NUMBER, msg), '_blank');
      }

      clearCart();
      navigate(`/order-confirmation/${order.id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-black text-white mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Form */}
        <div className="lg:col-span-3 space-y-6">
          {/* Customer Info */}
          <div className="bg-zinc-900/60 border border-white/8 rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-white flex items-center gap-2">
              <User size={16} className="text-amber-400" /> Contact Info
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Full Name" placeholder="Jane Doe" value={form.name} onChange={set('name')} error={errors.name} />
              <Input label="Phone Number" placeholder="+254 7XX XXX XXX" value={form.phone} onChange={set('phone')} error={errors.phone} />
            </div>
            <Input label="Email Address" type="email" placeholder="jane@example.com" value={form.email} onChange={set('email')} />
          </div>

          {/* Delivery */}
          <div className="bg-zinc-900/60 border border-white/8 rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-white flex items-center gap-2">
              <MapPin size={16} className="text-amber-400" /> Delivery
            </h2>
            <div className="space-y-2">
              {DELIVERY_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    form.delivery === opt.value
                      ? 'border-amber-400/50 bg-amber-400/5'
                      : 'border-white/8 hover:border-white/20'
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={opt.value}
                    checked={form.delivery === opt.value}
                    onChange={set('delivery')}
                    className="accent-amber-400"
                  />
                  <span className="text-sm text-white">{opt.label}</span>
                </label>
              ))}
            </div>

            {form.delivery !== 'pickup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Delivery Address"
                  placeholder="Street, Estate, Area"
                  value={form.address}
                  onChange={set('address')}
                  error={errors.address}
                  containerClassName="sm:col-span-2"
                />
                <Input label="County" placeholder="Nairobi" value={form.county} onChange={set('county')} />
              </div>
            )}
          </div>

          {/* Payment */}
          <div className="bg-zinc-900/60 border border-white/8 rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-white flex items-center gap-2">
              <Phone size={16} className="text-amber-400" /> Payment Method
            </h2>
            <div className="space-y-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    form.payment === opt.value
                      ? 'border-amber-400/50 bg-amber-400/5'
                      : 'border-white/8 hover:border-white/20'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={opt.value}
                    checked={form.payment === opt.value}
                    onChange={set('payment')}
                    className="accent-amber-400"
                  />
                  <span className="text-sm text-white">{opt.label}</span>
                  {opt.value === 'whatsapp' && (
                    <span className="ml-auto text-xs text-green-400 font-medium">Recommended</span>
                  )}
                </label>
              ))}
            </div>
          </div>

          <Input
            label="Order Notes (Optional)"
            placeholder="Any special instructions..."
            value={form.notes}
            onChange={set('notes')}
          />
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-2">
          <div className="sticky top-24 bg-zinc-900/60 border border-white/8 rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-white flex items-center gap-2">
              <ShoppingBag size={16} className="text-amber-400" />
              Order Summary
            </h2>

            {/* Items */}
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {items.map((item) => (
                <div key={`${item.id}-${item.size}`} className="flex gap-3">
                  <div className="w-12 h-14 rounded-lg overflow-hidden bg-zinc-800 shrink-0">
                    <img src={item.image || '/placeholder.jpg'} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white line-clamp-1">{item.name}</p>
                    <p className="text-xs text-white/40">Size: {item.size} × {item.quantity}</p>
                    <p className="text-xs text-amber-400 font-bold">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/8 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Subtotal</span>
                <span className="text-white">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Delivery</span>
                <span className="text-white">{deliveryCost === 0 ? 'FREE' : formatPrice(deliveryCost)}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-white/8">
                <span className="text-white">Total</span>
                <span className="text-amber-400">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <Button variant="primary" size="full" loading={loading} onClick={handleSubmit}>
              {form.payment === 'whatsapp' ? (
                <><MessageCircle size={16} /> Place & Order on WhatsApp</>
              ) : (
                <>Place Order <ChevronRight size={16} /></>
              )}
            </Button>

            <p className="text-center text-xs text-white/30">
              By placing your order you agree to our Terms & Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}