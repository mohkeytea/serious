import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../../components/store/ProductCard';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import { getProducts } from '../../services/products';

const CATEGORIES = ['All', 'Men', 'Women', 'Unisex'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name', label: 'Name A-Z' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');

  const categoryParam = searchParams.get('category') || 'all';
  const tagParam = searchParams.get('tag');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const results = await getProducts();
        setProducts(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q));
    }

    if (categoryParam !== 'all') {
      list = list.filter((p) => p.category?.toLowerCase() === categoryParam.toLowerCase());
    }

    if (tagParam) {
      list = list.filter((p) => p.tag === tagParam || p.tags?.includes(tagParam));
    }

    switch (sort) {
      case 'price-low': list.sort((a, b) => a.price - b.price); break;
      case 'price-high': list.sort((a, b) => b.price - a.price); break;
      case 'name': list.sort((a, b) => a.name?.localeCompare(b.name)); break;
      default: break; // newest = already sorted by Firestore
    }

    return list;
  }, [products, categoryParam, tagParam, sort, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white">
          {tagParam === 'new' ? 'New Arrivals' : tagParam === 'sale' ? 'Sale' : 'All Denims'}
        </h1>
        <p className="text-white/40 mt-1">{filtered.length} products</p>
      </div>

      {/* Search & Filters Bar */}
      <div className="flex gap-3 mb-6 flex-col sm:flex-row">
        <input
          type="text"
          placeholder="Search denims..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-amber-400/50 transition-all"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-amber-400/50 transition-all"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="bg-zinc-900">{o.label}</option>
          ))}
        </select>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map((cat) => {
          const active = categoryParam === cat.toLowerCase() || (cat === 'All' && categoryParam === 'all');
          return (
            <button
              key={cat}
              onClick={() => {
                const p = new URLSearchParams(searchParams);
                if (cat === 'All') p.delete('category');
                else p.set('category', cat.toLowerCase());
                setSearchParams(p);
              }}
              className={`shrink-0 px-5 py-2 rounded-full text-sm font-medium transition-all ${
                active
                  ? 'bg-amber-400 text-black'
                  : 'bg-white/8 text-white/60 hover:bg-white/15 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}

        {tagParam && (
          <button
            onClick={() => {
              const p = new URLSearchParams(searchParams);
              p.delete('tag');
              setSearchParams(p);
            }}
            className="shrink-0 flex items-center gap-1 px-4 py-2 rounded-full text-sm bg-amber-400/20 text-amber-400 border border-amber-400/30"
          >
            {tagParam} <X size={12} />
          </button>
        )}
      </div>

      {/* Products Grid */}
      {loading ? (
        <Spinner size="lg" className="py-24" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-4xl mb-4">👖</p>
          <p className="text-white font-bold text-lg">No products found</p>
          <p className="text-white/40 text-sm mt-2">Try a different search or category</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}