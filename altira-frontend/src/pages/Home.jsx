import Hero from '../components/Hero.jsx';
import Categories from '../components/Categories.jsx';
import Bestsellers from '../components/Bestsellers.jsx';
import SignatureBanner from '../components/SignatureBanner.jsx';
import OurProducts from '../components/OurProducts.jsx';
import PromoBanner from '../components/PromoBanner.jsx';
import Features from '../components/Features.jsx';

export default function Home() {
  return (
    <main>
      <Hero />
      <Categories />
      <Bestsellers />
      <SignatureBanner />
      <OurProducts />
      <PromoBanner />
      <Features />
    </main>
  );
}
