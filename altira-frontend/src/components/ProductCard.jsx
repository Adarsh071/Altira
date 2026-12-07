import { Link } from 'react-router-dom';
import { Heart, Minus, Plus } from 'lucide-react';
import PerfumeBottle from './PerfumeBottle.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { formatPrice } from '../data/products.js';

export default function ProductCard({ product }) {
  const { items, addToCart, setQty, MAX_QTY } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const liked = isWishlisted(product.id);

  // how many of this product are already in the cart
  const qty = items.find((i) => i.id === product.id)?.qty ?? 0;

  return (
    <article className="group relative flex h-[283px] flex-col items-center rounded-md bg-mist pb-4 pt-4 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <button
        onClick={() => toggleWishlist(product.id)}
        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
        className="absolute right-4 top-4"
      >
        <Heart
          key={String(liked)}
          size={18}
          fill={liked ? '#dc2626' : 'none'}
          className={liked ? 'animate-pop text-red-600' : ''}
        />
      </button>

      <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`} className="flex h-[130px] items-center justify-center pt-1">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-[124px] w-auto object-contain transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110"
          />
        ) : (
          <PerfumeBottle
            variant={product.variant}
            className="h-[124px] w-auto transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110"
          />
        )}
      </Link>

      <Link to={`/product/${product.id}`} className="mt-4 text-[12px] font-semibold">
        {product.name}
      </Link>
      <p className="mt-1.5 text-[11px] text-neutral-700">{product.type} • {product.size}</p>
      <p className="mt-3 text-[13px] font-semibold">{formatPrice(product.price)}</p>

      {qty === 0 ? (
        <button
          onClick={() => addToCart(product.id)}
          className="mt-2.5 h-[27px] w-[139px] rounded-[4px] bg-black text-[11px] font-medium text-white transition-all duration-300 hover:bg-neutral-800 active:scale-95"
        >
          Add to Cart
        </button>
      ) : (
        <div className="mt-2.5 flex w-full max-w-[200px] animate-fade-in items-center gap-1.5 px-3 [animation-duration:300ms]">
          <div className="flex h-[27px] w-[76px] shrink-0 items-center justify-between rounded-[4px] border border-black bg-white">
            <button
              onClick={() => setQty(product.id, qty - 1)}
              aria-label={`Decrease quantity of ${product.name}`}
              className="flex h-full w-6 items-center justify-center"
            >
              <Minus size={12} />
            </button>
            <span className="text-[12px] font-semibold">{qty}</span>
            <button
              onClick={() => setQty(product.id, qty + 1)}
              disabled={qty >= MAX_QTY}
              aria-label={`Increase quantity of ${product.name}`}
              className="flex h-full w-6 items-center justify-center disabled:opacity-30"
            >
              <Plus size={12} />
            </button>
          </div>
          <Link
            to="/cart"
            className="flex h-[27px] flex-1 items-center justify-center whitespace-nowrap rounded-[4px] bg-black text-[11px] font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Go to Cart
          </Link>
        </div>
      )}
    </article>
  );
}