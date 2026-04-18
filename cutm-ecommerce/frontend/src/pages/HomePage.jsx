import { Link } from 'react-router-dom';
import { useUnits, useProducts } from '../hooks/useApi.js';
import { ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { useAddToCart } from '../hooks/useApi.js';

const fmt = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;

const UNIT_COLORS = {
  metals:    { bg: 'bg-[#1a3a6b]', text: 'text-white' },
  woodworks: { bg: 'bg-amber-500',  text: 'text-white' },
  garments:  { bg: 'bg-teal-600',   text: 'text-white' },
  apparel:   { bg: 'bg-green-700',  text: 'text-white' },
  crafts:    { bg: 'bg-purple-700', text: 'text-white' },
};

export default function HomePage() {
  const { data: units = [] }    = useUnits();
  const { data: products = [] } = useProducts({ limit: 8 });
  const addToCart = useAddToCart();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">

      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-[#1a3a6b] to-[#0f2548] text-white p-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div>
          <p className="text-blue-300 text-sm font-medium mb-2 uppercase tracking-widest">Centurion University</p>
          <h1 className="text-4xl font-bold leading-tight mb-4">Student-Made.<br/>Community-Driven.</h1>
          <p className="text-blue-200 max-w-md">Discover products crafted by students across Centurion University's production units — metals, woodwork, garments, and crafts.</p>
          <Link to="/products" className="mt-6 inline-flex items-center gap-2 bg-amber-400 text-[#1a3a6b] font-bold px-6 py-3 rounded-xl hover:bg-amber-300 transition-colors">
            Shop Now <ArrowRight size={16}/>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 flex-shrink-0">
          {['Almirah','Main Gate','Uniform Set','Ceramic Mug'].map(p => (
            <div key={p} className="bg-white/10 backdrop-blur rounded-xl px-4 py-3 text-sm font-medium text-center border border-white/20">{p}</div>
          ))}
        </div>
      </section>

      {/* Project Dashboard — Units */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold text-gray-800">Project Dashboard</h2>
          <Link to="/units" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">View all <ArrowRight size={14}/></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {units.map(unit => {
            const style = UNIT_COLORS[unit.category] ?? { bg: 'bg-gray-700', text: 'text-white' };
            return (
              <Link key={unit.id} to={`/products?unit_id=${unit.id}`}
                className={`${style.bg} ${style.text} rounded-2xl p-5 flex items-center justify-between gap-3 shadow-md hover:scale-[1.02] transition-transform cursor-pointer`}>
                <div>
                  <h3 className="font-bold text-base leading-tight">{unit.name}</h3>
                  <p className="text-xs opacity-80 mt-1">{unit.description}</p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex-shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold text-gray-800">Featured Products</h2>
          <Link to="/products" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">See all <ArrowRight size={14}/></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map(product => (
            <div key={product.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-shadow group">
              <div className="relative">
                <img src={product.image_url || 'https://placehold.co/300x220?text=Product'}
                  alt={product.name} className="w-full h-44 object-cover bg-gray-50 group-hover:scale-105 transition-transform duration-300" />
                {product.stock < 5 && product.stock > 0 && (
                  <span className="absolute top-2 right-2 bg-amber-400 text-[#1a3a6b] text-[10px] font-bold px-2 py-0.5 rounded-full">Low Stock</span>
                )}
                {product.stock === 0 && (
                  <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Out of Stock</span>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs text-blue-600 font-medium mb-1">{product.unit_name}</p>
                <h3 className="font-semibold text-gray-800 text-sm leading-tight mb-2 line-clamp-2">{product.name}</h3>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-bold text-[#1a3a6b] text-base">{fmt(product.price)}</span>
                  <div className="flex gap-2">
                    <Link to={`/products/${product.id}`}
                      className="text-xs border border-[#1a3a6b] text-[#1a3a6b] px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                      Details
                    </Link>
                    <button
                      disabled={product.stock === 0 || addToCart.isPending}
                      onClick={() => addToCart.mutate({ product_id: product.id, quantity: 1 })}
                      className="text-xs bg-amber-400 text-[#1a3a6b] px-3 py-1.5 rounded-lg font-medium hover:bg-amber-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                      <ShoppingCart size={12}/> Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
