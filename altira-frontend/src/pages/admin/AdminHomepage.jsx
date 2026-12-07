import { useEffect, useState } from 'react';
import { Check, Upload } from 'lucide-react';
import { apiFetch } from '../../api/client.js';

export default function AdminHomepage() {
  const [config, setConfig] = useState(null);
  const [products, setProducts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([apiFetch('/admin/site-config'), apiFetch('/admin/products')])
      .then(([cfg, prods]) => {
        setConfig(cfg);
        setProducts(prods.filter((p) => p.status !== 'ARCHIVED'));
      })
      .catch(() => {});
  }, []);

  if (!config) return <p className="text-[13px] text-neutral-500">Loading homepage settings...</p>;

  const parseIds = (str) => (str ? str.split(',').map((s) => s.trim()).filter(Boolean) : []);

  const toggleProductId = (field, id) => {
    const list = parseIds(config[field]);
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    setConfig({ ...config, [field]: next.join(',') });
  };

  const handleBannerUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setConfig((c) => ({ ...c, bannerImageUrl: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiFetch('/admin/site-config', {
        method: 'PUT',
        body: JSON.stringify(config),
      });
      setConfig(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-[900px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[32px] leading-tight">Homepage Management</h1>
          <p className="text-[13px] text-neutral-600">
            Update hero banner, promotional strip, and curated perfume collections without editing code.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="flex h-10 items-center gap-2 rounded-[4px] bg-black px-6 text-[13px] font-medium text-white hover:bg-neutral-800"
        >
          {saved ? <><Check size={15} /> Saved</> : saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Hero Banner */}
      <section className="rounded-md border border-neutral-200 bg-white p-6 space-y-4">
        <h2 className="font-serif text-[22px]">Hero Banner & Promo Bar</h2>
        <div>
          <label className="block text-[12px] font-medium">Banner Heading</label>
          <input
            value={config.bannerHeading || ''}
            onChange={(e) => setConfig({ ...config, bannerHeading: e.target.value })}
            className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium">Banner Subheading</label>
          <textarea
            rows={2}
            value={config.bannerSubheading || ''}
            onChange={(e) => setConfig({ ...config, bannerSubheading: e.target.value })}
            className="mt-1 w-full rounded-[4px] border border-neutral-300 p-3 text-[13px]"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[12px] font-medium">Banner Button Text</label>
            <input
              value={config.bannerButtonText || ''}
              onChange={(e) => setConfig({ ...config, bannerButtonText: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Promotional Offer Strip</label>
            <input
              value={config.promoText || ''}
              onChange={(e) => setConfig({ ...config, promoText: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px]"
            />
          </div>
        </div>
        <div>
          <label className="block text-[12px] font-medium">Banner Image (Upload or URL)</label>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <label className="flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-black px-3 text-[12px] font-medium hover:bg-black hover:text-white">
              <Upload size={14} /> Upload Banner
              <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
            </label>
            <input
              value={config.bannerImageUrl || ''}
              onChange={(e) => setConfig({ ...config, bannerImageUrl: e.target.value })}
              placeholder="Or paste banner image URL"
              className="h-10 flex-1 rounded-[4px] border border-neutral-300 px-3 text-[13px]"
            />
          </div>
          {config.bannerImageUrl && (
            <img src={config.bannerImageUrl} alt="Banner preview" className="mt-3 h-36 w-full rounded object-cover border" />
          )}
        </div>
      </section>

      {/* Curated Product Selections */}
      {[
        { field: 'featuredProductIds', title: 'Featured Perfumes' },
        { field: 'bestSellerProductIds', title: 'Best-Selling Products' },
        { field: 'newArrivalProductIds', title: 'New Arrivals' },
      ].map(({ field, title }) => {
        const selected = parseIds(config[field]);
        return (
          <section key={field} className="rounded-md border border-neutral-200 bg-white p-6">
            <h2 className="font-serif text-[20px]">{title}</h2>
            <p className="text-[12px] text-neutral-500">Select perfumes to showcase in this homepage section.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {products.map((p) => {
                const active = selected.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleProductId(field, p.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                      active ? 'border-black bg-black text-white' : 'border-neutral-300 bg-white hover:border-black'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </form>
  );
}
