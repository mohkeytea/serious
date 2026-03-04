import { useState, useEffect } from 'react';
import { TrendingUp, ShoppingBag, DollarSign, BarChart2 } from 'lucide-react';
import { getSalesAnalytics } from '../../services/orders';
import { formatPrice, formatDate } from '../../utils/helpers';
import Spinner from '../../components/ui/Spinner';

const PERIODS = [
  { label: '7 Days', value: 7 },
  { label: '30 Days', value: 30 },
  { label: '90 Days', value: 90 },
];

export default function Analytics() {
  const [period, setPeriod] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const result = await getSalesAnalytics(period);
        setData(result);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [period]);

  const avgOrderValue = data?.totalOrders > 0
    ? data.totalRevenue / data.totalOrders
    : 0;

  const channelEntries = Object.entries(data?.channelBreakdown || {}).sort((a, b) => b[1].revenue - a[1].revenue);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Analytics</h1>
          <p className="text-sm text-white/40">Sales performance & insights</p>
        </div>
        <div className="flex gap-1 bg-zinc-900 border border-white/8 rounded-xl p-1">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                period === p.value ? 'bg-amber-400 text-black' : 'text-white/50 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner size="lg" className="py-16" />
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: <DollarSign size={18} />, label: 'Revenue', value: formatPrice(data.totalRevenue), color: 'text-amber-400' },
              { icon: <ShoppingBag size={18} />, label: 'Orders', value: data.totalOrders, color: 'text-blue-400' },
              { icon: <TrendingUp size={18} />, label: 'Avg. Order Value', value: formatPrice(avgOrderValue), color: 'text-emerald-400' },
              { icon: <BarChart2 size={18} />, label: 'Channels', value: channelEntries.length, color: 'text-purple-400' },
            ].map((card) => (
              <div key={card.label} className="bg-zinc-900 border border-white/8 rounded-2xl p-5">
                <div className={`mb-3 ${card.color}`}>{card.icon}</div>
                <p className="text-2xl font-black text-white">{card.value}</p>
                <p className="text-xs text-white/40 mt-1">{card.label}</p>
              </div>
            ))}
          </div>

          {/* Channel Breakdown */}
          <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-5">Revenue by Channel</h2>
            {channelEntries.length === 0 ? (
              <p className="text-center text-white/30 py-8">No data available</p>
            ) : (
              <div className="space-y-4">
                {channelEntries.map(([name, ch]) => {
                  const pct = data.totalRevenue > 0 ? (ch.revenue / data.totalRevenue) * 100 : 0;
                  return (
                    <div key={name}>
                      <div className="flex items-center justify-between mb-1.5 text-sm">
                        <span className="text-white capitalize font-medium">{name}</span>
                        <div className="flex gap-4 text-right">
                          <span className="text-white/40">{ch.count} orders</span>
                          <span className="text-amber-400 font-bold">{formatPrice(ch.revenue)}</span>
                          <span className="text-white/30 w-10">{pct.toFixed(1)}%</span>
                        </div>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-linear-to-r from-amber-500 to-amber-300 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Orders Table */}
          <div className="bg-zinc-900 border border-white/8 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-4">Order History</h2>
            {data.orders.length === 0 ? (
              <p className="text-center text-white/30 py-8">No orders in this period</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/8 text-left">
                      <th className="pb-3 text-xs text-white/30 uppercase tracking-widest">Order #</th>
                      <th className="pb-3 text-xs text-white/30 uppercase tracking-widest">Customer</th>
                      <th className="pb-3 text-xs text-white/30 uppercase tracking-widest">Total</th>
                      <th className="pb-3 text-xs text-white/30 uppercase tracking-widest">Channel</th>
                      <th className="pb-3 text-xs text-white/30 uppercase tracking-widest">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.orders.slice(0, 20).map((o) => (
                      <tr key={o.id} className="hover:bg-white/3">
                        <td className="py-3 text-sm font-bold text-amber-400">{o.orderNumber}</td>
                        <td className="py-3 text-sm text-white">{o.customer?.name}</td>
                        <td className="py-3 text-sm font-bold text-white">{formatPrice(o.total)}</td>
                        <td className="py-3 text-xs text-white/50 capitalize">{o.channel || 'direct'}</td>
                        <td className="py-3 text-xs text-white/30">{formatDate(o.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}