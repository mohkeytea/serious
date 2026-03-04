import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, MessageCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice, buildWhatsAppOrderMessage, getWhatsAppUrl } from '../../utils/helpers';
import Button from '../ui/Button';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254700000000';

export default function CartDrawer({ isOpen, onClose }) {
  const { items, total, removeItem, updateQty, itemCount } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleWhatsAppOrder = () => {
    const message = buildWhatsAppOrderMessage(items, total, '');
    window.open(getWhatsAppUrl(WHATSAPP_NUMBER, message), '_blank');
  };

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] bg-zinc-900 border-l border-white/8 z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/8">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-amber-400" />
            <h2 className="font-bold text-white">Cart</h2>
            {itemCount > 0 && (
              <span className="px-2 py-0.5 bg-amber-400/20 text-amber-400 text-xs font-bold rounded-full">
                {itemCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <ShoppingBag size={48} className="text-white/10" />
              <div>
                <p className="text-white font-medium">Your cart is empty</p>
                <p className="text-sm text-white/40 mt-1">Add some fire denim to get started</p>
              </div>
              <Button variant="outline" size="md" onClick={onClose}>
                Continue Shopping
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.id}-${item.size}`}
                className="flex gap-3 p-3 bg-black/30 rounded-2xl border border-white/5"
              >
                {/* Image */}
                <div className="w-20 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-zinc-800">
                  <img
                    src={item.image || '/placeholder.jpg'}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm line-clamp-2">{item.name}</p>
                  <p className="text-xs text-white/40 mt-0.5">Size: {item.size}</p>
                  <p className="text-amber-400 font-bold text-sm mt-1">{formatPrice(item.price)}</p>

                  {/* Qty Controls */}
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQty(item.id, item.size, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(item.id, item.size, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    >
                      <Plus size={12} />
                    </button>

                    <button
                      onClick={() => removeItem(item.id, item.size)}
                      className="ml-auto p-1.5 rounded-lg hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 border-t border-white/8 space-y-3">
            {/* Total */}
            <div className="flex items-center justify-between py-2">
              <span className="text-white/60 font-medium">Total</span>
              <span className="text-xl font-black text-amber-400">{formatPrice(total)}</span>
            </div>

            {/* WhatsApp CTA */}
            <Button
              variant="secondary"
              size="full"
              onClick={handleWhatsAppOrder}
              className="flex items-center justify-center gap-2 !bg-green-500/20 !border-green-500/30 !text-green-400 hover:!bg-green-500/30"
            >
              <MessageCircle size={16} />
              Order via WhatsApp
            </Button>

            {/* Checkout */}
            <Button variant="primary" size="full" onClick={handleCheckout}>
              Checkout — {formatPrice(total)}
            </Button>

            <p className="text-center text-xs text-white/30">
              Free delivery on orders over KES 3,000
            </p>
          </div>
        )}
      </div>
    </>
  );
}