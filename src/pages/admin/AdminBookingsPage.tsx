import React, { useMemo, useState } from 'react';
import { Phone, Check, MessageCircle, MessageSquare, CheckCircle2, XCircle } from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import {
  buildReadySmsUrl,
  buildReadyWhatsAppUrl,
  formatHindiDate,
  formatINR,
  formatTime12h,
  getTodayISO,
} from '../../utils/helpers';
import { AdminSubNav } from './AdminSubNav';

interface AdminBookingsPageProps {
  store: ShopStore;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

type FilterType = 'all' | 'today' | 'pending' | 'done' | 'cancelled';

export function AdminBookingsPage({ store, route, navigate, showToast }: AdminBookingsPageProps) {
  const { bookings, updateBookingStatus, toggleBookingPaid } = store;
  const [filter, setFilter] = useState<FilterType>('all');
  const todayISO = getTodayISO();

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (filter === 'today') return b.dateISO === todayISO;
      if (filter === 'pending') return b.status === 'pending';
      if (filter === 'done') return b.status === 'done';
      if (filter === 'cancelled') return b.status === 'cancelled';
      return true;
    });
  }, [bookings, filter, todayISO]);

  const filterTabs: { id: FilterType; label: string }[] = [
    { id: 'all', label: 'सभी' },
    { id: 'today', label: 'आज' },
    { id: 'pending', label: 'बाक़ी' },
    { id: 'done', label: 'हो गया' },
    { id: 'cancelled', label: 'रद्द' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0B1F3A] dark:text-white">बुकिंग सूची</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          सारी काज-बटन बुकिंग देखें, ग्राहक को कॉल करें, काम तैयार बताएँ या रद्द करें
        </p>
      </div>

      <AdminSubNav
        route={route}
        navigate={navigate}
        onLogout={() => {
          store.logoutAdmin();
          showToast('दुकानदार लॉगआउट हो गया');
          navigate('/');
        }}
      />

      {/* Filter Bar */}
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#0D1D34]">
        {filterTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === t.id
                ? 'bg-white dark:bg-[#C99A2E] text-[#0B1F3A] dark:text-[#061326] shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          इस श्रेणी में अभी कोई बुकिंग नहीं है।
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const statusText =
              b.status === 'done' ? 'काम हो गया' : b.status === 'cancelled' ? 'रद्द (समय खाली)' : 'लंबित';
            const statusColor =
              b.status === 'done'
                ? 'text-emerald-700 dark:text-emerald-400'
                : b.status === 'cancelled'
                ? 'text-red-600 dark:text-red-400'
                : 'text-amber-700 dark:text-amber-400';

            return (
              <article
                key={b.id}
                className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold">
                      <span className={statusColor}>{statusText}</span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className={b.paid ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}>
                        {b.paid ? 'पैसा आ गया ✔' : b.paymentMethod === 'online' ? 'ऑनलाइन (जाँच बाक़ी)' : 'दुकान पर भुगतान'}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white">
                      {b.customerName} <span className="font-normal text-slate-500 dark:text-slate-400">({b.tailorName})</span>
                    </h2>

                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-semibold">{formatHindiDate(b.dateISO)}</span>
                      <span>·</span>
                      <span className="font-semibold text-[#9A6F10] dark:text-[#E8C25B]">
                        {formatTime12h(b.startTime)}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums">{b.durationMinutes} मिनट</span>
                      {b.kajCount > 0 && (
                        <>
                          <span>·</span>
                          <span className="tabular-nums">{b.kajCount} काज</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <div className="text-xl font-bold text-[#0B1F3A] dark:text-[#E8C25B] tabular-nums">
                      {formatINR(b.amount)}
                    </div>
                    <a
                      href={`tel:+91${b.phone}`}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5 font-latin tabular-nums hover:border-[#C99A2E]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#C99A2E]" />
                      <span>{b.phone}</span>
                    </a>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleBookingPaid(b.id);
                      showToast(b.paid ? 'भुगतान स्थिति हटाई गई' : 'पैसा आ गया दर्ज किया गया');
                    }}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      b.paid
                        ? 'bg-emerald-700 text-white'
                        : 'border border-emerald-700/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>पैसा आ गया ✔</span>
                  </button>

                  <a
                    href={buildReadyWhatsAppUrl(b.phone, b.customerName, 'booking')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#1E8E4A] hover:bg-[#17783D] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>तैयार: WhatsApp</span>
                  </a>

                  <a
                    href={buildReadySmsUrl(b.phone, b.customerName, 'booking')}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>तैयार: SMS</span>
                  </a>

                  {b.status !== 'done' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateBookingStatus(b.id, 'done');
                        showToast('बुकिंग “काम हो गया” में दर्ज हुई');
                      }}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] text-xs font-bold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>काम हो गया</span>
                    </button>
                  )}

                  {b.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateBookingStatus(b.id, 'cancelled');
                        showToast('बुकिंग रद्द हुई और वह समय फिर खाली हो गया');
                      }}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl border border-red-300 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-bold flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>रद्द</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
