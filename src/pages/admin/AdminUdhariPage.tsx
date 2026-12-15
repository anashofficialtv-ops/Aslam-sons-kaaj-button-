import React, { useMemo, useState } from 'react';
import { Plus, Phone, MessageCircle, Trash2, IndianRupee } from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import {
  buildUdhariReminderWhatsAppUrl,
  calculateUdhariDetails,
  cleanPhone10,
  formatHindiDate,
  formatINR,
  getTodayISO,
} from '../../utils/helpers';
import { AdminSubNav } from './AdminSubNav';
import { SmartNumberInput } from '../../components/SmartNumberInput';
import { SpeakButton } from '../../components/SpeakButton';

interface AdminUdhariPageProps {
  store: ShopStore;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

export function AdminUdhariPage({ store, route, navigate, showToast }: AdminUdhariPageProps) {
  const { udhari, settings, addUdhari, recordUdhariPayment, deleteUdhari } = store;

  const [tailorName, setTailorName] = useState('');
  const [phone, setPhone] = useState('');
  const [principal, setPrincipal] = useState<number>(0);
  const [initialPaid, setInitialPaid] = useState<number>(0);
  const [dueDateISO, setDueDateISO] = useState(() => getTodayISO());
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  const [depositInputs, setDepositInputs] = useState<Record<string, number>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const enrichedSorted = useMemo(() => {
    return udhari
      .map((entry) => ({
        entry,
        calc: calculateUdhariDetails(entry, settings.penaltyPerDay, settings.graceDays),
      }))
      .sort((a, b) => {
        // 1. Unpaid overdue entries first, most overdue days at the very top
        if (a.calc.isOverdue !== b.calc.isOverdue) return a.calc.isOverdue ? -1 : 1;
        if (a.calc.isOverdue && b.calc.isOverdue && a.calc.overdueDays !== b.calc.overdueDays) {
          return b.calc.overdueDays - a.calc.overdueDays;
        }
        // 2. Active unpaid entries before settled (balance === 0) entries
        const aHasBal = a.calc.balance > 0 ? 1 : 0;
        const bHasBal = b.calc.balance > 0 ? 1 : 0;
        if (aHasBal !== bHasBal) return bHasBal - aHasBal;
        // 3. Earlier due date first
        return a.entry.dueDateISO.localeCompare(b.entry.dueDateISO);
      });
  }, [udhari, settings.penaltyPerDay, settings.graceDays]);

  const totalOutstanding = useMemo(
    () => enrichedSorted.reduce((s, item) => s + item.calc.balance, 0),
    [enrichedSorted]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(principal);
    if (!tailorName.trim()) {
      setFormError('टेलर या ग्राहक का नाम लिखें।');
      return;
    }
    if (cleanPhone10(phone).length !== 10) {
      setFormError('सही 10 अंकों का मोबाइल नंबर लिखें।');
      return;
    }
    if (!amt || amt <= 0) {
      setFormError('सही उधार रक़म लिखें।');
      return;
    }
    if (!dueDateISO) {
      setFormError('लौटाने की तारीख़ चुनें।');
      return;
    }
    setFormError('');
    addUdhari({
      tailorName,
      phone: cleanPhone10(phone),
      principal: amt,
      dueDateISO,
      note,
      initialPaid: Math.max(0, Number(initialPaid) || 0),
    });
    setTailorName('');
    setPhone('');
    setPrincipal(0);
    setInitialPaid(0);
    setNote('');
    showToast('खाता बुक में नई एंट्री दर्ज हो गई!');
  };

  const handleDeposit = (id: string) => {
    const val = Number(depositInputs[id] || 0);
    if (!val || val <= 0) {
      showToast('कृपया सही जमा रक़म डालें।');
      return;
    }
    recordUdhariPayment(id, val);
    setDepositInputs((prev) => ({ ...prev, [id]: 0 }));
    showToast(`${formatINR(val)} जमा हो गए!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="flex items-start gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
              उधार खाता बुक (Khata Book)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              केवल दुकानदार के लिए गुप्त बही-खाता · तारीख़ निकलने के{' '}
              {settings.graceDays > 0 ? `${settings.graceDays} दिन छूट के बाद ` : 'बाद '}
              हर दिन {formatINR(settings.penaltyPerDay)} जुर्माना
            </p>
          </div>
          <SpeakButton
            id="admin-khata-voice"
            text={`यह आपकी गुप्त उधार खाता बुक है। अभी कुल ${totalOutstanding} रुपये बकाया हैं। यहाँ आप ग्राहक का नाम, फोन नंबर, काम का विवरण, बकाया और जमा राशि दर्ज कर सकते हैं तथा सीधे व्हाट्सऐप रिमाइंडर भेज सकते हैं।`}
          />
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400">कुल बकाया राशि</p>
          <p className="text-2xl font-bold text-amber-700 dark:text-[#E8C25B] tabular-nums">
            {formatINR(totalOutstanding)}
          </p>
        </div>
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

      {/* Add New Khata Book Entry Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
      >
        <h2 className="text-base font-bold">खाता बुक में नई एंट्री जोड़ें</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              ग्राहक / टेलर का नाम *
            </label>
            <input
              type="text"
              value={tailorName}
              onChange={(e) => setTailorName(e.target.value)}
              placeholder="जैसे: सलीम टेलर"
              className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              मोबाइल नंबर (10 अंक) *
            </label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={12}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98XXXXXXXX"
              className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              काम / विवरण
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="बेल्ट रोल, धागा कोन, 20 काज..."
              className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              कुल बकाया / उधार (₹) *
            </label>
            <SmartNumberInput
              value={principal}
              onChange={(next) => setPrincipal(next)}
              min={0}
              emptyFallback={0}
              placeholder="0"
              ariaLabel="कुल बकाया राशि"
              className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              अभी जमा राशि (₹, वैकल्पिक)
            </label>
            <SmartNumberInput
              value={initialPaid}
              onChange={(next) => setInitialPaid(next)}
              min={0}
              emptyFallback={0}
              placeholder="0"
              ariaLabel="अभी जमा राशि"
              className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              लौटाने की तारीख़ *
            </label>
            <input
              type="date"
              value={dueDateISO}
              onChange={(e) => setDueDateISO(e.target.value)}
              className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
            />
          </div>
        </div>

        {formError && (
          <p className="text-xs font-semibold text-red-600 dark:text-red-400">{formError}</p>
        )}

        <button
          type="submit"
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer"
        >
          <Plus className="w-4 h-4 pointer-events-none" />
          <span>खाता बुक में दर्ज करें</span>
        </button>
      </form>

      {/* Udhari List */}
      {enrichedSorted.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          अभी कोई उधारी खाता दर्ज नहीं है।
        </div>
      ) : (
        <div className="space-y-4">
          {enrichedSorted.map(({ entry, calc }) => (
            <article
              key={entry.id}
              className={`rounded-2xl bg-white dark:bg-[#0D1D34] border p-4 sm:p-5 space-y-4 ${
                calc.isOverdue
                  ? 'border-red-300 dark:border-red-800/80'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold">
                    {calc.balance === 0 ? (
                      <span className="text-emerald-700 dark:text-emerald-400">हिसाब चुकता ✔</span>
                    ) : calc.isOverdue ? (
                      <span className="text-red-600 dark:text-red-400">
                        {calc.overdueDays} दिन देर · जुर्माना चालू
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">समय के अंदर</span>
                    )}
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      लौटाने की तारीख़: {formatHindiDate(entry.dueDateISO)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                    {entry.tailorName}
                  </h3>

                  {entry.note && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">नोट: {entry.note}</p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                  <div className="text-right">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">बाक़ी रक़म</span>
                    <span
                      className={`text-2xl font-bold tabular-nums ${
                        calc.balance === 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : calc.isOverdue
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-[#0B1F3A] dark:text-[#E8C25B]'
                      }`}
                    >
                      {formatINR(calc.balance)}
                    </span>
                  </div>
                  <a
                    href={`tel:+91${entry.phone}`}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 font-latin tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#C99A2E]" />
                    <span>{entry.phone}</span>
                  </a>
                </div>
              </div>

              {/* Formula Breakdown: मूल + जुर्माना − मिली = बाक़ी */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-3 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">मूल रक़म</span>
                  <strong className="tabular-nums">{formatINR(calc.principal)}</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">+ जुर्माना</span>
                  <strong className="tabular-nums text-red-600 dark:text-red-400">
                    {formatINR(calc.penalty)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">− मिली रक़म</span>
                  <strong className="tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatINR(calc.totalPaid)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">= बाक़ी</span>
                  <strong className="tabular-nums">{formatINR(calc.balance)}</strong>
                </div>
              </div>

              {/* Actions: Deposit + Reminder + Delete */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-44">
                    <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <SmartNumberInput
                      value={depositInputs[entry.id] || 0}
                      onChange={(next) =>
                        setDepositInputs((prev) => ({ ...prev, [entry.id]: next }))
                      }
                      min={0}
                      emptyFallback={0}
                      placeholder="0"
                      ariaLabel="जमा रक़म"
                      className="w-full min-h-[48px] pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeposit(entry.id)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] text-xs font-bold whitespace-nowrap"
                  >
                    जमा करें
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={buildUdhariReminderWhatsAppUrl(entry, calc)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#1E8E4A] hover:bg-[#17783D] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>याद दिलाएँ</span>
                  </a>

                  {confirmDeleteId === entry.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          deleteUdhari(entry.id);
                          setConfirmDeleteId(null);
                          showToast('उधारी खाता हटा दिया गया');
                        }}
                        className="min-h-[42px] px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                      >
                        पक्का हटाएँ
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                      >
                        नहीं
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className="min-h-[42px] px-3 py-2 rounded-xl border border-red-300 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>हटाएँ</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
