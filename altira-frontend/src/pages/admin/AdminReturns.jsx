import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';
import { formatPrice } from '../../data/products.js';

export default function AdminReturns() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiFetch('/admin/orders')
      .then((all) => setOrders(all.filter((o) => o.orderStatus === 'RETURNED' || (o.returnStatus && o.returnStatus !== 'NONE'))))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const updateReturn = async (id, returnStatus, orderStatus) => {
    await apiFetch(`/admin/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ returnStatus, ...(orderStatus ? { orderStatus } : {}) }),
    });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        {loading ? (
          <p className="p-6 text-[13px] text-[#78716C]">Loading return requests...</p>
        ) : orders.length === 0 ? (
          <p className="p-10 text-center text-[13px] text-[#78716C]">No return requests recorded yet.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Return Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EDE5]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-semibold">#{o.id}</td>
                  <td className="px-4 py-3">{o.customerName}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(o.total)}</td>
                  <td className="px-4 py-3"><span className="rounded bg-[#F3EFE8] px-2 py-0.5 text-[10px] font-semibold">{o.returnStatus}</span></td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => updateReturn(o.id, 'APPROVED', 'RETURNED')} className="rounded border border-[#E7E2D8] px-2.5 py-1 text-[11.5px]">Approve</button>
                    <button onClick={() => updateReturn(o.id, 'REFUNDED', 'RETURNED')} className="rounded bg-[#141312] px-2.5 py-1 text-[11.5px] text-white">Mark Refunded</button>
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
