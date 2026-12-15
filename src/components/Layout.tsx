import React, { useRef, useState } from 'react';
import {
  Menu,
  ShoppingBag,
  X,
  Home,
  Package,
  CalendarClock,
  CreditCard,
  Info,
  Sun,
  Moon,
  Coffee,
  LogOut,
  BarChart3,
  ClipboardList,
  BookOpen,
  Boxes,
  Settings,
  SlidersHorizontal,
  MessageCircle,
  ShoppingCart,
  Eye,
  MapPin,
  Volume2,
  VolumeX,
  ExternalLink,
  Star,
  Sparkles,
} from 'lucide-react';
import { AppRoute, LanguageCode, ThemeMode } from '../types';
import { ShopStore } from '../store/useShopStore';
import { DEFAULT_SHOP_ADDRESS, SHOP_GOOGLE_MAPS_URL } from '../data/defaults';
import { ButtonLogo } from './ButtonLogo';
import { CustomerSettingsModal } from './CustomerSettingsModal';
import { SpeakButton } from './SpeakButton';
import { VoiceSelectorPanel } from './VoiceSelectorPanel';
import { normalizeWhatsAppNumber } from '../utils/helpers';
import { getTextStyleProps } from '../utils/typography';
import { useVoiceGuide } from '../utils/voiceGuide';

interface LayoutProps {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  store: ShopStore;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  children: React.ReactNode;
}

const FULL_SHOP_VOICE_GUIDE_ID = 'floating-full-site-guide';

