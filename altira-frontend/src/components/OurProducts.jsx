import SectionHeading from './SectionHeading.jsx';
import ProductCard from './ProductCard.jsx';
import Reveal from './Reveal.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function OurProducts() {
  const { products } = useStore();
  return (
    <section id="products" className="mx-auto max-w-[1280px] px-5 pt-9 md:px-8">
      <SectionHeading title="Our Products" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-[17px]">
        {products.slice(4, 12).map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 120}>
            <ProductCard product={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
