import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, ShoppingBag, ArrowRight } from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import { ProductMedia } from '../../components/ButtonLogo';
import { SpeakButton } from '../../components/SpeakButton';
import { formatINR } from '../../utils/helpers';

interface ProductsPageProps {
  store: ShopStore;
  navigate: (route: AppRoute) => void;
}

export function ProductsPage({ store, navigate }: ProductsPageProps) {
  const { products, cart, cartCount, cartTotal, updateCartItem, settings, t } = store;
  const [search, setSearch] = useState('');

  const headingStyle: React.CSSProperties = settings.typography.headingColor
    ? { color: settings.typography.headingColor }
    : {};
  const headingWeightClass = settings.typography.headingBold ? 'font-bold' : 'font-medium';

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.variants.some((v) => v.label.toLowerCase().includes(q))
    );
  }, [products, search]);

  const getQty = (productId: string, variantId: string) => {
    const found = cart.find((c) => c.productId === productId && c.variantId === variantId);
    return found ? found.quantity : 0;
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div>
            <h1
              className={`text-2xl text-[#0B1F3A] dark:text-white brown:text-[#2C1810] ${headingWeightClass}`}
              style={headingStyle}
            >
              {t.productsHeading}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.productsDeliverySub(settings.normalDeliveryDays, settings.emergencyDeliveryCharge)}
            </p>
          </div>
          <SpeakButton
            id="products-header-voice"
            text="यह सिलाई के सामान का मेन्यू है। हर सामान के सामने प्लस और माइनस बटन दबाकर आप अपनी ज़रूरत के हिसाब से मात्रा चुनें, फिर नीचे ऑर्डर देखें बटन पर दबाकर ऑर्डर पक्का करें।"
          />
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full min-h-[48px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
          <p className="text-base font-semibold">{t.noProductsFound}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.noProductsHint}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const voiceSummary = `${product.name}। ${product.variants
              .map((v) =>
                !v.inStock
                  ? `${v.label} अभी स्टॉक में नहीं है`
                  : v.price > 0
                  ? `${v.label}, क्वालिटी ${v.quality}, रेट ${v.price} रुपये प्रति ${v.unit}`
                  : `${v.label}, रेट दुकान पर पूछें`
              )
              .join('। ')}। जोड़ने के लिए प्लस बटन दबाएँ।`;

            return (
              <article
                key={product.id}
                className="relative rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
              >
                <ProductMedia product={product} className="w-full h-44 pointer-events-none" />

                <div className="p-4 flex-1 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                      {product.name}
                    </h2>
                    <SpeakButton id={`prod-voice-${product.id}`} text={voiceSummary} />
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800/80">
                    {product.variants.map((variant) => {
                      const qty = getQty(product.id, variant.id);
                      const hasPrice = variant.price > 0;
                      const available = variant.inStock && hasPrice;

                      return (
                        <div
                          key={variant.id}
                          className="py-3 first:pt-3 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-sm font-semibold text-[#0B1F3A] dark:text-slate-100 brown:text-[#2C1810]">
                              {variant.label}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              <span>
                                {t.qualityLabel}: {variant.quality}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{variant.stockText || variant.unit}</span>
                            </div>
                            <div className="pt-0.5">
                              {!variant.inStock ? (
                                <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                                  {t.outOfStock}
                                </span>
                              ) : hasPrice ? (
                                <span className="text-sm font-bold text-[#9A6F10] dark:text-[#E8C25B] tabular-nums">
                                  {formatINR(variant.price)}{' '}
                                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                                    / {variant.unit}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                  {t.askAtShop}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Stepper controls (min 48px touch targets, no scale-shift) */}
                          <div className="shrink-0">
                            {!variant.inStock ? (
                              <span className="text-xs font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
                                {t.outOfStock}
                              </span>
                            ) : !hasPrice ? (
                              <span className="text-xs text-slate-400 whitespace-nowrap">—</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={!available || qty === 0}
                                  onClick={() => updateCartItem(product, variant.id, -1)}
                                  aria-label={`${variant.label} -`}
                                  className="relative z-10 min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[#0B1F3A] dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-35 transition cursor-pointer"
                                >
                                  <Minus className="w-4 h-4 pointer-events-none" />
                                </button>
                                <span className="w-7 text-center text-sm font-bold tabular-nums">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  disabled={!available}
                                  onClick={() => updateCartItem(product, variant.id, 1)}
                                  aria-label={`${variant.label} +`}
                                  className="relative z-10 min-h-[48px] min-w-[48px] rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] flex items-center justify-center hover:bg-[#13325C] dark:hover:bg-[#DDB145] disabled:opacity-35 transition cursor-pointer"
                                >
                                  <Plus className="w-4 h-4 pointer-events-none" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sticky Bottom "View Order" Bar (keeps clear of bottom-right floating voice/WhatsApp buttons) */}
      {cartCount > 0 && (
        <div className="fixed bottom-4 left-3 right-44 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto sm:w-full sm:max-w-md z-30 pointer-events-none">
          <button
            type="button"
            onClick={() => navigate('/order')}
            className="pointer-events-auto w-full min-h-[54px] px-4 sm:px-5 py-3 rounded-2xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] shadow-xl shadow-black/25 flex items-center justify-between gap-2 transition border border-[#C99A2E]/40 cursor-pointer"
          >
            <div className="flex items-center gap-2 text-left pointer-events-none">
              <ShoppingBag className="w-5 h-5 text-[#E8C25B] dark:text-[#061326] shrink-0" />
              <div className="leading-tight">
                <div className="text-[11px] sm:text-xs opacity-85 tabular-nums">
                  {t.itemsSelected(cartCount)}
                </div>
                <div className="text-sm sm:text-base font-bold tabular-nums">
                  {formatINR(cartTotal)}
                </div>
              </div>
            </div>
            <span className="flex items-center gap-1 text-xs sm:text-sm font-bold whitespace-nowrap pointer-events-none">
              <span>{t.viewOrderBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
