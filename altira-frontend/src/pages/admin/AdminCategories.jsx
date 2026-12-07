import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';

const EMPTY = { name: '', slug: '', imageUrl: '', displayOrder: 1, description: '', active: true };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    apiFetch('/admin/categories').then(setCategories).catch(() => {});
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, displayOrder: Number(form.displayOrder) };
      if (editingId) {
        await apiFetch(`/admin/categories/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiFetch('/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
      }
      setForm(EMPTY);
      setEditingId(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (c) => {
    setEditingId(c.id);
    setForm({
      name: c.name || '',
      slug: c.slug || '',
      imageUrl: c.imageUrl || '',
      displayOrder: c.displayOrder ?? 1,
      description: c.description || '',
      active: Boolean(c.active),
    });
  };

  const handleDelete = async (id) => {
    await apiFetch(`/admin/categories/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section className="h-fit rounded-[4px] border border-[#E7E2D8] bg-white p-6">
        <h2 className="font-serif text-[20px]">{editingId ? 'Update Category' : 'Create / Update Category'}</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-[12px] font-medium">Category Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Men's Perfumes"
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Slug (optional)</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="e.g. men"
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Image URL</label>
            <input
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Display Order</label>
            <input
              type="number"
              min={1}
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-[4px] border border-[#E7E2D8] p-3 text-[13px]"
            />
          </div>
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Active
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="h-10 flex-1 rounded-[4px] bg-[#141312] text-[12px] font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
            >
              {saving ? 'Saving...' : 'Save Category'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => { setEditingId(null); setForm(EMPTY); }}
                className="h-10 rounded-[4px] border border-[#E7E2D8] px-4 text-[12px]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-x-auto rounded-[4px] border border-[#E7E2D8] bg-white">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1EDE5]">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-[#FAF9F6]">
                <td className="px-4 py-3 font-medium">{c.displayOrder}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-[11px] text-[#78716C]">{c.description}</p>
                </td>
                <td className="px-4 py-3 font-mono text-[12px]">{c.slug}</td>
                <td className="px-4 py-3">
                  <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${c.active ? 'bg-[#F3EFE8]' : 'bg-neutral-100 text-neutral-500'}`}>
                    {c.active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => handleEdit(c)} className="rounded-[3px] border border-[#E7E2D8] px-2.5 py-1 text-[11.5px]">Edit</button>
                  <button onClick={() => handleDelete(c.id)} className="rounded-[3px] border border-red-200 px-2.5 py-1 text-[11.5px] text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
