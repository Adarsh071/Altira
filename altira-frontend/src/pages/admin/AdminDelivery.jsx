import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client.js';

export default function AdminDelivery() {
  const [rules, setRules] = useState(null);
  const [pinRules, setPinRules] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [savingRules, setSavingRules] = useState(false);

  const [newPin, setNewPin] = useState({ pinPattern: '', zone: 'LOCAL', courier: 'BlueDart Insured Express', minDays: 2, maxDays: 4, serviceable: true, notes: '' });
  const [newHoliday, setNewHoliday] = useState({ holidayDate: '', name: '' });

  const load = () => {
    apiFetch('/admin/delivery')
      .then((res) => {
        setRules(res.rules);
        setPinRules(res.pinRules || []);
        setHolidays(res.holidays || []);
      })
      .catch(() => {});
  };

  useEffect(load, []);

  const saveGlobalRules = async (e) => {
    e.preventDefault();
    setSavingRules(true);
    try {
      const updated = await apiFetch('/admin/delivery/rules', {
        method: 'PUT',
        body: JSON.stringify(rules),
      });
      setRules(updated);
    } finally {
      setSavingRules(false);
    }
  };

  const addPinRule = async (e) => {
    e.preventDefault();
    await apiFetch('/admin/delivery/pins', {
      method: 'POST',
      body: JSON.stringify({ ...newPin, minDays: Number(newPin.minDays), maxDays: Number(newPin.maxDays) }),
    });
    setNewPin({ pinPattern: '', zone: 'LOCAL', courier: 'BlueDart Insured Express', minDays: 2, maxDays: 4, serviceable: true, notes: '' });
    load();
  };

  const removePinRule = async (id) => {
    await apiFetch(`/admin/delivery/pins/${id}`, { method: 'DELETE' });
    load();
  };

  const addHoliday = async (e) => {
    e.preventDefault();
    await apiFetch('/admin/delivery/holidays', {
      method: 'POST',
      body: JSON.stringify(newHoliday),
    });
    setNewHoliday({ holidayDate: '', name: '' });
    load();
  };

  const removeHoliday = async (id) => {
    await apiFetch(`/admin/delivery/holidays/${id}`, { method: 'DELETE' });
    load();
  };

  if (!rules) return <p className="text-[13px] text-[#78716C]">Loading delivery rules...</p>;

  return (
    <div className="space-y-6">
      {/* Global Delivery Windows & Cutoff Rules */}
      <form onSubmit={saveGlobalRules} className="rounded-[4px] border border-[#E7E2D8] bg-white p-6 space-y-4">
        <div>
          <h2 className="font-serif text-[22px]">Global Delivery Windows & Cutoff Rules</h2>
          <p className="text-[12px] text-[#78716C]">Configure processing times, zone transit windows (business days), and default insured courier.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-[13px]">
          <div>
            <label className="block text-[11px] font-semibold">Dispatch Cutoff Hour (IST 24h)</label>
            <input
              type="number"
              min={0}
              max={23}
              value={rules.cutoffHourIst ?? 16}
              onChange={(e) => setRules({ ...rules, cutoffHourIst: Number(e.target.value) })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold">Default Courier Partner</label>
            <input
              value={rules.defaultCourier || ''}
              onChange={(e) => setRules({ ...rules, defaultCourier: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold">Exclude Weekends</label>
            <select
              value={String(Boolean(rules.excludeWeekends))}
              onChange={(e) => setRules({ ...rules, excludeWeekends: e.target.value === 'true' })}
              className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] bg-white px-3"
            >
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold">Local Min Days</label>
            <input type="number" min={1} value={rules.localMinDays ?? 1} onChange={(e) => setRules({ ...rules, localMinDays: Number(e.target.value) })} className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold">Local Max Days</label>
            <input type="number" min={1} value={rules.localMaxDays ?? 3} onChange={(e) => setRules({ ...rules, localMaxDays: Number(e.target.value) })} className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold">Same-State Min / Max Days</label>
            <div className="mt-1 flex gap-2">
              <input type="number" min={1} value={rules.sameStateMinDays ?? 2} onChange={(e) => setRules({ ...rules, sameStateMinDays: Number(e.target.value) })} className="h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3" />
              <input type="number" min={1} value={rules.sameStateMaxDays ?? 5} onChange={(e) => setRules({ ...rules, sameStateMaxDays: Number(e.target.value) })} className="h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold">Other-State Min Days</label>
            <input type="number" min={1} value={rules.otherStateMinDays ?? 3} onChange={(e) => setRules({ ...rules, otherStateMinDays: Number(e.target.value) })} className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold">Other-State Max Days</label>
            <input type="number" min={1} value={rules.otherStateMaxDays ?? 7} onChange={(e) => setRules({ ...rules, otherStateMaxDays: Number(e.target.value) })} className="mt-1 h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold">Remote Min / Max Days</label>
            <div className="mt-1 flex gap-2">
              <input type="number" min={1} value={rules.remoteMinDays ?? 5} onChange={(e) => setRules({ ...rules, remoteMinDays: Number(e.target.value) })} className="h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3" />
              <input type="number" min={1} value={rules.remoteMaxDays ?? 10} onChange={(e) => setRules({ ...rules, remoteMaxDays: Number(e.target.value) })} className="h-10 w-full rounded-[4px] border border-[#E7E2D8] px-3" />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingRules}
          className="h-10 rounded-[4px] bg-[#141312] px-6 text-[12px] font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
        >
          {savingRules ? 'Saving...' : 'Save Global Delivery Rules'}
        </button>
      </form>

      {/* PIN Code Rules & Holiday Exclusions */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[4px] border border-[#E7E2D8] bg-white p-6 space-y-4">
          <div>
            <h2 className="font-serif text-[20px]">Serviceable & Remote PIN Code Rules</h2>
            <p className="text-[12px] text-[#78716C]">Exact 6-digit PINs (e.g. 560001) or prefix wildcards (e.g. 79*).</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#E7E2D8] bg-[#F7F4EE] text-[10px] uppercase text-[#78716C]">
                  <th className="px-3 py-2">PIN Pattern</th>
                  <th className="px-3 py-2">Zone</th>
                  <th className="px-3 py-2">Courier</th>
                  <th className="px-3 py-2">Days</th>
                  <th className="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EDE5]">
                {pinRules.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 font-mono font-semibold">{r.pinPattern}</td>
                    <td className="px-3 py-2"><span className="rounded bg-[#F3EFE8] px-2 py-0.5 text-[10px] font-semibold">{r.zone}</span></td>
                    <td className="px-3 py-2">{r.courier}</td>
                    <td className="px-3 py-2">{r.minDays}–{r.maxDays}d</td>
                    <td className="px-3 py-2 text-right">
                      <button onClick={() => removePinRule(r.id)} className="rounded border border-red-200 px-2 py-0.5 text-[11px] text-red-600">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={addPinRule} className="grid gap-2.5 sm:grid-cols-3 pt-2 border-t border-[#E7E2D8]">
            <input required placeholder="400* or 560001" value={newPin.pinPattern} onChange={(e) => setNewPin({ ...newPin, pinPattern: e.target.value })} className="h-9 rounded border border-[#E7E2D8] px-2.5 text-[12.5px]" />
            <select value={newPin.zone} onChange={(e) => setNewPin({ ...newPin, zone: e.target.value })} className="h-9 rounded border border-[#E7E2D8] bg-white px-2.5 text-[12.5px]">
              <option value="LOCAL">LOCAL</option>
              <option value="SAME_STATE">SAME_STATE</option>
              <option value="OTHER_STATE">OTHER_STATE</option>
              <option value="REMOTE">REMOTE</option>
              <option value="UNSERVICEABLE">UNSERVICEABLE</option>
            </select>
            <input placeholder="Courier" value={newPin.courier} onChange={(e) => setNewPin({ ...newPin, courier: e.target.value })} className="h-9 rounded border border-[#E7E2D8] px-2.5 text-[12.5px]" />
            <input type="number" min={1} placeholder="Min Days" value={newPin.minDays} onChange={(e) => setNewPin({ ...newPin, minDays: e.target.value })} className="h-9 rounded border border-[#E7E2D8] px-2.5 text-[12.5px]" />
            <input type="number" min={1} placeholder="Max Days" value={newPin.maxDays} onChange={(e) => setNewPin({ ...newPin, maxDays: e.target.value })} className="h-9 rounded border border-[#E7E2D8] px-2.5 text-[12.5px]" />
            <button type="submit" className="h-9 rounded bg-[#141312] text-[12px] font-semibold text-white">Save Rule</button>
          </form>
        </section>

        <section className="rounded-[4px] border border-[#E7E2D8] bg-white p-6 space-y-4">
          <div>
            <h2 className="font-serif text-[20px]">Public Holiday Exclusions</h2>
            <p className="text-[12px] text-[#78716C]">Excluded automatically when calculating dispatch & delivery days.</p>
          </div>
          <ul className="divide-y divide-[#F1EDE5] text-[13px]">
            {holidays.map((h) => (
              <li key={h.id} className="flex items-center justify-between py-2">
                <div>
                  <span className="font-mono font-semibold mr-3">{h.holidayDate}</span>
                  <span>{h.name}</span>
                </div>
                <button onClick={() => removeHoliday(h.id)} className="rounded border border-red-200 px-2 py-0.5 text-[11px] text-red-600">Remove</button>
              </li>
            ))}
          </ul>

          <form onSubmit={addHoliday} className="space-y-2.5 pt-2 border-t border-[#E7E2D8]">
            <div className="grid grid-cols-2 gap-2">
              <input type="date" required value={newHoliday.holidayDate} onChange={(e) => setNewHoliday({ ...newHoliday, holidayDate: e.target.value })} className="h-9 rounded border border-[#E7E2D8] px-2.5 text-[12.5px]" />
              <input required placeholder="Holiday Name" value={newHoliday.name} onChange={(e) => setNewHoliday({ ...newHoliday, name: e.target.value })} className="h-9 rounded border border-[#E7E2D8] px-2.5 text-[12.5px]" />
            </div>
            <button type="submit" className="h-9 w-full rounded bg-[#141312] text-[12px] font-semibold uppercase tracking-wider text-white">
              Add Holiday Exclusion
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
