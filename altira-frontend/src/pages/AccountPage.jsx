import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Package,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import AddressForm, { NAME_RE } from '../components/AddressForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { formatPrice } from '../data/products.js';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { label: 'One digit (0-9)', test: (p) => /\d/.test(p) },
  { label: 'One special character (!@#$...)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const PHONE_RE = /^\d{10}$/;

export default function AccountPage() {
  const { user, isAuthenticated, loading, logout, updateProfile, changePassword } = useAuth();
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [tab, setTab] = useState('orders'); // 'orders' | 'addresses' | 'profile'
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [fetching, setFetching] = useState(true);

  // Saved Addresses CRUD state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  // Edit Profile state
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  // Change Password state
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  useEffect(() => {
    if (!user) return;
    const parts = (user.name || '').trim().split(/\s+/);
    setProfileForm({
      firstName: user.firstName || parts[0] || '',
      lastName: user.lastName || parts.slice(1).join(' ') || '',
      phone: user.phone || '',
    });
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    setFetching(true);
    Promise.all([
      apiFetch('/orders').catch(() => []),
      apiFetch('/addresses').catch(() => []),
    ])
      .then(([ordersList, addressesList]) => {
        if (cancelled) return;
        setOrders(Array.isArray(ordersList) ? ordersList : []);
        setAddresses(Array.isArray(addressesList) ? addressesList : []);
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  if (!loading && !isAuthenticated) {
    return <Navigate to="/login?redirect=/account" replace />;
  }

  const handleDeleteAddress = async (id) => {
    try {
      await apiFetch(`/addresses/${id}`, { method: 'DELETE' });
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch {}
  };

  const handleAddressSaved = (saved) => {
    setAddresses((prev) => {
      const exists = prev.some((a) => a.id === saved.id);
      return exists ? prev.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...prev];
    });
    setShowAddressForm(false);
    setEditingAddress(null);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    const errs = {};
    if (!profileForm.firstName.trim() || !NAME_RE.test(profileForm.firstName.trim()) || profileForm.firstName.trim().length < 2) {
      errs.firstName = 'First name must be at least 2 alphabets (no numbers/symbols).';
    }
    if (!profileForm.lastName.trim() || !NAME_RE.test(profileForm.lastName.trim())) {
      errs.lastName = 'Last name must contain only alphabets and spaces.';
    }
    if (!PHONE_RE.test(profileForm.phone.trim())) {
      errs.phone = 'Mobile number must be exactly 10 digits.';
    }
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setProfileSaving(true);
    try {
      await updateProfile(profileForm.firstName.trim(), profileForm.lastName.trim(), profileForm.phone.trim());
      setEditingProfile(false);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Could not update profile.' });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (!pwForm.current) {
      setPwMsg({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (!PASSWORD_RULES.every((r) => r.test(pwForm.next))) {
      setPwMsg({ type: 'error', text: 'New password must meet all 5 security requirements.' });
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwMsg({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }

    setPwSaving(true);
    try {
      const res = await changePassword(pwForm.current, pwForm.next);
      setPwForm({ current: '', next: '', confirm: '' });
      setPwMsg({ type: 'success', text: res?.message || 'Password updated successfully.' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.message || 'Could not change password.' });
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : 'Recent';

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <span className="text-black">My Account</span>
      </nav>

      {/* Profile Header */}
      <section className="mt-6 animate-fade-up rounded-md bg-mist p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black font-serif text-[22px] text-white">
              {initials}
            </div>
            <div>
              <h1 className="font-serif text-[32px] leading-tight">{user?.name}</h1>
              <p className="flex items-center gap-1.5 text-[13px] text-neutral-600">
                <Mail size={14} /> {user?.email}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[12px] text-neutral-500">
                <ShieldCheck size={13} /> Verified Member • Joined {memberSince}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex h-10 items-center gap-2 rounded-[4px] border border-black bg-white px-5 text-[13px] font-medium text-black transition-colors hover:bg-black hover:text-white"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>

        {/* Quick Summary Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className="rounded-md border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-black"
          >
            <Package size={18} className="text-neutral-700" />
            <p className="mt-2 text-[22px] font-semibold">{orders.length}</p>
            <p className="text-[12px] text-neutral-600">Total Orders</p>
          </button>
          <button
            type="button"
            onClick={() => setTab('addresses')}
            className="rounded-md border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-black"
          >
            <MapPin size={18} className="text-neutral-700" />
            <p className="mt-2 text-[22px] font-semibold">{addresses.length}</p>
            <p className="text-[12px] text-neutral-600">Saved Addresses</p>
          </button>
          <Link
            to="/wishlist"
            className="rounded-md border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-black"
          >
            <Heart size={18} className="text-neutral-700" />
            <p className="mt-2 text-[22px] font-semibold">{wishlistCount}</p>
            <p className="text-[12px] text-neutral-600">Wishlist Items</p>
          </Link>
          <Link
            to="/cart"
            className="rounded-md border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-black"
          >
            <ShoppingBag size={18} className="text-neutral-700" />
            <p className="mt-2 text-[22px] font-semibold">{cartCount}</p>
            <p className="text-[12px] text-neutral-600">Bag Items</p>
          </Link>
        </div>
      </section>

      {/* Tabs */}
      <div className="mt-8 flex gap-6 border-b border-neutral-200 text-[14px] font-medium">
        {[
          { id: 'orders', label: 'Order History', icon: Package },
          { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
          { id: 'profile', label: 'Profile & Security', icon: UserIcon },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 border-b-2 pb-3 transition-colors ${
              tab === id ? 'border-black text-black' : 'border-transparent text-neutral-500 hover:text-black'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <section className="mt-6">
        {/* ---------------- Orders Tab ---------------- */}
        {tab === 'orders' && (
          fetching ? (
            <p className="text-[14px] text-neutral-500">Loading your orders...</p>
          ) : orders.length === 0 ? (
            <div className="rounded-md border border-neutral-200 p-10 text-center">
              <Package size={36} strokeWidth={1.3} className="mx-auto text-neutral-400" />
              <h2 className="mt-3 font-serif text-[26px]">No orders yet</h2>
              <p className="mt-1 text-[13px] text-neutral-600">
                When you place an order, its tracking and payment details will appear here.
              </p>
              <Link
                to="/shop"
                className="mt-5 inline-flex h-10 items-center rounded-[4px] bg-black px-6 text-[13px] font-medium text-white hover:bg-neutral-800"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, orderIdx) => {
                const userOrderNumber = orders.length - orderIdx;
                return (
                  <article key={order.id} className="rounded-md border border-neutral-200 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-3">
                      <div>
                        <p className="text-[15px] font-semibold">Order #{userOrderNumber}</p>
                        <p className="text-[12px] text-neutral-500">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })
                            : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="rounded-full bg-mist px-3 py-1 font-medium text-black">
                          {order.orderStatus}
                        </span>
                        <span className="rounded-full border border-neutral-300 px-3 py-1 text-neutral-700">
                          {order.paymentMethod} • {order.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <ul className="mt-3 divide-y divide-neutral-100 text-[13px]">
                      {order.items?.map((item, idx) => (
                        <li key={idx} className="flex justify-between py-2">
                          <span>
                            {item.productName} <span className="text-neutral-500">× {item.qty}</span>
                          </span>
                          <span className="font-medium">{formatPrice(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3 text-[13px]">
                      <span className="text-neutral-600">
                        {order.couponCode ? `Coupon: ${order.couponCode} (−${formatPrice(order.discount)})` : 'Standard checkout'}
                      </span>
                      <div className="flex items-center gap-4">
                        <span className="text-[15px] font-semibold">Total: {formatPrice(order.total)}</span>
                        <Link
                          to={`/orders/${order.id}`}
                          state={{ userOrderNumber }}
                          className="rounded-[4px] border border-black px-3 py-1.5 text-[12px] font-medium transition-colors hover:bg-black hover:text-white"
                        >
                          View Details & Invoice
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}

        {/* ---------------- Saved Addresses Tab (Full CRUD) ---------------- */}
        {tab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-[26px]">Saved Addresses</h2>
                <p className="text-[13px] text-neutral-600">Manage your delivery addresses for faster checkout.</p>
              </div>
              {!showAddressForm && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddress(null);
                    setShowAddressForm(true);
                  }}
                  className="flex h-10 items-center gap-2 rounded-[4px] bg-black px-5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
                >
                  <Plus size={15} /> Add New Address
                </button>
              )}
            </div>

            {showAddressForm && (
              <div className="max-w-[780px]">
                <AddressForm
                  key={editingAddress?.id ?? 'new-account-address'}
                  initialAddress={editingAddress}
                  defaultName={user?.name || ''}
                  submitLabel={editingAddress ? 'Update Address' : 'Save Address'}
                  showCancel
                  onCancel={() => {
                    setShowAddressForm(false);
                    setEditingAddress(null);
                  }}
                  onSuccess={handleAddressSaved}
                />
              </div>
            )}

            {fetching ? (
              <p className="text-[14px] text-neutral-500">Loading saved addresses...</p>
            ) : addresses.length === 0 && !showAddressForm ? (
              <div className="rounded-md border border-neutral-200 p-10 text-center">
                <MapPin size={36} strokeWidth={1.3} className="mx-auto text-neutral-400" />
                <h3 className="mt-3 font-serif text-[24px]">No saved addresses</h3>
                <p className="mt-1 text-[13px] text-neutral-600">
                  Add a delivery address now to speed up your future orders.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {addresses.map((addr) => (
                  <article key={addr.id} className="flex flex-col justify-between rounded-md border border-neutral-200 p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[15px] font-semibold">{addr.fullName}</h3>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAddress(addr);
                              setShowAddressForm(true);
                            }}
                            aria-label="Edit address"
                            title="Edit address"
                            className="inline-flex items-center gap-1 rounded-[4px] border border-neutral-300 px-2 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:border-black hover:text-black"
                          >
                            <Pencil size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            aria-label="Delete address"
                            title="Delete address"
                            className="inline-flex items-center gap-1 rounded-[4px] border border-red-200 px-2 py-1 text-[11px] font-medium text-red-600 transition-colors hover:bg-red-50"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-[13px] text-neutral-700">{addr.street}</p>
                      <p className="text-[13px] text-neutral-700">
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                      {addr.landmark && <p className="mt-1 text-[12px] text-neutral-500">Landmark: {addr.landmark}</p>}
                      <p className="mt-2 text-[12px] text-neutral-600">Phone: {addr.phone}</p>
                    </div>
                    {addr.latitude != null && addr.longitude != null && (
                      <p className="mt-3 inline-flex w-fit items-center gap-1 rounded-[4px] bg-mist px-2.5 py-1 text-[11px] text-neutral-600">
                        <MapPin size={11} /> Pinned on map
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------- Profile & Security Tab ---------------- */}
        {tab === 'profile' && (
          <div className="max-w-[760px] space-y-6">
            {/* Personal Information Card */}
            <section className="rounded-md border border-neutral-200 bg-white p-6 md:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="font-serif text-[26px] leading-tight">Personal Information</h2>
                  <p className="mt-1 text-[12px] text-neutral-500">
                    Manage your name and contact details. Email ID is locked for account security.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!editingProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProfile(true);
                        setProfileMsg(null);
                        setProfileErrors({});
                      }}
                      className="flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] border border-black px-3.5 text-[12px] font-medium transition-colors hover:bg-black hover:text-white"
                    >
                      <Pencil size={13} /> Edit Profile
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePassword((prev) => !prev);
                      setPwMsg(null);
                    }}
                    className="flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] bg-black px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-neutral-800"
                  >
                    <KeyRound size={13} /> {showChangePassword ? 'Hide Change Password' : 'Change Password'}
                  </button>
                </div>
              </div>

              {profileMsg && (
                <p
                  role="status"
                  className={`mt-4 rounded-[4px] px-3 py-2 text-[12px] ${
                    profileMsg.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'
                  }`}
                >
                  {profileMsg.text}
                </p>
              )}

              {editingProfile ? (
                <form onSubmit={handleSaveProfile} noValidate className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[12px] font-medium text-neutral-700">First Name *</label>
                      <input
                        type="text"
                        required
                        value={profileForm.firstName}
                        onChange={(e) => {
                          const v = e.target.value;
                          setProfileForm({ ...profileForm, firstName: v });
                          setProfileErrors((p) => ({
                            ...p,
                            firstName: v && (!NAME_RE.test(v) || v.trim().length < 2) ? 'At least 2 alphabets only.' : '',
                          }));
                        }}
                        className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px] outline-none focus:border-black"
                      />
                      {profileErrors.firstName && <p className="mt-1 text-[11px] text-red-600">{profileErrors.firstName}</p>}
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-neutral-700">Last Name *</label>
                      <input
                        type="text"
                        required
                        value={profileForm.lastName}
                        onChange={(e) => {
                          const v = e.target.value;
                          setProfileForm({ ...profileForm, lastName: v });
                          setProfileErrors((p) => ({
                            ...p,
                            lastName: v && !NAME_RE.test(v) ? 'Alphabets and spaces only.' : '',
                          }));
                        }}
                        className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px] outline-none focus:border-black"
                      />
                      {profileErrors.lastName && <p className="mt-1 text-[11px] text-red-600">{profileErrors.lastName}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-neutral-700">Mobile Number *</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={profileForm.phone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setProfileForm({ ...profileForm, phone: digits });
                        setProfileErrors((p) => ({
                          ...p,
                          phone: digits && !PHONE_RE.test(digits) ? 'Mobile number must be exactly 10 digits.' : '',
                        }));
                      }}
                      placeholder="10-digit mobile number"
                      className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px] outline-none focus:border-black"
                    />
                    {profileErrors.phone && <p className="mt-1 text-[11px] text-red-600">{profileErrors.phone}</p>}
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-[12px] font-medium text-neutral-700">
                      Email Address <Lock size={11} className="text-neutral-400" />
                    </label>
                    <input
                      type="email"
                      readOnly
                      disabled
                      value={user?.email || ''}
                      className="mt-1 h-10 w-full cursor-not-allowed rounded-[4px] border border-neutral-200 bg-neutral-100 px-3 text-[13px] text-neutral-600"
                    />
                    <p className="mt-1 text-[11px] text-neutral-500">Verified email address cannot be modified.</p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="h-10 rounded-[4px] bg-black px-6 text-[13px] font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
                    >
                      {profileSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="h-10 rounded-[4px] border border-neutral-300 px-4 text-[13px] hover:border-black"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="mt-4 divide-y divide-neutral-100 text-[14px]">
                  <div className="flex justify-between py-3">
                    <dt className="text-neutral-500">Full Name</dt>
                    <dd className="font-medium">{user?.name}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="flex items-center gap-1.5 text-neutral-500">
                      Email Address <Lock size={12} className="text-neutral-400" />
                    </dt>
                    <dd className="font-medium">{user?.email}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-neutral-500">Mobile Number</dt>
                    <dd className="font-medium">{user?.phone || 'Not added'}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-neutral-500">Account Status</dt>
                    <dd className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-[12px] font-medium text-green-800">
                      <ShieldCheck size={12} /> Verified
                    </dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-neutral-500">Member Since</dt>
                    <dd className="font-medium">{memberSince}</dd>
                  </div>
                </dl>
              )}
            </section>

            {/* Change Password Card (opens only when Change Password button is clicked) */}
            {showChangePassword && (
              <section className="rounded-md border border-neutral-200 bg-white p-6 md:p-7 animate-fade-up">
                <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
                  <div>
                    <h2 className="flex items-center gap-2 font-serif text-[26px] leading-tight">
                      <KeyRound size={20} /> Change Password
                    </h2>
                    <p className="mt-1 text-[12px] text-neutral-500">
                      Update your password regularly to keep your Altira account secure.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePassword(false);
                      setPwForm({ current: '', next: '', confirm: '' });
                      setPwMsg(null);
                    }}
                    aria-label="Close change password"
                    className="text-neutral-500 hover:text-black"
                  >
                    <X size={18} />
                  </button>
                </div>

              {pwMsg && (
                <p
                  role="status"
                  className={`mt-4 rounded-[4px] px-3 py-2 text-[12px] ${
                    pwMsg.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'
                  }`}
                >
                  {pwMsg.text}
                </p>
              )}

              <form onSubmit={handleChangePassword} noValidate className="mt-5 space-y-4">
                <div>
                  <label className="block text-[12px] font-medium text-neutral-700">Current Password *</label>
                  <div className="relative mt-1">
                    <input
                      type={showPw.current ? 'text' : 'password'}
                      required
                      value={pwForm.current}
                      onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
                      placeholder="Enter current password"
                      className="h-10 w-full rounded-[4px] border border-neutral-300 pl-3 pr-10 text-[13px] outline-none focus:border-black"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => ({ ...s, current: !s.current }))}
                      aria-label={showPw.current ? 'Hide current password' : 'Show current password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                    >
                      {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-neutral-700">New Password *</label>
                  <div className="relative mt-1">
                    <input
                      type={showPw.next ? 'text' : 'password'}
                      required
                      value={pwForm.next}
                      onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
                      placeholder="Create a strong new password"
                      className="h-10 w-full rounded-[4px] border border-neutral-300 pl-3 pr-10 text-[13px] outline-none focus:border-black"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => ({ ...s, next: !s.next }))}
                      aria-label={showPw.next ? 'Hide new password' : 'Show new password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                    >
                      {showPw.next ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <ul className="mt-2.5 space-y-1 rounded-[4px] bg-mist p-3 text-[12px]">
                    {PASSWORD_RULES.map((rule) => {
                      const ok = rule.test(pwForm.next);
                      return (
                        <li
                          key={rule.label}
                          className={`flex items-center gap-2 ${ok ? 'font-medium text-green-700' : 'text-neutral-600'}`}
                        >
                          {ok ? <Check size={13} /> : <X size={13} className="text-neutral-400" />}
                          <span>{rule.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-neutral-700">Confirm New Password *</label>
                  <div className="relative mt-1">
                    <input
                      type={showPw.confirm ? 'text' : 'password'}
                      required
                      value={pwForm.confirm}
                      onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
                      placeholder="Re-enter new password"
                      className="h-10 w-full rounded-[4px] border border-neutral-300 pl-3 pr-10 text-[13px] outline-none focus:border-black"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => ({ ...s, confirm: !s.confirm }))}
                      aria-label={showPw.confirm ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                    >
                      {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {pwForm.confirm && pwForm.confirm !== pwForm.next && (
                    <p className="mt-1 text-[11px] text-red-600">Passwords do not match.</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={pwSaving}
                    className="h-10 rounded-[4px] bg-black px-6 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
                  >
                    {pwSaving ? 'Updating Password...' : 'Update Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePassword(false);
                      setPwForm({ current: '', next: '', confirm: '' });
                      setPwMsg(null);
                    }}
                    className="h-10 rounded-[4px] border border-neutral-300 px-4 text-[13px] hover:border-black"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
