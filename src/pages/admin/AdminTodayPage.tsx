import React, { useMemo } from 'react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import { calculateUdhariDetails, formatHindiDate, formatINR, getTodayISO } from '../../utils/helpers';
import { AdminSubNav } from './AdminSubNav';

interface AdminTodayPageProps {
  store: ShopStore;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

export function AdminTodayPage({ store, route, navigate, showToast }: AdminTodayPageProps) {
  const { bookings, orders, udhari, settings, logoutAdmin } = store;
  const todayISO = getTodayISO();

  const handleLogout = () => {
    logoutAdmin();
    showToast('दुकानदार लॉगआउट हो गया');
    navigate('/');
  };

  const stats = useMemo(() => {
    const todayBookings = bookings.filter(
      (b) => b.dateISO === todayISO && b.status !== 'cancelled'
    );
    const todayOrders = orders.filter(
      (o) => o.dateISO === todayISO && o.status !== 'cancelled'
    );

    const todayKajCount = todayBookings.reduce((sum, b) => {
      if (b.kajCount > 0) return sum + b.kajCount;
      // Estimate kaj count from duration if booked in minutes
      return sum + Math.round(b.durationMinutes / Math.max(1, settings.minutesPerKaj));
    }, 0);

    const kajRupees = todayBookings.reduce((s, b) => s + b.amount, 0);
    const samanRupees = todayOrders.reduce((s, o) => s + o.totalAmount, 0);

    const udhariCollectedToday = udhari.reduce((sum, entry) => {
      const todayPays = entry.payments
        .filter((p) => p.dateISO === todayISO)
        .reduce((ps, p) => ps + p.amount, 0);
      return sum + todayPays;
    }, 0);

    const totalToday = kajRupees + samanRupees + udhariCollectedToday;

    const paidBookingsToday = todayBookings
      .filter((b) => b.paid)
      .reduce((s, b) => s + b.amount, 0);
    const paidOrdersToday = todayOrders
      .filter((o) => o.paid)
      .reduce((s, o) => s + o.totalAmount, 0);
    const receivedCashToday = paidBookingsToday + paidOrdersToday + udhariCollectedToday;

    const totalUdhariRemaining = udhari.reduce((sum, entry) => {
      const calc = calculateUdhariDetails(entry, settings.penaltyPerDay, settings.graceDays);
      return sum + calc.balance;
    }, 0);

    return {
      todayKajCount,
      bookingCount: todayBookings.length,
      orderCount: todayOrders.length,
      kajRupees,
      samanRupees,
      udhariCollectedToday,
      totalToday,
      receivedCashToday,
      totalUdhariRemaining,
    };
  }, [bookings, orders, udhari, todayISO, settings.minutesPerKaj, settings.penaltyPerDay, settings.graceDays]);

  const metricCards = [
    { label: 'आज के काज (पीस/शर्ट अनुमान)', value: `${stats.todayKajCount}`, sub: `${stats.bookingCount} बुकिंग से` },
    { label: 'आज की बुकिंग', value: `${stats.bookingCount}`, sub: 'रद्द छोड़कर' },
    { label: 'काज के रुपये', value: formatINR(stats.kajRupees), sub: 'आज की बुकिंग कुल' },
    { label: 'सामान के रुपये', value: formatINR(stats.samanRupees), sub: `${stats.orderCount} ऑर्डर से` },
    { label: 'उधार वसूली (आज)', value: formatINR(stats.udhariCollectedToday), sub: 'आज जमा हुई उधारी' },
    { label: 'आज का कुल हिसाब', value: formatINR(stats.totalToday), sub: 'काज + सामान + वसूली', highlight: true },
    { label: '“पैसा आ गया” रक़म', value: formatINR(stats.receivedCashToday), sub: 'नगद / UPI प्राप्त', green: true },
    { label: 'कुल उधार बाक़ी', value: formatINR(stats.totalUdhariRemaining), sub: 'जुर्माने सहित कुल बाक़ी', warn: true },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#0B1F3A] dark:text-white">आज का हिसाब</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {formatHindiDate(todayISO)} · दुकान का दैनिक ब्यौरा
          </p>
        </div>
      </div>

      <AdminSubNav route={route} navigate={navigate} onLogout={handleLogout} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {metricCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl p-4 sm:p-5 border flex flex-col justify-between gap-2 ${
              card.highlight
                ? 'bg-[#0B1F3A] text-white border-[#C99A2E]/60'
                : 'bg-white dark:bg-[#0D1D34] border-slate-200 dark:border-slate-800'
            }`}
          >
            <p
              className={`text-xs font-semibold ${
                card.highlight ? 'text-[#E8C25B]' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {card.label}
            </p>
            <p
              className={`text-2xl sm:text-3xl font-bold tabular-nums ${
                card.highlight
                  ? 'text-white'
                  : card.green
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : card.warn
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-[#0B1F3A] dark:text-white'
              }`}
            >
              {card.value}
            </p>
            <p
              className={`text-[11px] ${
                card.highlight ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Admin Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => navigate('/admin/bookings')}
          className="min-h-[56px] px-4 py-3 rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 hover:border-[#C99A2E] text-left flex items-center justify-between"
        >
          <span className="text-sm font-bold">बुकिंग देखें व अपडेट करें</span>
          <span className="text-xs font-semibold text-[#9A6F10] dark:text-[#E8C25B] tabular-nums">
            {bookings.filter((b) => b.status === 'pending').length} लंबित
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/admin/orders')}
          className="min-h-[56px] px-4 py-3 rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 hover:border-[#C99A2E] text-left flex items-center justify-between"
        >
          <span className="text-sm font-bold">सामान ऑर्डर देखें</span>
          <span className="text-xs font-semibold text-[#9A6F10] dark:text-[#E8C25B] tabular-nums">
            {orders.filter((o) => o.status === 'pending').length} लंबित
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/admin/udhari')}
          className="min-h-[56px] px-4 py-3 rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 hover:border-[#C99A2E] text-left flex items-center justify-between"
        >
          <span className="text-sm font-bold">उधारी खाता खोलें</span>
          <span className="text-xs font-semibold text-[#9A6F10] dark:text-[#E8C25B] tabular-nums">
            {udhari.length} खाते
          </span>
        </button>
      </div>
    </div>
  );
}
