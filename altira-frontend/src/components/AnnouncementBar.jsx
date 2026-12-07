import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export default function AnnouncementBar() {
  const { siteConfig } = useStore();
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="relative flex h-[27px] items-center justify-center bg-black text-[12px] font-medium text-white">
      <Tag size={14} className="mr-2 -scale-x-100" />
      {siteConfig?.promoText || 'Free Shipping on Orders Above ₹999'}
      <button
        onClick={() => setOpen(false)}
        aria-label="Close announcement"
        className="absolute right-4 top-1/2 -translate-y-1/2"
      >
        <X size={14} />
      </button>
    </div>
  );
}
