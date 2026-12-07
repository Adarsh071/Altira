import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { categories, formatPrice } from '../data/products.js';

const PER_PAGE = 12;

/* ---------- derived data (from each product's notes and details) ---------- */
const FAMILY_KEYWORDS = {
  Woody: ['cedar', 'sandalwood', 'vetiver', 'oud', 'patchouli', 'guaiac', 'birch', 'driftwood', 'amberwood', 'oakmoss', 'suede', 'cashmeran'],
  Floral: ['rose', 'jasmine', 'peony', 'lily', 'iris', 'orchid', 'magnolia', 'ylang', 'tuberose', 'neroli', 'freesia', 'blossom', 'heliotrope', 'violet', 'lotus', 'geranium'],
  Fresh: ['bergamot', 'lemon', 'grapefruit', 'mandarin', 'lime', 'mint', 'sea salt', 'green', 'pear', 'lychee', 'tea', 'sage', 'lavender', 'ambroxan', 'juniper', 'fig', 'orange'],
  Spicy: ['pepper', 'saffron', 'cinnamon', 'cardamom', 'nutmeg', 'incense', 'tobacco', 'leather'],
  Sweet: ['vanilla', 'tonka', 'honey', 'amber', 'cherry', 'almond', 'coconut', 'benzoin', 'labdanum'],
};
const FAMILIES = Object.keys(FAMILY_KEYWORDS);

const getFamilies = (p) => {
  if (!p.notes || p.category === 'gift-sets') return [];
  const text = Object.values(p.notes).join(' ').toLowerCase();
  return FAMILIES.filter((f) => FAMILY_KEYWORDS[f].some((k) => text.includes(k)));
};

const LONG_BUCKETS = [
  { id: 'short', label: 'Up to 7 hours', test: (h) => h <= 7 },
  { id: 'medium', label: '8–9 hours', test: (h) => h >= 8 && h <= 9 },
  { id: 'long', label: '10+ hours', test: (h) => h >= 10 },
];

const getLong = (p) => {
  const m = /(\d+)\D+(\d+)/.exec(p.details?.Longevity || '');
  if (!m) return null;
  const hi = Number(m[2]);
  return LONG_BUCKETS.find((b) => b.test(hi))?.id ?? null;
};

const buildCatalog = (list) => list.map((p) => ({ ...p, families: getFamilies(p), long: getLong(p) }));

const PRICE_PRESETS = [
  { label: 'Under ₹2,000', min: null, max: 1999 },
  { label: '₹2,000 – ₹2,999', min: 2000, max: 2999 },
  { label: '₹3,000 – ₹3,999', min: 3000, max: 3999 },
  { label: '₹4,000 & above', min: 4000, max: null },
];

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'low', label: 'Price: Low to High' },
  { value: 'high', label: 'Price: High to Low' },
  { value: 'az', label: 'Name: A to Z' },
  { value: 'za', label: 'Name: Z to A' },
];

