import { useAdminDashboard, useAdminOrders, useUpdateDelivery } from '../hooks/useApi.js';
import { ShoppingBag, Users, TrendingUp, Package, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const fmt     = (n) => `₹ ${Number(n ?? 0).toLocaleString('en-IN')}`;
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const STAGES = ['order_placed','order_processed','out_for_delivery','delivered'];
const STATUS_STYLES = {
  placed:          'bg-blue-50 text-blue-700',
  processed:       'bg-amber-50 text-amber-700',
  out_for_delivery:'bg-orange-50 text-orange-700',
  delivered:       'bg-green-50 text-green-700',
  cancelled:       'bg-red-50 text-red-600',
};

export default function AdminDashboardPage() {
  const { data: dash }         = useAdminDashboard();
  const { data: orders = [] }  = useAdminOrders({ limit: 20 });
  const updateDelivery         = useUpdateDelivery();

  const stats = dash?.stats ?? {};

  const STAT_CARDS = [
    { label: 'Total Orders',    value: stats.total_orders    ?? '—', Icon: ShoppingBag, color: 'bg-blue-50 text-[#1a3a6b]' },
    { label: 'Revenue',         value: fmt(stats.revenue),           Icon: TrendingUp,  color: 'bg-green-50 text-green-700' },
    { label: 'Customers',       value: stats.customers       ?? '—', Icon: Users,       color: 'bg-purple-50 text-purple-700' },
    { label: 'Active Products', value: stats.active_products ?? '—', Icon: Package,     color: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Project Dashboard</h1>
        <span className="text-sm text-gray-400">Admin View</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ label, value, Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
              <Icon size={20}/>
            </div>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Manage Orders */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-800">Manage Orders</h2>
          <span className="text-xs text-gray-400">{orders.length} orders</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-5 py-3 text-xs text-gray-500 font-medium">Order ID</th>
                <th className="px-5 py-3 text-xs text-gray-500 font-medium">Customer</th>
                <th className="px-5 py-3 text-xs text-gray-500 font-medium">Date</th>
                <th className="px-5 py-3 text-xs text-gray-500 font-medium">Amount</th>
                <th className="px-5 py-3 text-xs text-gray-500 font-medium">Status</th>
                <th className="px-5 py-3 text-xs text-gray-500 font-medium">Update Stage</th>
                <th className="px-5 py-3 text-xs text-gray-500 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-600">
                    #{order.id.slice(0,8).toUpperCase()}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-gray-800">{order.customer_name}</td>
                  <td className="px-5 py-3.5 text-gray-500">{fmtDate(order.placed_at)}</td>
                  <td className="px-5 py-3.5 font-bold text-[#1a3a6b]">{fmt(order.total)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_STYLES[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {order.status?.replace(/_/g,' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={order.stage ?? ''}
                      onChange={(e) => updateDelivery.mutate({ id: order.id, stage: e.target.value })}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white text-gray-700"
                    >
                      {STAGES.map(s => (
                        <option key={s} value={s}>{s.replace(/_/g,' ')}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    <Link to={`/orders/${order.id}`} className="text-blue-600 hover:text-blue-800">
                      <ChevronRight size={16}/>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && (
            <div className="text-center py-12 text-gray-400">No orders yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
