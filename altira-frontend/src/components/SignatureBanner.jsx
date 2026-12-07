import { ArrowRight } from 'lucide-react';
import PerfumeBottle from './PerfumeBottle.jsx';
import Reveal from './Reveal.jsx';

export default function SignatureBanner() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-9 md:px-8">
      <Reveal>
        <div className="relative h-[200px] overflow-hidden rounded-md bg-gradient-to-br from-[#0a0a0a] via-[#171717] to-[#2e2e2e] text-white">
          <svg viewBox="0 0 600 200" className="absolute inset-y-0 right-0 hidden h-full w-[55%] md:block" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
            <circle cx="360" cy="100" r="150" fill="none" stroke="#fff" strokeOpacity="0.08" />
            <circle cx="360" cy="100" r="105" fill="none" stroke="#fff" strokeOpacity="0.12" />
            <circle cx="360" cy="100" r="60" fill="#fff" fillOpacity="0.06" />
          </svg>

          <div className="absolute inset-y-0 right-[8%] hidden items-end gap-4 pb-5 md:flex">
            <PerfumeBottle variant="clear-faceted" className="h-[130px] w-auto animate-float" />
            <PerfumeBottle variant="black-square" className="h-[165px] w-auto animate-float [animation-delay:-2s]" />
            <PerfumeBottle variant="clear-silver" className="h-[140px] w-auto animate-float [animation-delay:-4s]" />
          </div>

          <div className="relative z-10 flex h-full flex-col justify-center px-9">
            <h2 className="font-serif text-[34px] leading-tight">The Signature Collection</h2>
            <p className="mt-1 text-[15px] text-neutral-300">Rich notes, made to last all day.</p>
            <a
              href="#products"
              className="group mt-4 inline-flex h-[30px] w-[130px] items-center justify-center gap-2 rounded-[4px] bg-white text-[12px] font-medium text-black transition-colors hover:bg-neutral-200"
            >
              Discover Now
              <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
