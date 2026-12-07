import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Reveal from './Reveal.jsx';

export default function SectionHeading({ title, to = '/shop' }) {
  return (
    <Reveal>
      <div className="mb-3 flex items-end justify-between">
        <h2 className="font-serif text-[30px] leading-none">{title}</h2>
        <Link to={to} className="group flex items-center gap-2 text-[13px] font-medium">
          View All
          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </Reveal>
  );
}