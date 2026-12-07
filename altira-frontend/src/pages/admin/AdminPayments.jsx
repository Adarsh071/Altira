import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';
import { formatPrice } from '../../data/products.js';

export default function AdminPayments() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    apiFetch('/admin/orders')
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) => {
    if (filter === 'PAID') return o.paymentStatus === 'PAID';
    if (filter === 'PENDING') return o.paymentStatus === 'PENDING';
    if (filter === 'FAILED') return o.paymentStatus === 'FAILED';
    if (filter === 'REFUND') return (o.paymentStatus || '').includes('REFUND');
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 text-[12px]">
        {['ALL', 'PAID', 'PENDING', 'FAILED', 'REFUND'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-[4px] px-4 py-1.5 font-semibold uppercase tracking-wider ${
              filter === f ? 'bg-[#141312] text-white' : 'border border-[#E7E2D8] bg-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        {loading ? (
          <p className="p-6 text-[13px] text-[#78716C]">Loading gateway payments...</p>
        ) : filtered.length === 0 ? (
          <p className="p-10 text-center text-[13px] text-[#78716C]">No payment attempts recorded yet.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Gateway Order / TXN ID</th>
                <th className="px-4 py-3">Gateway Payment ID</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Paid At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EDE5]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3 font-semibold">#{o.id}</td>
                  <td className="px-4 py-3">{o.paymentMethod === 'RAZORPAY' ? 'Razorpay' : o.paymentMethod}</td>
                  <td className="px-4 py-3 font-mono text-[11.5px] text-[#57534E]">{o.razorpayOrderId || '—'}</td>
                  <td className="px-4 py-3 font-mono text-[11.5px] text-[#57534E]">{o.razorpayPaymentId || 'COD'}</td>
                  <td className="px-4 py-3">{o.paymentMethod}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        o.paymentStatus === 'PAID'
                          ? 'bg-green-100 text-green-800'
                          : o.paymentStatus === 'FAILED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-[#F3EFE8] text-[#1C1917]'
                      }`}
                    >
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                  <td className="px-4 py-3 text-[12px] text-[#78716C]">
                    {o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
