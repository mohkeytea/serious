import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, Eye } from 'lucide-react';
import { formatPrice } from '../../utils/helpers';
import { useCart } from '../../context/CartContext';
import Badge from '../ui/Badge';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const { id, name, price, comparePrice, images, sizes, stock, tag, category } = product;
  const mainImage = images?.[0] || '/placeholder.jpg';
  const hoverImage = images?.[1] || mainImage;
  const inStock = stock > 0;
  const discount = comparePrice ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    const defaultSize = sizes?.[0] || 'M';
    addItem({ id, name, price, size: defaultSize, image: mainImage });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <Link to={`/products/${id}`} className="group block">
      <div className="relative bg-zinc-900 rounded-2xl overflow-hidden border border-white/5 hover:border-amber-400/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)]">
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-zinc-800">
          <img
            src={mainImage}
            alt={name}
            className="w-full h-full object-cover transition-all duration-500 group-hover:opacity-0 group-hover:scale-105"
            loading="lazy"
          />
          <img
            src={hoverImage}
            alt={name}
            className="absolute inset-0 w-full h-full object-cover opacity-0 scale-105 transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
            loading="lazy"
          />

          {/* Overlay Actions */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {tag === 'new' && <Badge variant="amber">NEW</Badge>}
            {tag === 'sale' && discount > 0 && <Badge variant="red">-{discount}%</Badge>}
            {!inStock && <Badge variant="default">SOLD OUT</Badge>}
          </div>

          {/* Wishlist */}
          <button
            onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted); }}
            className="absolute top-3 right-3 p-2 rounded-full bg-black/50 backdrop-blur-sm text-white/70 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
          >
            <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} className={wishlisted ? 'text-red-400' : ''} />
          </button>

          {/* Quick View on mobile */}
          <Link
            to={`/products/${id}`}
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-3 left-3 p-2 rounded-full bg-white/10 backdrop-blur-sm text-white transition-all opacity-0 group-hover:opacity-100 hover:bg-white/20"
          >
            <Eye size={16} />
          </Link>

          {/* Quick Add */}
          <button
            onClick={handleQuickAdd}
            disabled={!inStock}
            className={`
              absolute bottom-3 right-3 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold
              transition-all duration-300 opacity-0 group-hover:opacity-100
              ${inStock
                ? addedToCart
                  ? 'bg-emerald-500 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 text-black'
                : 'bg-white/10 text-white/40 cursor-not-allowed'
              }
            `}
          >
            <ShoppingBag size={12} />
            {addedToCart ? 'Added!' : inStock ? 'Quick Add' : 'Sold Out'}
          </button>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">{category}</p>
          <h3 className="text-sm font-bold text-white mb-2 line-clamp-1">{name}</h3>

          {/* Sizes */}
          {sizes?.length > 0 && (
            <div className="flex gap-1 mb-3 flex-wrap">
              {sizes.slice(0, 5).map((s) => (
                <span key={s} className="text-[9px] px-2 py-0.5 rounded border border-white/10 text-white/40">
                  {s}
                </span>
              ))}
              {sizes.length > 5 && (
                <span className="text-[9px] text-white/30">+{sizes.length - 5}</span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-amber-400">{formatPrice(price)}</span>
            {comparePrice && comparePrice > price && (
              <span className="text-xs text-white/30 line-through">{formatPrice(comparePrice)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}