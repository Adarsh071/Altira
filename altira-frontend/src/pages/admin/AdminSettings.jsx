import { useEffect, useState } from 'react';
import { Check, Upload } from 'lucide-react';
import { apiFetch } from '../../api/client.js';

export default function AdminSettings() {
  const [config, setConfig] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch('/admin/site-config')
      .then(setConfig)
      .catch(() => {});
  }, []);

  if (!config) return <p className="text-[13px] text-neutral-500">Loading website settings...</p>;

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setConfig((c) => ({ ...c, logoUrl: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiFetch('/admin/site-config', {
        method: 'PUT',
        body: JSON.stringify({
          ...config,
          shippingCharge: Number(config.shippingCharge),
          freeShippingThreshold: Number(config.freeShippingThreshold),
        }),
      });
      setConfig(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-[820px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[32px] leading-tight">Website Settings</h1>
          <p className="text-[13px] text-neutral-600">Configure brand identity, shipping rates, and store policies.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="flex h-10 items-center gap-2 rounded-[4px] bg-black px-6 text-[13px] font-medium text-white hover:bg-neutral-800"
        >
          {saved ? <><Check size={15} /> Saved</> : saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <section className="rounded-md border border-neutral-200 bg-white p-6 space-y-4">
        <h2 className="font-serif text-[22px]">Brand & Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[12px] font-medium">Brand Name</label>
            <input
              value={config.brandName || ''}
              onChange={(e) => setConfig({ ...config, brandName: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Brand Logo (Upload or URL)</label>
            <div className="mt-1 flex items-center gap-2">
              <label className="flex h-10 cursor-pointer items-center gap-1.5 rounded-[4px] border border-black px-3 text-[12px] font-medium hover:bg-black hover:text-white">
                <Upload size={13} /> Upload
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              <input
                value={config.logoUrl || ''}
                onChange={(e) => setConfig({ ...config, logoUrl: e.target.value })}
                placeholder="Logo URL"
                className="h-10 flex-1 rounded-[4px] border border-neutral-300 px-3 text-[13px]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium">Contact Email</label>
            <input
              type="email"
              value={config.contactEmail || ''}
              onChange={(e) => setConfig({ ...config, contactEmail: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Contact Phone</label>
            <input
              value={config.contactPhone || ''}
              onChange={(e) => setConfig({ ...config, contactPhone: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px]"
            />
          </div>
        </div>
      </section>

      <section className="rounded-md border border-neutral-200 bg-white p-6 space-y-4">
        <h2 className="font-serif text-[22px]">Shipping Configuration</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[12px] font-medium">Shipping Charges (₹)</label>
            <input
              type="number"
              min={0}
              value={config.shippingCharge ?? 99}
              onChange={(e) => setConfig({ ...config, shippingCharge: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Free Shipping Threshold (₹)</label>
            <input
              type="number"
              min={0}
              value={config.freeShippingThreshold ?? 999}
              onChange={(e) => setConfig({ ...config, freeShippingThreshold: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px]"
            />
          </div>
        </div>
      </section>

      <section className="rounded-md border border-neutral-200 bg-white p-6 space-y-4">
        <h2 className="font-serif text-[22px]">Legal & Store Policies</h2>
        <div>
          <label className="block text-[12px] font-medium">Return Policy</label>
          <textarea
            rows={3}
            value={config.returnPolicy || ''}
            onChange={(e) => setConfig({ ...config, returnPolicy: e.target.value })}
            className="mt-1 w-full rounded-[4px] border border-neutral-300 p-3 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium">Privacy Policy</label>
          <textarea
            rows={3}
            value={config.privacyPolicy || ''}
            onChange={(e) => setConfig({ ...config, privacyPolicy: e.target.value })}
            className="mt-1 w-full rounded-[4px] border border-neutral-300 p-3 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium">Terms & Conditions</label>
          <textarea
            rows={3}
            value={config.termsAndConditions || ''}
            onChange={(e) => setConfig({ ...config, termsAndConditions: e.target.value })}
            className="mt-1 w-full rounded-[4px] border border-neutral-300 p-3 text-[13px]"
          />
        </div>
      </section>
    </form>
  );
}
