import React, { useState } from 'react';
import { Minus, Plus, Trash2, ShoppingBag, Smartphone, Store, Truck, Zap } from 'lucide-react';
import { AppRoute, DeliveryType, PaymentMethod } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import {
  buildOrderWhatsAppUrl,
  cleanPhone10,
  formatINR,
  getDeliveryLabel,
} from '../../utils/helpers';
import { PaymentModal } from '../../components/PaymentModal';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import { SpeakButton } from '../../components/SpeakButton';

interface OrderPageProps {
  store: ShopStore;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

export function OrderPage({ store, navigate, showToast }: OrderPageProps) {
  const { cart, cartTotal, products, settings, updateCartItem, removeCartItem, createOrder, t } =
    store;

  const headingStyle: React.CSSProperties = settings.typography.headingColor
    ? { color: settings.typography.headingColor }
    : {};
  const headingWeightClass = settings.typography.headingBold ? 'font-bold' : 'font-medium';

  const [deliveryType, setDeliveryType] = useState<DeliveryType>('normal');
  const [customerName, setCustomerName] = useState('');
  const [tailorName, setTailorName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [confirmedState, setConfirmedState] = useState<{
    whatsappUrl: string;
    summaryLines: string[];
  } | null>(null);

  const deliveryCharge = deliveryType === 'emergency' ? settings.emergencyDeliveryCharge : 0;
  const grandTotal = cartTotal + deliveryCharge;
  const needsAddress = deliveryType === 'normal' || deliveryType === 'emergency';

  const validateForm = (): boolean => {
    if (cart.length === 0) {
      setFormError('पहले सामान (मेन्यू) से कुछ सामान चुनें।');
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
    const cleanPhone = cleanPhone10(phone);
    if (cleanPhone.length !== 10) {
      setFormError('कृपया सही 10 अंकों का मोबाइल नंबर लिखें।');
      return false;
    }
    if (needsAddress && !address.trim()) {
      setFormError('डिलीवरी के लिए कृपया अपनी दुकान या घर का पूरा पता लिखें।');
      return false;
    }
    setFormError('');
    return true;
  };

  const finalizeOrder = (method: PaymentMethod) => {
    const cleanPhone = cleanPhone10(phone);
    const created = createOrder({
      customerName,
      tailorName,
      phone: cleanPhone,
      address,
      deliveryType,
      paymentMethod: method,
    });
    const waUrl = buildOrderWhatsAppUrl(created, settings);
    setShowPaymentModal(false);
    setConfirmedState({
      whatsappUrl: waUrl,
      summaryLines: [
        `नाम: ${created.customerName} (${created.tailorName})`,
        `मोबाइल: ${created.phone}`,
        `डिलीवरी: ${getDeliveryLabel(
          created.deliveryType,
          settings.normalDeliveryDays,
          settings.emergencyDeliveryCharge
        )}`,
        `कुल आइटम: ${created.items.reduce((s, i) => s + i.quantity, 0)}`,
        `कुल रक़म: ${formatINR(created.totalAmount)}`,
        `भुगतान: ${
          method === 'online' ? 'ऑनलाइन UPI (दुकानदार जाँच करेंगे)' : 'पैसे दुकान पर देंगे'
        }`,
      ],
    });
    showToast('ऑर्डर दर्ज हो गया! अब WhatsApp पर मैसेज भेजें।');
  };

  const handleChooseOnline = () => {
    if (!validateForm()) return;
    setShowPaymentModal(true);
  };

  const handleChooseShop = () => {
    if (!validateForm()) return;
    finalizeOrder('shop');
  };

  const deliveryOptions: {
    id: DeliveryType;
    title: string;
    desc: string;
    priceText: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'normal',
      title: t.deliveryNormalTitle(settings.normalDeliveryDays),
      desc: t.deliveryNormalDesc(settings.normalDeliveryDays),
      priceText: t.freeLabel,
      icon: <Truck className="w-4 h-4 pointer-events-none" />,
    },
    {
      id: 'emergency',
      title: t.deliveryEmergencyTitle,
      desc: t.deliveryEmergencyDesc,
      priceText: `+${formatINR(settings.emergencyDeliveryCharge)}`,
      icon: <Zap className="w-4 h-4 pointer-events-none" />,
    },
    {
      id: 'pickup',
      title: t.deliveryPickupTitle,
      desc: t.deliveryPickupDesc,
      priceText: t.freeLabel,
      icon: <Store className="w-4 h-4 pointer-events-none" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1
            className={`text-2xl text-[#0B1F3A] dark:text-white brown:text-[#2C1810] ${headingWeightClass}`}
            style={headingStyle}
          >
            {t.orderHeading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.orderSub}</p>
        </div>
        <SpeakButton
          id="order-page-voice"
          text="यह आपका ऑर्डर पेज है। यहाँ आप चुने हुए सामान की गिनती बदल सकते हैं, तीन दिन की मुफ़्त डिलीवरी या उसी दिन की इमरजेंसी डिलीवरी चुन सकते हैं, और अपना नाम व मोबाइल भरकर ऑर्डर भेज सकते हैं।"
        />
      </div>

      {cart.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-10 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0B1F3A]/8 dark:bg-white/10 flex items-center justify-center text-[#0B1F3A] dark:text-[#E8C25B]">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold">{t.cartEmptyTitle}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.cartEmptySub}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold cursor-pointer"
          >
            {t.browseProductsBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Selected Items */}
          <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-bold">{t.selectedItemsTitle}</h2>
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="min-h-[44px] px-2 text-xs font-semibold text-[#9A6F10] dark:text-[#E8C25B] hover:underline cursor-pointer"
              >
                {t.addMoreItems}
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {cart.map((item) => {
                const productObj = products.find((p) => p.id === item.productId);
                return (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="p-4 sm:px-5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-semibold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                        {item.productName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.variantLabel} · {formatINR(item.price)} / {item.unit}
                      </p>
                      <p className="text-sm font-bold text-[#9A6F10] dark:text-[#E8C25B] tabular-nums mt-1">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {productObj && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateCartItem(productObj, item.variantId, -1)}
                            aria-label="-"
                            className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <Minus className="w-4 h-4 pointer-events-none" />
                          </button>
                          <span className="w-7 text-center text-sm font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartItem(productObj, item.variantId, 1)}
                            aria-label="+"
                            className="min-h-[48px] min-w-[48px] rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-4 h-4 pointer-events-none" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.productId, item.variantId)}
                        aria-label="Remove"
                        className="min-h-[48px] min-w-[48px] rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center ml-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 pointer-events-none" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-4 bg-[#FAF8F2] dark:bg-[#081426] border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <span>{t.itemsSubtotal}</span>
                <span className="font-semibold tabular-nums">{formatINR(cartTotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <span>
                  {deliveryType === 'emergency'
                    ? t.deliveryEmergencyTitle
                    : deliveryType === 'normal'
                    ? t.deliveryNormalTitle(settings.normalDeliveryDays)
                    : t.deliveryPickupTitle}
                </span>
                <span
                  className={`font-semibold tabular-nums ${
                    deliveryCharge > 0
                      ? 'text-amber-700 dark:text-[#E8C25B]'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {deliveryCharge > 0 ? `+${formatINR(deliveryCharge)}` : t.freeLabel}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <span className="text-sm font-bold">{t.grandTotalLabel}</span>
                <span className="text-xl font-bold text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] tabular-nums">
                  {formatINR(grandTotal)}
                </span>
              </div>
            </div>
          </section>

          {/* Delivery Mode + Customer Details Form */}
          <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 space-y-5">
            {/* Delivery Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold">{t.chooseDeliveryTitle}</h2>
                <SpeakButton
                  id="order-delivery-voice"
                  text={`सामान्य डिलीवरी ${settings.normalDeliveryDays} दिन में मुफ़्त है। इमरजेंसी डिलीवरी उसी दिन होगी, जिसमें ${settings.emergencyDeliveryCharge} रुपये लगेंगे। या आप दुकान से खुद भी ले सकते हैं।`}
                />
              </div>
              <div className="space-y-2">
                {deliveryOptions.map((opt) => {
                  const selected = deliveryType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeliveryType(opt.id)}
                      className={`relative z-10 w-full min-h-[64px] text-left p-3.5 rounded-xl border transition flex items-start justify-between gap-3 cursor-pointer ${
                        selected
                          ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] border-[#0B1F3A] dark:border-[#C99A2E] brown:border-[#3B2214]'
                          : 'bg-slate-50 dark:bg-[#081426] border-slate-200 dark:border-slate-700 hover:border-[#C99A2E]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 pointer-events-none">
                        <span className="mt-0.5 shrink-0 opacity-90">{opt.icon}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold leading-snug">{opt.title}</div>
                          <div
                            className={`text-xs mt-0.5 ${
                              selected
                                ? 'text-slate-200 dark:text-[#061326]/80'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {opt.desc}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold tabular-nums shrink-0 whitespace-nowrap mt-0.5 pointer-events-none ${
                          selected
                            ? 'text-[#F5D98B] dark:text-[#061326]'
                            : opt.id === 'emergency'
                            ? 'text-amber-700 dark:text-[#E8C25B]'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {opt.priceText}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
              <h2 className="text-base font-bold">{t.customerDetailsTitle}</h2>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.nameLabel}
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="इमरान खान"
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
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
                  placeholder="न्यू स्टार टेलर्स"
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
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
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {needsAddress ? t.addressRequiredLabel : t.addressOptionalLabel}
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="दुकान या घर का पता लिखें..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
            </div>

            {formError && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
                {formError}
              </p>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleChooseOnline}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Smartphone className="w-4 h-4 pointer-events-none" />
                <span>{t.payOnlineBtn(formatINR(grandTotal))}</span>
              </button>

              <button
                type="button"
                onClick={handleChooseShop}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl border border-[#0B1F3A]/30 dark:border-[#C99A2E]/50 text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Store className="w-4 h-4 pointer-events-none" />
                <span>
                  {needsAddress
                    ? t.payDeliveryShopBtn(formatINR(grandTotal))
                    : t.payShopBtn(formatINR(grandTotal))}
                </span>
              </button>
            </div>
          </section>
        </div>
      )}

      <PaymentModal
        open={showPaymentModal}
        amount={grandTotal}
        title="ऑर्डर का ऑनलाइन भुगतान"
        note={`Order - ${tailorName || customerName}`}
        settings={settings}
        onClose={() => setShowPaymentModal(false)}
        onConfirmPaid={() => finalizeOrder('online')}
      />

      <ConfirmationModal
        open={Boolean(confirmedState)}
        title="ऑर्डर पक्का हो गया!"
        subtitle="नीचे बटन दबाकर दुकानदार को WhatsApp पर ऑर्डर भेजें"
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
