import { useParams, Link } from 'react-router-dom';
import { useOrder, useCancelOrder } from '../hooks/useApi.js';
import { CheckCircle2, Clock, Truck, Package, MapPin, Phone } from 'lucide-react';

const fmt = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

const STAGES = [
  { key: 'order_placed',      label: 'Order Placed',     Icon: Package },
  { key: 'order_processed',   label: 'Order Processed',  Icon: Clock },
  { key: 'out_for_delivery',  label: 'Out for Delivery', Icon: Truck },
  { key: 'delivered',         label: 'Delivered',        Icon: CheckCircle2 },
];

const STAGE_IDX = { order_placed: 0, order_processed: 1, out_for_delivery: 2, delivered: 3 };

export default function OrderDetailPage() {
  const { id } = useParams();
  const { data: order, isLoading } = useOrder(id);
  const cancel = useCancelOrder();

  if (isLoading) return (
    <div className="flex justify-center py-24">
      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"/>
    </div>
  );
  if (!order) return <div className="text-center py-24 text-gray-400">Order not found</div>;

  const currentIdx = STAGE_IDX[order.delivery_stage] ?? 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Customer Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track and manage your order</p>
        </div>
        <Link to="/orders" className="text-sm text-blue-600 hover:text-blue-800">← All Orders</Link>
      </div>

      {/* Order Summary Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Order ID</p>
            <p className="font-semibold text-gray-800">#{order.id.slice(0,8).toUpperCase()}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Placed On</p>
            <p className="font-semibold text-gray-800">{fmtDate(order.placed_at)}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Total</p>
            <p className="font-bold text-[#1a3a6b] text-lg">{fmt(order.total)}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Payment</p>
            <p className="font-semibold text-gray-800 capitalize">{order.payment_method?.replace(/_/g, ' ')}</p>
          </div>
        </div>
      </div>

      {/* Delivery Address + Map Placeholder */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row gap-6">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <MapPin size={16} className="text-blue-600"/> Delivery Address
          </h3>
          <p className="font-medium text-gray-800">{order.addr_name}</p>
          <p className="text-sm text-gray-600 mt-1">{order.street}, {order.city}, {order.state} - {order.pincode}</p>
        </div>
        <div className="w-full md:w-44 h-28 bg-blue-50 rounded-xl border border-blue-100 flex items-center justify-center text-xs text-blue-400 font-medium flex-shrink-0">
          📍 {order.city}
        </div>
      </div>

      {/* Delivery Tracker */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-6">Delivery Items</h3>
        <div className="relative flex items-center justify-between mb-8">
          {/* Progress bar */}
          <div className="absolute left-0 right-0 top-5 h-1 bg-gray-100 rounded-full -z-0">
            <div
              className="h-full bg-[#1a3a6b] rounded-full transition-all duration-700"
              style={{ width: `${(currentIdx / (STAGES.length - 1)) * 100}%` }}
            />
          </div>
          {STAGES.map(({ key, label, Icon }, idx) => {
            const done    = idx <= currentIdx;
            const current = idx === currentIdx;
            return (
              <div key={key} className="flex flex-col items-center gap-2 z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  done ? 'bg-[#1a3a6b] text-white' : 'bg-white border-2 border-gray-200 text-gray-300'
                } ${current ? 'ring-4 ring-blue-100' : ''}`}>
                  <Icon size={18}/>
                </div>
                <p className={`text-xs font-medium text-center max-w-[72px] leading-tight ${
                  current ? 'text-[#1a3a6b] font-bold' : done ? 'text-gray-600' : 'text-gray-300'
                }`}>{label}</p>
                {idx === 0 && (
                  <p className="text-[10px] text-gray-400">{fmtDate(order.placed_at)}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Order Items */}
        <div className="space-y-3 mt-4">
          {(order.items ?? []).map(item => (
            <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
              <img src={item.image_url || 'https://placehold.co/56x56?text=P'}
                alt={item.name} className="w-14 h-14 object-cover rounded-lg bg-white flex-shrink-0"/>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-800 truncate">{item.name}</p>
                <p className="text-xs text-gray-500">{item.unit_name}</p>
                <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</p>
              </div>
              <p className="font-bold text-[#1a3a6b]">{fmt(item.unit_price * item.quantity)}</p>
            </div>
          ))}
        </div>

        {order.delivery_stage !== 'delivered' && (
          <p className="text-sm text-gray-500 mt-4">
            <span className="font-medium text-gray-700">Estimated Delivery: </span>
            {fmtDate(new Date(new Date(order.placed_at).getTime() + 2 * 86400000))} — Your order is {order.delivery_stage?.replace(/_/g,' ')}.
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Link to="/contact"
          className="flex-1 flex items-center justify-center gap-2 border-2 border-[#1a3a6b] text-[#1a3a6b] font-semibold py-3 rounded-xl hover:bg-blue-50 transition-colors text-sm">
          <Phone size={16}/> Contact Support
        </Link>
        {order.status !== 'cancelled' && order.status !== 'delivered' && (
          <button
            onClick={() => { if (confirm('Cancel this order?')) cancel.mutate(order.id); }}
            disabled={cancel.isPending}
            className="flex-1 flex items-center justify-center gap-2 bg-red-500 text-white font-semibold py-3 rounded-xl hover:bg-red-600 transition-colors text-sm disabled:opacity-50">
            Cancel Order
          </button>
        )}
      </div>
    </div>
  );
}
