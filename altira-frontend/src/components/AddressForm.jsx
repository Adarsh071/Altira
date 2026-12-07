import { useState } from 'react';
import { LocateFixed, Lock, MapPin } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import LocationMap from './LocationMap.jsx';

export const NAME_RE = /^[A-Za-z\s]+$/;
const PHONE_RE = /^\d{10}$/;
const PIN_RE = /^\d{6}$/;

const buildInitialForm = (initialAddress, defaultName) => ({
  fullName: initialAddress?.fullName || (defaultName && NAME_RE.test(defaultName) ? defaultName : ''),
  phone: initialAddress?.phone || '',
  street: initialAddress?.street || '',
  city: initialAddress?.city || '',
  state: initialAddress?.state || '',
  pincode: initialAddress?.pincode || '',
  landmark: initialAddress?.landmark || '',
  latitude: initialAddress?.latitude ?? null,
  longitude: initialAddress?.longitude ?? null,
});

export default function AddressForm({
  initialAddress = null,
  defaultName = '',
  submitLabel = 'Save Address',
  showCancel = false,
  onCancel,
  onSuccess,
}) {
  const editingId = initialAddress?.id ?? null;
  const [form, setForm] = useState(() => buildInitialForm(initialAddress, defaultName));
  const [fieldErrors, setFieldErrors] = useState({});
  const [lookingUpPin, setLookingUpPin] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationMsg, setLocationMsg] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const lookupPincode = async (pin) => {
    if (!PIN_RE.test(pin)) return;
    setLookingUpPin(true);
    setFieldErrors((prev) => ({ ...prev, pincode: '' }));
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      if (res.ok) {
        const data = await res.json();
        const postOffice = data?.[0]?.PostOffice?.[0];
        if (data?.[0]?.Status === 'Success' && postOffice) {
          setForm((prev) => ({
            ...prev,
            city: postOffice.District || postOffice.Block || '',
            state: postOffice.State || '',
          }));
          setLookingUpPin(false);
          return;
        }
      }
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/search?postalcode=${pin}&country=India&format=json&addressdetails=1`
      );
      if (nomRes.ok) {
        const nomData = await nomRes.json();
        const addr = nomData?.[0]?.address;
        if (addr && (addr.city || addr.state_district || addr.county || addr.state)) {
          setForm((prev) => ({
            ...prev,
            city: addr.city || addr.town || addr.state_district || addr.county || '',
            state: addr.state || '',
          }));
          setLookingUpPin(false);
          return;
        }
      }
      setForm((prev) => ({ ...prev, city: '', state: '' }));
      setFieldErrors((prev) => ({ ...prev, pincode: 'Invalid or unrecognized 6-digit pincode.' }));
    } catch {
      setFieldErrors((prev) => ({ ...prev, pincode: 'Unable to verify pincode. Please check your connection.' }));
    } finally {
      setLookingUpPin(false);
    }
  };

  const handlePincodeChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 6);
    setForm((prev) => ({
      ...prev,
      pincode: digits,
      ...(digits.length < 6 ? { city: '', state: '' } : {}),
    }));
    if (digits.length === 6) {
      lookupPincode(digits);
    } else if (digits.length > 0) {
      setFieldErrors((prev) => ({ ...prev, pincode: 'Pincode must be exactly 6 digits.' }));
    } else {
      setFieldErrors((prev) => ({ ...prev, pincode: '' }));
    }
  };

  const reverseGeocodeAndFill = async (latitude, longitude) => {
    let street = form.street;
    let city = form.city;
    let state = form.state;
    let pincode = form.pincode;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const roadParts = [addr.house_number, addr.road, addr.suburb || addr.neighbourhood].filter(Boolean);
        if (roadParts.length > 0) street = roadParts.join(', ');
        city = addr.city || addr.town || addr.village || addr.state_district || addr.county || city;
        state = addr.state || state;
        const rawPin = (addr.postcode || '').replace(/\D/g, '').slice(0, 6);
        if (PIN_RE.test(rawPin)) {
          pincode = rawPin;
        }
      }
    } catch {
      // Keep manual fields if reverse-geocoding fails
    }

    setForm((prev) => ({
      ...prev,
      street,
      city,
      state,
      pincode,
      latitude,
      longitude,
    }));
    if (PIN_RE.test(pincode)) {
      lookupPincode(pincode);
    }
    setLocationMsg({
      type: 'success',
      text: 'Location pinned on the map. Address fields updated — please verify before saving.',
    });
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationMsg({ type: 'error', text: 'Geolocation is not supported by your browser.' });
      return;
    }
    setLocating(true);
    setLocationMsg(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await reverseGeocodeAndFill(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
      },
      (err) => {
        setLocationMsg({
          type: 'error',
          text:
            err.code === 1
              ? 'Location permission denied. Please pin your location on the map or enter your address manually.'
              : 'Unable to fetch your location. Please pin on the map or enter your address manually.',
        });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const validate = () => {
    const errs = {};
    const nameTrimmed = form.fullName.trim();
    if (!nameTrimmed) {
      errs.fullName = 'Full name is required.';
    } else if (!NAME_RE.test(nameTrimmed)) {
      errs.fullName = 'Full name must contain only alphabets and spaces.';
    }
    if (!PHONE_RE.test(form.phone)) {
      errs.phone = 'Mobile number must be exactly 10 digits.';
    }
    if (!PIN_RE.test(form.pincode)) {
      errs.pincode = 'Pincode must be exactly 6 digits.';
    } else if (!form.city || !form.state) {
      errs.pincode = 'Please enter a valid 6-digit pincode to auto-fill City and State.';
    }
    if (!form.street.trim()) {
      errs.street = 'House No, Building, Street is required.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const saved = editingId
        ? await apiFetch(`/addresses/${editingId}`, { method: 'PUT', body: JSON.stringify(form) })
        : await apiFetch('/addresses', { method: 'POST', body: JSON.stringify(form) });
      onSuccess?.(saved);
    } catch (err) {
      setError(err.message || 'Could not save address. Please check all fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-md border border-neutral-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-serif text-[24px]">
          <MapPin size={20} /> {editingId ? 'Edit Delivery Address' : 'Add Delivery Address'}
        </h2>
        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={locating}
          className="flex h-9 items-center gap-2 rounded-[4px] border border-black px-3.5 text-[12px] font-medium transition-colors hover:bg-black hover:text-white disabled:opacity-50"
        >
          <LocateFixed size={14} />
          {locating ? 'Detecting location...' : 'Use Current Location'}
        </button>
      </div>

      <div className="mt-4">
        <LocationMap
          latitude={form.latitude}
          longitude={form.longitude}
          onPickLocation={reverseGeocodeAndFill}
        />
      </div>

      {locationMsg && (
        <p
          role="status"
          className={`mt-3 rounded-[4px] px-3 py-2 text-[12px] ${
            locationMsg.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-mist text-neutral-700'
          }`}
        >
          {locationMsg.text}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[12px] font-medium text-neutral-700">Full Name *</label>
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => {
              const v = e.target.value;
              setForm({ ...form, fullName: v });
              setFieldErrors((p) => ({
                ...p,
                fullName: v && !NAME_RE.test(v) ? 'Only alphabets and spaces are allowed.' : '',
              }));
            }}
            placeholder="Alphabets and spaces only"
            className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px] outline-none focus:border-black"
          />
          {fieldErrors.fullName && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.fullName}</p>}
        </div>

        <div>
          <label className="block text-[12px] font-medium text-neutral-700">Mobile Number *</label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            required
            value={form.phone}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
              setForm({ ...form, phone: digits });
              setFieldErrors((p) => ({
                ...p,
                phone: digits && !PHONE_RE.test(digits) ? 'Mobile number must be exactly 10 digits.' : '',
              }));
            }}
            placeholder="10-digit mobile number"
            className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px] outline-none focus:border-black"
          />
          {fieldErrors.phone && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.phone}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[12px] font-medium text-neutral-700">House No, Building, Street *</label>
          <input
            type="text"
            required
            value={form.street}
            onChange={(e) => {
              setForm({ ...form, street: e.target.value });
              setFieldErrors((p) => ({ ...p, street: '' }));
            }}
            placeholder="Flat / House No., Street, Area"
            className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px] outline-none focus:border-black"
          />
          {fieldErrors.street && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.street}</p>}
        </div>

        <div>
          <label className="block text-[12px] font-medium text-neutral-700">Pincode *</label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={form.pincode}
            onChange={(e) => handlePincodeChange(e.target.value)}
            placeholder="6-digit pincode (e.g. 400001)"
            className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px] outline-none focus:border-black"
          />
          {lookingUpPin && <p className="mt-1 text-[11px] text-neutral-500">Fetching City & State...</p>}
          {fieldErrors.pincode && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.pincode}</p>}
        </div>

        <div>
          <label className="block text-[12px] font-medium text-neutral-700">Landmark (Optional)</label>
          <input
            type="text"
            value={form.landmark}
            onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            placeholder="Near park, mall, etc."
            className="mt-1 h-10 w-full rounded-[4px] border border-neutral-300 px-3 text-[13px] outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="flex items-center gap-1 text-[12px] font-medium text-neutral-700">
            City / District * <Lock size={11} className="text-neutral-400" />
          </label>
          <input
            type="text"
            readOnly
            disabled
            value={form.city}
            placeholder="Auto-filled from pincode"
            className="mt-1 h-10 w-full cursor-not-allowed rounded-[4px] border border-neutral-200 bg-neutral-100 px-3 text-[13px] text-neutral-700"
          />
        </div>

        <div>
          <label className="flex items-center gap-1 text-[12px] font-medium text-neutral-700">
            State * <Lock size={11} className="text-neutral-400" />
          </label>
          <input
            type="text"
            readOnly
            disabled
            value={form.state}
            placeholder="Auto-filled from pincode"
            className="mt-1 h-10 w-full cursor-not-allowed rounded-[4px] border border-neutral-200 bg-neutral-100 px-3 text-[13px] text-neutral-700"
          />
        </div>

        {error && (
          <p role="alert" className="sm:col-span-2 rounded-[4px] bg-red-50 px-3 py-2 text-[12px] text-red-700">
            {error}
          </p>
        )}

        <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting || lookingUpPin}
            className="h-11 rounded-[4px] bg-black px-8 text-[14px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : submitLabel}
          </button>
          {showCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="h-11 rounded-[4px] border border-neutral-300 px-5 text-[13px] font-medium hover:border-black"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
