import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube } from "lucide-react";

const quick = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "About", to: "/" },
  { label: "Contact", to: "/" },
];

const cats = [
  { label: "Men's Perfumes", to: "/category/men" },
  { label: "Women's Perfumes", to: "/category/women" },
  { label: "Unisex Perfumes", to: "/category/unisex" },
  { label: "Gift Sets", to: "/category/gift-sets" },
];

const XIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-9 md:grid-cols-[1.1fr_0.9fr_0.9fr_1.3fr_1fr] md:gap-0 md:px-8">
        <div className="md:pr-8">
          <Link to="/" className="font-serif text-[48px] leading-none">
            Altira
          </Link>
          <p className="mt-3 text-[15px]">Fragrance. Elegance. You.</p>
        </div>

        <div className="md:border-l md:border-neutral-600 md:pl-6">
          <h3 className="text-[14px] font-medium">Quick Links</h3>
          <ul className="mt-3 space-y-2.5 text-[12px]">
            {quick.map((q) => (
              <li key={q.label}>
                <Link
                  to={q.to}
                  className="inline-block transition-transform duration-200 hover:translate-x-1"
                >
                  {q.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[14px] font-medium">Categories</h3>
          <ul className="mt-3 space-y-2.5 text-[12px]">
            {cats.map((c) => (
              <li key={c.to}>
                <Link
                  to={c.to}
                  className="inline-block transition-transform duration-200 hover:translate-x-1"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:pr-8">
          <h3 className="text-[14px] font-medium">Stay Connected</h3>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-3 flex h-[30px] overflow-hidden rounded-[5px] border border-white bg-white"
          >
            <input
              type="email"
              placeholder="Enter your email"
              className="min-w-0 flex-1 bg-white px-3 text-[11px] text-black outline-none placeholder:text-neutral-500"
            />
            <button className="w-[78px] bg-black text-[11px] font-medium">
              Subscribe
            </button>
          </form>
          <div className="mt-4 flex items-center gap-5">
            <a
              href="#"
              aria-label="Instagram"
              className="transition-transform duration-300 hover:-translate-y-1"
            >
              <Instagram size={20} />
            </a>
            <a
              href="#"
              aria-label="YouTube"
              className="transition-transform duration-300 hover:-translate-y-1"
            >
              <Youtube size={22} />
            </a>
            <a
              href="#"
              aria-label="Facebook"
              className="transition-transform duration-300 hover:-translate-y-1"
            >
              <Facebook size={20} />
            </a>
            <a
              href="#"
              aria-label="X"
              className="transition-transform duration-300 hover:-translate-y-1"
            >
              <XIcon />
            </a>
          </div>
        </div>

        <div className="flex items-center md:border-l md:border-neutral-600 md:pl-8">
          <p className="text-[9px]">© 2025 Altira. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
