import { useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Banknote, ChevronRight, CreditCard, MapPin, ShieldCheck, X } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../data/products.js';

const getSavedAddress = (state) => {
  if (state?.address) return state.address;
  try {
    return JSON.parse(sessionStorage.getItem('altira_selected_address'));
  } catch {
    return null;
  }
};

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPaymentPage() {
  const { user, isAuthenticated, loading } = useAuth();
  const { items, couponCode, clearCart } = useCart();
  const { products, evaluateCoupon, shippingFor } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const address = getSavedAddress(location.state);

  const [method, setMethod] = useState('RAZORPAY'); // 'RAZORPAY' | 'COD'
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [demoModal, setDemoModal] = useState(null); // { razorpayOrderId, amountPaise }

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

  if (!loading && !isAuthenticated) {
    return <Navigate to="/login?redirect=/checkout/address" replace />;
  }

  if (!address) {
    return <Navigate to="/checkout/address" replace />;
  }

  if (lines.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const finalizeOrder = async ({ paymentMethod, razorpayOrderId = null, razorpayPaymentId = null }) => {
    const order = await apiFetch('/orders', {
      method: 'POST',
      body: JSON.stringify({
        addressId: address.id,
        items: lines.map((l) => ({
          productId: l.product.id,
          productName: l.product.name,
          price: l.product.price,
          qty: l.qty,
        })),
        couponCode: result?.valid ? couponCode : null,
        subtotal,
        discount,
        shipping,
        total,
        paymentMethod,
        razorpayOrderId,
        razorpayPaymentId,
      }),
    });
    clearCart();
    sessionStorage.removeItem('altira_selected_address');
    navigate(`/orders/${order.id}`, { replace: true, state: { justPlaced: true } });
  };

  const handleRazorpayFlow = async () => {
    setSubmitting(true);
    setError('');
    try {
      const rzpOrder = await apiFetch('/payments/razorpay/order', {
        method: 'POST',
        body: JSON.stringify({ amount: total }),
      });

      if (rzpOrder.testMode) {
        setDemoModal({
          razorpayOrderId: rzpOrder.razorpayOrderId,
          amountPaise: rzpOrder.amountPaise,
        });
        setSubmitting(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Unable to load Razorpay Checkout. Please check your internet connection.');
        setSubmitting(false);
        return;
      }

      const options = {
        key: rzpOrder.keyId,
        amount: rzpOrder.amountPaise,
        currency: rzpOrder.currency,
        name: 'Altira',
        description: `Order for ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`,
        order_id: rzpOrder.razorpayOrderId,
        prefill: {
          name: address.fullName || user?.name || '',
          email: user?.email || '',
          contact: address.phone || '',
        },
        theme: { color: '#000000' },
        handler: async (response) => {
          try {
            await apiFetch('/payments/razorpay/verify', {
              method: 'POST',
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            await finalizeOrder({
              paymentMethod: 'RAZORPAY',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
            });
          } catch (err) {
            setError(err.message || 'Payment verification failed.');
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setError(resp?.error?.description || 'Payment failed. Please try again.');
        setSubmitting(false);
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Unable to initiate Razorpay payment.');
      setSubmitting(false);
    }
  };

  const handleConfirmDemoPayment = async () => {
    if (!demoModal) return;
    setSubmitting(true);
    setError('');
    try {
      const demoPaymentId = 'pay_demo_' + Date.now();
      await apiFetch('/payments/razorpay/verify', {
        method: 'POST',
        body: JSON.stringify({
          razorpayOrderId: demoModal.razorpayOrderId,
          razorpayPaymentId: demoPaymentId,
          razorpaySignature: 'demo_signature',
        }),
      });
      setDemoModal(null);
      await finalizeOrder({
        paymentMethod: 'RAZORPAY',
        razorpayOrderId: demoModal.razorpayOrderId,
        razorpayPaymentId: demoPaymentId,
      });
    } catch (err) {
      setError(err.message || 'Could not complete test payment.');
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (method === 'RAZORPAY') {
      await handleRazorpayFlow();
      return;
    }

    setSubmitting(true);
    try {
      await finalizeOrder({ paymentMethod: 'COD' });
    } catch (err) {
      setError(err.message || 'Could not place order. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <Link to="/cart">Cart</Link>
        <ChevronRight size={12} />
        <Link to="/checkout/address">Address</Link>
        <ChevronRight size={12} />
        <span className="text-black">Payment</span>
      </nav>

      {/* Checkout Steps */}
      <div className="mt-6 flex items-center gap-4 text-[13px]">
        <Link to="/checkout/address" className="flex items-center gap-2 text-neutral-600 hover:text-black">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-mist text-[12px] font-semibold text-black">1</span>
          Address & Location
        </Link>
        <span className="h-px w-8 bg-neutral-300" />
        <span className="flex items-center gap-2 font-semibold text-black">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-[12px] text-white">2</span>
          Payment
        </span>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <section className="animate-fade-up space-y-6">
          <h1 className="font-serif text-[36px] leading-tight md:text-[42px]">Payment</h1>

          {/* Delivery Address Summary */}
          <div className="flex items-start justify-between gap-4 rounded-md bg-mist p-4">
            <div className="text-[13px]">
              <p className="flex items-center gap-1.5 font-semibold">
                <MapPin size={15} /> Delivering to {address.fullName}
              </p>
              <p className="mt-1 text-neutral-700">
                {address.street}, {address.city}, {address.state} - {address.pincode}
              </p>
              <p className="text-neutral-500">Phone: {address.phone}</p>
            </div>
            <Link to="/checkout/address" className="shrink-0 text-[12px] font-medium underline underline-offset-2">
              Change
            </Link>
          </div>

          {/* Two Payment Options: Online (Razorpay) & Cash on Delivery */}
          <form onSubmit={handleSubmit} className="rounded-md border border-neutral-200 p-6 space-y-4">
            <h2 className="font-serif text-[24px]">Select Payment Method</h2>

            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-md border p-4 transition-colors ${
                  method === 'RAZORPAY' ? 'border-black bg-mist' : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={method === 'RAZORPAY'}
                  onChange={() => setMethod('RAZORPAY')}
                />
                <CreditCard size={20} />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-semibold">Online Payment (Razorpay)</p>
                    <span className="rounded bg-black px-2 py-0.5 text-[10px] font-medium text-white">
                      UPI / Card / Netbanking
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-neutral-600">
                    Pay securely via UPI, Credit/Debit Cards, Wallets, or Netbanking.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-md border p-4 transition-colors ${
                  method === 'COD' ? 'border-black bg-mist' : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={method === 'COD'}
                  onChange={() => setMethod('COD')}
                />
                <Banknote size={20} />
                <div>
                  <p className="text-[14px] font-semibold">Cash on Delivery (COD)</p>
                  <p className="mt-0.5 text-[12px] text-neutral-600">
                    Pay via cash or UPI when your order is delivered at your doorstep.
                  </p>
                </div>
              </label>
            </div>

            {error && (
              <p role="alert" className="rounded-[4px] bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 h-12 w-full rounded-[4px] bg-black text-[14px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
            >
              {submitting
                ? 'Processing...'
                : method === 'COD'
                ? `Place Order (${formatPrice(total)})`
                : `Pay ${formatPrice(total)} with Razorpay`}
            </button>
          </form>
        </section>

        {/* Order Summary */}
        <aside className="h-fit rounded-md border border-neutral-200 p-6 lg:sticky lg:top-[84px]">
          <h2 className="font-serif text-[26px]">Order Summary</h2>
          <ul className="mt-4 divide-y divide-neutral-200 text-[13px]">
            {lines.map(({ product: p, qty }) => (
              <li key={p.id} className="flex justify-between gap-3 py-2.5">
                <span className="text-neutral-700">
                  {p.name} × {qty}
                </span>
                <span className="font-medium">{formatPrice(p.price * qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2.5 border-t border-neutral-200 pt-4 text-[14px]">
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
              <dd>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</dd>
            </div>
            <div className="flex items-end justify-between border-t border-neutral-200 pt-3">
              <dt className="text-[16px] font-semibold">Total</dt>
              <dd className="text-[22px] font-semibold">{formatPrice(total)}</dd>
            </div>
          </dl>

          <p className="mt-5 flex items-center gap-2 text-[12px] text-neutral-600">
            <ShieldCheck size={16} /> 100% secure & encrypted checkout
          </p>
        </aside>
      </div>

      {/* Razorpay Sandbox / Test Mode Modal (shown when razorpay.key-id is not configured) */}
      {demoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-[400px] rounded-md bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  Razorpay Test Checkout
                </p>
                <h3 className="font-serif text-[22px]">Altira Fragrances</h3>
              </div>
              <button
                type="button"
                onClick={() => setDemoModal(null)}
                aria-label="Close"
                className="text-neutral-500 hover:text-black"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-[13px]">
              <p className="flex justify-between">
                <span className="text-neutral-600">Razorpay Order ID:</span>
                <span className="font-mono text-[12px]">{demoModal.razorpayOrderId}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-neutral-600">Amount Payable:</span>
                <span className="text-[16px] font-semibold">{formatPrice(total)}</span>
              </p>
              <p className="rounded-[4px] bg-mist p-2.5 text-[11px] text-neutral-600">
                Running in Razorpay Test Mode because <code>razorpay.key-id</code> is empty in{' '}
                <code>application.properties</code>.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleConfirmDemoPayment}
                disabled={submitting}
                className="h-11 w-full rounded-[4px] bg-black text-[13px] font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
              >
                {submitting ? 'Confirming...' : `Simulate Successful Payment (${formatPrice(total)})`}
              </button>
              <button
                type="button"
                onClick={() => setDemoModal(null)}
                className="h-10 w-full rounded-[4px] border border-neutral-300 text-[13px] font-medium hover:border-black"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
