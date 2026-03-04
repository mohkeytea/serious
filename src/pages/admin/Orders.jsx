import { useState, useEffect } from 'react';
import { Search, Eye, ChevronDown, MessageCircle } from 'lucide-react';
import { getOrders, updateOrderStatus, ORDER_STATUSES } from '../../services/orders';
import { formatPrice, formatDate, STATUS_COLORS } from '../../utils/helpers';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '254700000000';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  ...Object.values(ORDER_STATUSES).map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) })),
];

const UPDATE_STATUS_OPTIONS = Object.values(ORDER_STATUSES).map((s) => ({
  value: s, label: s.charAt(0).toUpperCase() + s.slice(1),
}));

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      try {
        const data = await getOrders(statusFilter ? { status: statusFilter } : {});
        setOrders(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };

    loadOrders();
  }, [statusFilter]);

  const filtered = orders.filter((o) =>
    !search || o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer?.phone?.includes(search)
  );

  const openOrder = (order) => {
    setSelected(order);
    setNewStatus(order.status);
  };

  const handleUpdateStatus = async () => {
    if (!newStatus || newStatus === selected.status) return;
    setUpdating(true);
    try {
      await updateOrderStatus(selected.id, newStatus);
      setLoading(true);
      try {
        const data = await getOrders(statusFilter ? { status: statusFilter } : {});
        setOrders(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
      setSelected((p) => ({ ...p, status: newStatus }));
    } catch (err) { console.error(err); }
    finally { setUpdating(false); }
  };

  const notifyOnWhatsApp = (order) => {
    const msg = encodeURIComponent(
      `Hi ${order.customer?.name}! 👋\n\nYour SERIUS Denim order *${order.orderNumber}* has been updated.\n\nStatus: *${order.status?.toUpperCase()}*\n\nThank you for shopping with us! 👖`
    );
    window.open(`https://wa.me/${order.customer?.phone?.replace(/\D/g, '')}?text=${msg}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Orders</h1>
        <p className="text-sm text-white/40">{orders.length} total orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            placeholder="Search by order #, name, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-900 border border-white/8 text-white placeholder-white/30 focus:outline-none focus:border-amber-400/40"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-xl bg-zinc-900 border border-white/8 text-white focus:outline-none focus:border-amber-400/40"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} className="bg-zinc-900">{o.label}</option>
          ))}
        </select>
      </div>

      {/* Orders List */}
      {loading ? (
        <Spinner size="lg" className="py-16" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/30">No orders found</div>
      ) : (
        <div className="bg-zinc-900 border border-white/8 rounded-2xl overflow-hidden">
          {/* Desktop */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/8">
                  {['Order', 'Customer', 'Items', 'Total', 'Channel', 'Status', 'Date', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-white/30 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3 text-sm font-bold text-amber-400">{order.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-white">{order.customer?.name}</p>
                      <p className="text-xs text-white/40">{order.customer?.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/60">{order.items?.length} item(s)</td>
                    <td className="px-4 py-3 text-sm font-bold text-white">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3 text-xs text-white/50 capitalize">{order.channel || 'direct'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-white/30">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => openOrder(order)} className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors">
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <div className="md:hidden divide-y divide-white/5">
            {filtered.map((order) => (
              <button key={order.id} onClick={() => openOrder(order)} className="w-full flex items-center gap-3 p-4 hover:bg-white/3 transition-colors text-left">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-amber-400">{order.orderNumber}</p>
                  <p className="text-sm text-white">{order.customer?.name}</p>
                  <p className="text-xs text-white/40">{formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{formatPrice(order.total)}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selected && (
        <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Order ${selected.orderNumber}`} size="lg">
          <div className="space-y-5">
            {/* Customer */}
            <div className="bg-black/30 rounded-xl p-4 space-y-2">
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Customer</p>
              <p className="text-white font-semibold">{selected.customer?.name}</p>
              <p className="text-white/60 text-sm">{selected.customer?.phone}</p>
              <p className="text-white/60 text-sm">{selected.customer?.email}</p>
              {selected.shipping?.address && (
                <p className="text-white/50 text-xs">📍 {selected.shipping?.address}, {selected.shipping?.county}</p>
              )}
            </div>

            {/* Items */}
            <div>
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Items</p>
              <div className="space-y-2">
                {selected.items?.map((item, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-black/30 rounded-xl">
                    <div className="w-12 h-14 rounded-lg bg-zinc-800 overflow-hidden">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{item.name}</p>
                      <p className="text-xs text-white/40">Size: {item.size} × {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold text-amber-400">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="flex justify-between text-lg font-black">
              <span className="text-white/60">Total</span>
              <span className="text-amber-400">{formatPrice(selected.total)}</span>
            </div>

            {/* Status Update */}
            <div className="bg-black/30 rounded-xl p-4 space-y-3">
              <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Update Status</p>
              <div className="flex gap-3">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-amber-400/50"
                >
                  {UPDATE_STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value} className="bg-zinc-900">{o.label}</option>
                  ))}
                </select>
                <Button variant="primary" size="md" loading={updating} onClick={handleUpdateStatus}>
                  Update
                </Button>
              </div>
            </div>

            {/* WhatsApp Notify */}
            <Button
              variant="secondary"
              size="full"
              onClick={() => notifyOnWhatsApp(selected)}
              className="bg-green-500/20! border-green-500/30! text-green-400! hover:bg-green-500/30!"
            >
              <MessageCircle size={16} />
              Notify Customer via WhatsApp
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}