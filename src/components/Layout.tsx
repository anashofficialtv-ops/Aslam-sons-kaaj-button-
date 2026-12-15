import React, { useState } from 'react';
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
  Lock,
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
} from 'lucide-react';
import { AppRoute, LanguageCode, ThemeMode } from '../types';
import { ShopStore } from '../store/useShopStore';
import { ButtonLogo } from './ButtonLogo';
import { CustomerSettingsModal } from './CustomerSettingsModal';
import { normalizeWhatsAppNumber } from '../utils/helpers';
import { getTextStyleProps } from '../utils/typography';

interface LayoutProps {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  store: ShopStore;
  toastMessage: string | null;
  children: React.ReactNode;
}

export function Layout({ route, navigate, store, toastMessage, children }: LayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [customerSettingsOpen, setCustomerSettingsOpen] = useState(false);

  const { t, settings, themeMode, setThemeMode, language, setLanguage, isAdminLoggedIn, isPreviewingAsCustomer, setIsPreviewingAsCustomer } = store;

  const showAdminInMenu = isAdminLoggedIn && !isPreviewingAsCustomer;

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

  const customerLinks: { route: AppRoute; label: string; icon: React.ReactNode }[] = [
    { route: '/', label: t.navHome, icon: <Home className="w-5 h-5" /> },
    { route: '/products', label: t.navProducts, icon: <Package className="w-5 h-5" /> },
    { route: '/booking', label: t.navBooking, icon: <CalendarClock className="w-5 h-5" /> },
    { route: '/order', label: t.navOrder, icon: <ShoppingCart className="w-5 h-5" /> },
    { route: '/payment', label: t.navPayment, icon: <CreditCard className="w-5 h-5" /> },
    { route: '/about', label: t.navAbout, icon: <Info className="w-5 h-5" /> },
  ];

  const adminLinks: { route: AppRoute; label: string; icon: React.ReactNode }[] = [
    { route: '/admin/today', label: 'आज का हिसाब', icon: <BarChart3 className="w-5 h-5" /> },
    { route: '/admin/bookings', label: 'बुकिंग सूची', icon: <CalendarClock className="w-5 h-5" /> },
    { route: '/admin/orders', label: 'ऑर्डर सूची', icon: <ClipboardList className="w-5 h-5" /> },
    { route: '/admin/udhari', label: 'उधारी का हिसाब', icon: <BookOpen className="w-5 h-5" /> },
    { route: '/admin/stock', label: 'स्टॉक / सामान', icon: <Boxes className="w-5 h-5" /> },
    { route: '/admin/settings', label: 'दुकानदार सेटिंग', icon: <Settings className="w-5 h-5" /> },
  ];

  const themeChoices: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'white', label: t.themeWhite, icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'dark', label: t.themeDark, icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'brown', label: t.themeBrown, icon: <Coffee className="w-3.5 h-3.5" /> },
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
      {/* Customer Preview Banner (when shopkeeper tests site as a customer) */}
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
              className="px-3 py-1 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold whitespace-nowrap"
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
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-white hover:bg-white/10 active:scale-95 transition shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Center: Button Logo + Editable Brand Name + Sub-Name */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 min-w-0 py-1 px-1.5 rounded-lg hover:bg-white/5 transition text-left"
          >
            <ButtonLogo className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
            <div className="min-w-0 leading-tight">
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
            className="relative min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#C99A2E]/40 text-white active:scale-95 transition shrink-0"
          >
            <ShoppingBag className="w-5 h-5 text-[#E8C25B]" />
            <span className="text-sm font-semibold tabular-nums">{store.cartCount}</span>
          </button>
        </div>
      </header>

      {/* Customer Top Controls Bar (non-sticky so sticky height stays compact): White / Dark / Brown + Languages + Customer Settings */}
      <div className="bg-white/95 dark:bg-[#0B192E] brown:bg-[#EFE2D0] border-b border-slate-200 dark:border-slate-800 brown:border-[#D9C3A9]">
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
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition ${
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
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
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
              className="min-h-[36px] px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 brown:border-[#CFAF8E] bg-white dark:bg-[#0D1D34] brown:bg-[#FFFAF3] text-xs font-semibold flex items-center gap-1.5 hover:border-[#C99A2E] whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C99A2E]" />
              <span className="hidden sm:inline">{t.customerSettings}</span>
            </button>
          </div>
        </div>
      </div>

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
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/10"
              >
                <X className="w-5 h-5" />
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
                        className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition ${
                          active
                            ? 'bg-[#0B1F3A] text-white dark:bg-[#C99A2E] dark:text-[#061326] brown:bg-[#3B2214]'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                        {item.route === '/order' && store.cartCount > 0 && (
                          <span className="text-xs font-bold tabular-nums opacity-90">
                            {store.cartCount}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {/* Separate Customer Settings entry */}
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setCustomerSettingsOpen(true);
                    }}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition"
                  >
                    <SlidersHorizontal className="w-5 h-5 text-[#C99A2E]" />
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
                          className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition ${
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

            {/* Drawer Footer: Shopkeeper Login / Logout */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/70 dark:bg-[#081426] brown:bg-[#F3E8D8]">
              {showAdminInMenu ? (
                <button
                  type="button"
                  onClick={() => {
                    store.logoutAdmin();
                    setDrawerOpen(false);
                    navigate('/');
                  }}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                >
                  <LogOut className="w-5 h-5" />
                  <span>{t.shopkeeperLogout}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (isAdminLoggedIn && isPreviewingAsCustomer) {
                      setIsPreviewingAsCustomer(false);
                      handleNav('/admin/settings');
                    } else {
                      handleNav('/admin-login');
                    }
                  }}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] hover:bg-slate-200/60 dark:hover:bg-white/10 transition"
                >
                  <Lock className="w-5 h-5" />
                  <span>{isPreviewingAsCustomer ? t.exitPreview : t.shopkeeperLogin}</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24">
        {children}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 brown:border-[#D9C3A9] bg-white dark:bg-[#091628] brown:bg-[#EFE2D0] py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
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
              className="hover:text-[#0B1F3A] dark:hover:text-white"
            >
              {t.customerSettings}
            </button>
            <button type="button" onClick={() => navigate('/payment')} className="hover:text-[#0B1F3A] dark:hover:text-white">
              {t.cardPaymentTitle}
            </button>
            <button type="button" onClick={() => navigate('/about')} className="hover:text-[#0B1F3A] dark:hover:text-white">
              {t.contactAddress}
            </button>
            <button
              type="button"
              onClick={() =>
                navigate(showAdminInMenu ? '/admin/today' : '/admin-login')
              }
              className="hover:text-[#0B1F3A] dark:hover:text-white"
            >
              {showAdminInMenu ? t.shopkeeperPanel : t.shopkeeperLogin}
            </button>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-5 right-4 z-30 min-h-[52px] min-w-[52px] px-4 rounded-full bg-[#1E8E4A] hover:bg-[#17783D] text-white shadow-lg shadow-black/20 flex items-center gap-2 active:scale-95 transition"
      >
        <MessageCircle className="w-6 h-6 shrink-0" />
        <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">WhatsApp</span>
      </a>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-medium shadow-xl max-w-[90vw] text-center">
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
