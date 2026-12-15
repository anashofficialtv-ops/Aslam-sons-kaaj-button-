import React from 'react';
import { Phone, MessageCircle, Clock, MapPin, ExternalLink } from 'lucide-react';
import { ShopStore } from '../../store/useShopStore';
import { DEFAULT_SHOP_ADDRESS, SHOP_GOOGLE_MAPS_URL } from '../../data/defaults';
import { SpeakButton } from '../../components/SpeakButton';
import { cleanPhone10, normalizeWhatsAppNumber } from '../../utils/helpers';

interface AboutPageProps {
  store: ShopStore;
}

export function AboutPage({ store }: AboutPageProps) {
  const { settings, t } = store;
  const shopAddress = settings.address || DEFAULT_SHOP_ADDRESS;
  const telDigits = cleanPhone10(settings.whatsappNumber || '919671513062');
  const waHref = `https://wa.me/${normalizeWhatsAppNumber(settings.whatsappNumber || '919671513062')}?text=${encodeURIComponent(
    'नमस्ते Aslam Sons & Kaj Button Shop!'
  )}`;
  const headingStyle: React.CSSProperties = settings.typography.headingColor
    ? { color: settings.typography.headingColor }
    : {};
  const headingWeightClass = settings.typography.headingBold ? 'font-bold' : 'font-medium';

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1
            className={`text-2xl text-[#0B1F3A] dark:text-white brown:text-[#2C1810] ${headingWeightClass}`}
            style={headingStyle}
          >
            {t.aboutHeading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.aboutSub}</p>
        </div>
        <SpeakButton
          id="about-page-voice"
          text={`असलम सन्स काज बटन शॉप का पता है: ${shopAddress}। दुकान का समय है ${settings.timingsText}। नीचे कॉल, व्हाट्सऐप और गूगल मैप्स लोकेशन बटन से आप हमसे जुड़ सकते हैं।`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Shop Photo */}
        <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-[#0B1F3A] border border-slate-200 dark:border-slate-800 min-h-[260px]">
          <img
            src={settings.shopPhoto}
            alt={settings.typography.brandTitle.text}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Info Card */}
        <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <h2 className="font-brand text-xl sm:text-2xl font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                {settings.typography.brandTitle.text}
              </h2>
              <p className="text-sm font-semibold text-[#9A6F10] dark:text-[#E8C25B]">
                {settings.typography.brandSubtitle.text}
              </p>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {settings.aboutText}
            </p>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.timingsLabel}
                  </p>
                  <p className="text-sm font-medium">{settings.timingsText}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.phoneWhatsappLabel}
                  </p>
                  <p className="text-sm font-semibold font-latin tabular-nums">
                    {settings.phoneDisplay}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C99A2E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.addressLabel}
                  </p>
                  <p className="text-sm font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                    {shopAddress}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {/* Prominent Google Maps Location Button */}
            <a
              href={SHOP_GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#C99A2E] hover:bg-[#DDB145] text-[#061326] text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <MapPin className="w-4 h-4 pointer-events-none shrink-0" />
              <span>दुकान की लोकेशन देखें (Google Maps)</span>
              <ExternalLink className="w-4 h-4 pointer-events-none shrink-0" />
            </a>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:+91${telDigits}`}
                className="min-h-[48px] px-4 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#081426] dark:border dark:border-slate-700 brown:bg-[#3B2214] text-white text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Phone className="w-4 h-4 pointer-events-none" />
                <span>{t.callBtn}</span>
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-4 py-3 rounded-xl bg-[#1E8E4A] hover:bg-[#17783D] text-white text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 pointer-events-none" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
