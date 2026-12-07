import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Pencil, Plus } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import AddressForm from '../components/AddressForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function CheckoutAddressPage() {
  const { user, isAuthenticated, loading } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [editingAddress, setEditingAddress] = useState(null);
  const [showForm, setShowForm] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    apiFetch('/addresses')
      .then((list) => {
        setSavedAddresses(list);
        if (list.length > 0) {
          setSelectedId(list[0].id);
          setShowForm(false);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  if (!loading && !isAuthenticated) {
    return <Navigate to="/login?redirect=/checkout/address" replace />;
  }

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const goToPayment = (address) => {
    sessionStorage.setItem('altira_selected_address', JSON.stringify(address));
    navigate('/checkout/payment', { state: { address } });
  };

  const handleUseSaved = () => {
    const selected = savedAddresses.find((a) => a.id === selectedId);
    if (!selected) {
      setError('Please select a delivery address or add a new one.');
      return;
    }
    goToPayment(selected);
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <Link to="/cart">Cart</Link>
        <ChevronRight size={12} />
        <span className="text-black">Delivery Address</span>
      </nav>

      {/* Checkout Steps */}
      <div className="mt-6 flex items-center gap-4 text-[13px]">
        <span className="flex items-center gap-2 font-semibold text-black">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-[12px] text-white">1</span>
          Address & Location
        </span>
        <span className="h-px w-8 bg-neutral-300" />
        <span className="flex items-center gap-2 text-neutral-400">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-300 text-[12px]">2</span>
          Payment
        </span>
      </div>

      <div className="mt-6 max-w-[780px] animate-fade-up">
        <h1 className="font-serif text-[36px] leading-tight md:text-[42px]">Delivery Address</h1>
        <p className="mt-1 text-[14px] text-neutral-600">
          Signed in as <span className="font-medium text-black">{user?.name}</span> ({user?.email})
        </p>

        {/* Saved Addresses */}
        {savedAddresses.length > 0 && (
          <section className="mt-6">
            <h2 className="text-[14px] font-semibold uppercase tracking-wide text-neutral-700">Saved Addresses</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {savedAddresses.map((addr) => {
                const active = !showForm && selectedId === addr.id;
                return (
                  <div
                    key={addr.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedId(addr.id);
                      setShowForm(false);
                      setError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedId(addr.id);
                        setShowForm(false);
                      }
                    }}
                    className={`cursor-pointer rounded-md border p-4 text-left transition-colors ${
                      active ? 'border-black bg-mist' : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14px] font-semibold">{addr.fullName}</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingAddress(addr);
                            setShowForm(true);
                          }}
                          aria-label={`Edit address for ${addr.fullName}`}
                          title="Edit address"
                          className="rounded p-1 text-neutral-600 transition-colors hover:bg-white hover:text-black"
                        >
                          <Pencil size={14} />
                        </button>
                        {active && <Check size={16} />}
                      </div>
                    </div>
                    <p className="mt-1 text-[13px] text-neutral-700">{addr.street}</p>
                    <p className="text-[13px] text-neutral-700">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="mt-1 text-[12px] text-neutral-500">Phone: {addr.phone}</p>
                  </div>
                );
              })}
            </div>

            {error && <p className="mt-2 text-[12px] text-red-600">{error}</p>}

            {!showForm && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleUseSaved}
                  className="h-11 rounded-[4px] bg-black px-7 text-[14px] font-medium text-white transition-colors hover:bg-neutral-800"
                >
                  Deliver to Selected Address
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddress(null);
                    setShowForm(true);
                  }}
                  className="flex h-11 items-center gap-1.5 rounded-[4px] border border-neutral-300 px-5 text-[13px] font-medium hover:border-black"
                >
                  <Plus size={15} /> Add New Address
                </button>
              </div>
            )}
          </section>
        )}

        {showForm && (
          <div className="mt-6">
            <AddressForm
              key={editingAddress?.id ?? 'new'}
              initialAddress={editingAddress}
              defaultName={user?.name || ''}
              submitLabel={editingAddress ? 'Update & Continue to Payment' : 'Save & Continue to Payment'}
              showCancel={savedAddresses.length > 0}
              onCancel={() => {
                setShowForm(false);
                setEditingAddress(null);
              }}
              onSuccess={goToPayment}
            />
          </div>
        )}
      </div>
    </main>
  );
}
