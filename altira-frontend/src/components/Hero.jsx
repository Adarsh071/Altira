import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import PerfumeBottle from './PerfumeBottle.jsx';
import { useStore } from '../context/StoreContext.jsx';

const slides = ['black-square', 'clear-faceted', 'black-cyl'];

function Flower({ cx, cy, r, rot = 0, tone = '#fafafa' }) {
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <g
        className="animate-sway"
        style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: `${(Math.abs(rot) % 5) * 0.6}s` }}
      >
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy={-r * 0.7} rx={r * 0.38} ry={r * 0.75} fill={tone} stroke="#cfcfcf" strokeWidth="0.6" transform={`rotate(${a})`} />
        ))}
        <circle r={r * 0.18} fill="#9a9a9a" />
      </g>
    </g>
  );
}

function HeroArt({ variant }) {
  return (
    <>
    <div className="absolute inset-y-0 right-0 hidden w-[56%] animate-fade-in md:block">
      <svg viewBox="0 0 560 370" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="rock" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d6d6d6" />
            <stop offset="1" stopColor="#7d7d7d" />
          </linearGradient>
        </defs>
        <g stroke="#b9b9b9" strokeWidth="1.2" fill="none">
          <path d="M540 20 Q480 90 430 170" />
          <path d="M560 90 Q500 130 460 210" />
          <path d="M440 330 Q400 300 360 330" />
        </g>
        <Flower cx={520} cy={40} r={30} rot={10} />
        <Flower cx={470} cy={95} r={24} rot={40} tone="#f0f0f0" />
        <Flower cx={540} cy={135} r={26} rot={-15} />
        <Flower cx={490} cy={190} r={20} rot={25} tone="#ececec" />
        <Flower cx={430} cy={320} r={20} rot={5} tone="#f4f4f4" />
        <Flower cx={375} cy={335} r={16} rot={-30} />
        <path d="M120 370 L140 332 Q190 300 270 296 Q370 290 450 302 Q520 312 548 342 L560 370 Z" fill="url(#rock)" />
        <path d="M140 332 Q190 300 270 296 Q370 290 450 302" fill="none" stroke="#efefef" strokeWidth="3" opacity="0.7" />
      </svg>
    </div>
    <div className="pointer-events-none absolute inset-0 mx-auto hidden max-w-[1280px] animate-fade-in md:block">
      <div
        className="absolute right-[8%]"
        style={{
          bottom: 'calc(max(7.2vw, 72px) - 10px)',
          height: 'calc(100% - max(7.2vw, 72px) - 18px)',
        }}
      >
        <PerfumeBottle variant={variant} className="h-full w-auto animate-float" />
      </div>
    </div>
    </>
  );
}

export default function Hero() {
  const { siteConfig } = useStore();
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, []);

  const delay = (ms) => ({ animationDelay: `${ms}ms` });

  return (
    <section className="relative h-[368px] overflow-hidden bg-gradient-to-r from-[#f4f4f4] via-[#ececec] to-[#cdcdcd]">
      <div className="relative z-10 mx-auto h-full max-w-[1280px] px-5 md:px-8">
        <p style={delay(0)} className="animate-fade-up pt-[56px] text-[11px] font-medium tracking-[0.32em]">PREMIUM FRAGRANCES</p>
        <h1 style={delay(150)} className="mt-2 animate-fade-up font-serif text-[80px] font-normal leading-[0.95] tracking-tight md:text-[96px]">{siteConfig?.brandName || 'Altira'}</h1>
        <p style={delay(320)} className="mt-1 animate-fade-up font-serif text-[34px] italic leading-tight md:text-[46px]">{siteConfig?.bannerHeading || 'More Than a Perfume'}</p>
        <p style={delay(480)} className="mt-3 animate-fade-up text-[16px]">{siteConfig?.bannerSubheading || 'A fragrance that defines you.'}</p>
        <a
          href="#bestsellers"
          style={delay(640)}
          className="group mt-5 inline-flex h-[37px] animate-fade-up items-center gap-2 rounded-[4px] bg-black px-5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
        >
          {siteConfig?.bannerButtonText || 'Shop Now'}
          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </a>
      </div>

      {siteConfig?.bannerImageUrl ? (
        <img
          src={siteConfig.bannerImageUrl}
          alt={siteConfig.bannerHeading || 'Altira Banner'}
          className="absolute inset-y-0 right-0 hidden h-full w-[52%] object-cover opacity-85 md:block"
        />
      ) : (
        <HeroArt key={slides[i]} variant={slides[i]} />
      )}

      <div className="absolute bottom-[10px] left-5 z-10 md:left-[max(2rem,calc((100%-1280px)/2+2rem))] flex gap-2">
        {slides.map((s, n) => (
          <button
            key={s}
            onClick={() => setI(n)}
            aria-label={`Slide ${n + 1}`}
            className={`h-[7px] rounded-full transition-all duration-500 ${n === i ? 'w-5 bg-black' : 'w-[7px] bg-neutral-300'}`}
          />
        ))}
      </div>
    </section>
  );
}
