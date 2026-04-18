import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProduct, useAddToCart } from '../hooks/useApi.js';
import { ShoppingCart, ArrowLeft, Package } from 'lucide-react';

const fmt = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;

export default function ProductDetailPage() {
  const { id } = useParams();
  const { data: product, isLoading } = useProduct(id);
  const addToCart = useAddToCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (isLoading) return (
    <div className="flex justify-center py-24">
      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"/>
    </div>
  );
  if (!product) return <div className="text-center py-24 text-gray-400">Product not found</div>;

  const handleAdd = async () => {
    await addToCart.mutateAsync({ product_id: product.id, quantity: qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link to="/products" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft size={14}/> Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="aspect-square rounded-3xl overflow-hidden bg-gray-50 border border-gray-100">
          <img
            src={product.image_url || 'https://placehold.co/500x500?text=Product'}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center space-y-5">
          <div>
            <Link to={`/products?unit_id=${product.unit_id}`}
              className="text-sm text-blue-600 font-medium hover:text-blue-800">{product.unit_name}</Link>
            <h1 className="text-3xl font-bold text-gray-800 mt-1 leading-tight">{product.name}</h1>
          </div>

          <p className="text-3xl font-bold text-[#1a3a6b]">{fmt(product.price)}</p>

          {product.description && (
            <p className="text-gray-600 leading-relaxed text-sm">{product.description}</p>
          )}

          {/* Stock */}
          <div className="flex items-center gap-2">
            <Package size={16} className={product.stock > 0 ? 'text-green-500' : 'text-red-400'}/>
            <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          {/* Quantity + Add */}
          {product.stock > 0 && (
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q-1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors text-lg">−</button>
                <span className="w-12 text-center font-semibold text-gray-800">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q+1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 text-gray-600 transition-colors text-lg">+</button>
              </div>

              <button
                onClick={handleAdd}
                disabled={addToCart.isPending || added}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all ${
                  added
                    ? 'bg-green-500 text-white'
                    : 'bg-amber-400 text-[#1a3a6b] hover:bg-amber-300'
                } disabled:opacity-60`}>
                <ShoppingCart size={16}/>
                {added ? 'Added to Cart!' : 'Add to Cart'}
              </button>
            </div>
          )}

          <Link to="/cart"
            className="text-center border-2 border-[#1a3a6b] text-[#1a3a6b] font-semibold py-3 rounded-xl hover:bg-blue-50 transition-colors text-sm">
            View Cart
          </Link>
        </div>
      </div>
    </div>
  );
}
