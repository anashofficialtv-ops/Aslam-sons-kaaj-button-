import React, { useMemo, useState } from 'react';
import { Phone, Check, MessageCircle, MessageSquare, CheckCircle2, XCircle, MapPin, Truck, Zap } from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import {
  buildReadySmsUrl,
  buildReadyWhatsAppUrl,
  formatHindiDate,
  formatINR,
  getDeliveryLabel,
  getTodayISO,
} from '../../utils/helpers';
import { AdminSubNav } from './AdminSubNav';

interface AdminOrdersPageProps {
  store: ShopStore;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

type FilterType = 'all' | 'today' | 'pending' | 'done' | 'cancelled';

export function AdminOrdersPage({ store, route, navigate, showToast }: AdminOrdersPageProps) {
  const { orders, settings, updateOrderStatus, toggleOrderPaid } = store;
  const [filter, setFilter] = useState<FilterType>('all');
  const todayISO = getTodayISO();

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (filter === 'today') return o.dateISO === todayISO;
      if (filter === 'pending') return o.status === 'pending';
      if (filter === 'done') return o.status === 'done';
      if (filter === 'cancelled') return o.status === 'cancelled';
      return true;
    });
  }, [orders, filter, todayISO]);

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
        <h1 className="text-2xl font-bold text-[#0B1F3A] dark:text-white">ऑर्डर सूची</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          सारे सामान ऑर्डर देखें, भुगतान पक्का करें और ग्राहक को सूचना भेजें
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
          इस श्रेणी में अभी कोई ऑर्डर नहीं है।
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((o) => {
            const statusText =
              o.status === 'done' ? 'काम हो गया' : o.status === 'cancelled' ? 'रद्द' : 'लंबित';
            const statusColor =
              o.status === 'done'
                ? 'text-emerald-700 dark:text-emerald-400'
                : o.status === 'cancelled'
                ? 'text-red-600 dark:text-red-400'
                : 'text-amber-700 dark:text-amber-400';
            const isEmergency = o.deliveryType === 'emergency';
            const deliveryCharge = o.deliveryCharge ?? 0;

            return (
              <article
                key={o.id}
                className={`rounded-2xl bg-white dark:bg-[#0D1D34] border p-4 sm:p-5 space-y-4 ${
                  isEmergency && o.status === 'pending'
                    ? 'border-[#C99A2E] dark:border-[#C99A2E]/80'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold">
                      <span className={statusColor}>{statusText}</span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className={o.paid ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}>
                        {o.paid ? 'पैसा आ गया ✔' : o.paymentMethod === 'online' ? 'ऑनलाइन (जाँच बाक़ी)' : 'दुकान पर भुगतान'}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-slate-500 dark:text-slate-400">{formatHindiDate(o.dateISO)}</span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white">
                      {o.customerName}{' '}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        ({o.tailorName})
                      </span>
                    </h2>

                    <div
                      className={`text-xs font-semibold flex items-center gap-1.5 ${
                        isEmergency
                          ? 'text-amber-700 dark:text-[#E8C25B]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isEmergency ? (
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Truck className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {getDeliveryLabel(
                          o.deliveryType,
                          settings.normalDeliveryDays,
                          settings.emergencyDeliveryCharge
                        )}
                      </span>
                    </div>

                    {o.address && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{o.address}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <div className="text-xl font-bold text-[#0B1F3A] dark:text-[#E8C25B] tabular-nums">
                      {formatINR(o.totalAmount)}
                    </div>
                    <a
                      href={`tel:+91${o.phone}`}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5 font-latin tabular-nums hover:border-[#C99A2E]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#C99A2E]" />
                      <span>{o.phone}</span>
                    </a>
                  </div>
                </div>

                {/* Items List */}
                <div className="rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800 text-xs sm:text-sm">
                  {o.items.map((it, idx) => (
                    <div
                      key={`${it.productId}-${it.variantId}-${idx}`}
                      className="px-3.5 py-2 flex items-center justify-between gap-3"
                    >
                      <span>
                        <strong>{it.productName}</strong> ({it.variantLabel}) × {it.quantity}{' '}
                        {it.unit}
                      </span>
                      <span className="font-bold tabular-nums shrink-0">
                        {formatINR(it.price * it.quantity)}
                      </span>
                    </div>
                  ))}
                  {deliveryCharge > 0 && (
                    <div className="px-3.5 py-2 flex items-center justify-between gap-3 text-amber-800 dark:text-[#E8C25B]">
                      <span>फ़ास्ट / इमरजेंसी डिलीवरी चार्ज (उसी दिन)</span>
                      <span className="font-bold tabular-nums shrink-0">
                        +{formatINR(deliveryCharge)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleOrderPaid(o.id);
                      showToast(o.paid ? 'भुगतान स्थिति हटाई गई' : 'पैसा आ गया दर्ज किया गया');
                    }}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      o.paid
                        ? 'bg-emerald-700 text-white'
                        : 'border border-emerald-700/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>पैसा आ गया ✔</span>
                  </button>

                  <a
                    href={buildReadyWhatsAppUrl(o.phone, o.customerName, 'order')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#1E8E4A] hover:bg-[#17783D] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>तैयार: WhatsApp</span>
                  </a>

                  <a
                    href={buildReadySmsUrl(o.phone, o.customerName, 'order')}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>तैयार: SMS</span>
                  </a>

                  {o.status !== 'done' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderStatus(o.id, 'done');
                        showToast('ऑर्डर “काम हो गया” में दर्ज हुआ');
                      }}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] text-xs font-bold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>काम हो गया</span>
                    </button>
                  )}

                  {o.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderStatus(o.id, 'cancelled');
                        showToast('ऑर्डर रद्द कर दिया गया');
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
