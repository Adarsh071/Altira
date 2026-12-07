import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';
import { formatPrice } from '../../data/products.js';

const EMPTY = {
  code: '',
  discountType: 'PERCENTAGE',
  discountValue: 10,
  minOrderAmount: 999,
  expiryDate: '',
  firstOrderOnly: false,
  active: true,
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    apiFetch('/admin/coupons').then(setCoupons).catch(() => {});
  };

  useEffect(load, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiFetch('/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          discountValue: Number(form.discountValue),
          minOrderAmount: Number(form.minOrderAmount),
          expiryDate: form.expiryDate || null,
        }),
      });
      setForm(EMPTY);
      load();
    } catch (err) {
      setError(err.message || 'Could not save coupon.');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id) => {
    await apiFetch(`/admin/coupons/${id}/toggle`, { method: 'PATCH' });
    load();
  };

  const remove = async (id) => {
    await apiFetch(`/admin/coupons/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section className="h-fit rounded-[4px] border border-[#E7E2D8] bg-white p-6">
        <h2 className="font-serif text-[20px]">Create / Update Coupon</h2>
        <form onSubmit={handleSave} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-[12px] font-medium">Coupon Code *</label>
            <input
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="WELCOME10"
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px] uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium">Discount Type *</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
              >
                <option value="PERCENTAGE">PERCENTAGE</option>
                <option value="FIXED">FIXED (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium">Discount Value *</label>
              <input
                type="number"
                min={1}
                required
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium">Min Order Value (₹)</label>
              <input
                type="number"
                min={0}
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium">Expiry Date</label>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
              />
            </div>
          </div>
          <div className="flex gap-5 pt-1 text-[13px]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.firstOrderOnly}
                onChange={(e) => setForm({ ...form, firstOrderOnly: e.target.checked })}
              />
              First-order only
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active
            </label>
          </div>
          {error && <p className="text-[12px] text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="h-10 w-full rounded-[4px] bg-[#141312] text-[12px] font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
          >
            {saving ? 'Saving...' : 'Save Coupon'}
          </button>
        </form>
      </section>

      <section className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Type / Value</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3">Rule</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1EDE5]">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono font-semibold">{c.code}</td>
                <td className="px-4 py-3 font-medium">
                  {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% OFF` : `${formatPrice(c.discountValue)} OFF`}
                </td>
                <td className="px-4 py-3">{formatPrice(c.minOrderAmount)}</td>
                <td className="px-4 py-3 text-[12px]">{c.expiryDate || 'No expiry'}</td>
                <td className="px-4 py-3 text-[12px]">{c.firstOrderOnly ? 'First Order Only' : 'All Orders'}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggle(c.id)}
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      c.active ? 'bg-green-100 text-green-800' : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    {c.active ? 'ACTIVE' : 'INACTIVE'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => remove(c.id)} className="rounded-[3px] border border-red-200 px-2.5 py-1 text-[11px] text-red-600">
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
