import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp, ShoppingBag, Package, Users, ArrowUpRight,
  MessageCircle, Instagram, Music2, Facebook, Globe,
} from 'lucide-react';
import { getSalesAnalytics } from '../../services/orders';
import { getProducts } from '../../services/products';
import { formatPrice, formatDate, STATUS_COLORS } from '../../utils/helpers';
import Spinner from '../../components/ui/Spinner';

const StatCard = ({ icon, label, value, sub, color = 'text-amber-400' }) => (
  <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5">
    <div className="flex items-start justify-between mb-4">
      <div className={`p-2.5 rounded-xl bg-white/5 ${color}`}>
        {icon && icon({ size: 20 }) || <icon size={20} />}
      </div>
      <ArrowUpRight size={14} className="text-white/20" />
    </div>
    <p className="text-2xl font-black text-white">{value}</p>
    <p className="text-sm text-white/40 mt-1">{label}</p>
    {sub && <p className="text-xs text-emerald-400 mt-1">{sub}</p>}
  </div>
);

const CHANNEL_ICONS = {
  whatsapp: <MessageCircle size={14} className="text-green-400" />,
  instagram: <Instagram size={14} className="text-pink-400" />,
  tiktok: <Music2 size={14} className="text-cyan-400" />,
  facebook: <Facebook size={14} className="text-blue-400" />,
  website: <Globe size={14} className="text-amber-400" />,
  direct: <Globe size={14} className="text-white/40" />,
};

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [data, products] = await Promise.all([
          getSalesAnalytics(30),
          getProducts({ limit: 100 }),
        ]);
        setAnalytics(data);
        setProductCount(products.length);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner size="lg" className="py-16" />;

  const recentOrders = analytics?.orders?.slice(0, 5) || [];
  const channels = Object.entries(analytics?.channelBreakdown || {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white">Dashboard</h1>
        <p className="text-sm text-white/40 mt-1">Last 30 days overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrendingUp}
          label="Total Revenue"
          value={formatPrice(analytics?.totalRevenue || 0)}
          color="text-amber-400"
        />
        <StatCard
          icon={ShoppingBag}
          label="Total Orders"
          value={analytics?.totalOrders || 0}
          color="text-blue-400"
        />
        <StatCard
          icon={Package}
          label="Products"
          value={productCount}
          color="text-purple-400"
        />
        <StatCard
          icon={Users}
          label="Channels Active"
          value={channels.length}
          color="text-emerald-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-amber-400 hover:text-amber-300 transition-colors">
              View all →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-center text-white/30 text-sm py-8">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center gap-3 p-3 bg-black/30 rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{order.orderNumber}</p>
                    <p className="text-xs text-white/40">{order.customer?.name} · {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-amber-400">{formatPrice(order.total)}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[order.status]}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Channel Breakdown */}
        <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white">Sales Channels</h2>
            <Link to="/admin/channels" className="text-xs text-amber-400 hover:text-amber-300 transition-colors">
              Manage →
            </Link>
          </div>
          {channels.length === 0 ? (
            <p className="text-center text-white/30 text-sm py-8">No channel data yet</p>
          ) : (
            <div className="space-y-4">
              {channels.map(([name, data]) => {
                const pct = analytics.totalRevenue > 0
                  ? Math.round((data.revenue / analytics.totalRevenue) * 100)
                  : 0;
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        {CHANNEL_ICONS[name] || CHANNEL_ICONS.direct}
                        <span className="text-sm text-white capitalize">{name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-white">{data.count} orders</span>
                        <span className="text-xs text-white/40 ml-2">({pct}%)</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}