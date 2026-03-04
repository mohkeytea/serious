import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ShoppingBag, MessageCircle, Star, Minus, Plus, ZoomIn } from 'lucide-react';
import { getProduct } from '../../services/products';
import { useCart } from '../../context/CartContext';
import { formatPrice, buildWhatsAppOrderMessage, getWhatsAppUrl } from '../../utils/helpers';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import SocialShare from '../../components/social/SocialShare';
import Badge from '../../components/ui/Badge';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254700000000';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const p = await getProduct(id);
        setProduct(p);
        if (p.sizes?.length > 0) setSelectedSize(p.sizes[0]);
      } catch {
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!selectedSize) { setSizeError(true); return; }
    setSizeError(false);
    addItem({ id: product.id, name: product.name, price: product.price, size: selectedSize, image: product.images?.[0], quantity });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWhatsAppOrder = () => {
    const item = { id: product.id, name: product.name, price: product.price, size: selectedSize || 'TBD', quantity };
    const msg = buildWhatsAppOrderMessage([item], product.price * quantity, '');
    window.open(getWhatsAppUrl(WHATSAPP_NUMBER, msg), '_blank');
  };

  if (loading) return <Spinner size="lg" className="py-32" />;
  if (!product) return null;

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-white/40 hover:text-white mb-6 transition-colors"
      >
        <ChevronLeft size={16} />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* ─── Images ─── */}
        <div className="space-y-3">
          {/* Main Image */}
          <div className="relative aspect-square sm:aspect-[4/5] bg-zinc-900 rounded-3xl overflow-hidden group">
            <img
              src={product.images?.[selectedImage] || '/placeholder.jpg'}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <button className="absolute bottom-4 right-4 p-2 bg-black/50 rounded-full text-white/70 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn size={16} />
            </button>
            {discount > 0 && (
              <div className="absolute top-4 left-4">
                <Badge variant="red">-{discount}% OFF</Badge>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === i ? 'border-amber-400' : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ─── Product Info ─── */}
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-xs text-amber-400/70 uppercase tracking-widest font-medium mb-2">
              {product.category}
            </p>
            <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-3">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} fill={i < 4 ? 'currentColor' : 'none'} className="text-amber-400" />
                ))}
              </div>
              <span className="text-xs text-white/40">4.0 (24 reviews)</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="text-3xl font-black text-amber-400">{formatPrice(product.price)}</span>
            {product.comparePrice > product.price && (
              <span className="text-lg text-white/30 line-through mb-0.5">{formatPrice(product.comparePrice)}</span>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-white/60 text-sm leading-relaxed">{product.description}</p>
          )}

          {/* Size Selector */}
          {product.sizes?.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold text-white/50 uppercase tracking-widest">
                  Size <span className={selectedSize ? 'text-amber-400' : ''}>{selectedSize ? `— ${selectedSize}` : ''}</span>
                </p>
                <button className="text-xs text-amber-400/70 hover:text-amber-400 underline transition-colors">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => { setSelectedSize(size); setSizeError(false); }}
                    className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                      selectedSize === size
                        ? 'border-amber-400 bg-amber-400/10 text-amber-400'
                        : 'border-white/15 text-white/60 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && (
                <p className="text-xs text-red-400 mt-2">⚠ Please select a size</p>
              )}
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <p className="text-xs font-bold text-white/50 uppercase tracking-widest">Quantity</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center font-bold text-white">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
                className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
              >
                <Plus size={14} />
              </button>
            </div>
            <p className="text-xs text-white/30 ml-auto">
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3">
            <Button
              variant="primary"
              size="full"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="text-base"
            >
              <ShoppingBag size={18} />
              {addedToCart ? '✓ Added to Cart!' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>

            <Button
              variant="secondary"
              size="full"
              onClick={handleWhatsAppOrder}
              className="bg-green-500/20! border-green-500/30! text-green-400! hover:bg-green-500/30! text-base"
            >
              <MessageCircle size={18} />
              Order via WhatsApp
            </Button>
          </div>

          {/* Details */}
          {product.details && (
            <div className="pt-4 border-t border-white/8">
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Product Details</p>
              <ul className="space-y-1.5">
                {product.details.map((d, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-white/60">
                    <span className="w-1 h-1 rounded-full bg-amber-400" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Social Share */}
          <div className="pt-4 border-t border-white/8">
            <SocialShare product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}