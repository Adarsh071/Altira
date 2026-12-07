import SectionHeading from './SectionHeading.jsx';
import ProductCard from './ProductCard.jsx';
import Reveal from './Reveal.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function Bestsellers() {
  const { bestSellers } = useStore();
  return (
    <section id="bestsellers" className="mx-auto max-w-[1280px] px-5 pt-9 md:px-8">
      <SectionHeading title="Our Bestsellers" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-[17px]">
        {bestSellers.map((p, i) => (
          <Reveal key={p.id} delay={i * 120}>
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
