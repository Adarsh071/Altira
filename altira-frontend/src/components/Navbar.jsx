import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Heart,
  LogIn,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";

const perfumeMenu = [
  { label: "All Products", to: "/shop" },
  { label: "Men's Perfumes", to: "/category/men" },
  { label: "Women's Perfumes", to: "/category/women" },
  { label: "Unisex Perfumes", to: "/category/unisex" },
];

const underline =
  "relative pb-0.5 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-black after:transition-all after:duration-300 hover:after:w-full group-hover:after:w-full";

export default function Navbar() {
  const { count } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-30 animate-fade-in border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[60px] max-w-[1280px] items-center gap-6 px-5 md:px-8">
        <button
          className="lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link
          to="/"
          className="font-serif text-[34px] leading-none tracking-tight"
        >
          Altira
        </Link>

        <nav className="ml-4 hidden items-center gap-6 lg:flex">
          <div className="group relative">
            <button
              type="button"
              className="flex items-center gap-1 text-[13px] font-medium"
            >
              <span className={underline}>Perfumes</span>
              <ChevronDown
                size={12}
                className="transition-transform duration-300 group-hover:rotate-180"
              />
            </button>
            <div className="invisible absolute left-0 top-full pt-3 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="w-[200px] rounded-md border border-neutral-200 bg-white py-2 shadow-lg">
                {perfumeMenu.map((m) => (
                  <Link
                    key={m.to}
                    to={m.to}
                    className="block px-4 py-2 text-[13px] hover:bg-neutral-100"
                  >
                    {m.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link to="/category/gift-sets" className="text-[13px] font-medium">
            <span className={underline}>Gift Sets</span>
          </Link>
          <a
            href="#"
            className="flex items-center gap-1 text-[13px] font-medium"
          >
            <span className={underline}>Collections</span>
            <ChevronDown size={12} />
          </a>
        </nav>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = term.trim();
            navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
          }}
          className="ml-4 hidden h-[32px] w-[326px] items-center gap-2 rounded-full border border-neutral-200 bg-neutral-100 px-3.5 md:flex lg:ml-8"
        >
          <Search size={16} />
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search perfumes..."
            className="w-full bg-transparent text-[11px] outline-none placeholder:text-neutral-500"
          />
        </form>
        <div className="ml-auto flex items-center gap-4">
          <button
            aria-label="Cart"
            className="relative transition-transform duration-200 hover:scale-110"
          >
            <Link
              to="/cart"
              aria-label="Cart"
              className="relative transition-transform duration-200 hover:scale-110"
            >
              <ShoppingCart size={22} />
              <span
                key={count}
                className="absolute -right-2 -top-2 flex h-[14px] min-w-[14px] animate-pop items-center justify-center rounded-full bg-black px-1 text-[9px] font-semibold text-white"
              >
                {count}
              </span>
            </Link>
          </button>
          {isAuthenticated ? (
            <Link
              to="/account"
              aria-label="Account"
              title={user?.name || "Account"}
              className="transition-transform duration-200 hover:scale-110"
            >
              <User size={22} />
            </Link>
          ) : (
            <Link
              to="/login"
              aria-label="Login"
              title="Sign In"
              className="transition-transform duration-200 hover:scale-110"
            >
              <LogIn size={22} />
            </Link>
          )}
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            title="Wishlist"
            className="relative transition-transform duration-200 hover:scale-110"
          >
            <Heart size={22} />
            {wishlistCount > 0 && (
              <span
                key={wishlistCount}
                className="absolute -right-2 -top-2 flex h-[14px] min-w-[14px] animate-pop items-center justify-center rounded-full bg-black px-1 text-[9px] font-semibold text-white"
              >
                {wishlistCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-3 border-t border-neutral-200 px-5 py-4 lg:hidden">
          {perfumeMenu.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              onClick={close}
              className="text-sm font-medium"
            >
              {m.label}
            </Link>
          ))}
          <Link
            to="/category/gift-sets"
            onClick={close}
            className="text-sm font-medium"
          >
            Gift Sets
          </Link>
        </nav>
      )}
    </header>
  );
}
