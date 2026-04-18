import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useProducts, useUnits, useAddToCart } from '../hooks/useApi.js';
import { Search, SlidersHorizontal, ShoppingCart } from 'lucide-react';

const fmt = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const unit_id = searchParams.get('unit_id') || '';

  const { data: units = [] }    = useUnits();
  const { data: products = [], isLoading } = useProducts({
    unit_id: unit_id || undefined,
    search: search || undefined,
  });
  const addToCart = useAddToCart();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-6">

        {/* Sidebar */}
        <aside className="w-full md:w-56 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24">
            <div className="flex items-center gap-2 mb-4">
              <SlidersHorizontal size={16} className="text-gray-500"/>
              <span className="font-semibold text-gray-700 text-sm">Filter by Unit</span>
            </div>
            <div className="space-y-1">
              <button
                onClick={() => setSearchParams({})}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${!unit_id ? 'bg-[#1a3a6b] text-white font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                All Units
              </button>
              {units.map(u => (
                <button key={u.id}
                  onClick={() => setSearchParams({ unit_id: u.id })}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${unit_id === u.id ? 'bg-[#1a3a6b] text-white font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                  {u.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1">
          {/* Search bar */}
          <div className="relative mb-6">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm"
            />
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"/>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-400">No products found</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {products.map(product => (
                <div key={product.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-all group">
                  <div className="relative overflow-hidden">
                    <img
                      src={product.image_url || 'https://placehold.co/300x220?text=Product'}
                      alt={product.name}
                      className="w-full h-48 object-cover bg-gray-50 group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-blue-600 font-medium mb-1">{product.unit_name}</p>
                    <h3 className="font-semibold text-gray-800 leading-tight mb-1 line-clamp-2">{product.name}</h3>
                    {product.description && (
                      <p className="text-xs text-gray-500 line-clamp-2 mb-3">{product.description}</p>
                    )}
                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
                      <span className="font-bold text-[#1a3a6b] text-lg">{fmt(product.price)}</span>
                      <div className="flex gap-2">
                        <Link to={`/products/${product.id}`}
                          className="text-xs border border-gray-300 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
                          Details
                        </Link>
                        <button
                          disabled={product.stock === 0 || addToCart.isPending}
                          onClick={() => addToCart.mutate({ product_id: product.id, quantity: 1 })}
                          className="text-xs bg-amber-400 text-[#1a3a6b] px-3 py-1.5 rounded-lg font-medium hover:bg-amber-300 transition-colors disabled:opacity-50 flex items-center gap-1">
                          <ShoppingCart size={12}/> Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
