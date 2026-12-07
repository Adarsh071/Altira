import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import PerfumeBottle from '../components/PerfumeBottle.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { categories } from '../data/products.js';

const info = {
  men: {
    title: "Men's Perfumes",
    blurb: 'Bold woods, deep spice and fresh citrus, made for every kind of day.',
    variant: 'black-square',
  },
  women: {
    title: "Women's Perfumes",
    blurb: 'Soft florals, glowing musk and sweet notes that stay with you.',
    variant: 'clear-faceted',
  },
  unisex: {
    title: 'Unisex Perfumes',
    blurb: 'Scents made to be shared. Balanced, modern and never predictable.',
    variant: 'black-cyl',
  },
  'gift-sets': {
    title: 'Gift Sets',
    blurb: 'Beautifully boxed sets for birthdays, weddings and every moment worth celebrating.',
    variant: 'gift',
  },
};

const sorts = [
  { value: 'featured', label: 'Featured' },
  { value: 'low', label: 'Price: Low to High' },
  { value: 'high', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A to Z' },
];

const ranges = [
  { value: 'all', label: 'All prices', test: () => true },
  { value: 'u2000', label: 'Under ₹2,000', test: (p) => p.price < 2000 },
  { value: 'mid', label: '₹2,000 – ₹2,999', test: (p) => p.price >= 2000 && p.price < 3000 },
  { value: 'o3000', label: '₹3,000 and above', test: (p) => p.price >= 3000 },
];

export default function CategoryPage() {
  const { slug } = useParams();
  const { products } = useStore();
  const meta = info[slug];
  const [sort, setSort] = useState('featured');
  const [range, setRange] = useState('all');

  useEffect(() => {
    setSort('featured');
    setRange('all');
  }, [slug]);

  const total = useMemo(() => products.filter((p) => p.category === slug).length, [products, slug]);

  const list = useMemo(() => {
    const test = ranges.find((r) => r.value === range).test;
    const items = products.filter((p) => p.category === slug && test(p));
    if (sort === 'low') return [...items].sort((a, b) => a.price - b.price);
    if (sort === 'high') return [...items].sort((a, b) => b.price - a.price);
    if (sort === 'name') return [...items].sort((a, b) => a.name.localeCompare(b.name));
    return items;
  }, [products, slug, sort, range]);

  if (!meta) {
    return (
      <main className="mx-auto max-w-[1280px] px-8 py-24 text-center">
        <h1 className="font-serif text-4xl">Category not found</h1>
        <Link to="/" className="mt-6 inline-block rounded-[4px] bg-black px-6 py-3 text-sm text-white">
          Back to home
        </Link>
      </main>
    );
  }

  const selectClass = 'h-9 rounded-[4px] border border-neutral-300 bg-white px-3 text-[13px]';

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <span className="text-black">{meta.title}</span>
      </nav>

      <section className="relative mt-5 min-h-[200px] overflow-hidden rounded-md bg-gradient-to-r from-[#f4f4f4] via-[#ececec] to-[#cdcdcd]">
        <div className="relative z-10 max-w-[520px] animate-fade-up px-8 py-10 md:py-12">
          <h1 className="font-serif text-[40px] leading-tight md:text-[52px]">{meta.title}</h1>
          <p className="mt-3 text-[15px] text-neutral-700">{meta.blurb}</p>
          <p className="mt-4 text-[12px] text-neutral-600">{total} products</p>
        </div>
        <div className="pointer-events-none absolute bottom-4 right-[8%] hidden h-[80%] md:block">
          <PerfumeBottle variant={meta.variant} className="h-full w-auto animate-float" />
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <p className="text-[13px] text-neutral-600">
          Showing <span className="font-medium text-black">{list.length}</span> of {total} products
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-[13px]">
            <SlidersHorizontal size={15} />
            <select value={range} onChange={(e) => setRange(e.target.value)} className={selectClass} aria-label="Filter by price">
              {ranges.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-[13px]">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectClass}>
              {sorts.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {list.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-[17px]">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 100}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-md bg-mist py-16 text-center">
          <p className="font-serif text-[24px]">No products in this price range</p>
          <button
            onClick={() => setRange('all')}
            className="mt-4 h-[36px] rounded-[4px] bg-black px-5 text-[13px] font-medium text-white"
          >
            Show all prices
          </button>
        </div>
      )}

      <section className="mt-16">
        <h2 className="mb-4 font-serif text-[30px]">Explore More</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-[17px]">
          {categories
            .filter((c) => c.id !== slug)
            .map((c) => (
              <Link
                key={c.id}
                to={`/category/${c.id}`}
                className="group flex h-[120px] items-center justify-between rounded-md bg-mist px-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="font-serif text-[22px]">{c.name}</span>
                <PerfumeBottle
                  variant={c.variant}
                  className="h-[90px] w-auto transition-transform duration-500 group-hover:scale-110"
                />
              </Link>
            ))}
        </div>
      </section>
    </main>
  );
}
