import { useId } from 'react';

const serif = { fontFamily: "'Playfair Display', Georgia, serif" };

/**
 * Vector perfume bottles so the project works without photo files.
 * Replace with <img src="..."> when you have real product photos.
 */
export default function PerfumeBottle({ variant = 'black-square', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;

  const defs = (
    <defs>
      <linearGradient id={id('dark')} x1="0" x2="1">
        <stop offset="0" stopColor="#2b2b2b" />
        <stop offset="0.45" stopColor="#050505" />
        <stop offset="1" stopColor="#1d1d1d" />
      </linearGradient>
      <linearGradient id={id('glass')} x1="0" x2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#e9e9e9" />
        <stop offset="1" stopColor="#fafafa" />
      </linearGradient>
      <linearGradient id={id('silver')} x1="0" x2="1">
        <stop offset="0" stopColor="#f3f3f3" />
        <stop offset="0.5" stopColor="#8d8d8d" />
        <stop offset="1" stopColor="#e4e4e4" />
      </linearGradient>
      <filter id={id('shadow')} x="-20%" y="-10%" width="140%" height="130%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodOpacity="0.18" />
      </filter>
    </defs>
  );

  if (variant === 'gift' || variant === 'gift-light') {
    const light = variant === 'gift-light';
    return (
      <svg viewBox="0 0 200 160" className={className} role="img" aria-label="Altira gift set">
        {defs}
        <g filter={`url(#${id('shadow')})`}>
          <rect x="8" y="22" width="132" height="118" fill={light ? '#f1ede6' : '#0a0a0a'} stroke={light ? '#cfc8ba' : 'none'} />
          <rect x="8" y="22" width="132" height="10" fill={light ? '#d8d2c6' : '#2a2a2a'} />
          <text x="74" y="88" textAnchor="middle" fill={light ? '#1a1a1a' : '#fff'} fontSize="24" style={serif}>Altira</text>
          <rect x="160" y="52" width="14" height="88" rx="1.5" fill={light ? '#cfcfcf' : '#0a0a0a'} />
          <rect x="161" y="36" width="12" height="18" fill={light ? '#8d8d8d' : '#0a0a0a'} />
          <rect x="160" y="52" width="14" height="3" fill="#8d8d8d" />
        </g>
      </svg>
    );
  }

  const isDark = variant === 'black-square' || variant === 'black-cyl';
  const bodyFill = isDark ? `url(#${id('dark')})` : `url(#${id('glass')})`;

  return (
    <svg viewBox="0 0 160 240" className={className} role="img" aria-label="Altira perfume bottle">
      {defs}
      <g filter={`url(#${id('shadow')})`}>
        {variant === 'black-square' && (
          <>
            <rect x="54" y="6" width="52" height="50" rx="3" fill="#0b0b0b" />
            <rect x="62" y="56" width="36" height="12" fill={`url(#${id('silver')})`} />
            <rect x="12" y="68" width="136" height="164" rx="4" fill="#d9d9d9" opacity="0.55" />
            <rect x="16" y="72" width="128" height="156" rx="3" fill={bodyFill} />
            <rect x="40" y="112" width="80" height="86" fill="#0d0d0d" stroke="#3a3a3a" strokeWidth="0.8" />
            <text x="80" y="152" textAnchor="middle" fill="#fff" fontSize="20" style={serif}>Altira</text>
            <text x="80" y="184" textAnchor="middle" fill="#cfcfcf" fontSize="5" letterSpacing="1">EAU DE PARFUM</text>
          </>
        )}

        {variant === 'clear-faceted' && (
          <>
            <polygon points="56,22 66,6 94,6 104,22 104,54 56,54" fill={`url(#${id('glass')})`} stroke="#bdbdbd" strokeWidth="1" />
            <rect x="64" y="54" width="32" height="14" fill={`url(#${id('silver')})`} />
            <rect x="16" y="68" width="128" height="164" rx="10" fill={bodyFill} stroke="#c4c4c4" strokeWidth="1.2" />
            <rect x="26" y="120" width="108" height="104" rx="6" fill="#efefef" opacity="0.85" />
            <text x="80" y="168" textAnchor="middle" fill="#2b2b2b" fontSize="20" style={serif}>Altira</text>
          </>
        )}

        {variant === 'black-cyl' && (
          <>
            <rect x="52" y="6" width="56" height="58" rx="2" fill="#0b0b0b" />
            <rect x="52" y="6" width="6" height="58" fill="#2c2c2c" />
            <rect x="22" y="64" width="116" height="168" rx="6" fill={bodyFill} />
            <text x="80" y="156" textAnchor="middle" fill="#9c9c9c" fontSize="19" style={serif}>Altira</text>
          </>
        )}

        {variant === 'clear-silver' && (
          <>
            <rect x="52" y="6" width="56" height="42" rx="2" fill={`url(#${id('silver')})`} />
            <rect x="64" y="48" width="32" height="14" fill="#cfcfcf" />
            <rect x="22" y="62" width="116" height="170" rx="4" fill={bodyFill} stroke="#c4c4c4" strokeWidth="1.2" />
            <rect x="30" y="118" width="100" height="106" rx="3" fill="#ededed" opacity="0.9" />
            <text x="80" y="166" textAnchor="middle" fill="#777" fontSize="19" style={serif}>Altira</text>
          </>
        )}
      </g>
    </svg>
  );
}
