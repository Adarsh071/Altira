import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import PerfumeBottle from '../components/PerfumeBottle.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../data/products.js';

export default function CartPage() {
  const { items, setQty, removeItem, clearCart, couponCode, setCoupon, MAX_QTY } = useCart();
  const {
    products,
    coupons,
    deliveryFee: DELIVERY_FEE,
    freeShippingMin: FREE_SHIPPING_MIN,
    evaluateCoupon,
    shippingFor,
  } = useStore();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [msg, setMsg] = useState(null); // { type: 'error' | 'success', text }

  const lines = useMemo(
    () =>
      items
        .map((i) => ({ ...i, product: products.find((p) => p.id === i.id) }))
        .filter((l) => l.product),
    [items, products]
  );

  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const itemCount = lines.reduce((n, l) => n + l.qty, 0);

  const result = couponCode ? evaluateCoupon(couponCode, subtotal) : null;
  const discount = result?.valid ? result.discount : 0;
  const freeShipCoupon = Boolean(result?.valid && result.freeShip);
  const shipping = shippingFor(subtotal, freeShipCoupon);
  const total = subtotal - discount + shipping;

  const remaining = Math.max(0, FREE_SHIPPING_MIN - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_MIN) * 100);

  // If the cart changes and the coupon no longer qualifies, remove it and tell the user.
  useEffect(() => {
    if (couponCode && result && !result.valid) {
      setCoupon(null);
      setMsg({ type: 'error', text: `${couponCode} was removed. ${result.error}` });
    }
  }, [couponCode, subtotal]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (raw) => {
    const code = (raw ?? input).trim().toUpperCase();
    if (!code) {
      setMsg({ type: 'error', text: 'Please enter a coupon code.' });
      return;
    }
    const r = evaluateCoupon(code, subtotal);
    if (!r.valid) {
      setMsg({ type: 'error', text: r.error });
      return;
    }
    setCoupon(code);
    setInput('');
    setMsg({ type: 'success', text: `${code} applied successfully.` });
  };

  const removeCoupon = () => {
    setCoupon(null);
    setMsg(null);
  };

  /* ---------------- Empty cart ---------------- */
  if (lines.length === 0) {
    return (
      <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-6 md:px-8">
        <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={12} />
          <span className="text-black">Cart</span>
        </nav>

        <div className="mt-8 animate-fade-up rounded-md bg-mist px-6 py-16 text-center">
          <ShoppingBag size={44} strokeWidth={1.3} className="mx-auto" />
          <h1 className="mt-4 font-serif text-[34px]">Your cart is empty</h1>
          <p className="mt-2 text-[14px] text-neutral-600">Looks like you haven't added any fragrance yet.</p>
          <Link
            to="/shop"
            className="mt-6 inline-flex h-[42px] items-center rounded-[4px] bg-black px-8 text-[14px] font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Start Shopping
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

  const suggestions = products.filter((p) => !items.some((i) => i.id === p.id)).slice(0, 4);

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <span className="text-black">Cart</span>
      </nav>

      <div className="mt-5 flex items-end justify-between animate-fade-up">
        <h1 className="font-serif text-[40px] leading-tight md:text-[48px]">
          Shopping Cart <span className="text-[18px] text-neutral-500">({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
        </h1>
        <button onClick={clearCart} className="mb-2 text-[13px] underline underline-offset-2">
          Clear cart
        </button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* ---------------- Items ---------------- */}
        <section>
          {/* free delivery progress */}
          <div className="rounded-md bg-mist px-5 py-4">
            <div className="flex items-center gap-2 text-[13px]">
              <Truck size={18} />
              {remaining > 0 ? (
                <p>
                  Add <span className="font-semibold">{formatPrice(remaining)}</span> more to get{' '}
                  <span className="font-semibold">free delivery</span>
                </p>
              ) : (
                <p className="font-medium">You've unlocked free delivery!</p>
              )}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-300">
              <div className="h-full rounded-full bg-black transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <ul className="mt-2 divide-y divide-neutral-200">
            {lines.map(({ product: p, qty }) => (
              <li key={p.id} className="flex gap-4 py-5">
                <Link
                  to={`/product/${p.id}`}
                  className="flex h-[110px] w-[110px] shrink-0 items-center justify-center rounded-md bg-mist"
                >
                  <PerfumeBottle variant={p.variant} className="h-[84px] w-auto" />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to={`/product/${p.id}`} className="text-[15px] font-semibold hover:underline">
                        {p.name}
                      </Link>
                      <p className="mt-0.5 text-[12px] text-neutral-600">{p.type} • {p.size}</p>
                      <p className="mt-1 text-[12px] text-neutral-500">{formatPrice(p.price)} each</p>
                    </div>
                    <p className="text-[15px] font-semibold">{formatPrice(p.price * qty)}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex h-9 items-center rounded-[4px] border border-neutral-300">
                      <button
                        onClick={() => setQty(p.id, qty - 1)}
                        aria-label={`Decrease quantity of ${p.name}`}
                        className="px-3"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-[13px] font-medium">{qty}</span>
                      <button
                        onClick={() => setQty(p.id, qty + 1)}
                        disabled={qty >= MAX_QTY}
                        aria-label={`Increase quantity of ${p.name}`}
                        className="px-3 disabled:opacity-30"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(p.id)}
                      className="flex items-center gap-1.5 text-[12px] text-neutral-600 transition-colors hover:text-black"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <Link to="/shop" className="mt-2 inline-flex items-center gap-2 text-[13px] font-medium underline underline-offset-2">
            ← Continue shopping
          </Link>
        </section>

        {/* ---------------- Order summary ---------------- */}
        <aside className="h-fit rounded-md border border-neutral-200 p-6 lg:sticky lg:top-[84px]">
          <h2 className="font-serif text-[26px]">Order Summary</h2>

          {/* coupon */}
          <div className="mt-5 border-b border-neutral-200 pb-5">
            <p className="flex items-center gap-2 text-[13px] font-semibold">
              <Tag size={15} /> Have a coupon?
            </p>

            {couponCode && result?.valid ? (
              <div className="mt-3 flex items-center justify-between rounded-[4px] bg-mist px-3 py-2.5 text-[13px]">
                <span className="flex items-center gap-2">
                  <Check size={15} />
                  <span className="font-semibold">{couponCode}</span> applied
                </span>
                <button onClick={removeCoupon} aria-label="Remove coupon" className="text-neutral-600 hover:text-black">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    apply();
                  }}
                  className="mt-3 flex gap-2"
                >
                  <input
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value.toUpperCase());
                      setMsg(null);
                    }}
                    placeholder="Enter coupon code"
                    aria-label="Coupon code"
                    className="h-10 min-w-0 flex-1 rounded-[4px] border border-neutral-300 px-3 text-[13px] uppercase outline-none focus:border-black"
                  />
                  <button className="h-10 rounded-[4px] bg-black px-5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800">
                    Apply
                  </button>
                </form>

                <ul className="mt-3 space-y-2">
                  {Object.entries(coupons).map(([code, c]) => (
                    <li key={code} className="flex items-center justify-between gap-3 rounded-[4px] border border-dashed border-neutral-300 px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold tracking-wide">{code}</p>
                        <p className="text-[11px] text-neutral-600">{c.label}</p>
                      </div>
                      <button onClick={() => apply(code)} className="shrink-0 text-[12px] font-medium underline underline-offset-2">
                        Apply
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {msg && (
              <p role="status" className={`mt-2 text-[12px] ${msg.type === 'error' ? 'text-red-600' : 'text-neutral-700'}`}>
                {msg.text}
              </p>
            )}
          </div>

          {/* price breakdown */}
          <dl className="mt-5 space-y-3 text-[14px]">
            <div className="flex justify-between">
              <dt className="text-neutral-700">Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-neutral-700">Coupon discount ({couponCode})</dt>
                <dd className="font-medium">− {formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-neutral-700">Delivery charge</dt>
              <dd className={shipping === 0 ? 'font-medium' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</dd>
            </div>
            {shipping > 0 && (
              <p className="text-[12px] text-neutral-500">
                Delivery is {formatPrice(DELIVERY_FEE)} for orders below {formatPrice(FREE_SHIPPING_MIN)}.
              </p>
            )}
            <div className="flex items-end justify-between border-t border-neutral-200 pt-4">
              <dt className="text-[16px] font-semibold">Total</dt>
              <dd className="text-[22px] font-semibold">{formatPrice(total)}</dd>
            </div>
            <p className="text-right text-[11px] text-neutral-500">Inclusive of all taxes</p>
          </dl>

          {discount > 0 && (
            <p className="mt-4 rounded-[4px] bg-mist px-3 py-2 text-center text-[13px] font-medium">
              You're saving {formatPrice(discount)} on this order
            </p>
          )}

          <button
            onClick={() => navigate(isAuthenticated ? '/checkout/address' : '/login?redirect=/checkout/address')}
            className="mt-5 h-12 w-full rounded-[4px] bg-black text-[14px] font-medium text-white transition-all duration-300 hover:bg-neutral-800 active:scale-[0.98]"
          >
            Proceed to Checkout
          </button>

          <div className="mt-5 grid grid-cols-2 gap-3 text-[12px] text-neutral-600">
            <p className="flex items-center gap-2"><ShieldCheck size={16} /> Secure payments</p>
            <p className="flex items-center gap-2"><RotateCcw size={16} /> Easy 7-day returns</p>
          </div>
        </aside>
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