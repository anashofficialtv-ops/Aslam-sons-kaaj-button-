import React, { useMemo, useState } from 'react';
import {
  Save,
  Upload,
  Plus,
  X,
  CalendarOff,
  Clock,
  Type,
  RotateCcw,
  Bold,
  Italic,
  Eye,
  EyeOff,
  Mail,
  Phone,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import {
  AppRoute,
  FontFamilyChoice,
  FontSizeChoice,
  ShopSettings,
  TextStyleConfig,
} from '../../types';
import { DEFAULT_SETTINGS } from '../../data/defaults';
import { ShopStore } from '../../store/useShopStore';
import {
  cleanPhone10,
  compressImageFile,
  formatHindiDate,
  formatTimeCompact,
  generateTimeSlots,
  getTodayISO,
} from '../../utils/helpers';
import { ShopLivePreview } from '../../components/ShopLivePreview';
import { SmartNumberInput } from '../../components/SmartNumberInput';
import { SpeakButton } from '../../components/SpeakButton';
import { VoiceSelectorPanel } from '../../components/VoiceSelectorPanel';
import { AdminSubNav } from './AdminSubNav';

interface AdminSettingsPageProps {
  store: ShopStore;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

const COLOR_PRESETS = [
  { label: 'सफ़ेद', hex: '#FFFFFF' },
  { label: 'काला', hex: '#000000' },
  { label: 'सुनहरा', hex: '#E8C25B' },
  { label: 'गहरा नीला', hex: '#0B1F3A' },
  { label: 'ब्राउन', hex: '#4A2B16' },
  { label: 'लाल', hex: '#DC2626' },
];

type EditableTextKey = 'brandTitle' | 'brandSubtitle' | 'heroTagline' | 'proverb';

export function AdminSettingsPage({ store, route, navigate, showToast }: AdminSettingsPageProps) {
  const {
    settings,
    updateSettings,
    adminCreds,
    updateAdminCredentials,
    logoutAdmin,
    setIsPreviewingAsCustomer,
  } = store;

  const [draft, setDraft] = useState<ShopSettings>(() => ({
    ...settings,
    typography: {
      ...DEFAULT_SETTINGS.typography,
      ...settings.typography,
      brandTitle: { ...DEFAULT_SETTINGS.typography.brandTitle, ...settings.typography.brandTitle },
      brandSubtitle: {
        ...DEFAULT_SETTINGS.typography.brandSubtitle,
        ...settings.typography.brandSubtitle,
      },
      heroTagline: {
        ...DEFAULT_SETTINGS.typography.heroTagline,
        ...settings.typography.heroTagline,
      },
      proverb: { ...DEFAULT_SETTINGS.typography.proverb, ...settings.typography.proverb },
    },
  }));
  const [newHoliday, setNewHoliday] = useState('');
  const [slotBlockDate, setSlotBlockDate] = useState(() => getTodayISO());

  const [loginEmail, setLoginEmail] = useState(adminCreds.email);
  const [loginPhone, setLoginPhone] = useState(adminCreds.phone);
  const [loginPassword, setLoginPassword] = useState(adminCreds.password);
  const [showPasswordInput, setShowPasswordInput] = useState(false);

  const slotsForBlocking = useMemo(
    () => generateTimeSlots(draft.openTime, draft.closeTime),
    [draft.openTime, draft.closeTime]
  );

  const updateTextStyle = (key: EditableTextKey, patch: Partial<TextStyleConfig>) => {
    setDraft((prev) => ({
      ...prev,
      typography: {
        ...prev.typography,
        [key]: {
          ...prev.typography[key],
          ...patch,
        },
      },
    }));
  };

  const resetTypography = () => {
    setDraft((prev) => ({
      ...prev,
      typography: {
        ...DEFAULT_SETTINGS.typography,
        brandTitle: { ...DEFAULT_SETTINGS.typography.brandTitle },
        brandSubtitle: { ...DEFAULT_SETTINGS.typography.brandSubtitle },
        heroTagline: { ...DEFAULT_SETTINGS.typography.heroTagline },
        proverb: { ...DEFAULT_SETTINGS.typography.proverb },
      },
    }));
    showToast('फ़ॉन्ट व रंग डिफ़ॉल्ट पर रीसेट हुए (नीचे “सारी सेटिंग सहेजें” दबाएँ)');
  };

  const handleImageField = async (
    field: 'shopPhoto' | 'qrImage1' | 'qrImage2',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const maxDim = field === 'shopPhoto' ? 960 : 520;
      const compressed = await compressImageFile(file, maxDim, 0.74);
      setDraft((prev) => ({ ...prev, [field]: compressed }));
      showToast('फ़ोटो छोटी करके अपडेट हो गई (नीचे “सेटिंग सहेजें” दबाएँ)');
    } catch {
      showToast('फ़ोटो अपलोड में समस्या आई');
    }
  };

  const addHolidayDate = () => {
    if (!newHoliday) return;
    if (draft.holidays.includes(newHoliday)) return;
    setDraft((prev) => ({
      ...prev,
      holidays: [...prev.holidays, newHoliday].sort(),
    }));
    setNewHoliday('');
  };

  const removeHolidayDate = (iso: string) => {
    setDraft((prev) => ({
      ...prev,
      holidays: prev.holidays.filter((d) => d !== iso),
    }));
  };

  const toggleBlockedSlot = (slot: string) => {
    setDraft((prev) => {
      const current = prev.blockedSlots[slotBlockDate] || [];
      const exists = current.includes(slot);
      const nextList = exists ? current.filter((s) => s !== slot) : [...current, slot].sort();
      return {
        ...prev,
        blockedSlots: {
          ...prev.blockedSlots,
          [slotBlockDate]: nextList,
        },
      };
    });
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedDraft: ShopSettings = {
      ...draft,
      hourlyRate: Math.max(1, draft.hourlyRate || 100),
      minutesPerKaj: Math.max(0.5, draft.minutesPerKaj || 4.5),
      penaltyPerDay: Math.max(0, draft.penaltyPerDay || 0),
      graceDays: Math.max(0, draft.graceDays || 0),
      normalDeliveryDays: Math.max(1, draft.normalDeliveryDays || 3),
      emergencyDeliveryCharge: Math.max(0, draft.emergencyDeliveryCharge || 0),
    };
    setDraft(sanitizedDraft);
    updateSettings(sanitizedDraft);
    showToast('सारी दुकानदार सेटिंग और फ़ॉन्ट स्टाइल सहेजी गईं!');
  };

  const handleLaunchFullCustomerPreview = () => {
    updateSettings(draft);
    setIsPreviewingAsCustomer(true);
    showToast('ग्राहक प्रीव्यू मोड शुरू हो गया!');
    navigate('/');
  };

  const handleSaveCredentials = () => {
    const cleanEmail = loginEmail.trim();
    const cleanPhone = cleanPhone10(loginPhone);
    const cleanPass = loginPassword.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('कृपया सही ईमेल पता लिखें।');
      return;
    }
    if (cleanPhone.length !== 10) {
      showToast('कृपया सही 10 अंकों का मोबाइल नंबर लिखें।');
      return;
    }
    if (cleanPass.length < 4) {
      showToast('पासवर्ड कम से कम 4 अक्षरों या अंकों का रखें।');
      return;
    }
    updateAdminCredentials(cleanEmail, cleanPhone, cleanPass);
    setLoginPhone(cleanPhone);
    showToast('दुकानदार ईमेल, मोबाइल नंबर और पासवर्ड अपडेट हो गए!');
  };

  const currentBlockedForDate = draft.blockedSlots[slotBlockDate] || [];

  const editableBlocks: { key: EditableTextKey; title: string; hint: string }[] = [
    {
      key: 'brandTitle',
      title: 'सबसे ऊपर दुकान का मुख्य नाम (जैसे Aslam Sons & Kaj Button Shop)',
      hint: 'यह सबसे ऊपर पट्टी और मुख्य बैनर में दिखता है — इसका रंग (सफ़ेद/काला/सुनहरा), बोल्ड, साइज और फ़ॉन्ट बदलें',
    },
    {
      key: 'brandSubtitle',
      title: 'नीचे वाला छोटा नाम (जैसे असलम सन्स काज बटन शॉप)',
      hint: 'मुख्य नाम के ठीक नीचे दिखने वाला नाम',
    },
    {
      key: 'heroTagline',
      title: 'मुख्य फ़ोटो के ऊपर की लाइन (Hero Tagline)',
      hint: 'दुकान की बड़ी फ़ोटो के नीचे दिखने वाला संदेश',
    },
    {
      key: 'proverb',
      title: 'मुख्य शायरी / पंक्ति',
      hint: 'जैसे “आज नगद, कल उधार — प्रेम की कैंची है यार”',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
          दुकानदार सेटिंग (एडमिन)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          यहाँ से फ़ॉन्ट, रंग, बोल्ड, लाइव प्रीव्यू, डिलीवरी, रेट, UPI/QR, छुट्टी और दुकान की सारी सेटिंग बदलें (ग्राहक सेटिंग ऊपर अलग है)
        </p>
      </div>

      <AdminSubNav
        route={route}
        navigate={navigate}
        onLogout={() => {
          logoutAdmin();
          showToast('दुकानदार लॉगआउट हो गया');
          navigate('/');
        }}
      />

      {/* Live Preview System (always reflects unsaved draft edits instantly!) */}
      <ShopLivePreview
        draft={draft}
        onLaunchFullCustomerPreview={handleLaunchFullCustomerPreview}
      />

      <form onSubmit={handleSaveAll} className="space-y-6">
        {/* NEW: Editable Font, Color, Bold & Text Styling Section */}
        <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                <Type className="w-5 h-5 text-[#C99A2E]" />
                <span>फ़ॉन्ट और टेक्स्ट स्टाइलिंग (एडिटेबल)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                किसी भी नाम को सफ़ेद, काला, सुनहरा, ब्राउन, बोल्ड, इटैलिक या बड़ा-छोटा करें — ऊपर लाइव प्रीव्यू तुरंत अपडेट होगा
              </p>
            </div>
            <button
              type="button"
              onClick={resetTypography}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto hover:bg-slate-100 dark:hover:bg-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>डिफ़ॉल्ट वापस लाएँ</span>
            </button>
          </div>

          <div className="space-y-4">
            {editableBlocks.map(({ key, title, hint }) => {
              const cfg = draft.typography[key];
              return (
                <div
                  key={key}
                  className="rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <div>
                    <p className="text-sm font-bold">{title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
                  </div>

                  {/* Editable Text Input */}
                  <input
                    type="text"
                    value={cfg.text}
                    onChange={(e) => updateTextStyle(key, { text: e.target.value })}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-sm"
                  />

                  {/* Style Controls Row: Colors, Bold, Italic, Size, Font Family */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {/* Color presets + custom picker */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        रंग:
                      </span>
                      {COLOR_PRESETS.map((c) => {
                        const active = cfg.color.toLowerCase() === c.hex.toLowerCase();
                        return (
                          <button
                            key={c.hex}
                            type="button"
                            onClick={() => updateTextStyle(key, { color: c.hex })}
                            title={c.label}
                            className={`w-7 h-7 rounded-full border-2 transition ${
                              active
                                ? 'border-[#C99A2E] scale-110 ring-2 ring-[#C99A2E]/40'
                                : 'border-slate-300 dark:border-slate-600'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        );
                      })}
                      <label className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-[11px] font-semibold cursor-pointer">
                        <input
                          type="color"
                          value={cfg.color || '#FFFFFF'}
                          onChange={(e) => updateTextStyle(key, { color: e.target.value })}
                          className="w-4 h-4 rounded cursor-pointer border-0 p-0 bg-transparent"
                        />
                        <span>कस्टम</span>
                      </label>
                    </div>

                    {/* Bold & Italic */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateTextStyle(key, { bold: !cfg.bold })}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 transition ${
                          cfg.bold
                            ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E]'
                            : 'bg-white dark:bg-[#0D1D34] border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <Bold className="w-3.5 h-3.5" />
                        <span>बोल्ड</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTextStyle(key, { italic: !cfg.italic })}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition ${
                          cfg.italic
                            ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E]'
                            : 'bg-white dark:bg-[#0D1D34] border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <Italic className="w-3.5 h-3.5" />
                        <span>तिरछा</span>
                      </button>
                    </div>

                    {/* Size */}
                    <select
                      value={cfg.size}
                      onChange={(e) =>
                        updateTextStyle(key, { size: e.target.value as FontSizeChoice })
                      }
                      aria-label="फ़ॉन्ट साइज"
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                    >
                      <option value="sm">साइज: छोटा</option>
                      <option value="md">साइज: मध्यम</option>
                      <option value="lg">साइज: बड़ा</option>
                    </select>

                    {/* Font Family */}
                    <select
                      value={cfg.fontFamily}
                      onChange={(e) =>
                        updateTextStyle(key, { fontFamily: e.target.value as FontFamilyChoice })
                      }
                      aria-label="फ़ॉन्ट स्टाइल"
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                    >
                      <option value="serif">फ़ॉन्ट: क्लासिक (Serif)</option>
                      <option value="sans">फ़ॉन्ट: मॉडर्न (Sans)</option>
                      <option value="devanagari">फ़ॉन्ट: साफ़ हिंदी / उर्दू</option>
                    </select>
                  </div>
                </div>
              );
            })}

            {/* Global Page Headings & Body Scale */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <p className="text-sm font-bold">सभी पेज की हेडिंग और टेक्स्ट का साइज</p>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    हेडिंग रंग:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        typography: { ...prev.typography, headingColor: '' },
                      }))
                    }
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                      draft.typography.headingColor === ''
                        ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] border-[#0B1F3A]'
                        : 'bg-white dark:bg-[#0D1D34] border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    ऑटो (थीम अनुसार)
                  </button>
                  {COLOR_PRESETS.map((c) => {
                    const active =
                      draft.typography.headingColor.toLowerCase() === c.hex.toLowerCase();
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            typography: { ...prev.typography, headingColor: c.hex },
                          }))
                        }
                        title={c.label}
                        className={`w-7 h-7 rounded-full border-2 transition ${
                          active
                            ? 'border-[#C99A2E] scale-110 ring-2 ring-[#C99A2E]/40'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      typography: {
                        ...prev.typography,
                        headingBold: !prev.typography.headingBold,
                      },
                    }))
                  }
                  className={`min-h-[34px] px-3 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 ${
                    draft.typography.headingBold
                      ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] border-[#0B1F3A]'
                      : 'bg-white dark:bg-[#0D1D34] border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Bold className="w-3.5 h-3.5" />
                  <span>हेडिंग बोल्ड</span>
                </button>

                <select
                  value={draft.typography.bodyScale}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      typography: {
                        ...prev.typography,
                        bodyScale: e.target.value as FontSizeChoice,
                      },
                    }))
                  }
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  <option value="sm">पूरी साइट टेक्स्ट: छोटा</option>
                  <option value="md">पूरी साइट टेक्स्ट: सामान्य</option>
                  <option value="lg">पूरी साइट टेक्स्ट: बड़ा</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* 1. Core Contact, Rates, Timings & Delivery */}
        <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold">संपर्क, समय, डिलीवरी और रेट नियम</h2>
            <SpeakButton
              id="admin-settings-rates-voice"
              text="यहाँ से आप घंटे का रेट, एक काज का समय, उधार जुर्माना और डिलीवरी चार्ज बदल सकते हैं। किसी भी नंबर बॉक्स पर क्लिक करते ही पुराना शून्य हट जाएगा और आप आसानी से नया नंबर लिख सकते हैं।"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                WhatsApp नंबर (91 के साथ)
              </label>
              <input
                type="text"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                दिखाने वाला फ़ोन नंबर
              </label>
              <input
                type="text"
                value={draft.phoneDisplay}
                onChange={(e) => setDraft({ ...draft, phoneDisplay: e.target.value })}
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                घंटे का रेट (₹ प्रति घंटा)
              </label>
              <SmartNumberInput
                value={draft.hourlyRate}
                onChange={(next) => setDraft({ ...draft, hourlyRate: next })}
                min={0}
                emptyFallback={0}
                placeholder="0"
                ariaLabel="घंटे का रेट"
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                खुलने का समय
              </label>
              <input
                type="time"
                value={draft.openTime}
                onChange={(e) => setDraft({ ...draft, openTime: e.target.value })}
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                बंद होने का समय
              </label>
              <input
                type="time"
                value={draft.closeTime}
                onChange={(e) => setDraft({ ...draft, closeTime: e.target.value })}
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                एक काज का समय (मिनट)
              </label>
              <SmartNumberInput
                value={draft.minutesPerKaj}
                onChange={(next) => setDraft({ ...draft, minutesPerKaj: next })}
                allowDecimal
                min={0}
                emptyFallback={0}
                placeholder="0"
                ariaLabel="एक काज का समय"
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                उधार जुर्माना (₹ प्रति दिन)
              </label>
              <SmartNumberInput
                value={draft.penaltyPerDay}
                onChange={(next) => setDraft({ ...draft, penaltyPerDay: next })}
                min={0}
                emptyFallback={0}
                placeholder="0"
                ariaLabel="उधार जुर्माना"
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                उधार छूट के दिन (Grace Days)
              </label>
              <SmartNumberInput
                value={draft.graceDays}
                onChange={(next) => setDraft({ ...draft, graceDays: next })}
                min={0}
                emptyFallback={0}
                placeholder="0"
                ariaLabel="उधार छूट के दिन"
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                दुकान के समय का टेक्स्ट
              </label>
              <input
                type="text"
                value={draft.timingsText}
                onChange={(e) => setDraft({ ...draft, timingsText: e.target.value })}
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                सामान्य डिलीवरी समय (दिन)
              </label>
              <SmartNumberInput
                value={draft.normalDeliveryDays}
                onChange={(next) => setDraft({ ...draft, normalDeliveryDays: next })}
                min={0}
                emptyFallback={0}
                placeholder="0"
                ariaLabel="सामान्य डिलीवरी दिन"
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                इमरजेंसी / फ़ास्ट डिलीवरी चार्ज (₹ उसी दिन)
              </label>
              <SmartNumberInput
                value={draft.emergencyDeliveryCharge}
                onChange={(next) => setDraft({ ...draft, emergencyDeliveryCharge: next })}
                min={0}
                emptyFallback={0}
                placeholder="0"
                ariaLabel="इमरजेंसी डिलीवरी चार्ज"
                className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* 2. UPI IDs & QR Codes */}
        <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <h2 className="text-base font-bold">2 UPI ID और 2 QR कोड फ़ोटो</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <p className="text-xs font-bold text-[#9A6F10] dark:text-[#E8C25B]">पहला UPI / QR</p>
              <input
                type="text"
                value={draft.upiLabel1}
                onChange={(e) => setDraft({ ...draft, upiLabel1: e.target.value })}
                placeholder="नाम (जैसे PhonePe / Primary)"
                className="w-full min-h-[42px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                type="text"
                value={draft.upiId1}
                onChange={(e) => setDraft({ ...draft, upiId1: e.target.value })}
                placeholder="upi1@bank"
                className="w-full min-h-[42px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-sm font-latin"
              />
              <div className="flex items-center gap-2">
                <label className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#C99A2E]" />
                  <span>QR 1 फ़ोटो लगाएँ</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageField('qrImage1', e)}
                    className="hidden"
                  />
                </label>
                {draft.qrImage1 && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, qrImage1: '' })}
                    className="min-h-[42px] px-3 rounded-xl border border-red-300 text-red-600 text-xs font-semibold"
                  >
                    हटाएँ
                  </button>
                )}
              </div>
              {draft.qrImage1 && (
                <img
                  src={draft.qrImage1}
                  alt="QR 1"
                  className="w-28 h-28 object-contain rounded-lg bg-black/95 border border-slate-300 dark:border-slate-700"
                />
              )}
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <p className="text-xs font-bold text-[#9A6F10] dark:text-[#E8C25B]">दूसरा UPI / QR</p>
              <input
                type="text"
                value={draft.upiLabel2}
                onChange={(e) => setDraft({ ...draft, upiLabel2: e.target.value })}
                placeholder="नाम (जैसे GPay / Secondary)"
                className="w-full min-h-[42px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                type="text"
                value={draft.upiId2}
                onChange={(e) => setDraft({ ...draft, upiId2: e.target.value })}
                placeholder="upi2@bank"
                className="w-full min-h-[42px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-sm font-latin"
              />
              <div className="flex items-center gap-2">
                <label className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#C99A2E]" />
                  <span>QR 2 फ़ोटो लगाएँ</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageField('qrImage2', e)}
                    className="hidden"
                  />
                </label>
                {draft.qrImage2 && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, qrImage2: '' })}
                    className="min-h-[42px] px-3 rounded-xl border border-red-300 text-red-600 text-xs font-semibold"
                  >
                    हटाएँ
                  </button>
                )}
              </div>
              {draft.qrImage2 && (
                <img
                  src={draft.qrImage2}
                  alt="QR 2"
                  className="w-28 h-28 object-contain rounded-lg bg-white p-1 border"
                />
              )}
            </div>
          </div>
        </section>

        {/* 3. Shop Photo, About & Address */}
        <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <h2 className="text-base font-bold">दुकान की फ़ोटो, परिचय और पता</h2>
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <img
              src={draft.shopPhoto}
              alt="दुकान की फ़ोटो"
              referrerPolicy="no-referrer"
              className="w-full sm:w-48 h-32 object-cover rounded-xl border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="space-y-2 flex-1">
              <label className="min-h-[44px] px-4 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer hover:border-[#C99A2E]">
                <Upload className="w-4 h-4 text-[#C99A2E]" />
                <span>नई दुकान की फ़ोटो अपलोड करें (ऑटो कंप्रेस)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageField('shopPhoto', e)}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                यह फ़ोटो मुख्य पेज और “हमारे बारे में” पेज पर दिखाई देती है।
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                हमारे बारे में (परिचय)
              </label>
              <textarea
                rows={3}
                value={draft.aboutText}
                onChange={(e) => setDraft({ ...draft, aboutText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                दुकान का पता
              </label>
              <input
                type="text"
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
        </section>

        {/* 4. Rate List & Rate Notice */}
        <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <h2 className="text-base font-bold">रेट लिस्ट और संदेश</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              रेट लिस्ट (हर लाइन में: नाम | रेट)
            </label>
            <textarea
              rows={5}
              value={draft.rateListText}
              onChange={(e) => setDraft({ ...draft, rateListText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              रेट लिस्ट के नीचे लिखा संदेश (हर पंक्ति अलग लाइन में)
            </label>
            <textarea
              rows={4}
              value={draft.rateMessages}
              onChange={(e) => setDraft({ ...draft, rateMessages: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm leading-relaxed"
            />
          </div>
        </section>

        {/* 5. Holidays & Block Specific Date Slots */}
        <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold">
              <CalendarOff className="w-4 h-4 text-[#C99A2E]" />
              <h2>छुट्टी के दिन बंद करना</h2>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={newHoliday}
                onChange={(e) => setNewHoliday(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
              />
              <button
                type="button"
                onClick={addHolidayDate}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>छुट्टी जोड़ें</span>
              </button>
            </div>

            {draft.holidays.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {draft.holidays.map((iso) => (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => removeHolidayDate(iso)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>{formatHindiDate(iso)}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-bold">
                <Clock className="w-4 h-4 text-[#C99A2E]" />
                <h2>किसी दिन का कोई समय बंद करना</h2>
              </div>
              <input
                type="date"
                value={slotBlockDate}
                onChange={(e) => setSlotBlockDate(e.target.value)}
                className="min-h-[42px] px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              जिस समय पर दबाएँगे वह लाल (बंद) हो जाएगा और ग्राहक उसे बुक नहीं कर पाएंगे:
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2">
              {slotsForBlocking.map((slot) => {
                const blocked = currentBlockedForDate.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => toggleBlockedSlot(slot)}
                    className={`min-h-[40px] px-2 py-1.5 rounded-xl border text-xs font-semibold tabular-nums transition ${
                      blocked
                        ? 'bg-red-600 text-white border-red-600 line-through'
                        : 'bg-slate-50 dark:bg-[#081426] border-slate-200 dark:border-slate-700 hover:border-[#C99A2E]'
                    }`}
                  >
                    {formatTimeCompact(slot)}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Save Settings Primary CTA */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[50px] px-8 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-base font-bold inline-flex items-center justify-center gap-2 shadow-md transition"
          >
            <Save className="w-5 h-5" />
            <span>सारी सेटिंग सहेजें</span>
          </button>
        </div>
      </form>

      {/* 6. Multi-Character Hindi Voice Assistant (9 Special Voices) */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">वॉइस असिस्टेंट आवाज़ सेटिंग (9 खास आवाजें)</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              अपनी पसंद की आवाज़ चुनें और हर आवाज़ के सामने “टेस्ट” दबाकर सुनें — पूरी वेबसाइट के सभी स्पीकर इसी आवाज़ में बोलेंगे
            </p>
          </div>
          <SpeakButton
            id="admin-settings-voice-info"
            text="यहाँ नौ खास हिंदी आवाजें उपलब्ध हैं, जैसे फीमेल, मेल, एनिमे गर्ल, आस्ता, लफी, ज़ोरो, लाइट यागामी, एरेन येगर और डोरेमोन। किसी भी आवाज़ के सामने टेस्ट बटन दबाकर तुरंत सुनें।"
          />
        </div>
        <VoiceSelectorPanel />
      </section>

      {/* 7. Shopkeeper Login Credentials (Email, Mobile Number & Password) */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#C99A2E]" />
              <span>दुकानदार लॉगिन जानकारी बदलें (Email, मोबाइल व Password)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              लॉगिन खोलने के लिए ऊपर दुकान के नाम पर लगातार 5 बार टैप करें → NIN 😊 पहेली हल करें → फिर नीचे दिए Email या मोबाइल नंबर और Password से लॉगिन करें
            </p>
          </div>
          <SpeakButton
            id="admin-settings-creds-voice"
            text="यहाँ से आप अपना लॉगिन ईमेल, मोबाइल नंबर और पासवर्ड कभी भी बदल सकते हैं। आंख आइकन पर दबाकर पासवर्ड देख या छुपा सकते हैं। बदलाव करने के बाद लॉगिन जानकारी अपडेट करें बटन दबाएँ।"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              लॉगिन ईमेल (Email)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="anashofficialtv@gmail.com"
                className="w-full min-h-[48px] pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              लॉगिन मोबाइल नंबर (10 अंक)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={12}
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="9671513062"
                className="w-full min-h-[48px] pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              लॉगिन पासवर्ड (Password)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPasswordInput ? 'text' : 'password'}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="कम से कम 4 अक्षर"
                className="w-full min-h-[48px] pl-9 pr-12 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-bold font-latin"
              />
              <button
                type="button"
                onClick={() => setShowPasswordInput((prev) => !prev)}
                aria-label={showPasswordInput ? 'पासवर्ड छुपाएँ' : 'पासवर्ड दिखाएँ'}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer"
              >
                {showPasswordInput ? (
                  <EyeOff className="w-4 h-4 pointer-events-none" />
                ) : (
                  <Eye className="w-4 h-4 pointer-events-none" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSaveCredentials}
            className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold cursor-pointer transition"
          >
            लॉगिन जानकारी अपडेट करें
          </button>
        </div>
      </section>
    </div>
  );
}
