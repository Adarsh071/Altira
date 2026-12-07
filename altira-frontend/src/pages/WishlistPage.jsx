import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, Heart, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import PerfumeBottle from '../components/PerfumeBottle.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../data/products.js';

export default function WishlistPage() {
  const { items: wishlistIds, removeFromWishlist, clearWishlist } = useWishlist();
  const { items: cartItems, addToCart } = useCart();
  const { products } = useStore();

  const savedProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  const suggestions = products.filter((p) => !wishlistIds.includes(p.id)).slice(0, 4);

  const moveToCart = (id) => {
    addToCart(id, 1);
    removeFromWishlist(id);
  };

  const moveAllToCart = () => {
    savedProducts.forEach((p) => addToCart(p.id, 1));
    clearWishlist();
  };

  if (savedProducts.length === 0) {
    return (
      <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-6 md:px-8">
        <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={12} />
          <span className="text-black">Wishlist</span>
        </nav>

        <div className="mt-8 animate-fade-up rounded-md bg-mist px-6 py-16 text-center">
          <Heart size={44} strokeWidth={1.3} className="mx-auto text-neutral-800" />
          <h1 className="mt-4 font-serif text-[34px]">Your wishlist is empty</h1>
          <p className="mx-auto mt-2 max-w-[420px] text-[14px] text-neutral-600">
            Save your favorite fragrances by tapping the heart icon so you can revisit or move them to your bag anytime.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex h-[42px] items-center gap-2 rounded-[4px] bg-black px-8 text-[14px] font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Explore Perfumes <ArrowRight size={15} />
          </Link>
        </div>

        <section className="mt-14">
          <h2 className="mb-4 font-serif text-[30px]">Our Bestsellers</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-[17px]">
            {products.slice(0, 4).map((p, i) => (
              <Reveal key={p.id} delay={i * 100}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <span className="text-black">Wishlist</span>
      </nav>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="font-serif text-[40px] leading-tight md:text-[48px]">
            My Wishlist{' '}
            <span className="text-[18px] text-neutral-500">
              ({savedProducts.length} {savedProducts.length === 1 ? 'item' : 'items'})
            </span>
          </h1>
          <p className="mt-1 text-[13px] text-neutral-600">
            Curated fragrances saved for your collection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={moveAllToCart}
            className="flex h-10 items-center gap-2 rounded-[4px] bg-black px-5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
          >
            <ShoppingBag size={15} /> Move All to Cart
          </button>
          <button
            onClick={clearWishlist}
            className="h-10 rounded-[4px] border border-neutral-300 px-4 text-[13px] font-medium text-neutral-700 transition-colors hover:border-black hover:text-black"
          >
            Clear Wishlist
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {savedProducts.map((p) => {
          const inCart = cartItems.some((c) => c.id === p.id);
          return (
            <article
              key={p.id}
              className="group flex flex-col justify-between rounded-md border border-neutral-200 bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div>
                <div className="relative flex h-[200px] items-center justify-center rounded-md bg-mist">
                  <button
                    onClick={() => removeFromWishlist(p.id)}
                    aria-label={`Remove ${p.name} from wishlist`}
                    title="Remove from wishlist"
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-sm transition-transform hover:scale-110"
                  >
                    <Heart size={16} fill="#dc2626" />
                  </button>
                  <Link to={`/product/${p.id}`} className="flex h-full w-full items-center justify-center">
                    <PerfumeBottle
                      variant={p.variant}
                      className="h-[144px] w-auto transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                </div>

                <div className="mt-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/product/${p.id}`} className="text-[15px] font-semibold hover:underline">
                      {p.name}
                    </Link>
                    <span className="shrink-0 text-[15px] font-semibold">{formatPrice(p.price)}</span>
                  </div>
                  <p className="mt-1 text-[12px] text-neutral-600">
                    {p.type} • {p.size}
                  </p>
                  {p.notes?.Top && (
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-neutral-500">
                      <Sparkles size={12} /> {p.notes.Top}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2">
                {inCart ? (
                  <Link
                    to="/cart"
                    className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[4px] border border-black bg-mist text-[12px] font-medium text-black transition-colors hover:bg-neutral-200"
                  >
                    <Check size={14} /> In Cart • View
                  </Link>
                ) : (
                  <button
                    onClick={() => moveToCart(p.id)}
                    className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-black text-[12px] font-medium text-white transition-colors hover:bg-neutral-800"
                  >
                    <ShoppingBag size={14} /> Move to Cart
                  </button>
                )}
                <button
                  onClick={() => removeFromWishlist(p.id)}
                  aria-label={`Delete ${p.name}`}
                  className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-neutral-300 text-neutral-600 transition-colors hover:border-black hover:text-black"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {suggestions.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 font-serif text-[30px]">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-[17px]">
            {suggestions.map((p, i) => (
              <Reveal key={p.id} delay={i * 100}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
