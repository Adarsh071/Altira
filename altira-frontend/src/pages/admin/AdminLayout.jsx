import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ExternalLink, LogOut, Menu, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', title: 'Executive Dashboard', end: true },
  { to: '/admin/orders', label: 'Orders', title: 'Order Management' },
  { to: '/admin/products', label: 'Perfumes & Catalog', title: 'Perfume Catalog Management' },
  { to: '/admin/categories', label: 'Categories', title: 'Perfume Categories' },
  { to: '/admin/inventory', label: 'Inventory & Stock', title: 'Perfume Inventory & Stock Ledger' },
  { to: '/admin/customers', label: 'Customers', title: 'Customer Management' },
  { to: '/admin/payments', label: 'Payments', title: 'Gateway Payment Monitoring' },
  { to: '/admin/refunds', label: 'Refunds', title: 'Refund Management' },
  { to: '/admin/coupons', label: 'Coupons', title: 'Coupons & Promotional Codes' },
  { to: '/admin/shipments', label: 'Shipments', title: 'Shipment & Courier Management' },
  { to: '/admin/delivery', label: 'Delivery & PIN Rules', title: 'Delivery & PIN Code Rules' },
  { to: '/admin/returns', label: 'Returns', title: 'Return Requests Management' },
  { to: '/admin/homepage', label: 'Homepage', title: 'Atelier Homepage & Merchandising' },
  { to: '/admin/settings', label: 'Store Settings', title: 'Store Settings' },
];

export default function AdminLayout() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-[14px] text-[#78716C]">
        Loading Admin Atelier...
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return <Navigate to="/login?redirect=/admin" replace />;
  }

  const currentNav =
    NAV_ITEMS.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to))) || NAV_ITEMS[0];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#141312] text-[#E7E2D8]">
      <div className="flex items-center justify-between border-b border-[#2A2622] px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B08D57]/60 text-[#C5A46D]">
            <Sparkles size={16} />
          </div>
          <div>
            <p className="font-serif text-[19px] leading-none tracking-[0.14em] text-[#F5EFE6]">ALTIRA</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.24em] text-[#B08D57]">Admin Atelier</p>
          </div>
        </div>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-neutral-400 hover:text-white">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `block rounded-[4px] px-3.5 py-2 text-[12.5px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#25221E] text-white border-l-2 border-[#C5A46D]'
                  : 'text-[#B8B0A4] hover:bg-[#1E1C19] hover:text-white'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#2A2622] p-3 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-[4px] px-3 py-2 text-[12px] text-[#B8B0A4] hover:bg-[#1E1C19] hover:text-white"
        >
          <ExternalLink size={14} />
          <span>View Storefront</span>
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2 text-[12px] text-red-400 hover:bg-[#1E1C19] hover:text-red-300"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF9F6] text-[#1C1917]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[236px] shrink-0 lg:block sticky top-0 h-screen">{navContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-[240px]">{navContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-[#E7E2D8] bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden" aria-label="Open menu">
              <Menu size={20} />
            </button>
            <h1 className="font-serif text-[22px] tracking-tight text-[#1C1917]">{currentNav.title}</h1>
          </div>

          <div className="flex items-center gap-2.5 text-[12px]">
            <Link
              to="/admin/orders"
              className="hidden sm:inline-flex items-center rounded-[4px] border border-[#E7E2D8] bg-white px-3 py-1.5 font-medium hover:border-[#1C1917]"
            >
              Orders
            </Link>
            <Link
              to="/admin/products"
              className="hidden sm:inline-flex items-center rounded-[4px] border border-[#E7E2D8] bg-white px-3 py-1.5 font-medium hover:border-[#1C1917]"
            >
              Catalog
            </Link>
            <span className="rounded-[4px] bg-[#F3EFE8] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#1C1917]">
              ADMIN
            </span>
            <span className="hidden md:inline text-[#78716C]">{user?.email}</span>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
