import React, { useState } from 'react';
import { Copy, Check, QrCode, ExternalLink } from 'lucide-react';
import { ShopStore } from '../../store/useShopStore';
import { SpeakButton } from '../../components/SpeakButton';
import { buildUpiLink } from '../../utils/helpers';

interface PaymentPageProps {
  store: ShopStore;
  showToast: (msg: string) => void;
}

export function PaymentPage({ store, showToast }: PaymentPageProps) {
  const { settings, t } = store;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const headingStyle: React.CSSProperties = settings.typography.headingColor
    ? { color: settings.typography.headingColor }
    : {};
  const headingWeightClass = settings.typography.headingBold ? 'font-bold' : 'font-medium';

  const upiCards = [
    {
      key: 'upi1',
      title: settings.upiLabel1 || 'UPI 1',
      upiId: settings.upiId1,
      qrImage: settings.qrImage1,
    },
    {
      key: 'upi2',
      title: settings.upiLabel2 || 'UPI 2',
      upiId: settings.upiId2,
      qrImage: settings.qrImage2,
    },
  ];

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback silently
    }
    setCopiedKey(key);
    showToast(t.copiedBtn);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1
            className={`text-2xl text-[#0B1F3A] dark:text-white brown:text-[#2C1810] ${headingWeightClass}`}
            style={headingStyle}
          >
            {t.paymentHeading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.paymentSub}</p>
        </div>
        <SpeakButton
          id="payment-page-voice"
          text="यह ऑनलाइन भुगतान पेज है। आप ऊपर दी गई यू पी आई आईडी कॉपी करके या क्यू आर कोड स्कैन करके फ़ोन पे, गूगल पे या पेटीएम से पैसे भेज सकते हैं। भुगतान के बाद स्क्रीनशॉट दुकानदार को व्हाट्सऐप पर भेज दें।"
        />
      </div>

      {/* 2 UPI + QR Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {upiCards.map((card, idx) => (
          <section
            key={card.key}
            className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#9A6F10] dark:text-[#E8C25B]">
                    UPI #{idx + 1}
                  </p>
                  <h2 className="text-base font-bold">{card.title}</h2>
                </div>
              </div>

              {/* UPI ID + Copy */}
              <div className="rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2">
                <span className="font-latin text-sm font-semibold truncate">
                  {card.upiId || '—'}
                </span>
                {card.upiId && (
                  <button
                    type="button"
                    onClick={() => handleCopy(card.key, card.upiId)}
                    className="min-h-[48px] px-3.5 rounded-lg bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedKey === card.key ? (
                      <>
                        <Check className="w-4 h-4 pointer-events-none" />
                        <span>{t.copiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 pointer-events-none" />
                        <span>{t.copyBtn}</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* QR Code Area */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A172B] p-4 flex flex-col items-center justify-center min-h-[240px]">
                {card.qrImage ? (
                  <img
                    src={card.qrImage}
                    alt={`${card.title} QR`}
                    referrerPolicy="no-referrer"
                    className="w-56 h-56 object-contain rounded-xl bg-black/95 border border-slate-300 dark:border-slate-700 shadow-sm"
                  />
                ) : (
                  <div className="text-center space-y-2 py-4">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0B1F3A]/8 dark:bg-[#C99A2E]/15 flex items-center justify-center text-[#0B1F3A] dark:text-[#E8C25B]">
                      <QrCode className="w-9 h-9" />
                    </div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      QR Code
                    </p>
                  </div>
                )}
              </div>
            </div>

            {card.upiId && (
              <a
                href={buildUpiLink(card.upiId, 100, 'Aslam Sons Kaj Button Shop')}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#0B1F3A]/30 dark:border-[#C99A2E]/50 text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] hover:bg-slate-100 dark:hover:bg-white/5 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>{t.openUpiBtn}</span>
                <ExternalLink className="w-4 h-4 pointer-events-none" />
              </a>
            )}
          </section>
        ))}
      </div>

      {/* Payment Steps */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <h2 className={`text-lg ${headingWeightClass}`} style={headingStyle}>
          {t.paymentStepsTitle}
        </h2>
        <ol className="space-y-3">
          {t.paymentSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200">
              <span className="w-7 h-7 rounded-full bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                {i + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
