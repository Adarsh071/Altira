import { ArrowRight } from 'lucide-react';
import PerfumeBottle from './PerfumeBottle.jsx';
import Reveal from './Reveal.jsx';

export default function PromoBanner() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-7 md:px-8">
      <Reveal>
        <div className="relative h-[170px] overflow-hidden rounded-md bg-gradient-to-r from-[#efefef] via-[#e6e6e6] to-[#d9d9d9]">
          <svg viewBox="0 0 700 170" className="absolute inset-y-0 right-0 hidden h-full w-[65%] md:block" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="swirl" x1="0" x2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="1" stopColor="#bdbdbd" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            <path d="M0 150 Q150 60 300 110 T560 40 T700 20 L700 170 L0 170 Z" fill="url(#swirl)" />
            <path className="animate-drift" d="M60 170 Q220 100 360 140 T620 70 L700 60 L700 190 L60 190 Z" fill="#ffffff" opacity="0.45" />
            <path className="animate-drift" style={{ animationDelay: '-3s' }} d="M200 -10 Q300 60 420 30 T700 80 L700 -10 Z" fill="#ffffff" opacity="0.5" />
          </svg>
          <div className="absolute -bottom-6 right-[6%] hidden animate-float md:block">
            <PerfumeBottle variant="black-square" className="h-[190px] w-auto rotate-[-18deg]" />
          </div>

          <div className="relative z-10 flex h-full flex-col justify-center px-9">
            <h2 className="font-serif text-[34px] leading-tight">Luxury in Every Spray</h2>
            <p className="mt-1 text-[15px]">Elevate your presence with Altira.</p>
            <a
              href="#bestsellers"
              className="group mt-4 inline-flex h-[30px] w-[146px] items-center justify-center gap-2 rounded-[4px] bg-black text-[12px] font-medium text-white transition-colors hover:bg-neutral-800"
            >
              Explore Collection
              <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
