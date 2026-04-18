import { useCartStore } from '../lib/cartStore.js';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';

const fmt = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;

export default function CartPage() {
  const items     = useCartStore((s) => s.items);
  const updateItem = useCartStore((s) => s.updateItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const navigate  = useNavigate();

  const subtotal    = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping_fee = items.length ? 50 : 0;
  const total       = subtotal + shipping_fee;

  if (!items.length) return (
    <div className="max-w-md mx-auto text-center py-24 px-4">
      <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
      <h2 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
      <p className="text-gray-400 text-sm mb-6">Browse our student-made products and add something you love!</p>
      <Link to="/products" className="inline-block bg-[#1a3a6b] text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-800 transition-colors">
        Browse Products
      </Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Stepper */}
      <div className="flex items-center mb-8 overflow-x-auto pb-2">
        {['Shopping Cart', 'Enter Details', 'Payment'].map((s, i) => (
          <div key={s} className="flex items-center flex-1 min-w-[180px] md:min-w-0">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${i === 0 ? 'bg-[#1a3a6b] text-white' : 'text-gray-400'}`}>
              <span className={`w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-white text-[#1a3a6b]' : 'bg-gray-200'}`}>{i + 1}</span>
              {s}
            </div>
            {i < 2 && <div className="flex-1 h-px bg-gray-200 mx-2 min-w-[16px]" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 items-start shadow-sm hover:shadow-md transition-shadow">
              <img
                src={item.image_url || 'https://placehold.co/80x80?text=Product'}
                alt={item.name}
                className="w-20 h-20 object-cover rounded-xl bg-gray-50 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-800 leading-tight">{item.name}</h3>
                    <p className="text-xs text-blue-600 font-medium mt-0.5">{item.unit_name}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-[#1a3a6b]">{fmt(item.price * item.quantity)}</p>
                    <p className="text-xs text-gray-400">{fmt(item.price)} each</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateItem(item.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-8 text-center font-semibold text-sm text-gray-800">{item.quantity}</span>
                    <button
                      onClick={() => updateItem(item.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm h-fit sticky top-24">
          <h3 className="font-semibold text-gray-800 mb-4 text-lg">Order Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-medium">{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping Fee</span>
              <span className="font-medium">{fmt(shipping_fee)}</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-gray-900 text-base">
              <span>Total</span>
              <span className="text-[#1a3a6b]">{fmt(total)}</span>
            </div>
          </div>
          <button
            onClick={() => navigate('/checkout')}
            className="mt-6 w-full bg-amber-400 hover:bg-amber-300 text-[#1a3a6b] font-bold py-3 rounded-xl transition-colors text-sm shadow"
          >
            Proceed to Checkout →
          </button>
          <Link to="/products" className="mt-3 w-full text-center block border border-gray-200 text-gray-500 py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
