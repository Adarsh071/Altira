import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../api/client.js';
import { formatPrice } from '../../data/products.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/admin/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-[13px] text-[#78716C]">Loading executive metrics...</p>;
  if (!data) return <p className="text-[13px] text-red-600">Unable to load dashboard data.</p>;

  const chart = data.salesChart || [];
  const maxSales = Math.max(1, ...chart.map((d) => d.sales));

  const totalMix = Math.max(1, (data.pendingOrders || 0) + (data.completedOrders || 0) + (data.cancelledOrders || 0));
  const completedPct = Math.round(((data.completedOrders || 0) / totalMix) * 100);
  const inProgPct = Math.round(((data.pendingOrders || 0) / totalMix) * 100);

  return (
    <div className="space-y-6">
      {/* Top 4 Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[4px] border border-[#E7E2D8] bg-white p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">Total Revenue</p>
          <p className="mt-2 font-serif text-[30px] leading-none">{formatPrice(data.totalSales || 0)}</p>
          <p className="mt-2 text-[11px] text-[#78716C]">This month: {formatPrice(data.thisMonthEarnings || 0)}</p>
        </div>

        <div className="rounded-[4px] border border-[#E7E2D8] bg-white p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">Total Orders</p>
          <p className="mt-2 font-serif text-[30px] leading-none">{data.totalOrders ?? 0}</p>
          <p className="mt-2 text-[11px] text-[#78716C]">
            Pending: {data.pendingOrders ?? 0} • Completed: {data.completedOrders ?? 0} • Cancelled: {data.cancelledOrders ?? 0}
          </p>
        </div>

        <div className="rounded-[4px] border border-[#E7E2D8] bg-white p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">Perfume Catalog</p>
          <p className="mt-2 font-serif text-[30px] leading-none">{data.totalProducts ?? 0}</p>
          <p className="mt-2 text-[11px] text-[#78716C]">
            Active: {data.activeProducts ?? 0} •{' '}
            <span className={data.lowStockCount > 0 ? 'font-semibold text-red-600' : ''}>
              Low stock: {data.lowStockCount ?? 0}
            </span>
          </p>
        </div>

        <div className="rounded-[4px] border border-[#E7E2D8] bg-white p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">Customers & Queue</p>
          <p className="mt-2 font-serif text-[30px] leading-none">{data.totalCustomers ?? 0}</p>
          <p className="mt-2 text-[11px] text-[#78716C]">
            Returns: {data.returnsCount ?? 0} • Pending Orders: {data.pendingOrders ?? 0}
          </p>
        </div>
      </div>

      {/* Time-Window Earnings Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Today's Earnings", val: data.todayEarnings, orders: data.todayOrders, sub: 'today' },
          { label: 'Last 7 Days', val: data.last7DaysEarnings, orders: data.last7DaysOrders, sub: 'this week' },
          { label: 'This Month', val: data.thisMonthEarnings, orders: data.thisMonthOrders, sub: 'this month' },
          { label: 'This Year (YTD)', val: data.thisYearEarnings, orders: data.thisYearOrders, sub: 'this year' },
        ].map((card) => (
          <div key={card.label} className="rounded-[4px] border border-[#E7E2D8] border-l-2 border-l-[#B08D57] bg-white p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">{card.label}</p>
            <p className="mt-1.5 font-serif text-[22px]">{formatPrice(card.val || 0)}</p>
            <p className="mt-1 text-[11px] text-[#78716C]">{card.orders ?? 0} order(s) {card.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-[4px] border border-[#E7E2D8] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-[20px]">Earnings & Selling Performance</h2>
              <p className="text-[11px] text-[#78716C]">Daily revenue (₹) and order volume • Last 14 days</p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#78716C]">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#141312]" /> Earnings (₹)</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#C5A46D]" /> Orders</span>
            </div>
          </div>

          <div className="mt-6 flex h-[210px] items-end gap-2 border-b border-[#E7E2D8] pb-2">
            {chart.map((day) => {
              const pct = Math.max(4, Math.round((day.sales / maxSales) * 100));
              return (
                <div key={day.date} className="group flex flex-1 flex-col items-center justify-end gap-1.5 h-full">
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    <div
                      title={`${day.date}: ${formatPrice(day.sales)} (${day.orders} orders)`}
                      className="w-full max-w-[26px] rounded-t-[2px] bg-[#141312] transition-all duration-300 group-hover:bg-[#B08D57]"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#78716C]">{day.date}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Order Status Mix Donut */}
        <section className="rounded-[4px] border border-[#E7E2D8] bg-white p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-[20px]">Order Status Mix</h2>
              <p className="text-[11px] text-[#78716C]">Active vs Completed vs Cancelled</p>
            </div>
            <Link to="/admin/orders" className="text-[12px] font-medium text-[#B08D57] hover:underline">
              Orders →
            </Link>
          </div>

          <div className="my-4 flex items-center justify-center">
            <div
              className="relative flex h-36 w-36 items-center justify-center rounded-full"
              style={{
                background:
                  data.totalOrders > 0
                    ? `conic-gradient(#141312 0% ${completedPct}%, #C5A46D ${completedPct}% ${completedPct + inProgPct}%, #E7E2D8 ${completedPct + inProgPct}% 100%)`
                    : '#E7E2D8',
              }}
            >
              <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
                <span className="font-serif text-[22px]">{data.totalOrders ?? 0}</span>
                <span className="text-[10px] uppercase tracking-wider text-[#78716C]">Orders</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4 text-[11px] text-[#78716C]">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#C5A46D]" /> In Progress ({data.pendingOrders ?? 0})</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#141312]" /> Completed ({data.completedOrders ?? 0})</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#E7E2D8]" /> Cancelled ({data.cancelledOrders ?? 0})</span>
          </div>
        </section>
      </div>

      {/* Low Stock & Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[4px] border border-[#E7E2D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-[20px]">Low-Stock Perfumes</h2>
            <Link to="/admin/inventory" className="text-[12px] font-medium text-[#B08D57] hover:underline">
              Stock Ledger →
            </Link>
          </div>
          {(data.lowStockProducts || []).length === 0 ? (
            <p className="mt-4 text-[13px] text-[#78716C]">All fragrances are well stocked.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#F1EDE5] text-[13px]">
              {data.lowStockProducts.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-[11px] text-[#78716C]">{p.size} • {p.category}</p>
                  </div>
                  <span
                    className={`rounded px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[4px] border border-[#E7E2D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-[20px]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-[12px] font-medium text-[#B08D57] hover:underline">
              View All →
            </Link>
          </div>
          {(data.recentOrders || []).length === 0 ? (
            <p className="mt-4 text-[13px] text-[#78716C]">No orders placed yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#E7E2D8] text-[10px] uppercase tracking-wider text-[#78716C]">
                    <th className="py-2">Order</th>
                    <th className="py-2">Customer</th>
                    <th className="py-2">Status</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EDE5]">
                  {data.recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 font-semibold">#{o.id}</td>
                      <td className="py-2.5">{o.customerName}</td>
                      <td className="py-2.5">
                        <span className="rounded bg-[#F3EFE8] px-2 py-0.5 text-[10px] font-semibold">
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-semibold">{formatPrice(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
