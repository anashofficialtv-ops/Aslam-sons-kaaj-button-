import React, { useState } from 'react';
import { Eye, Smartphone, Monitor, Sun, Moon, Coffee, Scissors, Truck, Zap } from 'lucide-react';
import { LanguageCode, ShopSettings, ThemeMode } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { ButtonLogo } from './ButtonLogo';
import { formatINR, parseRateList } from '../utils/helpers';
import { getTextStyleProps } from '../utils/typography';

interface ShopLivePreviewProps {
  draft: ShopSettings;
  onLaunchFullCustomerPreview: () => void;
}

export function ShopLivePreview({ draft, onLaunchFullCustomerPreview }: ShopLivePreviewProps) {
  const [previewTheme, setPreviewTheme] = useState<ThemeMode>('white');
  const [previewLang, setPreviewLang] = useState<LanguageCode>('hi');
  const [previewViewport, setPreviewViewport] = useState<'mobile' | 'desktop'>('mobile');

  const t = TRANSLATIONS[previewLang];
  const isRtl = previewLang === 'ur';
  const rateItems = parseRateList(draft.rateListText).slice(0, 4);

  const brandTitleProps = getTextStyleProps(draft.typography.brandTitle, 'brandTitle');
  const brandSubtitleProps = getTextStyleProps(draft.typography.brandSubtitle, 'brandSubtitle');
  const heroTitleProps = getTextStyleProps(draft.typography.brandTitle, 'heroTitle');
  const heroTaglineProps = getTextStyleProps(draft.typography.heroTagline, 'heroTagline');
  const proverbProps = getTextStyleProps(draft.typography.proverb, 'proverb');
  const headingStyle: React.CSSProperties = draft.typography.headingColor
    ? { color: draft.typography.headingColor }
    : {};
  const headingWeightClass = draft.typography.headingBold ? 'font-bold' : 'font-medium';

  const palette =
    previewTheme === 'dark'
      ? {
          canvas: 'bg-[#07111F] text-[#F1F5F9]',
          header: 'bg-[#06101E] text-white',
          card: 'bg-[#0D1D34] border-[#1E293B] text-[#F1F5F9]',
          muted: 'text-slate-400',
          proverbBg: 'bg-gradient-to-r from-[#0B1F3A] via-[#122D52] to-[#0B1F3A]',
        }
      : previewTheme === 'brown'
      ? {
          canvas: 'bg-[#F5ECE0] text-[#2C1810]',
          header: 'bg-[#3B2214] text-white',
          card: 'bg-[#FFFAF3] border-[#D9C3A9] text-[#2C1810]',
          muted: 'text-[#704D37]',
          proverbBg: 'bg-gradient-to-r from-[#3B2214] via-[#53301C] to-[#3B2214]',
        }
      : {
          canvas: 'bg-[#F6F7FA] text-[#0B1F3A]',
          header: 'bg-[#0B1F3A] text-white',
          card: 'bg-white border-slate-200 text-[#0B1F3A]',
          muted: 'text-slate-500',
          proverbBg: 'bg-gradient-to-r from-[#0B1F3A] via-[#122D52] to-[#0B1F3A]',
        };

  return (
    <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-[#C99A2E]/50 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold flex items-center gap-2 text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
            <Eye className="w-5 h-5 text-[#C99A2E]" />
            <span>लाइव प्रीव्यू सिस्टम (Live Preview)</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            नीचे फ़ॉन्ट, रंग, बोल्ड या टेक्स्ट बदलते ही यहाँ तुरंत देखें कि ग्राहकों को साइट कैसी दिखेगी।
          </p>
        </div>
        <button
          type="button"
          onClick={onLaunchFullCustomerPreview}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#C99A2E] hover:bg-[#DDB145] text-[#061326] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Eye className="w-4 h-4" />
          <span>पूरी साइट ग्राहक प्रीव्यू में देखें</span>
        </button>
      </div>

      {/* Preview Controls: Theme + Language + Viewport */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-100 dark:border-slate-800">
        {/* Theme */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#081426]">
          {(
            [
              { id: 'white', label: 'वाइट', icon: <Sun className="w-3.5 h-3.5" /> },
              { id: 'dark', label: 'डार्क', icon: <Moon className="w-3.5 h-3.5" /> },
              { id: 'brown', label: 'ब्राउन', icon: <Coffee className="w-3.5 h-3.5" /> },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setPreviewTheme(m.id)}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                previewTheme === m.id
                  ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Language */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#081426]">
          {(
            [
              { id: 'hi', label: 'हिंदी' },
              { id: 'en', label: 'English' },
              { id: 'ur', label: 'اردو' },
            ] as const
          ).map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setPreviewLang(l.id)}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                previewLang === l.id
                  ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Viewport */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#081426]">
          <button
            type="button"
            onClick={() => setPreviewViewport('mobile')}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
              previewViewport === 'mobile'
                ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>मोबाइल</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewViewport('desktop')}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
              previewViewport === 'desktop'
                ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>डेस्कटॉप</span>
          </button>
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="flex justify-center bg-slate-100 dark:bg-[#060F1D] rounded-2xl p-3 sm:p-4 overflow-hidden">
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`w-full transition-all duration-200 rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-lg ${
            previewViewport === 'mobile' ? 'max-w-[380px]' : 'max-w-full'
          } ${palette.canvas}`}
        >
          {/* Preview Header */}
          <div className={`px-3.5 py-3 flex items-center justify-between gap-2 border-b border-[#C99A2E]/40 ${palette.header}`}>
            <span className="text-xs opacity-75">☰</span>
            <div className="flex items-center gap-2 min-w-0">
              <ButtonLogo className="w-8 h-8 shrink-0" />
              <div className="min-w-0 leading-tight">
                <div className={`truncate ${brandTitleProps.className}`} style={brandTitleProps.style}>
                  {draft.typography.brandTitle.text}
                </div>
                <div className={`truncate ${brandSubtitleProps.className}`} style={brandSubtitleProps.style}>
                  {draft.typography.brandSubtitle.text}
                </div>
              </div>
            </div>
            <span className="text-xs px-2 py-1 rounded-lg bg-white/10">🛍 0</span>
          </div>

          {/* Preview Body */}
          <div className="p-3.5 space-y-3">
            {/* Hero */}
            <div className="relative h-36 rounded-xl overflow-hidden bg-[#0B1F3A]">
              <img
                src={draft.shopPhoto}
                alt="Preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 space-y-0.5">
                <div className={`truncate ${heroTitleProps.className} !text-lg`} style={heroTitleProps.style}>
                  {draft.typography.brandTitle.text}
                </div>
                <div className={`truncate ${heroTaglineProps.className} !text-xs`} style={heroTaglineProps.style}>
                  {draft.typography.heroTagline.text}
                </div>
              </div>
            </div>

            {/* Delivery Preview */}
            <div className={`rounded-xl border p-2.5 grid ${previewViewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'} gap-2 text-xs ${palette.card}`}>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C99A2E] shrink-0" />
                <span className="font-semibold truncate">{t.normalDeliveryTitle(draft.normalDeliveryDays)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#C99A2E] shrink-0" />
                <span className="font-semibold truncate">
                  {t.emergencyDeliveryTitle(formatINR(draft.emergencyDeliveryCharge))}
                </span>
              </div>
            </div>

            {/* Proverb */}
            <div className={`rounded-xl px-3.5 py-3 text-white border border-[#C99A2E]/40 flex items-center gap-2 ${palette.proverbBg}`}>
              <Scissors className="w-4 h-4 text-[#E8C25B] shrink-0" />
              <p className={`${proverbProps.className} !text-sm`} style={proverbProps.style}>
                {draft.typography.proverb.text}
              </p>
            </div>

            {/* Rate List Sample */}
            <div className={`rounded-xl border overflow-hidden ${palette.card}`}>
              <div className="px-3 py-2 border-b border-inherit flex items-center justify-between">
                <span className={`text-sm ${headingWeightClass}`} style={headingStyle}>
                  {t.rateListTitle}
                </span>
                <span className={`text-[11px] ${palette.muted}`}>₹{draft.hourlyRate}/hr</span>
              </div>
              <div className="divide-y divide-slate-200/40 text-xs">
                {rateItems.map((r, i) => (
                  <div key={i} className="px-3 py-2 flex items-center justify-between gap-2">
                    <span className="truncate">{r.name}</span>
                    <span className="font-bold text-[#C99A2E] tabular-nums shrink-0">{r.rate}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