/* ---------- helpers ---------- */
const readList = (sp, k) => (sp.get(k) ? sp.get(k).split(',').filter(Boolean) : []);
const readNum = (sp, k) => {
  const v = sp.get(k);
  if (v === null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** skip = the filter group to ignore (used to compute facet counts) */
const matches = (p, f, skip) => {
  if (skip !== 'q' && f.q) {
    const hay = `${p.name} ${p.type} ${p.description} ${Object.values(p.notes || {}).join(' ')}`.toLowerCase();
    if (!f.q.toLowerCase().split(/\s+/).every((t) => hay.includes(t))) return false;
  }
  if (skip !== 'category' && f.categories.length && !f.categories.includes(p.category)) return false;
  if (skip !== 'family' && f.families.length && !f.families.some((x) => p.families.includes(x))) return false;
  if (skip !== 'long' && f.longs.length && !f.longs.includes(p.long)) return false;
  if (skip !== 'price') {
    if (f.min !== null && p.price < f.min) return false;
    if (f.max !== null && p.price > f.max) return false;
  }
  return true;
};

/* ---------- small UI pieces ---------- */
function FilterSection({ title, children }) {
  return (
    <details open className="border-b border-neutral-200 py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={16} className="transition-transform duration-300 [details[open]_&]:rotate-180" />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

function CheckRow({ label, count = 0, checked, onChange }) {
  const disabled = count === 0 && !checked;
  return (
    <label className={`flex items-center justify-between py-1.5 text-[13px] ${disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}>
      <span className="flex items-center gap-2.5">
        <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} className="h-4 w-4 accent-black" />
        {label}
      </span>
      <span className="text-[12px] text-neutral-400">{count}</span>
    </label>
  );
}

/* ---------- page ---------- */
export default function ShopPage() {
  const { products } = useStore();
  const catalog = useMemo(() => buildCatalog(products), [products]);
  const [sp, setSp] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const resultsRef = useRef(null);

  const f = useMemo(
    () => ({
      q: sp.get('q') || '',
      categories: readList(sp, 'category'),
      families: readList(sp, 'family'),
      longs: readList(sp, 'long'),
      min: readNum(sp, 'min'),
      max: readNum(sp, 'max'),
    }),
    [sp]
  );
  const sort = sp.get('sort') || 'featured';

  const update = (patch) => {
    const next = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => {
      const empty = v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0);
      if (empty) next.delete(k);
      else next.set(k, Array.isArray(v) ? v.join(',') : String(v));
    });
    if (!('page' in patch)) next.delete('page');
    setSp(next, { replace: true });
  };

  const toggle = (param, current, value) =>
    update({ [param]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value] });

  const clearAll = () => {
    const next = new URLSearchParams();
    if (sp.get('sort')) next.set('sort', sp.get('sort'));
    setSp(next, { replace: true });
  };

  /* price inputs */
  const [minIn, setMinIn] = useState('');
  const [maxIn, setMaxIn] = useState('');
  useEffect(() => {
    setMinIn(f.min ?? '');
    setMaxIn(f.max ?? '');
  }, [f.min, f.max]);

  const applyPrice = () => {
    let lo = minIn === '' ? null : Math.max(0, Number(minIn));
    let hi = maxIn === '' ? null : Math.max(0, Number(maxIn));
    if (lo !== null && hi !== null && lo > hi) [lo, hi] = [hi, lo];
    update({ min: lo, max: hi });
  };

  /* facet counts (each group ignores its own selection) */
  const counts = useMemo(() => {
    const countBy = (skip, pick) => {
      const out = {};
      catalog.forEach((p) => {
        if (matches(p, f, skip)) pick(p).forEach((k) => { out[k] = (out[k] || 0) + 1; });
      });
      return out;
    };
    return {
      category: countBy('category', (p) => [p.category]),
      family: countBy('family', (p) => p.families),
      long: countBy('long', (p) => (p.long ? [p.long] : [])),
    };
  }, [catalog, f]);

  /* results */
  const results = useMemo(() => {
    const items = catalog.filter((p) => matches(p, f));
    if (sort === 'low') return [...items].sort((a, b) => a.price - b.price);
    if (sort === 'high') return [...items].sort((a, b) => b.price - a.price);
    if (sort === 'az') return [...items].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'za') return [...items].sort((a, b) => b.name.localeCompare(a.name));
    return items;
  }, [catalog, f, sort]);

  const totalPages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const page = Math.min(Math.max(1, Number(sp.get('page')) || 1), totalPages);
  const start = (page - 1) * PER_PAGE;
  const visible = results.slice(start, start + PER_PAGE);

  const goPage = (n) => {
    update({ page: n === 1 ? null : n });
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* active filter chips */
  const priceLabel =
    f.min !== null && f.max !== null
      ? `${formatPrice(f.min)} – ${formatPrice(f.max)}`
      : f.min !== null
        ? `${formatPrice(f.min)} & above`
        : `Up to ${formatPrice(f.max ?? 0)}`;

  const chips = [
    ...(f.q ? [{ key: 'q', label: `“${f.q}”`, clear: () => update({ q: null }) }] : []),
    ...f.categories.map((id) => ({
      key: `c-${id}`,
      label: categories.find((c) => c.id === id)?.name ?? id,
      clear: () => toggle('category', f.categories, id),
    })),
    ...f.families.map((id) => ({ key: `f-${id}`, label: id, clear: () => toggle('family', f.families, id) })),
    ...f.longs.map((id) => ({
      key: `l-${id}`,
      label: LONG_BUCKETS.find((b) => b.id === id)?.label ?? id,
      clear: () => toggle('long', f.longs, id),
    })),
    ...(f.min !== null || f.max !== null
      ? [{ key: 'price', label: priceLabel, clear: () => update({ min: null, max: null }) }]
      : []),
  ];

  const selectClass = 'h-9 rounded-[4px] border border-neutral-300 bg-white px-3 text-[13px]';

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <span className="text-black">All Products</span>
      </nav>

      <div className="mt-5 animate-fade-up">
        <h1 className="font-serif text-[40px] leading-tight md:text-[52px]">All Products</h1>
        <p className="mt-1 text-[14px] text-neutral-600">
          Explore every fragrance and gift set from Altira in one place.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* ---------------- Filters ---------------- */}
        <aside
          className={`${
            drawer ? 'fixed inset-0 z-40 flex flex-col overflow-y-auto bg-white px-5 pb-5 pt-4' : 'hidden'
          } lg:sticky lg:inset-auto lg:top-[84px] lg:z-auto lg:block lg:max-h-[calc(100vh-100px)] lg:self-start lg:overflow-y-auto lg:bg-transparent lg:p-0 lg:pr-2`}
        >
          <div className="mb-3 flex items-center justify-between lg:hidden">
            <h2 className="font-serif text-[26px]">Filters</h2>
            <button onClick={() => setDrawer(false)} aria-label="Close filters"><X size={22} /></button>
          </div>

          <div className="hidden items-center justify-between border-b border-neutral-200 pb-3 lg:flex">
            <h2 className="text-[15px] font-semibold">Filters</h2>
            {chips.length > 0 && (
              <button onClick={clearAll} className="text-[12px] underline underline-offset-2">Clear all</button>
            )}
          </div>

          <div className="border-b border-neutral-200 py-4">
            <label className="flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-neutral-100 px-3.5">
              <Search size={16} />
              <input
                type="text"
                value={f.q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search products..."
                className="w-full bg-transparent text-[13px] outline-none placeholder:text-neutral-500"
              />
            </label>
          </div>

          <FilterSection title="Category">
            {categories.map((c) => (
              <CheckRow
                key={c.id}
                label={c.name}
                count={counts.category[c.id] || 0}
                checked={f.categories.includes(c.id)}
                onChange={() => toggle('category', f.categories, c.id)}
              />
            ))}
          </FilterSection>

          <FilterSection title="Price">
            <div className="flex flex-wrap gap-2">
              {PRICE_PRESETS.map((p) => {
                const active = f.min === p.min && f.max === p.max;
                return (
                  <button
                    key={p.label}
                    onClick={() => update({ min: active ? null : p.min, max: active ? null : p.max })}
                    className={`rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
                      active ? 'border-black bg-black text-white' : 'border-neutral-300 hover:border-black'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={minIn}
                onChange={(e) => setMinIn(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applyPrice()}
                placeholder="Min ₹"
                aria-label="Minimum price"
                className="h-9 w-full rounded-[4px] border border-neutral-300 px-2 text-[13px]"
              />
              <span className="text-neutral-400">–</span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={maxIn}
                onChange={(e) => setMaxIn(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applyPrice()}
                placeholder="Max ₹"
                aria-label="Maximum price"
                className="h-9 w-full rounded-[4px] border border-neutral-300 px-2 text-[13px]"
              />
            </div>
            <button
              onClick={applyPrice}
              className="mt-2 h-9 w-full rounded-[4px] bg-black text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
            >
              Apply
            </button>
          </FilterSection>

          <FilterSection title="Scent family">
            {FAMILIES.map((fam) => (
              <CheckRow
                key={fam}
                label={fam}
                count={counts.family[fam] || 0}
                checked={f.families.includes(fam)}
                onChange={() => toggle('family', f.families, fam)}
              />
            ))}
          </FilterSection>

          <FilterSection title="Longevity">
            {LONG_BUCKETS.map((b) => (
              <CheckRow
                key={b.id}
                label={b.label}
                count={counts.long[b.id] || 0}
                checked={f.longs.includes(b.id)}
                onChange={() => toggle('long', f.longs, b.id)}
              />
            ))}
          </FilterSection>

          <div className="mt-6 flex gap-3 lg:hidden">
            <button onClick={clearAll} className="h-11 flex-1 rounded-[4px] border border-neutral-300 text-[14px] font-medium">
              Clear all
            </button>
            <button onClick={() => setDrawer(false)} className="h-11 flex-1 rounded-[4px] bg-black text-[14px] font-medium text-white">
              Show {results.length} results
            </button>
          </div>
        </aside>

        {/* ---------------- Results ---------------- */}
        <section ref={resultsRef} className="scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDrawer(true)}
                className="flex h-9 items-center gap-2 rounded-[4px] border border-neutral-300 px-3 text-[13px] font-medium lg:hidden"
              >
                <SlidersHorizontal size={15} />
                Filters{chips.length > 0 ? ` (${chips.length})` : ''}
              </button>
              <p className="text-[13px] text-neutral-600">
                {results.length > 0 ? (
                  <>
                    Showing <span className="font-medium text-black">{start + 1}–{start + visible.length}</span> of{' '}
                    <span className="font-medium text-black">{results.length}</span> products
                  </>
                ) : (
                  '0 products'
                )}
              </p>
            </div>
            <label className="flex items-center gap-2 text-[13px]">
              Sort by
              <select value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? null : e.target.value })} className={selectClass}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button
                  key={c.key}
                  onClick={c.clear}
                  className="flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-[12px] transition-colors hover:bg-neutral-200"
                >
                  {c.label}
                  <X size={12} />
                </button>
              ))}
              <button onClick={clearAll} className="ml-1 text-[12px] underline underline-offset-2">Clear all</button>
            </div>
          )}

          {visible.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-[17px]">
              {visible.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 100}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-md bg-mist px-6 py-16 text-center">
              <p className="font-serif text-[26px]">No products match your filters</p>
              <p className="mt-2 text-[14px] text-neutral-600">Try removing a filter or searching for something else.</p>
              <button onClick={clearAll} className="mt-5 h-[38px] rounded-[4px] bg-black px-6 text-[13px] font-medium text-white">
                Clear all filters
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              <button
                disabled={page === 1}
                onClick={() => goPage(page - 1)}
                aria-label="Previous page"
                className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-neutral-300 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => goPage(n)}
                  aria-current={n === page ? 'page' : undefined}
                  className={`h-9 min-w-9 rounded-[4px] px-3 text-[13px] ${
                    n === page ? 'bg-black text-white' : 'border border-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                disabled={page === totalPages}
                onClick={() => goPage(page + 1)}
                aria-label="Next page"
                className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-neutral-300 disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}