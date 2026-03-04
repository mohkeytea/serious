import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Truck, Shield, RefreshCw, MessageCircle } from 'lucide-react';
import ProductCard from '../../components/store/ProductCard';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { getProducts } from '../../services/products';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254700000000';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [feat, fresh] = await Promise.all([
          getProducts({ featured: true, limit: 4 }),
          getProducts({ limit: 8 }),
        ]);
        setFeatured(feat);
        setNewArrivals(fresh);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* ─── Hero ─────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 text-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-linear-to-br from-zinc-950 via-black to-zinc-900" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_40%,rgba(251,191,36,0.08),transparent_60%)]" />
        {/* Grid texture */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(white 1px,transparent 1px),linear-gradient(90deg,white 1px,transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-medium mb-6 animate-pulse">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
            New Collection Dropped
          </div>

          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-white leading-[0.9] mb-6">
            WEAR<br />
            <span className="text-amber-400">THE</span><br />
            STREETS
          </h1>

          <p className="text-lg sm:text-xl text-white/50 mb-8 max-w-xl mx-auto leading-relaxed">
            Premium denim. Built different. Worn by those who move with purpose.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/products">
              <Button variant="primary" size="lg" className="group">
                Shop Now
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi! I'd like to see your denim collection 👖")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary" size="lg" className="gap-2">
                <MessageCircle size={16} />
                Order on WhatsApp
              </Button>
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/20">
          <div className="w-px h-12 bg-linear-to-b from-transparent to-white/20 animate-pulse" />
        </div>
      </section>

      {/* ─── Trust Badges ──────────────────────────────────── */}
      <section className="py-8 border-y border-white/8 bg-zinc-950/50">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Truck size={20} />, title: 'Fast Delivery', desc: 'Kenya-wide shipping' },
            { icon: <Shield size={20} />, title: 'Authentic Quality', desc: '100% premium denim' },
            { icon: <RefreshCw size={20} />, title: 'Easy Returns', desc: '7-day return policy' },
            { icon: <MessageCircle size={20} />, title: 'WhatsApp Support', desc: 'Chat with us anytime' },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3 p-3">
              <div className="text-amber-400">{item.icon}</div>
              <div>
                <p className="text-xs font-bold text-white">{item.title}</p>
                <p className="text-xs text-white/40">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Featured Products ─────────────────────────────── */}
      {(loading || featured.length > 0) && (
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-xs text-amber-400 uppercase tracking-widest font-medium mb-2">Hand-picked</p>
                <h2 className="text-3xl font-black text-white">Featured Drops</h2>
              </div>
              <Link to="/products" className="text-sm text-white/40 hover:text-amber-400 transition-colors flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            {loading ? (
              <Spinner size="lg" className="py-16" />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {featured.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── Categories Banner ─────────────────────────────── */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Men's Collection", cat: 'men', emoji: '👔', color: 'from-blue-900/40 to-black' },
            { label: "Women's Collection", cat: 'women', emoji: '👗', color: 'from-rose-900/40 to-black' },
          ].map((cat) => (
            <Link
              key={cat.cat}
              to={`/products?category=${cat.cat}`}
              className={`group relative h-48 rounded-3xl bg-linear-to-br ${cat.color} border border-white/10 flex items-center p-8 overflow-hidden hover:border-amber-400/30 transition-all`}
            >
              <div className="absolute right-6 text-6xl opacity-20 group-hover:opacity-30 transition-opacity">
                {cat.emoji}
              </div>
              <div>
                <h3 className="text-2xl font-black text-white mb-2">{cat.label}</h3>
                <span className="text-sm text-amber-400 flex items-center gap-1">
                  Shop now <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── New Arrivals ──────────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs text-amber-400 uppercase tracking-widest font-medium mb-2">Just in</p>
              <h2 className="text-3xl font-black text-white">New Arrivals</h2>
            </div>
            <Link to="/products?tag=new" className="text-sm text-white/40 hover:text-amber-400 transition-colors flex items-center gap-1">
              See all <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <Spinner size="lg" className="py-16" />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {newArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ─── Social Proof ──────────────────────────────────── */}
      <section className="py-16 px-4 bg-zinc-950/60 border-y border-white/8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={20} fill="currentColor" className="text-amber-400" />
            ))}
          </div>
          <blockquote className="text-xl sm:text-2xl font-semibold text-white mb-4 leading-relaxed">
            "Finally a denim brand that understands street culture. The quality is insane."
          </blockquote>
          <p className="text-white/40 text-sm">— @denimhead_ke, Instagram</p>
        </div>
      </section>

      {/* ─── WhatsApp CTA ──────────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-linear-to-br from-green-900/20 to-black rounded-3xl border border-green-500/20 p-10">
            <MessageCircle size={40} className="text-green-400 mx-auto mb-4" />
            <h2 className="text-2xl font-black text-white mb-3">Need Help Choosing?</h2>
            <p className="text-white/50 mb-6">
              Chat with us directly on WhatsApp. We'll help you find the perfect fit and style.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi! I need help choosing denims 👖")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary" size="lg" className="bg-green-500/20! border-green-500/30! text-green-400! hover:bg-green-500/30!">
                <MessageCircle size={18} />
                Message Us on WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}