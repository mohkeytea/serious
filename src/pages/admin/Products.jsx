import { useState, useEffect, useRef } from 'react';
import { Plus, Search, Edit2, Trash2, Package, Upload, X, Check } from 'lucide-react';
import {
  getProducts, createProduct, updateProduct, deleteProduct,
} from '../../services/products';
import { formatPrice, formatDate, generateSKU } from '../../utils/helpers';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';

const EMPTY_FORM = {
  name: '', description: '', price: '', comparePrice: '',
  category: 'men', sizes: [], stock: '', tag: '', featured: false,
  details: [],
};

const CATEGORY_OPTIONS = [
  { value: 'men', label: "Men's" },
  { value: 'women', label: "Women's" },
  { value: 'unisex', label: 'Unisex' },
];

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', '38', '40'];
const TAG_OPTIONS = [
  { value: '', label: 'None' },
  { value: 'new', label: 'New Arrival' },
  { value: 'sale', label: 'On Sale' },
  { value: 'featured', label: 'Featured' },
];

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const fileInputRef = useRef();

  const load = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageFiles([]);
    setImagePreviews([]);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || '',
      description: p.description || '',
      price: p.price || '',
      comparePrice: p.comparePrice || '',
      category: p.category || 'men',
      sizes: p.sizes || [],
      stock: p.stock || '',
      tag: p.tag || '',
      featured: p.featured || false,
      details: p.details || [],
      images: p.images || [],
    });
    setImageFiles([]);
    setImagePreviews(p.images || []);
    setModalOpen(true);
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles((prev) => [...prev, ...files]);
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreviews((prev) => [...prev, ev.target.result]);
      reader.readAsDataURL(f);
    });
  };

  const toggleSize = (size) => {
    setForm((p) => ({
      ...p,
      sizes: p.sizes.includes(size) ? p.sizes.filter((s) => s !== size) : [...p.sizes, size],
    }));
  };

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.name || !form.price) return;
    setSaving(true);
    try {
      const data = {
        ...form,
        price: Number(form.price),
        comparePrice: form.comparePrice ? Number(form.comparePrice) : null,
        stock: Number(form.stock) || 0,
        sku: editing?.sku || generateSKU(form.name),
      };

      if (editing) {
        await updateProduct(editing.id, data, imageFiles);
      } else {
        await createProduct(data, imageFiles);
      }
      await load();
      setModalOpen(false);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    await deleteProduct(id);
    setDeleteConfirm(null);
    await load();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Products</h1>
          <p className="text-sm text-white/40">{products.length} total products</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={16} />
          Add Product
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-900 border border-white/8 text-white placeholder-white/30 focus:outline-none focus:border-amber-400/40 transition-all"
        />
      </div>

      {/* Table */}
      {loading ? (
        <Spinner size="lg" className="py-16" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Package size={40} className="text-white/10 mx-auto mb-3" />
          <p className="text-white/40">No products found</p>
          <Button variant="outline" size="sm" onClick={openCreate} className="mt-4">Add first product</Button>
        </div>
      ) : (
        <div className="bg-zinc-900 border border-white/8 rounded-2xl overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/8">
                  {['Product', 'Category', 'Price', 'Stock', 'Status', 'Added', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-white/30 uppercase tracking-widest">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-12 rounded-lg overflow-hidden bg-zinc-800 shrink-0">
                          <img src={p.images?.[0] || ''} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{p.name}</p>
                          <p className="text-xs text-white/30">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/60 capitalize">{p.category}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-amber-400">{formatPrice(p.price)}</p>
                      {p.comparePrice && <p className="text-xs text-white/30 line-through">{formatPrice(p.comparePrice)}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-bold ${p.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.tag && <Badge variant={p.tag === 'sale' ? 'red' : 'amber'}>{p.tag}</Badge>}
                      {p.featured && <Badge variant="green" className="ml-1">Featured</Badge>}
                    </td>
                    <td className="px-4 py-3 text-xs text-white/30">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => setDeleteConfirm(p.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/50 hover:text-red-400 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-white/5">
            {filtered.map((p) => (
              <div key={p.id} className="flex gap-3 p-4">
                <div className="w-14 h-16 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
                  <img src={p.images?.[0] || ''} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm">{p.name}</p>
                  <p className="text-xs text-amber-400 font-bold">{formatPrice(p.price)}</p>
                  <p className="text-xs text-white/40">Stock: {p.stock}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => openEdit(p)} className="p-2 rounded-lg bg-white/5 text-white/50 hover:text-white transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => setDeleteConfirm(p.id)} className="p-2 rounded-lg bg-white/5 text-red-400/50 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Form Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add New Product'}
        size="lg"
      >
        <div className="space-y-5">
          {/* Images */}
          <div>
            <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3">Product Images</p>
            <div className="flex gap-2 flex-wrap">
              {imagePreviews.map((img, i) => (
                <div key={i} className="relative w-20 h-24 rounded-xl overflow-hidden bg-zinc-800">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => {
                      setImagePreviews((p) => p.filter((_, j) => j !== i));
                      setImageFiles((p) => p.filter((_, j) => j !== i));
                    }}
                    className="absolute top-1 right-1 p-0.5 bg-black/70 rounded-full text-white"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-24 rounded-xl border-2 border-dashed border-white/15 hover:border-amber-400/40 flex flex-col items-center justify-center gap-1 text-white/30 hover:text-white/60 transition-all"
              >
                <Upload size={16} />
                <span className="text-[10px]">Add</span>
              </button>
            </div>
            <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImages} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Product Name *" placeholder="Slim Fit Denim" value={form.name} onChange={set('name')} containerClassName="sm:col-span-2" />
            <Input label="Price (KES) *" type="number" placeholder="2500" value={form.price} onChange={set('price')} />
            <Input label="Compare Price (KES)" type="number" placeholder="3500" value={form.comparePrice} onChange={set('comparePrice')} />
            <Select label="Category" options={CATEGORY_OPTIONS} value={form.category} onChange={set('category')} />
            <Input label="Stock Quantity" type="number" placeholder="50" value={form.stock} onChange={set('stock')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Tag"
              options={TAG_OPTIONS}
              value={form.tag}
              onChange={set('tag')}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest">Featured</label>
              <label className="flex items-center gap-3 mt-2 cursor-pointer">
                <div
                  onClick={() => setForm((p) => ({ ...p, featured: !p.featured }))}
                  className={`w-10 h-6 rounded-full transition-colors relative ${form.featured ? 'bg-amber-400' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.featured ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
                <span className="text-sm text-white/60">{form.featured ? 'Featured' : 'Not featured'}</span>
              </label>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-bold text-white/50 uppercase tracking-widest">Description</label>
            <textarea
              placeholder="Describe the product..."
              value={form.description}
              onChange={set('description')}
              rows={3}
              className="mt-1.5 w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-amber-400/50 resize-none"
            />
          </div>

          {/* Sizes */}
          <div>
            <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-3">Available Sizes</p>
            <div className="flex flex-wrap gap-2">
              {STANDARD_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSize(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${
                    form.sizes.includes(s)
                      ? 'border-amber-400 bg-amber-400/15 text-amber-400'
                      : 'border-white/10 text-white/40 hover:border-white/30 hover:text-white/70'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" size="md" onClick={() => setModalOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button variant="primary" size="md" loading={saving} onClick={handleSave} className="flex-1">
              <Check size={16} />
              {editing ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Product" size="sm">
        <p className="text-white/60 mb-5">Are you sure you want to delete this product? This cannot be undone.</p>
        <div className="flex gap-3">
          <Button variant="secondary" size="md" onClick={() => setDeleteConfirm(null)} className="flex-1">Cancel</Button>
          <Button variant="danger" size="md" onClick={() => handleDelete(deleteConfirm)} className="flex-1">
            <Trash2 size={14} />
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}