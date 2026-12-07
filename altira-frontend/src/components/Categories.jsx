import { Link } from 'react-router-dom';
import PerfumeBottle from './PerfumeBottle.jsx';
import SectionHeading from './SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import { categories } from '../data/products.js';

export default function Categories() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-8 md:px-8">
      <SectionHeading title="Shop by Category" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-[17px]">
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 100}>
            <Link
              to={`/category/${c.id}`}
              className="group flex h-[188px] flex-col items-center rounded-md bg-mist pb-3 pt-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex flex-1 items-center justify-center">
                <PerfumeBottle
                  variant={c.variant}
                  className={`${c.variant === 'gift' ? 'h-[120px]' : 'h-[134px]'} w-auto transition-transform duration-500 group-hover:scale-110`}
                />
              </div>
              <span className="text-[13px] font-medium">{c.name}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
