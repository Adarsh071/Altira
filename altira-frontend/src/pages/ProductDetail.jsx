import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Minus, Plus, Heart } from 'lucide-react';
import PerfumeBottle from '../components/PerfumeBottle.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { categories, formatPrice } from '../data/products.js';

export default function ProductDetail() {
  const { id } = useParams();
  const { products } = useStore();
  const product = products.find((p) => p.id === id);
  const { items, addToCart, setQty: setCartQty, MAX_QTY } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [qty, setQty] = useState(1);
  const liked = product ? isWishlisted(product.id) : false;
  const inCartQty = product ? (items.find((i) => i.id === product.id)?.qty ?? 0) : 0;

  useEffect(() => {
    setQty(1);
  }, [id]);

  

  if (!product) {
    return (
      <main className="mx-auto max-w-[1280px] px-8 py-24 text-center">
        <h1 className="font-serif text-4xl">Product not found</h1>
        <Link to="/" className="mt-6 inline-block rounded-[4px] bg-black px-6 py-3 text-sm text-white">
          Back to home
        </Link>
      </main>
    );
  }

  const related = products.filter((p) => p.category === product.category && p.id !== product.id);
  const cat = categories.find((c) => c.id === product.category);

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <Link to={`/category/${product.category}`}>{cat?.name}</Link>
        <ChevronRight size={12} />
        <span className="text-black">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative flex h-[420px] animate-fade-in items-center justify-center rounded-md bg-mist md:h-[560px]">
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute right-5 top-5"
          >
            <Heart
              key={String(liked)}
              size={22}
              fill={liked ? '#dc2626' : 'none'}
              className={liked ? 'animate-pop text-red-600' : ''}
            />
          </button>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="h-[78%] w-auto object-contain animate-float" />
          ) : (
            <PerfumeBottle variant={product.variant} className="h-[78%] w-auto animate-float" />
          )}
        </div>

        <div className="flex animate-fade-up flex-col justify-center">
          <h1 className="font-serif text-[44px] leading-tight">{product.name}</h1>
          <p className="mt-1 text-[14px] text-neutral-600">{product.type} • {product.size}</p>
          <p className="mt-5 text-[26px] font-semibold">{formatPrice(product.price)}</p>
          <p className="text-[12px] text-neutral-500">Inclusive of all taxes. Free shipping on orders above ₹999.</p>

          <h2 className="mt-8 text-[14px] font-semibold">Description</h2>
          <p className="mt-2 max-w-[520px] text-[14px] leading-relaxed text-neutral-700">{product.description}</p>

          <h2 className="mt-8 text-[14px] font-semibold">
            {product.category === 'gift-sets' ? "What's inside" : 'Fragrance notes'}
          </h2>
          <dl className="mt-2 divide-y divide-neutral-200 border-y border-neutral-200 text-[13px]">
            {Object.entries(product.notes).map(([k, v]) => (
              <div key={k} className="flex py-2.5">
                <dt className="w-24 font-medium">{k}</dt>
                <dd className="text-neutral-700">{v}</dd>
              </div>
            ))}
          </dl>

          <dl className="mt-4 grid grid-cols-3 gap-4 text-[13px]">
            {Object.entries(product.details).map(([k, v]) => (
              <div key={k}>
                <dt className="text-neutral-500">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex items-center gap-4">
            {inCartQty === 0 ? (
              <>
                <div className="flex h-[44px] items-center rounded-[4px] border border-neutral-300">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="px-3.5"><Minus size={14} /></button>
                  <span className="w-8 text-center text-[14px] font-medium">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} aria-label="Increase quantity" className="px-3.5"><Plus size={14} /></button>
                </div>
                <button
                  onClick={() => addToCart(product.id, qty)}
                  className="h-[44px] flex-1 rounded-[4px] bg-black text-[14px] font-medium text-white transition-all duration-300 hover:bg-neutral-800 active:scale-95 md:max-w-[260px]"
                >
                  Add to Cart
                </button>
              </>
            ) : (
              <>
                <div className="flex h-[44px] items-center rounded-[4px] border border-black bg-white">
                  <button
                    onClick={() => setCartQty(product.id, inCartQty - 1)}
                    aria-label={`Decrease quantity of ${product.name}`}
                    className="px-3.5"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-[14px] font-semibold">{inCartQty}</span>
                  <button
                    onClick={() => setCartQty(product.id, inCartQty + 1)}
                    disabled={inCartQty >= MAX_QTY}
                    aria-label={`Increase quantity of ${product.name}`}
                    className="px-3.5 disabled:opacity-30"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <Link
                  to="/cart"
                  className="flex h-[44px] flex-1 items-center justify-center rounded-[4px] bg-black text-[14px] font-medium text-white transition-all duration-300 hover:bg-neutral-800 active:scale-95 md:max-w-[260px]"
                >
                  Go to Cart
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="mb-4 font-serif text-[30px]">You May Also Like</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-[17px]">
          {related.slice(0, 3).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </main>
  );
}
