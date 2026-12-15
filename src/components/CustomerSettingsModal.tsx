import React from 'react';
import { X, Sun, Moon, Coffee, Globe, Check } from 'lucide-react';
import { LanguageCode, ThemeMode } from '../types';
import { ShopStore } from '../store/useShopStore';
import { VoiceSelectorPanel } from './VoiceSelectorPanel';

interface CustomerSettingsModalProps {
  open: boolean;
  store: ShopStore;
  onClose: () => void;
}

export function CustomerSettingsModal({ open, store, onClose }: CustomerSettingsModalProps) {
  if (!open) return null;

  const { language, setLanguage, themeMode, setThemeMode, t } = store;

  const languages: { id: LanguageCode; native: string; sub: string }[] = [
    { id: 'hi', native: 'हिंदी', sub: 'Hindi' },
    { id: 'en', native: 'English', sub: 'अंग्रेज़ी' },
    { id: 'ur', native: 'اردو', sub: 'Urdu' },
  ];

  const themes: { id: ThemeMode; label: string; desc: string; swatch: string; icon: React.ReactNode }[] = [
    {
      id: 'white',
      label: t.themeWhite,
      desc: 'साफ़ सफ़ेद व गहरा नीला',
      swatch: 'bg-[#F6F7FA] border-[#0B1F3A]',
      icon: <Sun className="w-5 h-5 text-amber-600" />,
    },
    {
      id: 'dark',
      label: t.themeDark,
      desc: 'रात में आँखों के लिए आरामदायक',
      swatch: 'bg-[#07111F] border-[#C99A2E]',
      icon: <Moon className="w-5 h-5 text-[#E8C25B]" />,
    },
    {
      id: 'brown',
      label: t.themeBrown,
      desc: 'क्लासिक ब्राउन व सुनहरा रंग',
      swatch: 'bg-[#5A341E] border-[#C99A2E]',
      icon: <Coffee className="w-5 h-5 text-[#8B542F]" />,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full sm:max-w-md max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D1D34] brown:bg-[#FFFAF3] text-[#0B1F3A] dark:text-[#F1F5F9] brown:text-[#2C1810] shadow-2xl border border-slate-200 dark:border-slate-700 brown:border-[#D9C3A9] overflow-hidden">
        {/* Header */}
        <div className="bg-[#0B1F3A] dark:bg-[#06101E] brown:bg-[#3B2214] text-white px-5 py-4 flex items-center justify-between border-b border-[#C99A2E]/40 shrink-0">
          <div>
            <h3 className="text-base font-bold">{t.customerSettings}</h3>
            <p className="text-xs text-[#E8C25B]">{t.customerSettingsDesc}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5 pointer-events-none" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6">
          {/* Language Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Globe className="w-4 h-4 text-[#C99A2E]" />
              <span>{t.chooseLanguage}</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {languages.map((lang) => {
                const active = language === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setLanguage(lang.id)}
                    className={`min-h-[62px] p-2.5 rounded-xl border text-center flex flex-col items-center justify-center transition cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E] brown:border-[#C99A2E]'
                        : 'bg-slate-50 dark:bg-[#081426] brown:bg-[#F3E8D8] border-slate-200 dark:border-slate-700 brown:border-[#D9C3A9] hover:border-[#C99A2E]'
                    }`}
                  >
                    <span className="text-base font-bold leading-tight">{lang.native}</span>
                    <span className="text-[11px] opacity-75 mt-0.5">{lang.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Mode Selection */}
          <div className="space-y-2.5">
            <p className="text-sm font-bold">{t.chooseTheme}</p>
            <div className="space-y-2">
              {themes.map((th) => {
                const active = themeMode === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setThemeMode(th.id)}
                    className={`w-full min-h-[56px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition text-left cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E] brown:border-[#C99A2E]'
                        : 'bg-slate-50 dark:bg-[#081426] brown:bg-[#F3E8D8] border-slate-200 dark:border-slate-700 brown:border-[#D9C3A9] hover:border-[#C99A2E]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full border-2 shrink-0 ${th.swatch}`} />
                      <div>
                        <div className="text-sm font-bold flex items-center gap-1.5">
                          <span>{th.label}</span>
                        </div>
                        <div
                          className={`text-xs ${
                            active
                              ? 'text-slate-200 dark:text-[#061326]/80'
                              : 'text-slate-500 dark:text-slate-400 brown:text-[#704D37]'
                          }`}
                        >
                          {th.desc}
                        </div>
                      </div>
                    </div>
                    {active ? <Check className="w-5 h-5 shrink-0" /> : th.icon}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 9-Character Hindi Voice Assistant */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 brown:border-[#D9C3A9]">
            <VoiceSelectorPanel compact />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
