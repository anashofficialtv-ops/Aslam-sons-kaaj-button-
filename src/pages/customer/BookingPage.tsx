import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Smartphone, Store, Award } from 'lucide-react';
import { AppRoute, PaymentMethod } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import {
  buildBookingWhatsAppUrl,
  cleanPhone10,
  formatHindiDate,
  formatINR,
  formatTime12h,
  formatTimeCompact,
  generateTimeSlots,
  getNext7Days,
  getSlotsForRange,
  getTodayISO,
  timeToMinutes,
} from '../../utils/helpers';
import { PaymentModal } from '../../components/PaymentModal';
import { ConfirmationModal } from '../../components/ConfirmationModal';

interface BookingPageProps {
  store: ShopStore;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

const MINUTE_PRESETS = [10, 20, 30, 40, 50, 60];

export function BookingPage({ store, navigate, showToast }: BookingPageProps) {
  const { settings, bookedSlotsByDate, createBooking, t } = store;
  const headingStyle: React.CSSProperties = settings.typography.headingColor
    ? { color: settings.typography.headingColor }
    : {};
  const headingWeightClass = settings.typography.headingBold ? 'font-bold' : 'font-medium';
  const days = useMemo(() => getNext7Days(), []);
  const todayISO = getTodayISO();

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const firstOpen = days.find((d) => !settings.holidays.includes(d.iso));
    return firstOpen ? firstOpen.iso : days[0].iso;
  });

  const [mode, setMode] = useState<'minutes' | 'kaj'>('minutes');
  const [selectedMinutes, setSelectedMinutes] = useState<number>(30);
  const [kajCountInput, setKajCountInput] = useState<string>('10');
  const [selectedSlot, setSelectedSlot] = useState<string>('');

  const [customerName, setCustomerName] = useState('');
  const [tailorName, setTailorName] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [confirmedState, setConfirmedState] = useState<{
    whatsappUrl: string;
    summaryLines: string[];
  } | null>(null);

  const parsedKajCount = Math.max(1, parseInt(kajCountInput, 10) || 0);
  const rawDurationMinutes =
    mode === 'minutes'
      ? selectedMinutes
      : Math.max(1, Math.round(parsedKajCount * settings.minutesPerKaj));
  const slotBlockMinutes = Math.max(10, Math.ceil(rawDurationMinutes / 10) * 10);
  const estimatedAmount = Math.max(
    1,
    Math.round((rawDurationMinutes / 60) * settings.hourlyRate)
  );

  const allSlots = useMemo(
    () => generateTimeSlots(settings.openTime, settings.closeTime),
    [settings.openTime, settings.closeTime]
  );

  const closeMins = timeToMinutes(settings.closeTime || '20:00');
  const isHoliday = settings.holidays.includes(selectedDate);
  const bookedSet = bookedSlotsByDate[selectedDate] || new Set<string>();
  const blockedList = settings.blockedSlots[selectedDate] || [];

  const now = new Date();
  const currentNowMins = now.getHours() * 60 + now.getMinutes();

  const slotStatuses = useMemo(() => {
    return allSlots.map((slot) => {
      const slotMins = timeToMinutes(slot);
      const isPast = selectedDate === todayISO && slotMins <= currentNowMins;
      const isSelfBooked = bookedSet.has(slot);
      const isSelfBlocked = blockedList.includes(slot);

      // Check if starting at this slot fits the full duration without hitting closing time or another booked/blocked slot
      const needed = getSlotsForRange(slot, slotBlockMinutes);
      const exceedsClosing = slotMins + slotBlockMinutes > closeMins;
      const rangeConflicts = needed.some((s) => bookedSet.has(s) || blockedList.includes(s));

      const unavailable =
        isHoliday || isPast || isSelfBooked || isSelfBlocked || exceedsClosing || rangeConflicts;

      let reason = '';
      if (isHoliday) reason = 'छुट्टी';
      else if (isSelfBooked) reason = 'बुक है';
      else if (isSelfBlocked) reason = 'बंद';
      else if (isPast) reason = 'बीत चुका';
      else if (exceedsClosing || rangeConflicts) reason = 'समय कम है';

      return { slot, unavailable, reason };
    });
  }, [allSlots, selectedDate, todayISO, currentNowMins, bookedSet, blockedList, slotBlockMinutes, closeMins, isHoliday]);

  // Clear selectedSlot if it became unavailable after changing date/duration
  const activeSlotObj = slotStatuses.find((s) => s.slot === selectedSlot);
  const effectiveSelectedSlot = activeSlotObj && !activeSlotObj.unavailable ? selectedSlot : '';

  const validateBooking = (): boolean => {
    if (isHoliday) {
      setFormError('चुनी गई तारीख़ पर छुट्टी है, कृपया दूसरा दिन चुनें।');
      return false;
    }
    if (mode === 'kaj' && (!kajCountInput || parsedKajCount < 1)) {
      setFormError('कृपया काज की सही गिनती डालें।');
      return false;
    }
    if (!effectiveSelectedSlot) {
      setFormError('कृपया शुरू होने का कोई उपलब्ध समय चुनें।');
      return false;
    }
    if (!customerName.trim()) {
      setFormError('कृपया अपना नाम लिखें।');
      return false;
    }
    if (!tailorName.trim()) {
      setFormError('कृपया टेलर या दुकान का नाम लिखें।');
      return false;
    }
    if (cleanPhone10(phone).length !== 10) {
      setFormError('कृपया सही 10 अंकों का मोबाइल नंबर लिखें।');
      return false;
    }
    setFormError('');
    return true;
  };

  const finalizeBooking = (method: PaymentMethod) => {
    const res = createBooking({
      dateISO: selectedDate,
      startTime: effectiveSelectedSlot,
      durationMinutes: rawDurationMinutes,
      slotBlockMinutes,
      bookingMode: mode,
      kajCount: mode === 'kaj' ? parsedKajCount : 0,
      amount: estimatedAmount,
      customerName,
      tailorName,
      phone: cleanPhone10(phone),
      paymentMethod: method,
    });

    if (!res.ok) {
      setShowPaymentModal(false);
      setFormError(res.error);
      return;
    }

    const waUrl = buildBookingWhatsAppUrl(res.booking, settings);
    setShowPaymentModal(false);
    setSelectedSlot('');
    setConfirmedState({
      whatsappUrl: waUrl,
      summaryLines: [
        `नाम: ${res.booking.customerName} (${res.booking.tailorName})`,
        `तारीख़: ${formatHindiDate(res.booking.dateISO)}`,
        `समय: ${formatTime12h(res.booking.startTime)} (${
          res.booking.bookingMode === 'kaj'
            ? `${res.booking.kajCount} काज ≈ ${res.booking.durationMinutes} मिनट`
            : `${res.booking.durationMinutes} मिनट`
        })`,
        `कुल रक़म: ${formatINR(res.booking.amount)}`,
        `भुगतान: ${method === 'online' ? 'ऑनलाइन UPI (दुकानदार जाँच करेंगे)' : 'पैसे दुकान पर देंगे'}`,
      ],
    });
    showToast('बुकिंग पक्की हो गई! अब WhatsApp पर मैसेज भेजें।');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1
            className={`text-2xl text-[#0B1F3A] dark:text-white brown:text-[#2C1810] ${headingWeightClass}`}
            style={headingStyle}
          >
            {t.bookingHeading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.bookingSub(formatINR(settings.hourlyRate))}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] brown:bg-[#3B2214] text-[#F5D98B] text-xs sm:text-sm font-semibold border border-[#C99A2E]/40 self-start">
          <Award className="w-4 h-4 shrink-0" />
          <span>{t.bookingPriorityBadge}</span>
        </div>
      </div>

      {/* Step 1: 7-Day Selector */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Calendar className="w-4 h-4 text-[#C99A2E]" />
          <span>{t.step1Day}</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {days.map((d) => {
            const holiday = settings.holidays.includes(d.iso);
            const active = selectedDate === d.iso;
            return (
              <button
                key={d.iso}
                type="button"
                disabled={holiday}
                onClick={() => {
                  setSelectedDate(d.iso);
                  setSelectedSlot('');
                }}
                className={`min-h-[68px] p-2 rounded-xl border text-center flex flex-col items-center justify-center transition ${
                  holiday
                    ? 'bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-400 line-through cursor-not-allowed'
                    : active
                    ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E] shadow-sm'
                    : 'bg-slate-50 dark:bg-[#081426] border-slate-200 dark:border-slate-700/80 hover:border-[#C99A2E]'
                }`}
              >
                <span className="text-[11px] opacity-85">{d.dayLabel}</span>
                <span className="text-lg font-bold tabular-nums leading-tight">{d.dateNum}</span>
                <span className="text-[11px] opacity-85">{holiday ? 'छुट्टी' : d.monthLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Mode Selection (Minutes vs Kaj Count) */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Clock className="w-4 h-4 text-[#C99A2E]" />
            <span>{t.step2Mode}</span>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#081426] border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('minutes');
                setSelectedSlot('');
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                mode === 'minutes'
                  ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.modeMinutes}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('kaj');
                setSelectedSlot('');
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                mode === 'kaj'
                  ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.modeKaj}
            </button>
          </div>
        </div>

        {mode === 'minutes' ? (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {MINUTE_PRESETS.map((min) => {
              const active = selectedMinutes === min;
              const price = Math.round((min / 60) * settings.hourlyRate);
              return (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    setSelectedMinutes(min);
                    setSelectedSlot('');
                  }}
                  className={`min-h-[60px] p-2.5 rounded-xl border text-center transition ${
                    active
                      ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E]'
                      : 'bg-slate-50 dark:bg-[#081426] border-slate-200 dark:border-slate-700 hover:border-[#C99A2E]'
                  }`}
                >
                  <div className="text-sm font-bold tabular-nums">{min} मिनट</div>
                  <div className="text-xs opacity-85 tabular-nums">{formatINR(price)}</div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                कुल कितने काज हैं? (1 काज ≈ {settings.minutesPerKaj} मिनट)
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={kajCountInput}
                onChange={(e) => {
                  setKajCountInput(e.target.value);
                  setSelectedSlot('');
                }}
                className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-base font-bold tabular-nums"
              />
            </div>
            <div className="rounded-xl bg-[#FAF8F2] dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-3.5 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">अनुमानित समय:</span>
                <span className="font-bold tabular-nums">≈ {rawDurationMinutes} मिनट</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">स्लॉट ब्लॉक:</span>
                <span className="font-semibold tabular-nums">{slotBlockMinutes} मिनट</span>
              </div>
            </div>
          </div>
        )}

        {/* Live Price Summary Strip */}
        <div className="rounded-xl bg-[#F4F6FA] dark:bg-[#081426] border border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-2">
          <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {mode === 'kaj'
              ? `${parsedKajCount} काज · ≈ ${rawDurationMinutes} min`
              : `${selectedMinutes} min`}{' '}
            <span className="text-slate-400">·</span> ₹{settings.hourlyRate}/hr
          </div>
          <div className="text-lg font-bold text-[#9A6F10] dark:text-[#E8C25B] tabular-nums shrink-0">
            {formatINR(estimatedAmount)}
          </div>
        </div>
      </section>

      {/* Step 3: Time Slot Grid */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="text-sm font-bold">
            {t.step3Slot} ({formatTimeCompact(settings.openTime)} – {formatTimeCompact(settings.closeTime)})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.step3Hint}
          </p>
        </div>

        {isHoliday ? (
          <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-[#081426] text-sm text-slate-600 dark:text-slate-400">
            {t.holidayNotice}
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {slotStatuses.map(({ slot, unavailable, reason }) => {
              const isSelected = effectiveSelectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={unavailable}
                  onClick={() => setSelectedSlot(slot)}
                  title={reason || formatTime12h(slot)}
                  className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-semibold tabular-nums transition ${
                    unavailable
                      ? 'bg-slate-100 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 line-through cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E] shadow-sm'
                      : 'bg-white dark:bg-[#081426] border-slate-200 dark:border-slate-700 text-[#0B1F3A] dark:text-slate-100 brown:text-[#2C1810] hover:border-[#C99A2E]'
                  }`}
                >
                  {formatTimeCompact(slot)}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Step 4: Customer Details & Submit */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <h2 className="text-sm font-bold">{t.step4Details}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {t.nameLabel}
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="शाहिद अंसारी"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {t.tailorLabel}
            </label>
            <input
              type="text"
              value={tailorName}
              onChange={(e) => setTailorName(e.target.value)}
              placeholder="रॉयल टेलर्स"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {t.phoneLabel}
            </label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={12}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98XXXXXXXX"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin tabular-nums"
            />
          </div>
        </div>

        {effectiveSelectedSlot && (
          <div className="rounded-xl bg-[#FAF8F2] dark:bg-[#081426] border border-[#C99A2E]/40 px-4 py-3 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>{formatHindiDate(selectedDate)}</strong> ·{' '}
              <strong>{formatTime12h(effectiveSelectedSlot)}</strong>
            </span>
            <span className="font-bold text-[#9A6F10] dark:text-[#E8C25B] tabular-nums">
              {formatINR(estimatedAmount)}
            </span>
          </div>
        )}

        {formError && (
          <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
            {formError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              if (validateBooking()) setShowPaymentModal(true);
            }}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.99]"
          >
            <Smartphone className="w-4 h-4" />
            <span>{t.payOnlineBtn(formatINR(estimatedAmount))}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (validateBooking()) finalizeBooking('shop');
            }}
            className="min-h-[48px] px-5 py-3 rounded-xl border border-[#0B1F3A]/30 dark:border-[#C99A2E]/50 text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.99]"
          >
            <Store className="w-4 h-4" />
            <span>{t.payShopBtn(formatINR(estimatedAmount))}</span>
          </button>
        </div>
      </section>

      <PaymentModal
        open={showPaymentModal}
        amount={estimatedAmount}
        title="बुकिंग का ऑनलाइन भुगतान"
        note={`Booking ${selectedDate} ${effectiveSelectedSlot}`}
        settings={settings}
        onClose={() => setShowPaymentModal(false)}
        onConfirmPaid={() => finalizeBooking('online')}
      />

      <ConfirmationModal
        open={Boolean(confirmedState)}
        title="बुकिंग पक्की हो गई!"
        subtitle="नीचे बटन दबाकर दुकानदार को WhatsApp पर बुकिंग जानकारी भेजें"
        summaryLines={confirmedState?.summaryLines || []}
        whatsappUrl={confirmedState?.whatsappUrl || '#'}
        onClose={() => {
          setConfirmedState(null);
          navigate('/');
        }}
      />
    </div>
  );
}
