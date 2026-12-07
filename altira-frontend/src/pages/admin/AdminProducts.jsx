import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { apiFetch } from '../../api/client.js';
import PerfumeBottle from '../../components/PerfumeBottle.jsx';
import { formatPrice } from '../../data/products.js';

const EMPTY_PRODUCT = {
  id: '',
  name: '',
  description: '',
  price: 2499,
  discountPrice: '',
  size: '100ml',
  category: 'men',
  type: 'Eau de Parfum',
  notesTop: '',
  notesHeart: '',
  notesBase: '',
  imageUrl: '',
  variant: 'black-square',
  stock: 20,
  featured: false,
  bestSeller: false,
  newArrival: false,
  status: 'ACTIVE',
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    apiFetch('/admin/products')
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      id: p.id,
      name: p.name || '',
      description: p.description || '',
      price: p.price || 0,
      discountPrice: p.discountPrice ?? '',
      size: p.size || '100ml',
      category: p.category || 'men',
      type: p.type || 'Eau de Parfum',
      notesTop: p.notesTop || '',
      notesHeart: p.notesHeart || '',
      notesBase: p.notesBase || '',
      imageUrl: p.imageUrl || '',
      variant: p.variant || 'black-square',
      stock: p.stock ?? 0,
      featured: Boolean(p.featured),
      bestSeller: Boolean(p.bestSeller),
      newArrival: Boolean(p.newArrival),
      status: p.status || 'ACTIVE',
    });
    setError('');
    setModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, imageUrl: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      price: Number(form.price),
      discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
      stock: Number(form.stock),
    };
    try {
      if (editingId) {
        await apiFetch(`/admin/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiFetch('/admin/products', { method: 'POST', body: JSON.stringify(payload) });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message || 'Failed to save perfume.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id) => {
    try {
      await apiFetch(`/admin/products/${id}`, { method: 'DELETE' });
      load();
    } catch {}
  };

  const filtered = products.filter((p) => {
    const matchCat = catFilter === 'ALL' || p.category === catFilter;
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    return matchCat && matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      {/* Filter & Action Bar (TimeCraft style) */}
      <div className="flex flex-wrap items-center gap-3 rounded-[4px] border border-[#E7E2D8] bg-white p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name, SKU or fragrance..."
          className="h-10 min-w-[200px] flex-1 rounded-[4px] border border-[#E7E2D8] px-3 text-[13px] outline-none focus:border-[#141312]"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
        >
          <option value="ALL">All Categories</option>
          <option value="men">Men&apos;s</option>
          <option value="women">Women&apos;s</option>
          <option value="unisex">Unisex</option>
          <option value="gift-sets">Gift Sets</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-[4px] border border-[#E7E2D8] bg-white px-3 text-[13px]"
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <button
          onClick={openAdd}
          className="h-10 rounded-[4px] bg-[#141312] px-5 text-[12px] font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
        >
          + Add Perfume
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        {loading ? (
          <p className="p-6 text-[13px] text-[#78716C]">Loading perfume catalog...</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                <th className="px-4 py-3">Fragrance</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Concentration / Spec</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EDE5]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded bg-[#F5F2EB]">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
                        ) : (
                          <PerfumeBottle variant={p.variant} className="h-9 w-auto" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-[11px] text-[#78716C]">Altira • {p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11.5px] uppercase text-[#57534E]">{p.id}</td>
                  <td className="px-4 py-3 text-[11.5px] uppercase tracking-wide text-[#57534E]">
                    {p.type} • {p.size}
                  </td>
                  <td className="px-4 py-3">
                    {p.discountPrice ? (
                      <div>
                        <p className="font-semibold">{formatPrice(p.discountPrice)}</p>
                        <p className="text-[11px] text-[#A8A29E] line-through">{formatPrice(p.price)}</p>
                      </div>
                    ) : (
                      <span className="font-semibold">{formatPrice(p.price)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium">{p.stock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        p.status === 'ACTIVE'
                          ? 'bg-[#F3EFE8] text-[#1C1917]'
                          : p.status === 'OUT_OF_STOCK'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-neutral-100 text-neutral-500'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-[3px] border border-[#E7E2D8] px-2.5 py-1 text-[11.5px] font-medium hover:border-[#141312]"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleArchive(p.id)}
                        className="rounded-[3px] border border-red-200 px-2.5 py-1 text-[11.5px] font-medium text-red-600 hover:bg-red-50"
                      >
                        Archive
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-[4px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7E2D8] pb-3">
              <h2 className="font-serif text-[24px]">{editingId ? 'Edit Altira Perfume' : 'Add New Altira Perfume'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-neutral-500 hover:text-black">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium">Perfume Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px] outline-none focus:border-[#141312]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-[4px] border border-[#E7E2D8] p-3 text-[13px] outline-none focus:border-[#141312]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium">Price (₹) *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium">Discount Price (₹, optional)</label>
                <input
                  type="number"
                  min={0}
                  value={form.discountPrice}
                  onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium">Bottle Size</label>
                <select
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                >
                  <option value="30ml">30ml</option>
                  <option value="50ml">50ml</option>
                  <option value="100ml">100ml</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                >
                  <option value="men">Men&apos;s</option>
                  <option value="women">Women&apos;s</option>
                  <option value="unisex">Unisex</option>
                  <option value="gift-sets">Gift Sets</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium">Stock Quantity *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium">Availability Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="OUT_OF_STOCK">Out of stock</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium">Top Notes</label>
                <input
                  value={form.notesTop}
                  onChange={(e) => setForm({ ...form, notesTop: e.target.value })}
                  placeholder="Bergamot, Black Pepper"
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium">Heart Notes</label>
                <input
                  value={form.notesHeart}
                  onChange={(e) => setForm({ ...form, notesHeart: e.target.value })}
                  placeholder="Oud, Jasmine"
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium">Base Notes</label>
                <input
                  value={form.notesBase}
                  onChange={(e) => setForm({ ...form, notesBase: e.target.value })}
                  placeholder="Amber, Musk, Sandalwood"
                  className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium">Perfume Image (Upload or URL)</label>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <label className="flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-[#141312] px-3 text-[12px] font-medium hover:bg-[#141312] hover:text-white">
                    <Upload size={14} /> Upload Image
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  <input
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="Or paste image URL"
                    className="h-10 flex-1 rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1 text-[13px]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured Perfume
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.bestSeller}
                    onChange={(e) => setForm({ ...form, bestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.newArrival}
                    onChange={(e) => setForm({ ...form, newArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
              </div>

              {error && <p className="sm:col-span-2 text-[12px] text-red-600">{error}</p>}

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 rounded-[4px] border border-[#E7E2D8] px-5 text-[13px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-[4px] bg-[#141312] px-6 text-[13px] font-medium text-white hover:bg-neutral-800"
                >
                  {saving ? 'Saving...' : 'Save Perfume'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
