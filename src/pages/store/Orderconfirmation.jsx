import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, MessageCircle, Package, ArrowRight } from 'lucide-react';
import { getOrder } from '../../services/orders';
import { formatPrice, formatDate } from '../../utils/helpers';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254700000000';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const o = await getOrder(id);
        setOrder(o);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  if (loading) return <Spinner size="lg" className="py-32" />;

  const trackMsg = encodeURIComponent(
    `Hi SERIUS! I'd like to track my order: ${order?.orderNumber || id} 📦`
  );

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      {/* Success Icon */}
      <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
        <CheckCircle size={40} className="text-emerald-400" />
      </div>

      <h1 className="text-3xl font-black text-white mb-3">Order Placed! 🔥</h1>
      <p className="text-white/50 mb-8">
        Thank you for shopping with SERIUS Denim. We'll be in touch shortly.
      </p>

      {order && (
        <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5 mb-8 text-left space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-white/40">Order Number</span>
            <span className="font-bold text-amber-400">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/40">Status</span>
            <span className="text-white capitalize">{order.status}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/40">Total</span>
            <span className="font-bold text-white">{formatPrice(order.total)}</span>
          </div>
          {order.createdAt && (
            <div className="flex justify-between text-sm">
              <span className="text-white/40">Placed</span>
              <span className="text-white">{formatDate(order.createdAt)}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${trackMsg}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="secondary" size="full" className="bg-green-500/20! border-green-500/30! text-green-400!">
            <MessageCircle size={16} />
            Track Order on WhatsApp
          </Button>
        </a>

        <Link to="/products">
          <Button variant="primary" size="full">
            Continue Shopping <ArrowRight size={16} />
          </Button>
        </Link>
      </div>
    </div>
  );
}