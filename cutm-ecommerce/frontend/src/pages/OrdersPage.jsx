import { Link } from 'react-router-dom';
import { useOrders } from '../hooks/useApi.js';
import { Package, ChevronRight } from 'lucide-react';

const fmt = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const STATUS_STYLES = {
  placed:          'bg-blue-50 text-blue-700',
  processed:       'bg-amber-50 text-amber-700',
  out_for_delivery:'bg-orange-50 text-orange-700',
  delivered:       'bg-green-50 text-green-700',
  cancelled:       'bg-red-50 text-red-600',
};

export default function OrdersPage() {
  const { data: orders = [], isLoading } = useOrders();

  if (isLoading) return (
    <div className="flex justify-center py-24">
      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"/>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={56} className="mx-auto text-gray-200 mb-4"/>
          <p className="text-gray-500 mb-4">You haven't placed any orders yet.</p>
          <Link to="/products" className="bg-[#1a3a6b] text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-800 transition-colors">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <Link key={order.id} to={`/orders/${order.id}`}
              className="flex items-center gap-4 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Package size={22} className="text-[#1a3a6b]"/>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-800 text-sm">#{order.id.slice(0,8).toUpperCase()}</p>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLES[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {order.status?.replace(/_/g,' ')}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">{fmtDate(order.placed_at)} · {order.addr_name}, {order.city}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-[#1a3a6b]">{fmt(order.total)}</p>
                <p className="text-xs text-gray-400 capitalize mt-0.5">{order.payment_method?.replace(/_/g,' ')}</p>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-400 flex-shrink-0"/>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
