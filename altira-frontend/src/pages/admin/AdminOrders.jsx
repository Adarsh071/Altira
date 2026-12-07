import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, X } from 'lucide-react';
import { apiFetch } from '../../api/client.js';
import { formatPrice } from '../../data/products.js';

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
];
const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUND_INITIATED', 'REFUNDED'];
const RETURN_STATUSES = ['NONE', 'REQUESTED', 'APPROVED', 'REFUNDED'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [editState, setEditState] = useState({ orderStatus: '', paymentStatus: '', trackingNumber: '', returnStatus: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch('/admin/orders')
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openOrder = (o) => {
    setSelected(o);
    setEditState({
      orderStatus: o.orderStatus || 'PROCESSING',
      paymentStatus: o.paymentStatus || 'PENDING',
      trackingNumber: o.trackingNumber || '',
      returnStatus: o.returnStatus || 'NONE',
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await apiFetch(`/admin/orders/${selected.id}`, {
        method: 'PATCH',
        body: JSON.stringify(editState),
      });
      setSelected(updated);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (orderId, nextStatus) => {
    try {
      const updated = await apiFetch(`/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus: nextStatus }),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch {}
  };

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'ALL' || o.orderStatus === statusFilter;
    const matchPayment = paymentFilter === 'ALL' || o.paymentStatus === paymentFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      String(o.id).includes(q) ||
      (o.customerName || '').toLowerCase().includes(q) ||
      (o.customerEmail || '').toLowerCase().includes(q) ||
      (o.customerPhone || '').includes(q);
    return matchStatus && matchPayment && matchQ;
  });

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-[4px] border border-[#E7E2D8] bg-white p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Order #, customer name or email..."
          className="h-10 min-w-[200px] flex-1 rounded-[4px] border border-[#E7E2D8] px-3 text-[13px] outline-none focus:border-[#141312]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
        >
          <option value="ALL">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>
          ))}
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="h-10 rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
        >
          <option value="ALL">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setStatusFilter('ALL');
            setPaymentFilter('ALL');
          }}
          className="h-10 rounded-[4px] border border-[#E7E2D8] px-4 text-[12px] font-medium hover:border-[#141312]"
        >
          Reset
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        {loading ? (
          <p className="p-6 text-[13px] text-[#78716C]">Loading orders...</p>
        ) : filtered.length === 0 ? (
          <p className="p-10 text-center text-[13px] text-[#78716C]">No matching orders found.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Placed At</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Order Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Grand Total</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EDE5]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3 font-semibold">#{o.id}</td>
                  <td className="px-4 py-3 text-[12px] text-[#78716C]">
                    {o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.customerName}</p>
                    <p className="text-[11px] text-[#78716C]">{o.customerPhone}</p>
                  </td>
                  <td className="px-4 py-3">{o.items?.length || 0} item(s)</td>
                  <td className="px-4 py-3">
                    {o.orderStatus === 'DELIVERED' || o.orderStatus === 'CANCELLED' ? (
                      <span
                        className={`inline-block rounded px-2.5 py-1 text-[11px] font-semibold ${
                          o.orderStatus === 'DELIVERED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {o.orderStatus}
                      </span>
                    ) : (
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleQuickStatusChange(o.id, e.target.value)}
                        className="h-8 rounded-[3px] border border-[#E7E2D8] bg-white px-2 text-[11px] font-semibold outline-none focus:border-[#141312]"
                      >
                        {ORDER_STATUSES.filter((s) => s !== 'RETURNED').map((s) => (
                          <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[12px]">
                    <span className="font-medium">{o.paymentMethod}</span> • {o.paymentStatus}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => openOrder(o)}
                      className="rounded-[3px] border border-[#E7E2D8] px-3 py-1 text-[11.5px] font-medium hover:border-[#141312]"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-[660px] overflow-y-auto rounded-[4px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7E2D8] pb-3">
              <div>
                <h2 className="font-serif text-[24px]">Order #{selected.id}</h2>
                <p className="text-[12px] text-[#78716C]">{selected.invoiceNumber}</p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to={`/orders/${selected.id}`}
                  target="_blank"
                  className="flex items-center gap-1 text-[12px] font-medium text-[#B08D57] underline"
                >
                  Invoice <ExternalLink size={13} />
                </Link>
                <button onClick={() => setSelected(null)} className="text-neutral-500 hover:text-black">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 text-[13px]">
              <div className="rounded-[4px] bg-[#FAF9F6] border border-[#E7E2D8] p-3.5">
                <p className="font-semibold">Customer & Shipping</p>
                <p className="mt-1">{selected.customerName} ({selected.customerEmail})</p>
                <p className="text-[#78716C]">Phone: {selected.customerPhone}</p>
                {selected.address && (
                  <p className="mt-1 text-neutral-700">
                    {selected.address.street}, {selected.address.city}, {selected.address.state} - {selected.address.pincode}
                  </p>
                )}
              </div>
              <div className="rounded-[4px] bg-[#FAF9F6] border border-[#E7E2D8] p-3.5">
                <p className="font-semibold">Items ({selected.items?.length || 0})</p>
                <ul className="mt-1 space-y-1">
                  {selected.items?.map((i, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>{i.productName} × {i.qty}</span>
                      <span className="font-medium">{formatPrice(i.price * i.qty)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 border-t border-[#E7E2D8] pt-1.5 font-semibold flex justify-between">
                  <span>Total</span>
                  <span>{formatPrice(selected.total)}</span>
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdate} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[12px] font-medium">Order Status</label>
                {selected.orderStatus === 'DELIVERED' || selected.orderStatus === 'CANCELLED' ? (
                  <p className="mt-1 flex h-10 items-center rounded-[4px] border border-[#E7E2D8] bg-[#FAF9F6] px-3 text-[13px] font-semibold">
                    {selected.orderStatus}
                  </p>
                ) : (
                  <select
                    value={editState.orderStatus}
                    onChange={(e) => setEditState({ ...editState, orderStatus: e.target.value })}
                    className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                  >
                    {ORDER_STATUSES.filter((s) => s !== 'RETURNED').map((s) => (
                      <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-medium">Payment Status</label>
                <select
                  value={editState.paymentStatus}
                  onChange={(e) => setEditState({ ...editState, paymentStatus: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium">Shipment Tracking Number</label>
                <input
                  value={editState.trackingNumber}
                  onChange={(e) => setEditState({ ...editState, trackingNumber: e.target.value })}
                  placeholder="e.g. BLUEDART123456"
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                />
              </div>

              {selected.orderStatus !== 'DELIVERED' && selected.orderStatus !== 'CANCELLED' && (
                <div>
                  <label className="block text-[12px] font-medium">Return / Refund Status</label>
                  <select
                    value={editState.returnStatus}
                    onChange={(e) => setEditState({ ...editState, returnStatus: e.target.value })}
                    className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                  >
                    {RETURN_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="h-10 rounded-[4px] border border-[#E7E2D8] px-5 text-[13px]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-[4px] bg-[#141312] px-6 text-[13px] font-medium text-white hover:bg-neutral-800"
                >
                  {saving ? 'Updating...' : 'Update Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
