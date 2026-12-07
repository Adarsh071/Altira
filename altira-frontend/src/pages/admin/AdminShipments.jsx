import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';

const EMPTY = {
  orderId: '',
  courierName: 'BlueDart Insured Express',
  trackingNumber: '',
  trackingUrl: '',
  shipmentStatus: 'LABEL_CREATED',
  estimatedDeliveryDate: '',
  hubLocation: 'Mumbai Atelier Hub',
  eventDescription: '',
};

export default function AdminShipments() {
  const [shipments, setShipments] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    apiFetch('/admin/shipments').then(setShipments).catch(() => {});
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiFetch('/admin/shipments', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          orderId: Number(form.orderId),
          estimatedDeliveryDate: form.estimatedDeliveryDate || null,
        }),
      });
      setForm(EMPTY);
      load();
    } catch (err) {
      setError(err.message || 'Could not save shipment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section className="h-fit rounded-[4px] border border-[#E7E2D8] bg-white p-6">
        <h2 className="font-serif text-[20px]">Create / Update Shipment</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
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
            <label className="block text-[12px] font-medium">Courier Name *</label>
            <input
              required
              value={form.courierName}
              onChange={(e) => setForm({ ...form, courierName: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Tracking Number *</label>
            <input
              required
              value={form.trackingNumber}
              onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Tracking URL</label>
            <input
              value={form.trackingUrl}
              onChange={(e) => setForm({ ...form, trackingUrl: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Shipment Status *</label>
            <select
              value={form.shipmentStatus}
              onChange={(e) => setForm({ ...form, shipmentStatus: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
            >
              <option value="LABEL_CREATED">LABEL_CREATED</option>
              <option value="IN_TRANSIT">IN_TRANSIT (Marks Order Shipped)</option>
              <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
              <option value="DELIVERED">DELIVERED (Marks Order Delivered)</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium">Estimated Delivery Date</label>
            <input
              type="date"
              value={form.estimatedDeliveryDate}
              onChange={(e) => setForm({ ...form, estimatedDeliveryDate: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Hub / Location</label>
            <input
              value={form.hubLocation}
              onChange={(e) => setForm({ ...form, hubLocation: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Event Description</label>
            <input
              value={form.eventDescription}
              onChange={(e) => setForm({ ...form, eventDescription: e.target.value })}
              placeholder="Dispatched from Altira Atelier"
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          {error && <p className="text-[12px] text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="h-10 w-full rounded-[4px] bg-[#141312] text-[12px] font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
          >
            {saving ? 'Saving...' : 'Save Shipment'}
          </button>
        </form>
      </section>

      <section className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        {shipments.length === 0 ? (
          <p className="p-10 text-center text-[13px] text-[#78716C]">No shipments created yet.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Courier</th>
                <th className="px-4 py-3">Tracking #</th>
                <th className="px-4 py-3">Shipment Status</th>
                <th className="px-4 py-3">Est. Delivery</th>
                <th className="px-4 py-3">Hub</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EDE5]">
              {shipments.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-semibold">#{s.orderId}</td>
                  <td className="px-4 py-3">{s.courierName}</td>
                  <td className="px-4 py-3 font-mono text-[12px]">{s.trackingNumber}</td>
                  <td className="px-4 py-3"><span className="rounded bg-[#F3EFE8] px-2 py-0.5 text-[10px] font-semibold">{s.shipmentStatus}</span></td>
                  <td className="px-4 py-3 text-[12px]">{s.estimatedDeliveryDate || '—'}</td>
                  <td className="px-4 py-3 text-[12px] text-[#57534E]">{s.hubLocation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
