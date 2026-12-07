import { Headset, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import Reveal from './Reveal.jsx';

const items = [
  { icon: Truck, title: 'Free Shipping', text: 'On Orders Above ₹999' },
  { icon: ShieldCheck, title: 'Secure Payments', text: '100% Secure' },
  { icon: RotateCcw, title: 'Easy Returns', text: 'Within 7 Days' },
  { icon: Headset, title: '24/7 Customer Support', text: 'Always Here to Help' },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-6 md:px-8">
      <div className="grid grid-cols-2 gap-y-6 md:grid-cols-4 md:divide-x md:divide-neutral-300">
        {items.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 120}>
            <div className="group flex items-center justify-center gap-3 px-4">
              <Icon size={28} strokeWidth={1.5} className="transition-transform duration-300 group-hover:-translate-y-1" />
              <div>
                <p className="text-[12px] font-medium">{title}</p>
                <p className="text-[11px] text-neutral-600">{text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