export function Layout({
  route,
  navigate,
  store,
  toastMessage,
  showToast,
  children,
}: LayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [customerSettingsOpen, setCustomerSettingsOpen] = useState(false);
  const [voicePickerOpen, setVoicePickerOpen] = useState(false);

  // Secret 5-tap counter on header shop name / logo
  const tapCountRef = useRef(0);
  const tapResetTimerRef = useRef<number | null>(null);

  const { speakingId, speak, stop, selectedPreset } = useVoiceGuide();
  const isFullGuideSpeaking = speakingId === FULL_SHOP_VOICE_GUIDE_ID;

  const {
    t,
    settings,
    themeMode,
    setThemeMode,
    language,
    setLanguage,
    isAdminLoggedIn,
    isPreviewingAsCustomer,
    setIsPreviewingAsCustomer,
  } = store;

  const showAdminInMenu = isAdminLoggedIn && !isPreviewingAsCustomer;
  const shopAddress = settings.address || DEFAULT_SHOP_ADDRESS;

  const brandTitleProps = getTextStyleProps(settings.typography.brandTitle, 'brandTitle');
  const brandSubtitleProps = getTextStyleProps(settings.typography.brandSubtitle, 'brandSubtitle');
  const bodyScaleClass =
    settings.typography.bodyScale === 'sm'
      ? 'text-[14px]'
      : settings.typography.bodyScale === 'lg'
      ? 'text-[17px]'
      : 'text-[15px]';

  const handleNav = (target: AppRoute) => {
    setDrawerOpen(false);
    navigate(target);
  };

  // Secret 5 consecutive taps on shop logo/name opens Shopkeeper Login
  const handleSecretBrandTap = () => {
    tapCountRef.current += 1;
    if (tapResetTimerRef.current) {
      window.clearTimeout(tapResetTimerRef.current);
    }

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      tapResetTimerRef.current = null;
      if (isAdminLoggedIn) {
        setIsPreviewingAsCustomer(false);
        navigate('/admin/today');
        showToast('दुकानदार पैनल खुला');
      } else {
        navigate('/admin-login');
        showToast('गुप्त दुकानदार लॉगिन खुला');
      }
      return;
    }

    tapResetTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
      tapResetTimerRef.current = null;
    }, 2200);

    // On first tap when on another page, navigate home without resetting tap counter
    if (tapCountRef.current === 1 && route !== '/') {
      navigate('/');
    }
  };

  const handleToggleFullVoiceGuide = () => {
    if (isFullGuideSpeaking) {
      stop();
      return;
    }
    const fullGuideText =
      `अस्सलाम वालेकुम और नमस्ते! असलम सन्स काज बटन शॉप, ${shopAddress} में आपका स्वागत है। ` +
      `संपर्क और व्हाट्सऐप नंबर है 9671513062। ` +
      `इस वेबसाइट से आप सिलाई का सारा सामान जैसे बेल्ट रोल, सामने की पट्टी, हुक, चैन, धागा कोन, पेस्टिंग और बटन देख सकते हैं और सीधे व्हाट्सऐप पर ऑनलाइन ऑर्डर भेज सकते हैं। ` +
      `सामान्य डिलीवरी ${settings.normalDeliveryDays} दिन में बिल्कुल मुफ़्त है, और इमरजेंसी ज़रूरी सामान उसी दिन सिर्फ़ ${settings.emergencyDeliveryCharge} रुपये फ़ास्ट चार्ज में पहुँच जाता है। ` +
      `काज बटन बुकिंग पेज से आप पहले से समय या काज की गिनती के हिसाब से स्लॉट बुक कर सकते हैं, बुकिंग वाले भाई का काम सबसे पहले होता है। ` +
      `भुगतान पेज पर फ़ोन पे क्यू आर कोड और यू पी आई आईडी उपलब्ध है, और ऊपर व नीचे गूगल मैप्स बटन से आप सीधे हमारी दुकान का रास्ता देख सकते हैं। ` +
      `आवाज़ बंद करने के लिए दोबारा इसी बटन पर दबाएँ।`;
    speak(fullGuideText, FULL_SHOP_VOICE_GUIDE_ID);
  };

  const customerLinks: { route: AppRoute; label: string; icon: React.ReactNode }[] = [
    { route: '/', label: t.navHome, icon: <Home className="w-5 h-5 pointer-events-none" /> },
    { route: '/products', label: t.navProducts, icon: <Package className="w-5 h-5 pointer-events-none" /> },
    { route: '/booking', label: t.navBooking, icon: <CalendarClock className="w-5 h-5 pointer-events-none" /> },
    { route: '/order', label: t.navOrder, icon: <ShoppingCart className="w-5 h-5 pointer-events-none" /> },
    { route: '/payment', label: t.navPayment, icon: <CreditCard className="w-5 h-5 pointer-events-none" /> },
    { route: '/about', label: t.navAbout, icon: <Info className="w-5 h-5 pointer-events-none" /> },
  ];

  const adminLinks: { route: AppRoute; label: string; icon: React.ReactNode }[] = [
    { route: '/admin/today', label: 'आज का हिसाब', icon: <BarChart3 className="w-5 h-5 pointer-events-none" /> },
    { route: '/admin/bookings', label: 'बुकिंग सूची', icon: <CalendarClock className="w-5 h-5 pointer-events-none" /> },
    { route: '/admin/orders', label: 'ऑर्डर सूची', icon: <ClipboardList className="w-5 h-5 pointer-events-none" /> },
    { route: '/admin/udhari', label: 'उधार खाता बुक', icon: <BookOpen className="w-5 h-5 pointer-events-none" /> },
    { route: '/admin/reviews', label: 'ग्राहक रिव्यू', icon: <Star className="w-5 h-5 pointer-events-none" /> },
    { route: '/admin/stock', label: 'स्टॉक / सामान', icon: <Boxes className="w-5 h-5 pointer-events-none" /> },
    { route: '/admin/settings', label: 'दुकानदार सेटिंग', icon: <Settings className="w-5 h-5 pointer-events-none" /> },
  ];

  const themeChoices: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'white', label: t.themeWhite, icon: <Sun className="w-3.5 h-3.5 pointer-events-none" /> },
    { id: 'dark', label: t.themeDark, icon: <Moon className="w-3.5 h-3.5 pointer-events-none" /> },
    { id: 'brown', label: t.themeBrown, icon: <Coffee className="w-3.5 h-3.5 pointer-events-none" /> },
  ];

  const langChoices: { id: LanguageCode; label: string }[] = [
    { id: 'hi', label: 'हिंदी' },
    { id: 'en', label: 'EN' },
    { id: 'ur', label: 'اردو' },
  ];

  const waHref = `https://wa.me/${normalizeWhatsAppNumber(settings.whatsappNumber || '919671513062')}?text=${encodeURIComponent(
    'नमस्ते Aslam Sons & Kaj Button Shop, मुझे जानकारी चाहिए।'
  )}`;

  return (
    <div
      className={`min-h-screen flex flex-col app-canvas transition-colors duration-200 ${bodyScaleClass}`}
    >
      {/* Customer Preview Banner (only when already logged-in shopkeeper tests site as customer) */}
      {isAdminLoggedIn && isPreviewingAsCustomer && (
        <div className="bg-[#C99A2E] text-[#061326] px-3 py-2 text-xs sm:text-sm font-semibold">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Eye className="w-4 h-4 shrink-0" />
              <span>{t.previewBannerText}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setIsPreviewingAsCustomer(false);
                navigate('/admin/settings');
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {t.exitPreview}
            </button>
          </div>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0B1F3A] dark:bg-[#06101E] brown:bg-[#3B2214] text-white border-b border-[#C99A2E]/40 shadow-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Left: Hamburger menu button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="मेन्यू खोलें"
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl text-white hover:bg-white/10 active:bg-white/20 transition shrink-0 cursor-pointer"
          >
            <Menu className="w-6 h-6 pointer-events-none" />
          </button>

          {/* Center: Button Logo + Editable Brand Name + Sub-Name (5 consecutive taps = Secret Shopkeeper Login) */}
          <button
            type="button"
            onClick={handleSecretBrandTap}
            className="min-h-[48px] flex items-center gap-2.5 min-w-0 py-1 px-2 rounded-xl hover:bg-white/5 active:bg-white/10 transition text-left select-none cursor-pointer"
          >
            <ButtonLogo className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 pointer-events-none" />
            <div className="min-w-0 leading-tight pointer-events-none">
              <div
                className={`tracking-tight truncate ${brandTitleProps.className}`}
                style={brandTitleProps.style}
              >
                {settings.typography.brandTitle.text}
              </div>
              <div
                className={`truncate ${brandSubtitleProps.className}`}
                style={brandSubtitleProps.style}
              >
                {settings.typography.brandSubtitle.text}
              </div>
            </div>
          </button>

          {/* Right: Order Cart Button with Count */}
          <button
            type="button"
            onClick={() => navigate('/order')}
            aria-label={t.navOrder}
            className="relative min-h-[48px] min-w-[48px] px-3 flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 active:bg-white/20 border border-[#C99A2E]/40 text-white transition shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5 text-[#E8C25B] pointer-events-none" />
            <span className="text-sm font-semibold tabular-nums pointer-events-none">
              {store.cartCount}
            </span>
          </button>
        </div>
      </header>

      {/* Customer Top Controls Bar: White / Dark / Brown + Languages + Customer Settings */}
      <div className="relative z-20 bg-white/95 dark:bg-[#0B192E] brown:bg-[#EFE2D0] border-b border-slate-200 dark:border-slate-800 brown:border-[#D9C3A9]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          {/* Theme Mode Buttons: White / Dark / Brown */}
          <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-[#07111F] brown:bg-[#E2CFB7] border border-slate-200/80 dark:border-slate-800 brown:border-[#CFAF8E]">
            {themeChoices.map((th) => {
              const active = themeMode === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setThemeMode(th.id)}
                  className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 brown:text-[#3B2214] hover:bg-white/60 dark:hover:bg-white/5'
                  }`}
                >
                  {th.icon}
                  <span>{th.label}</span>
                </button>
              );
            })}
          </div>

          {/* Language Switcher (Hindi / English / Urdu) + Customer Settings Button */}
          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-100 dark:bg-[#07111F] brown:bg-[#E2CFB7] border border-slate-200/80 dark:border-slate-800 brown:border-[#CFAF8E]">
              {langChoices.map((lc) => {
                const active = language === lc.id;
                return (
                  <button
                    key={lc.id}
                    type="button"
                    onClick={() => setLanguage(lc.id)}
                    className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 brown:text-[#3B2214] hover:bg-white/60 dark:hover:bg-white/5'
                    }`}
                  >
                    {lc.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setCustomerSettingsOpen(true)}
              aria-label={t.customerSettings}
              title={t.customerSettings}
              className="min-h-[40px] px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 brown:border-[#CFAF8E] bg-white dark:bg-[#0D1D34] brown:bg-[#FFFAF3] text-xs font-semibold flex items-center gap-1.5 hover:border-[#C99A2E] whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C99A2E] pointer-events-none" />
              <span className="hidden sm:inline">{t.customerSettings}</span>
            </button>
          </div>
        </div>
      </div>

      {/* TOP Prominent Google Maps Location Strip (visible on customer pages) */}
      {!route.startsWith('/admin') && (
        <div className="relative z-10 bg-[#FAF6EC] dark:bg-[#0A182D] brown:bg-[#F3E5D0] border-b border-[#C99A2E]/30">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-[#B58118] dark:text-[#E8C25B] shrink-0" />
              <p className="text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-slate-100 brown:text-[#2C1810] truncate">
                पता: {shopAddress}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={SHOP_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial min-h-[48px] px-4 py-2 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
              >
                <MapPin className="w-4 h-4 shrink-0 pointer-events-none" />
                <span>दुकान की लोकेशन देखें (Google Maps)</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 pointer-events-none opacity-80" />
              </a>
              <SpeakButton
                id="top-maps-location-voice"
                text={`हमारी दुकान का पूरा पता है: ${shopAddress}। नीले बटन पर दबाकर आप सीधे गूगल मैप्स में दुकान का रास्ता और स्टार्ट नेविगेशन खोल सकते हैं।`}
              />
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Side Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[82vw] max-w-[320px] h-full bg-white dark:bg-[#0B192E] brown:bg-[#FFFAF3] text-[#0B1F3A] dark:text-[#F1F5F9] brown:text-[#2C1810] shadow-2xl flex flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="bg-[#0B1F3A] dark:bg-[#06101E] brown:bg-[#3B2214] text-white px-4 py-4 flex items-center justify-between border-b border-[#C99A2E]/35">
              <div className="flex items-center gap-2.5 min-w-0">
                <ButtonLogo className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="font-brand text-sm font-bold truncate">Aslam Sons</p>
                  <p className="text-xs text-[#E8C25B] truncate">
                    {settings.typography.brandSubtitle.text}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.close}
                className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5 pointer-events-none" />
              </button>
            </div>

            {/* Navigation Items */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
              <div>
                <p className="px-3 mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.customerServices}
                </p>
                <div className="space-y-1">
                  {customerLinks.map((item) => {
                    const active = route === item.route;
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onClick={() => handleNav(item.route)}
                        className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition cursor-pointer ${
                          active
                            ? 'bg-[#0B1F3A] text-white dark:bg-[#C99A2E] dark:text-[#061326] brown:bg-[#3B2214]'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                      >
                        <span className="flex items-center gap-3 pointer-events-none">
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                        {item.route === '/order' && store.cartCount > 0 && (
                          <span className="text-xs font-bold tabular-nums opacity-90 pointer-events-none">
                            {store.cartCount}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {/* Google Maps direct link in Drawer */}
                  <a
                    href={SHOP_GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition"
                  >
                    <MapPin className="w-5 h-5 text-[#C99A2E] pointer-events-none" />
                    <span>दुकान की लोकेशन (Maps)</span>
                  </a>

                  {/* Separate Customer Settings entry */}
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setCustomerSettingsOpen(true);
                    }}
                    className="w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition cursor-pointer"
                  >
                    <SlidersHorizontal className="w-5 h-5 text-[#C99A2E] pointer-events-none" />
                    <span>{t.customerSettings}</span>
                  </button>
                </div>
              </div>

              {/* Admin Pages: ONLY shown when shopkeeper is logged in and NOT in customer preview mode */}
              {showAdminInMenu && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <p className="px-3 mb-2 text-xs font-semibold text-[#A57A1A] dark:text-[#E8C25B]">
                    {t.shopkeeperSection}
                  </p>
                  <div className="space-y-1">
                    {adminLinks.map((item) => {
                      const active = route === item.route;
                      return (
                        <button
                          key={item.route}
                          type="button"
                          onClick={() => handleNav(item.route)}
                          className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition cursor-pointer ${
                            active
                              ? 'bg-[#0B1F3A] text-white dark:bg-[#C99A2E] dark:text-[#061326] brown:bg-[#3B2214]'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                          }`}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </nav>

            {/* Drawer Footer: ONLY shown when logged in (Shopkeeper Login is completely hidden from regular customers) */}
            {(showAdminInMenu || (isAdminLoggedIn && isPreviewingAsCustomer)) && (
              <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/70 dark:bg-[#081426] brown:bg-[#F3E8D8]">
                {showAdminInMenu ? (
                  <button
                    type="button"
                    onClick={() => {
                      store.logoutAdmin();
                      setDrawerOpen(false);
                      navigate('/');
                      showToast('दुकानदार लॉगआउट हो गया');
                    }}
                    className="w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                  >
                    <LogOut className="w-5 h-5 pointer-events-none" />
                    <span>{t.shopkeeperLogout}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsPreviewingAsCustomer(false);
                      handleNav('/admin/settings');
                    }}
                    className="w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer"
                  >
                    <Eye className="w-5 h-5 pointer-events-none" />
                    <span>{t.exitPreview}</span>
                  </button>
                )}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-32">
        {children}
      </main>

      {/* Footer with Bottom Google Maps Location Button & Exact Address (No Shopkeeper Login button exposed!) */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800/80 brown:border-[#D9C3A9] bg-white dark:bg-[#091628] brown:bg-[#EFE2D0] py-7 px-4 pb-28 sm:pb-8">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Bottom Prominent Google Maps Location Banner */}
          <div className="rounded-2xl bg-[#FAF6EC] dark:bg-[#0D1D34] brown:bg-[#F7EBDC] border border-[#C99A2E]/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-[#E8C25B] dark:text-[#061326] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm sm:text-base font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                  Aslam Sons & Kaj Button Shop
                </p>
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 brown:text-[#4A2E1B] mt-0.5">
                  पता: {shopAddress}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={SHOP_GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <MapPin className="w-4 h-4 shrink-0 pointer-events-none" />
                <span>दुकान की लोकेशन देखें (Google Maps)</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 pointer-events-none opacity-80" />
              </a>
              <SpeakButton
                id="footer-maps-location-voice"
                text={`दुकान की लोकेशन देखने के लिए इस बटन पर दबाएँ। हमारी दुकान का पता है: ${shopAddress}।`}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            <div className="text-center sm:text-left">
              <span className="font-brand font-semibold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                {settings.typography.brandTitle.text}
              </span>{' '}
              · {settings.typography.brandSubtitle.text}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setCustomerSettingsOpen(true)}
                className="min-h-[40px] px-2 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
              >
                {t.customerSettings}
              </button>
              <button
                type="button"
                onClick={() => navigate('/payment')}
                className="min-h-[40px] px-2 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
              >
                {t.cardPaymentTitle}
              </button>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="min-h-[40px] px-2 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
              >
                {t.contactAddress}
              </button>
              {showAdminInMenu && (
                <button
                  type="button"
                  onClick={() => navigate('/admin/today')}
                  className="min-h-[40px] px-2 font-semibold text-[#9A6F10] dark:text-[#E8C25B] hover:underline cursor-pointer"
                >
                  {t.shopkeeperPanel}
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right Controls: Voice Picker + Voice Guide ("बोलकर मदद") + WhatsApp */}
      <div className="fixed bottom-4 right-3 sm:bottom-5 sm:right-4 z-30 flex flex-col items-end gap-2.5 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setVoicePickerOpen(true)}
            aria-label="9 खास हिंदी आवाजें बदलें"
            title={`वर्तमान आवाज़: ${selectedPreset.name}`}
            className="min-h-[48px] px-3 py-2 rounded-full bg-white dark:bg-[#0D1D34] brown:bg-[#FFFAF3] hover:border-[#C99A2E] text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] border border-slate-300 dark:border-[#C99A2E]/50 shadow-lg shadow-black/15 flex items-center gap-1.5 text-xs font-bold transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#C99A2E] shrink-0 pointer-events-none" />
            <span className="whitespace-nowrap">आवाज़ बदलें</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullVoiceGuide}
            aria-label={isFullGuideSpeaking ? 'वॉइस गाइड रोकें' : 'बोलकर मदद सुनें'}
            className={`min-h-[48px] px-3.5 sm:px-4 py-2 rounded-full shadow-lg shadow-black/20 border flex items-center gap-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              isFullGuideSpeaking
                ? 'bg-red-600 hover:bg-red-700 text-white border-red-400'
                : 'bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] border-[#C99A2E]/60'
            }`}
          >
            {isFullGuideSpeaking ? (
              <>
                <VolumeX className="w-5 h-5 shrink-0 pointer-events-none animate-pulse" />
                <span className="whitespace-nowrap">रोकें (Stop)</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5 shrink-0 pointer-events-none text-[#E8C25B] dark:text-[#061326]" />
                <span className="whitespace-nowrap">बोलकर मदद (सुनें)</span>
              </>
            )}
          </button>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="pointer-events-auto min-h-[50px] min-w-[50px] px-4 rounded-full bg-[#1E8E4A] hover:bg-[#17783D] text-white shadow-lg shadow-black/20 flex items-center gap-2 transition cursor-pointer"
        >
          <MessageCircle className="w-6 h-6 shrink-0 pointer-events-none" />
          <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">WhatsApp</span>
        </a>
      </div>

      {/* Quick 9-Character Voice Picker Modal */}
      {voicePickerOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setVoicePickerOpen(false)}
          />
          <div className="relative z-10 w-full sm:max-w-md max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D1D34] brown:bg-[#FFFAF3] text-[#0B1F3A] dark:text-[#F1F5F9] brown:text-[#2C1810] shadow-2xl border border-slate-200 dark:border-slate-700 brown:border-[#D9C3A9] overflow-hidden">
            <div className="bg-[#0B1F3A] dark:bg-[#06101E] brown:bg-[#3B2214] text-white px-5 py-4 flex items-center justify-between border-b border-[#C99A2E]/40 shrink-0">
              <div>
                <h3 className="text-base font-bold">वॉइस असिस्टेंट आवाज़ चुनें</h3>
                <p className="text-xs text-[#E8C25B]">
                  अभी चुनी हुई: {selectedPreset.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVoicePickerOpen(false)}
                aria-label="बंद करें"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5 pointer-events-none" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-4">
              <VoiceSelectorPanel compact />
              <button
                type="button"
                onClick={() => setVoicePickerOpen(false)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold cursor-pointer"
              >
                ठीक है (बंद करें)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-medium shadow-xl max-w-[90vw] text-center pointer-events-none">
          {toastMessage}
        </div>
      )}

      {/* Dedicated Customer Settings Modal */}
      <CustomerSettingsModal
        open={customerSettingsOpen}
        store={store}
        onClose={() => setCustomerSettingsOpen(false)}
      />
    </div>
  );
}
