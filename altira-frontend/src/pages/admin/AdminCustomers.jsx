import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { apiFetch } from '../../api/client.js';
import { formatPrice } from '../../data/products.js';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);

  const load = () => {
    setLoading(true);
    apiFetch('/admin/customers')
      .then(setCustomers)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const toggleStatus = async (c) => {
    const next = c.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    try {
      await apiFetch(`/admin/customers/${c.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: next }),
      });
      load();
      if (selected?.id === c.id) setSelected((s) => ({ ...s, status: next }));
    } catch {}
  };

  const filtered = customers.filter((c) => {
    const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      (c.name || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').includes(q);
    return matchStatus && matchQ;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-[4px] border border-[#E7E2D8] bg-white p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="h-10 flex-1 min-w-[200px] rounded-[4px] border border-[#E7E2D8] px-3 text-[13px] outline-none focus:border-[#141312]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="BLOCKED">BLOCKED</option>
        </select>
        <button
          type="button"
          onClick={() => { setSearch(''); setStatusFilter('ALL'); }}
          className="h-10 rounded-[4px] border border-[#E7E2D8] px-4 text-[12px] font-medium hover:border-[#141312]"
        >
          Reset
        </button>
      </div>

      <div className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        {loading ? (
          <p className="p-6 text-[13px] text-[#78716C]">Loading customers...</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-[13px] text-[#78716C]">No customers found.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Orders / Spend</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EDE5]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3 font-medium">{c.id}</td>
                  <td className="px-4 py-3 font-semibold">{c.name}</td>
                  <td className="px-4 py-3">{c.email}</td>
                  <td className="px-4 py-3">{c.phone || '—'}</td>
                  <td className="px-4 py-3">
                    {c.orderCount} orders • <span className="font-semibold">{formatPrice(c.totalPurchases || 0)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${c.status === 'ACTIVE' ? 'bg-[#F3EFE8]' : 'bg-red-100 text-red-700'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-[#78716C]">
                    {c.createdAt ? new Date(c.createdAt).toISOString().slice(0, 10) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => setSelected(c)}
                      className="rounded-[3px] border border-[#E7E2D8] px-2.5 py-1 text-[11.5px] hover:border-[#141312]"
                    >
                      Profile
                    </button>
                    <button
                      onClick={() => toggleStatus(c)}
                      className="rounded-[3px] border border-[#E7E2D8] px-2.5 py-1 text-[11.5px] hover:border-[#141312]"
                    >
                      {c.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[88vh] w-full max-w-[540px] overflow-y-auto rounded-[4px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7E2D8] pb-3">
              <div>
                <h2 className="font-serif text-[24px]">{selected.name}</h2>
                <p className="text-[12px] text-[#78716C]">{selected.email} • {selected.phone || 'No phone'}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-neutral-500 hover:text-black">
                <X size={20} />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded bg-[#FAF9F6] border border-[#E7E2D8] p-3">
                <p className="text-[11px] text-[#78716C]">Orders</p>
                <p className="text-[18px] font-semibold">{selected.orderCount}</p>
              </div>
              <div className="rounded bg-[#FAF9F6] border border-[#E7E2D8] p-3">
                <p className="text-[11px] text-[#78716C]">Total Spent</p>
                <p className="text-[18px] font-semibold">{formatPrice(selected.totalPurchases || 0)}</p>
              </div>
              <div className="rounded bg-[#FAF9F6] border border-[#E7E2D8] p-3">
                <p className="text-[11px] text-[#78716C]">Account</p>
                <p className="text-[14px] font-semibold mt-1">{selected.status}</p>
              </div>
            </div>
            <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">Order History</h3>
            {(!selected.orders || selected.orders.length === 0) ? (
              <p className="mt-2 text-[13px] text-[#78716C]">No orders placed yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-[#F1EDE5] text-[13px]">
                {selected.orders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-medium">Order #{o.id}</p>
                      <p className="text-[11px] text-[#78716C]">{o.orderStatus} • {o.paymentStatus}</p>
                    </div>
                    <span className="font-semibold">{formatPrice(o.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
