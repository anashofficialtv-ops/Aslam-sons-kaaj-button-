import React from 'react';
import {
  Package,
  CalendarClock,
  ShoppingCart,
  CreditCard,
  Scissors,
  ArrowRight,
  Truck,
  Zap,
} from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import { SpeakButton } from '../../components/SpeakButton';
import { formatINR, parseRateList } from '../../utils/helpers';
import { getTextStyleProps } from '../../utils/typography';

interface HomePageProps {
  store: ShopStore;
  navigate: (route: AppRoute) => void;
}

export function HomePage({ store, navigate }: HomePageProps) {
  const { settings, cartCount, t } = store;
  const rateItems = parseRateList(settings.rateListText);
  const rateNotes = settings.rateMessages
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const heroTitleProps = getTextStyleProps(settings.typography.brandTitle, 'heroTitle');
  const heroTaglineProps = getTextStyleProps(settings.typography.heroTagline, 'heroTagline');
  const proverbProps = getTextStyleProps(settings.typography.proverb, 'proverb');
  const headingStyle: React.CSSProperties = settings.typography.headingColor
    ? { color: settings.typography.headingColor }
    : {};
  const headingWeightClass = settings.typography.headingBold ? 'font-bold' : 'font-medium';

  const quickActions: {
    route: AppRoute;
    title: string;
    subtitle: string;
    voiceText: string;
    icon: React.ReactNode;
    accent?: boolean;
  }[] = [
    {
      route: '/products',
      title: t.cardProductsTitle,
      subtitle: t.cardProductsSub,
      voiceText:
        'यहाँ धागा, बुकरम, पेस्टिंग, बेल्ट रोल, सामने की पट्टी, हुक, चैन और सिलाई का सारा सामान देखें और ऑर्डर करें।',
      icon: <Package className="w-6 h-6 pointer-events-none" />,
      accent: true,
    },
    {
      route: '/booking',
      title: t.cardBookingTitle,
      subtitle: t.cardBookingSub,
      voiceText:
        'यहाँ से शर्ट, पैंट और कुर्ते के काज-बटन की बुकिंग करें। आप मिनट या काज की गिनती से अपना समय पहले से पक्का कर सकते हैं।',
      icon: <CalendarClock className="w-6 h-6 pointer-events-none" />,
    },
    {
      route: '/order',
      title: t.cardOrderTitle,
      subtitle: cartCount > 0 ? t.cardOrderCountSub(cartCount) : t.cardOrderEmptySub,
      voiceText:
        'यहाँ आपकी टोकरी में चुना गया सामान और कुल बिल दिखेगा। आप सामान्य तीन दिन की मुफ़्त डिलीवरी या उसी दिन की इमरजेंसी डिलीवरी चुनकर ऑर्डर भेज सकते हैं।',
      icon: <ShoppingCart className="w-6 h-6 pointer-events-none" />,
    },
    {
      route: '/payment',
      title: t.cardPaymentTitle,
      subtitle: t.cardPaymentSub,
      voiceText:
        'यहाँ दुकानदार की यू पी आई आईडी और क्यू आर कोड देखकर फ़ोन पे, गूगल पे या पेटीएम से सुरक्षित भुगतान करें।',
      icon: <CreditCard className="w-6 h-6 pointer-events-none" />,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Hero Section with Shop Photo */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0B1F3A] brown:bg-[#3B2214] text-white shadow-md">
        <div className="relative min-h-[260px] sm:min-h-[320px] lg:min-h-[380px] w-full flex items-end">
          <img
            src={settings.shopPhoto}
            alt={settings.typography.brandTitle.text}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061326]/94 via-[#0B1F3A]/50 to-transparent brown:from-[#24130A]/94 brown:via-[#3B2214]/50 pointer-events-none" />
          <div className="relative z-10 w-full p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="max-w-2xl space-y-1.5">
              <p className="text-xs sm:text-sm font-medium text-[#E8C25B]">
                {settings.timingsText}
              </p>
              <h1
                className={`tracking-tight [text-wrap:balance] ${heroTitleProps.className}`}
                style={heroTitleProps.style}
              >
                {settings.typography.brandTitle.text}
              </h1>
              <p className={heroTaglineProps.className} style={heroTaglineProps.style}>
                {settings.typography.heroTagline.text}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/booking')}
                className="relative z-10 min-h-[50px] px-5 py-3 rounded-xl bg-[#C99A2E] hover:bg-[#DDB145] active:bg-[#B8891F] text-[#061326] text-sm sm:text-base font-bold flex items-center justify-center gap-2 shadow-md transition whitespace-nowrap cursor-pointer"
              >
                <span>{t.heroBookBtn}</span>
                <ArrowRight className="w-4 h-4 pointer-events-none" />
              </button>
              <SpeakButton
                id="hero-book-voice"
                tone="dark"
                size="md"
                text="असलम सन्स काज बटन शॉप में आपका स्वागत है। इस सुनहरे बटन पर दबाकर आप तुरंत शर्ट, पैंट और कुर्ते के काज बटन का समय बुक कर सकते हैं।"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Four Big Action Cards (with sibling SpeakButton so nested buttons never break mobile touch) */}
      <section aria-label={t.customerServices}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {quickActions.map((item) => (
            <div
              key={item.route}
              className={`relative rounded-2xl border transition overflow-hidden ${
                item.accent
                  ? 'bg-[#0B1F3A] brown:bg-[#3B2214] text-white border-[#C99A2E]/50 hover:bg-[#122D52] brown:hover:bg-[#4C2C1A]'
                  : 'bg-white dark:bg-[#0D1D34] text-[#0B1F3A] dark:text-white brown:text-[#2C1810] border-slate-200 dark:border-slate-800 hover:border-[#C99A2E]/70'
              }`}
            >
              <button
                type="button"
                onClick={() => navigate(item.route)}
                className="relative z-10 w-full h-full min-h-[132px] text-left p-4 sm:p-5 pr-12 flex flex-col justify-between cursor-pointer active:opacity-90"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 pointer-events-none ${
                    item.accent
                      ? 'bg-[#C99A2E] text-[#061326]'
                      : 'bg-[#0B1F3A]/8 dark:bg-[#C99A2E]/15 brown:bg-[#3B2214]/10 text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#5A341E]'
                  }`}
                >
                  {item.icon}
                </div>
                <div className="pointer-events-none">
                  <div className="text-base sm:text-lg font-bold leading-snug">{item.title}</div>
                  <div
                    className={`text-xs mt-0.5 ${
                      item.accent ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.subtitle}
                  </div>
                </div>
              </button>

              <div className="absolute top-2.5 right-2.5 z-20">
                <SpeakButton
                  id={`home-card-${item.route}`}
                  text={item.voiceText}
                  tone={item.accent ? 'dark' : 'light'}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Delivery Info Strip */}
      <section className="relative rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#9A6F10] dark:text-[#E8C25B]">
            होम व शॉप डिलीवरी सुविधा
          </span>
          <SpeakButton
            id="home-delivery-voice"
            text={`सामान्य डिलीवरी ${settings.normalDeliveryDays} दिन में बिल्कुल मुफ़्त हो जाएगी। अगर आपको इमरजेंसी में ज़रूरी सामान चाहिए तो उसी दिन डिलीवर हो जाएगा, जिसके लिए सिर्फ़ ${settings.emergencyDeliveryCharge} रुपये फ़ास्ट चार्ज लगेगा।`}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B1F3A]/8 dark:bg-[#C99A2E]/15 text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#5A341E] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                {t.normalDeliveryTitle(settings.normalDeliveryDays)}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {t.normalDeliveryDesc(settings.normalDeliveryDays)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 sm:border-l sm:border-slate-200 sm:dark:border-slate-800 sm:pl-4">
            <div className="w-10 h-10 rounded-xl bg-[#C99A2E]/15 text-[#9A6F10] dark:text-[#E8C25B] flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                {t.emergencyDeliveryTitle(formatINR(settings.emergencyDeliveryCharge))}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {t.emergencyDeliveryDesc(formatINR(settings.emergencyDeliveryCharge))}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Signature Proverb Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0B1F3A] via-[#122D52] to-[#0B1F3A] brown:from-[#3B2214] brown:via-[#53301C] brown:to-[#3B2214] text-white px-5 py-5 sm:px-8 sm:py-6 border border-[#C99A2E]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#C99A2E]/20 border border-[#C99A2E]/50 flex items-center justify-center text-[#E8C25B] shrink-0">
            <Scissors className="w-5 h-5" />
          </div>
          <p className={`tracking-wide ${proverbProps.className}`} style={proverbProps.style}>
            {settings.typography.proverb.text}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/about')}
          className="min-h-[48px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold text-white hover:text-[#E8C25B] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.viewTimingsAddress}
        </button>
      </section>

      {/* Rate List Section */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className={`text-lg sm:text-xl text-[#0B1F3A] dark:text-white brown:text-[#2C1810] ${headingWeightClass}`}
              style={headingStyle}
            >
              {t.rateListTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.rateListSub(settings.hourlyRate)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <SpeakButton
              id="home-ratelist-voice"
              text={`काज बटन की रेट लिस्ट। ${rateItems
                .map((r) => `${r.name}, ${r.rate}`)
                .join('। ')}। बुकिंग का रेट ${settings.hourlyRate} रुपये प्रति घंटा है।`}
            />
            <button
              type="button"
              onClick={() => navigate('/booking')}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.bookSlotBtn}
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {rateItems.map((item, index) => (
            <div
              key={`${item.name}-${index}`}
              className="px-5 py-3.5 sm:px-6 flex items-center justify-between gap-4"
            >
              <span className="text-sm sm:text-base font-medium text-[#0B1F3A] dark:text-slate-100 brown:text-[#2C1810]">
                {item.name}
              </span>
              <span className="text-sm sm:text-base font-bold text-[#9A6F10] dark:text-[#E8C25B] tabular-nums text-right shrink-0">
                {item.rate}
              </span>
            </div>
          ))}
        </div>

        {/* Notices below Rate List */}
        {rateNotes.length > 0 && (
          <div className="px-5 py-4 sm:px-6 bg-[#FAF8F2] dark:bg-[#081426] border-t border-slate-200 dark:border-slate-800 space-y-2">
            {rateNotes.map((line, i) => (
              <p
                key={i}
                className={`text-xs sm:text-sm leading-relaxed ${
                  i === rateNotes.length - 1
                    ? 'font-semibold text-[#9A6F10] dark:text-[#E8C25B]'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {line}
              </p>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
