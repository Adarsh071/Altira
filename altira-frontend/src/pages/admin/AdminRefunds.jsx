import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';
import { formatPrice } from '../../data/products.js';

export default function AdminRefunds() {
  const [refunds, setRefunds] = useState([]);
  const [form, setForm] = useState({ orderId: '', amount: '', reason: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    apiFetch('/admin/refunds').then(setRefunds).catch(() => {});
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiFetch('/admin/refunds', {
        method: 'POST',
        body: JSON.stringify({
          orderId: Number(form.orderId),
          amount: form.amount === '' ? null : Number(form.amount),
          reason: form.reason,
        }),
      });
      setForm({ orderId: '', amount: '', reason: '' });
      load();
    } catch (err) {
      setError(err.message || 'Could not process refund.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section className="h-fit rounded-[4px] border border-[#E7E2D8] bg-white p-6">
        <h2 className="font-serif text-[20px]">Initiate Validated Refund</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-[12px] font-medium">Order ID *</label>
            <input
              type="number"
              required
              value={form.orderId}
              onChange={(e) => setForm({ ...form, orderId: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Refund Amount (blank = full refundable)</label>
            <input
              type="number"
              min={1}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Reason *</label>
            <input
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Approved return / cancelled paid order"
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          {error && <p className="text-[12px] text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="h-10 w-full rounded-[4px] bg-[#141312] text-[12px] font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
          >
            {saving ? 'Processing...' : 'Execute Razorpay Refund'}
          </button>
        </form>
      </section>

      <section className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        {refunds.length === 0 ? (
          <p className="p-10 text-center text-[13px] text-[#78716C]">No refunds issued yet.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                <th className="px-4 py-3">Refund #</th>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Provider Refund ID</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Processed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EDE5]">
              {refunds.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-semibold">#{r.id}</td>
                  <td className="px-4 py-3">#{r.orderId}</td>
                  <td className="px-4 py-3 font-mono text-[11.5px]">{r.providerRefundId}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(r.amount)}</td>
                  <td className="px-4 py-3"><span className="rounded bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800">{r.status}</span></td>
                  <td className="px-4 py-3">{r.reason}</td>
                  <td className="px-4 py-3 text-[12px] text-[#78716C]">
                    {r.processedAt ? new Date(r.processedAt).toLocaleDateString('en-IN') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
