import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  FileText,
  MapPin,
  Package,
  Printer,
  Truck,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPrice } from '../data/products.js';

const DELIVERY_STEPS = [
  { key: 'PROCESSING', label: 'Processing', desc: 'Order confirmed & being packed', icon: Package },
  { key: 'SHIPPED', label: 'Shipped', desc: 'Handed over to courier partner', icon: Truck },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Arriving at your doorstep soon', icon: MapPin },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Package delivered', icon: CheckCircle2 },
];

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Need to change delivery address',
  'Found a better price elsewhere',
  'Expected delivery time is too long',
  'Other',
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const justPlaced = Boolean(location.state?.justPlaced);

  const [order, setOrder] = useState(null);
  const [userOrderNumber, setUserOrderNumber] = useState(location.state?.userOrderNumber || null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  const [showCancelBox, setShowCancelBox] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    setFetching(true);
    Promise.all([
      apiFetch(`/orders/${id}`),
      apiFetch('/orders').catch(() => []),
    ])
      .then(([data, allOrders]) => {
        if (cancelled) return;
        setOrder(data);
        if (Array.isArray(allOrders) && allOrders.length > 0) {
          const idx = allOrders.findIndex((o) => String(o.id) === String(data.id));
          if (idx !== -1) {
            setUserOrderNumber(allOrders.length - idx);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Order not found.');
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, isAuthenticated]);

  if (!loading && !isAuthenticated) {
    return <Navigate to={`/login?redirect=/orders/${id}`} replace />;
  }

  const handleCancelOrder = async () => {
    setCancelling(true);
    setError('');
    try {
      const updated = await apiFetch(`/orders/${id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: cancelReason }),
      });
      setOrder(updated);
      setShowCancelBox(false);
    } catch (err) {
      setError(err.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (fetching) {
    return (
      <main className="mx-auto max-w-[1280px] px-5 py-16 md:px-8">
        <p className="text-[14px] text-neutral-600">Loading order details...</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-[1280px] px-5 py-16 text-center md:px-8">
        <h1 className="font-serif text-[34px]">Order not found</h1>
        <p className="mt-2 text-[14px] text-neutral-600">{error}</p>
        <Link to="/account" className="mt-6 inline-flex h-10 items-center rounded-[4px] bg-black px-6 text-[13px] text-white">
          Back to My Account
        </Link>
      </main>
    );
  }

  const isCancelled = order.orderStatus === 'CANCELLED';
  const canCancel = order.orderStatus === 'PROCESSING' || order.orderStatus === 'CONFIRMED';
  const activeStepIndex = Math.max(
    0,
    DELIVERY_STEPS.findIndex((s) => s.key === order.orderStatus)
  );
  const placedDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : '';

  const displayOrderNo = userOrderNumber ?? order.id;

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-6 md:px-8 print:p-0">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600 print:hidden" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <Link to="/account">My Account</Link>
        <ChevronRight size={12} />
        <span className="text-black">Order #{displayOrderNo}</span>
      </nav>

      {justPlaced && !isCancelled && (
        <div className="mt-5 flex items-center gap-3 rounded-md bg-mist p-4 text-[14px] print:hidden">
          <CheckCircle2 size={22} className="shrink-0 text-green-700" />
          <div>
            <p className="font-semibold">Payment & Order Confirmed!</p>
            <p className="text-[12px] text-neutral-600">
              Your order #{displayOrderNo} has been placed. You can track delivery, view your invoice, or cancel below.
            </p>
          </div>
        </div>
      )}

      {/* Header + Actions */}
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 pb-5 print:hidden">
        <div>
          <h1 className="font-serif text-[34px] leading-tight md:text-[40px]">
            Order #{displayOrderNo}
          </h1>
          <p className="mt-1 text-[13px] text-neutral-600">
            Invoice: <span className="font-medium text-black">{order.invoiceNumber || `INV-ALT-${order.id}`}</span> • Placed on {placedDate}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-10 items-center gap-2 rounded-[4px] border border-black px-4 text-[13px] font-medium transition-colors hover:bg-black hover:text-white"
          >
            <Printer size={15} /> Print / Download Invoice
          </button>
          {canCancel && !showCancelBox && (
            <button
              type="button"
              onClick={() => setShowCancelBox(true)}
              className="flex h-10 items-center gap-2 rounded-[4px] border border-red-600 px-4 text-[13px] font-medium text-red-600 transition-colors hover:bg-red-600 hover:text-white"
            >
              <XCircle size={15} /> Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Cancel Order Confirmation Box */}
      {showCancelBox && canCancel && (
        <div className="mt-5 rounded-md border border-red-200 bg-red-50/60 p-5 print:hidden">
          <h2 className="text-[15px] font-semibold text-red-900">Cancel Order #{order.id}</h2>
          <p className="mt-1 text-[13px] text-red-800">
            Select a reason for cancellation. If paid online, your refund will be initiated automatically.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="h-10 rounded-[4px] border border-neutral-300 bg-white px-3 text-[13px] outline-none focus:border-black"
            >
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleCancelOrder}
              disabled={cancelling}
              className="h-10 rounded-[4px] bg-red-600 px-5 text-[13px] font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
            <button
              type="button"
              onClick={() => setShowCancelBox(false)}
              className="h-10 rounded-[4px] border border-neutral-300 bg-white px-4 text-[13px]"
            >
              Keep Order
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-[4px] bg-red-50 px-3 py-2 text-[13px] text-red-700">
          {error}
        </p>
      )}

      {/* Delivery Status Tracker */}
      <section className="mt-6 rounded-md border border-neutral-200 p-6 print:hidden">
        <h2 className="font-serif text-[24px]">Delivery Updates</h2>

        {isCancelled ? (
          <div className="mt-4 flex items-start gap-3 rounded-md bg-red-50 p-4 text-red-800">
            <XCircle size={22} className="mt-0.5 shrink-0" />
            <div className="text-[13px]">
              <p className="font-semibold">Order Cancelled</p>
              <p className="mt-0.5">Reason: {order.cancellationReason || 'Cancelled by customer'}</p>
              {order.cancelledAt && (
                <p className="mt-0.5 text-[12px]">
                  Cancelled on {new Date(order.cancelledAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              )}
              {order.paymentStatus === 'REFUND_INITIATED' && (
                <p className="mt-1 font-medium">Refund has been initiated to your original payment method.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-4">
            {DELIVERY_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const done = idx <= activeStepIndex;
              return (
                <div
                  key={step.key}
                  className={`rounded-md border p-4 ${
                    done ? 'border-black bg-mist' : 'border-neutral-200 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon size={18} />
                    <span className="text-[11px] font-semibold uppercase">
                      {done ? (idx === activeStepIndex ? 'Current' : 'Done') : 'Pending'}
                    </span>
                  </div>
                  <p className="mt-3 text-[14px] font-semibold">{step.label}</p>
                  <p className="mt-0.5 text-[12px] text-neutral-600">{step.desc}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Transaction Details & Shipping Address */}
      <div className="mt-6 grid gap-6 md:grid-cols-2 print:hidden">
        <section className="rounded-md border border-neutral-200 p-6">
          <h2 className="flex items-center gap-2 font-serif text-[22px]">
            <CreditCard size={18} /> Transaction Details
          </h2>
          <dl className="mt-4 divide-y divide-neutral-200 text-[13px]">
            <div className="flex justify-between py-2.5">
              <dt className="text-neutral-600">Payment Method</dt>
              <dd className="font-medium">{order.paymentMethod}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-neutral-600">Payment Status</dt>
              <dd className="font-semibold">{order.paymentStatus}</dd>
            </div>
            {order.razorpayOrderId && (
              <div className="flex justify-between py-2.5">
                <dt className="text-neutral-600">Razorpay Order ID</dt>
                <dd className="font-mono text-[12px]">{order.razorpayOrderId}</dd>
              </div>
            )}
            {order.razorpayPaymentId && (
              <div className="flex justify-between py-2.5">
                <dt className="text-neutral-600">Transaction / Payment ID</dt>
                <dd className="font-mono text-[12px]">{order.razorpayPaymentId}</dd>
              </div>
            )}
            <div className="flex justify-between py-2.5">
              <dt className="text-neutral-600">Total Amount</dt>
              <dd className="font-semibold">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-md border border-neutral-200 p-6">
          <h2 className="flex items-center gap-2 font-serif text-[22px]">
            <MapPin size={18} /> Delivery Address
          </h2>
          {order.address ? (
            <div className="mt-4 space-y-1 text-[13px] text-neutral-700">
              <p className="text-[15px] font-semibold text-black">{order.address.fullName}</p>
              <p>{order.address.street}</p>
              <p>
                {order.address.city}, {order.address.state} - {order.address.pincode}
              </p>
              {order.address.landmark && <p>Landmark: {order.address.landmark}</p>}
              <p className="pt-1 text-neutral-600">Phone: {order.address.phone}</p>
            </div>
          ) : (
            <p className="mt-4 text-[13px] text-neutral-500">Address details unavailable.</p>
          )}
        </section>
      </div>

      {/* Printable Tax Invoice */}
      <section id="printable-invoice" className="mt-6 rounded-md border border-neutral-200 p-6 print:mt-0 print:border-0 print:p-0">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-[24px]">
              <FileText size={19} /> Tax Invoice
            </h2>
            <p className="mt-1 text-[12px] text-neutral-600">
              Order #{displayOrderNo} • Placed on {placedDate}
            </p>
          </div>
          <div className="text-right text-[12px] text-neutral-600">
            <p className="font-semibold text-black">Altira Fragrances Pvt. Ltd.</p>
            <p>Invoice No: {order.invoiceNumber || `INV-ALT-${order.id}`}</p>
            <p>Billed to: {user?.name} ({user?.email})</p>
            {order.address && (
              <p>
                Ship to: {order.address.fullName}, {order.address.street}, {order.address.city}, {order.address.state} - {order.address.pincode}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-600">
                <th className="py-2.5 font-medium">Product</th>
                <th className="py-2.5 font-medium text-right">Unit Price</th>
                <th className="py-2.5 font-medium text-right">Qty</th>
                <th className="py-2.5 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {order.items?.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 font-medium">{item.productName}</td>
                  <td className="py-3 text-right">{formatPrice(item.price)}</td>
                  <td className="py-3 text-right">{item.qty}</td>
                  <td className="py-3 text-right font-medium">{formatPrice(item.price * item.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-4 ml-auto max-w-[320px] space-y-2 border-t border-neutral-200 pt-4 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-neutral-600">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <dt className="text-neutral-600">Discount ({order.couponCode})</dt>
              <dd>− {formatPrice(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-neutral-600">Shipping</dt>
            <dd>{order.shipping === 0 ? 'FREE' : formatPrice(order.shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-2 text-[15px] font-semibold">
            <dt>Grand Total (Incl. taxes)</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
