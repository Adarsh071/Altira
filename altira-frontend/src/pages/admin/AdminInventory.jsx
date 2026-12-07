import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [form, setForm] = useState({
    productId: '',
    movementType: 'STOCK_IN',
    quantity: 10,
    lowStockThreshold: 5,
    note: '',
  });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch('/admin/inventory')
      .then((res) => {
        const list = (res.products || []).filter((p) => p.status !== 'ARCHIVED');
        setProducts(list);
        setTransactions(res.transactions || []);
        if (!form.productId && list.length > 0) {
          setForm((f) => ({ ...f, productId: list[0].id, lowStockThreshold: list[0].lowStockThreshold ?? 5 }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAdjust = async (e) => {
    e.preventDefault();
    if (!form.productId) return;
    setSaving(true);
    try {
      await apiFetch('/admin/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
          lowStockThreshold: Number(form.lowStockThreshold),
        }),
      });
      setForm((f) => ({ ...f, note: '' }));
      load();
    } finally {
      setSaving(false);
    }
  };

  const filtered = products.filter((p) => {
    const isLow = p.stock <= (p.lowStockThreshold || 5);
    if (lowStockOnly && !isLow) return false;
    const q = search.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Manual Stock Adjustment */}
        <section className="h-fit rounded-[4px] border border-[#E7E2D8] bg-white p-6">
          <h2 className="font-serif text-[20px]">Manual Stock Adjustment</h2>
          <form onSubmit={handleAdjust} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-[12px] font-medium">Perfume Variant *</label>
              <select
                value={form.productId}
                onChange={(e) => {
                  const p = products.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    productId: e.target.value,
                    lowStockThreshold: p?.lowStockThreshold ?? 5,
                  });
                }}
                className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.size}) — Avail: {p.stock}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium">Movement Type *</label>
                <select
                  value={form.movementType}
                  onChange={(e) => setForm({ ...form, movementType: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
                >
                  <option value="STOCK_IN">STOCK_IN (+)</option>
                  <option value="STOCK_OUT">STOCK_OUT (-)</option>
                  <option value="ADJUSTMENT">SET EXACT (=)</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium">Quantity *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium">Low-Stock Alert Threshold</label>
              <input
                type="number"
                min={0}
                value={form.lowStockThreshold}
                onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium">Audit Note</label>
              <input
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Received batch from Altira atelier"
                className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="h-10 w-full rounded-[4px] bg-[#141312] text-[12px] font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
            >
              {saving ? 'Applying...' : 'Apply Stock Update'}
            </button>
          </form>
        </section>

        {/* Current Stock Table */}
        <section className="rounded-[4px] border border-[#E7E2D8] bg-white p-5">
          <div className="flex flex-wrap items-center gap-3 pb-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by perfume name or SKU..."
              className="h-9 flex-1 min-w-[200px] rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
            <label className="flex items-center gap-2 text-[12.5px]">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
              />
              Low-stock only
            </label>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <p className="text-[13px] text-[#78716C]">Loading inventory...</p>
            ) : (
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                    <th className="px-3 py-2.5">SKU</th>
                    <th className="px-3 py-2.5">Perfume / Size</th>
                    <th className="px-3 py-2.5 text-right">Available</th>
                    <th className="px-3 py-2.5 text-right">Alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EDE5]">
                  {filtered.map((p) => (
                    <tr key={p.id}>
                      <td className="px-3 py-2.5 font-mono text-[11.5px] uppercase">{p.id}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-[11px] text-[#78716C]">{p.size} • {p.category}</p>
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold">{p.stock}</td>
                      <td className="px-3 py-2.5 text-right text-[12px]">
                        <span className={p.stock <= (p.lowStockThreshold || 5) ? 'font-semibold text-red-600' : 'text-[#78716C]'}>
                          ≤ {p.lowStockThreshold || 5}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      {/* Recent Inventory Ledger Transactions */}
      <section className="rounded-[4px] border border-[#E7E2D8] bg-white p-6">
        <h2 className="font-serif text-[20px]">Recent Inventory Ledger Transactions</h2>
        <div className="mt-4 overflow-x-auto">
          {transactions.length === 0 ? (
            <p className="text-[13px] text-[#78716C]">No stock movements recorded yet.</p>
          ) : (
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                  <th className="px-3 py-2.5">Timestamp</th>
                  <th className="px-3 py-2.5">SKU</th>
                  <th className="px-3 py-2.5">Perfume</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5 text-right">Delta</th>
                  <th className="px-3 py-2.5 text-right">Stock After</th>
                  <th className="px-3 py-2.5">Note / Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EDE5]">
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="px-3 py-2.5 text-[#78716C]">
                      {t.createdAt ? new Date(t.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : ''}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] uppercase">{t.productId}</td>
                    <td className="px-3 py-2.5 font-medium">{t.productName}</td>
                    <td className="px-3 py-2.5">
                      <span className="rounded border border-[#E7E2D8] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold">
                        {t.movementType}
                      </span>
                    </td>
                    <td className={`px-3 py-2.5 text-right font-semibold ${t.delta >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                      {t.delta >= 0 ? `+${t.delta}` : t.delta}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold">{t.stockAfter}</td>
                    <td className="px-3 py-2.5 text-[#57534E]">{t.note} ({t.actor})</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
