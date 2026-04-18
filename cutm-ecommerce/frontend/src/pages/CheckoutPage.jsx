import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '../lib/cartStore.js';
import { useAddresses, usePlaceOrder } from '../hooks/useApi.js';
import { MapPin, CreditCard, Truck, CheckCircle2, ShoppingBag } from 'lucide-react';

const fmt = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;

const PAYMENT_OPTIONS = [
  { value: 'cash_on_delivery', label: 'Cash on Delivery', icon: '💵' },
  { value: 'upi',              label: 'UPI',              icon: '📱' },
  { value: 'card',             label: 'Credit / Debit Card', icon: '💳' },
  { value: 'net_banking',      label: 'Net Banking',      icon: '🏦' },
];

export default function CheckoutPage() {
  const navigate   = useNavigate();
  const items      = useCartStore((s) => s.items);
  const { data: addresses = [] } = useAddresses();
  const placeOrder = usePlaceOrder();

  const [addressId, setAddressId] = useState('');
  const [payment,   setPayment]   = useState('cash_on_delivery');
  const [success,   setSuccess]   = useState(false);
  const [orderId,   setOrderId]   = useState('');
  const [error,     setError]     = useState('');

  const subtotal    = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping_fee = items.length ? 50 : 0;
  const total       = subtotal + shipping_fee;

  // Auto-select first/default address
  const selectedAddr = addressId || (addresses.length ? addresses.find(a => a.is_default)?.id || addresses[0].id : '');

  if (!items.length && !success) return (
    <div className="max-w-md mx-auto text-center py-24 px-4">
      <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
      <h2 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
      <Link to="/products" className="inline-block bg-[#1a3a6b] text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-800 transition-colors mt-4">
        Browse Products
      </Link>
    </div>
  );

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
        <CheckCircle2 size={48} className="text-green-500" />
      </div>
      <h2 className="text-3xl font-bold text-gray-800 mb-2">Order Placed! 🎉</h2>
      <p className="text-gray-500 mb-1">Thank you for shopping with Centurion University!</p>
      <p className="text-xs text-gray-400 mb-6">Order ID: <span className="font-mono text-gray-600">{orderId}</span></p>
      <div className="flex gap-3 flex-wrap justify-center">
        <Link to="/products" className="bg-amber-400 text-[#1a3a6b] px-6 py-2.5 rounded-xl font-semibold hover:bg-amber-300 transition-colors">
          Continue Shopping
        </Link>
        <Link to="/" className="border border-gray-300 text-gray-600 px-6 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition-colors">
          Go Home
        </Link>
      </div>
    </div>
  );

  const handleSubmit = async () => {
    const addrToUse = addressId || selectedAddr;
    if (!addrToUse) { setError('Please select a delivery address'); return; }
    setError('');
    try {
      const { data } = await placeOrder.mutateAsync({ address_id: addrToUse, payment_method: payment });
      setOrderId(data?.id || 'demo-' + Date.now());
      setSuccess(true);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to place order. Please try again.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Checkout</h1>
      <p className="text-sm text-gray-500 mb-8">{items.reduce((s, i) => s + i.quantity, 0)} items in your cart</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">

          {/* Address */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold">1</div>
              <MapPin size={16} className="text-blue-600" /> Delivery Address
            </h3>
            <div className="space-y-3">
              {addresses.map(addr => (
                <label key={addr.id}
                  className={`flex gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                    (addressId || selectedAddr) === addr.id
                      ? 'border-[#1a3a6b] bg-blue-50 ring-1 ring-[#1a3a6b]/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <input type="radio" name="address" value={addr.id}
                    checked={(addressId || selectedAddr) === addr.id}
                    onChange={() => setAddressId(addr.id)}
                    className="mt-0.5 accent-[#1a3a6b]" />
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-800">{addr.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{addr.street}, {addr.city}, {addr.state} — {addr.pincode}</p>
                  </div>
                  {addr.is_default && (
                    <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full h-fit self-start">Default</span>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-bold">2</div>
              <CreditCard size={16} className="text-blue-600" /> Payment Method
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map(opt => (
                <label key={opt.value}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    payment === opt.value
                      ? 'border-[#1a3a6b] bg-blue-50 ring-1 ring-[#1a3a6b]/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <input type="radio" name="payment" value={opt.value}
                    checked={payment === opt.value}
                    onChange={() => setPayment(opt.value)}
                    className="accent-[#1a3a6b]" />
                  <span className="text-lg">{opt.icon}</span>
                  <span className="text-sm font-medium text-gray-700">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm flex items-center gap-2">
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Truck size={16} className="text-blue-600" /> Order Summary
            </h3>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map(item => (
                <div key={item.id} className="flex gap-3 items-center">
                  <img src={item.image_url} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-gray-50 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 leading-tight truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#1a3a6b] flex-shrink-0">{fmt(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t mt-4 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span>{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span><span>{fmt(shipping_fee)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t">
                <span>Total</span><span className="text-[#1a3a6b]">{fmt(total)}</span>
              </div>
            </div>
          </div>

          <button
            id="place-order-btn"
            onClick={handleSubmit}
            disabled={placeOrder.isPending}
            className="w-full bg-[#1a3a6b] text-white font-bold py-4 rounded-2xl hover:bg-blue-800 transition-colors disabled:opacity-50 text-sm shadow-lg"
          >
            {placeOrder.isPending ? 'Placing Order...' : '🛒 Place Order'}
          </button>

          <Link to="/cart" className="w-full text-center block border border-gray-200 text-gray-500 py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">
            ← Edit Cart
          </Link>
        </div>
      </div>
    </div>
  );
}
