import React, { useState } from 'react';
import { Copy, Check, ExternalLink, X, QrCode, ShieldAlert } from 'lucide-react';
import { ShopSettings } from '../types';
import { buildUpiLink, formatINR } from '../utils/helpers';

interface PaymentModalProps {
  open: boolean;
  amount: number;
  title: string;
  note: string;
  settings: ShopSettings;
  onClose: () => void;
  onConfirmPaid: () => void;
}

export function PaymentModal({
  open,
  amount,
  title,
  note,
  settings,
  onClose,
  onConfirmPaid,
}: PaymentModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const upiList = [
    { id: settings.upiId1, label: settings.upiLabel1 || 'UPI 1', qr: settings.qrImage1 },
    { id: settings.upiId2, label: settings.upiLabel2 || 'UPI 2', qr: settings.qrImage2 },
  ].filter((u) => u.id && u.id.trim().length > 0);

  const handleCopy = async (upi: string) => {
    try {
      await navigator.clipboard.writeText(upi);
      setCopiedId(upi);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(upi);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D1D34] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-2xl border border-slate-200 dark:border-slate-700/80">
        {/* Header */}
        <div className="sticky top-0 bg-[#0B1F3A] text-white px-5 py-4 flex items-center justify-between border-b border-[#C99A2E]/40">
          <div>
            <h3 className="text-base font-bold">{title}</h3>
            <p className="text-xs text-[#E8C25B]">ऑनलाइन UPI भुगतान</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Amount box */}
          <div className="rounded-xl bg-[#F4F6FA] dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">कुल देय रक़म</span>
            <span className="text-2xl font-bold text-[#0B1F3A] dark:text-[#E8C25B] tabular-nums">
              {formatINR(amount)}
            </span>
          </div>

          {/* UPI Buttons */}
          <div className="space-y-3">
            <p className="text-sm font-semibold">1. PhonePe / GPay / Paytm से सीधे पैसे भेजें:</p>
            {upiList.map((u, idx) => (
              <div
                key={`${u.id}-${idx}`}
                className="rounded-xl border border-slate-200 dark:border-slate-700/80 p-3.5 space-y-3 bg-white dark:bg-[#0A172B]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{u.label}</p>
                    <p className="font-latin text-sm font-semibold truncate">{u.id}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(u.id)}
                    className="min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0"
                  >
                    {copiedId === u.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>कॉपी हुआ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>कॉपी करें</span>
                      </>
                    )}
                  </button>
                </div>

                <a
                  href={buildUpiLink(u.id, amount, note)}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] text-white dark:text-[#061326] text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <span>UPI ऐप खोलें ({formatINR(amount)})</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                {u.qr && (
                  <div className="pt-2 flex flex-col items-center">
                    <img
                      src={u.qr}
                      alt={`${u.label} QR कोड`}
                      referrerPolicy="no-referrer"
                      className="w-48 h-48 object-contain rounded-xl border border-slate-300 dark:border-slate-700 bg-black/95 shadow-sm"
                    />
                  </div>
                )}
              </div>
            ))}

            {upiList.every((u) => !u.qr) && (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                <QrCode className="w-6 h-6 text-[#C99A2E] shrink-0" />
                <span>
                  QR कोड फ़ोटो उपलब्ध होने पर यहाँ दिखेगी। आप ऊपर दिए बटन से सीधे PhonePe / GPay में भुगतान कर सकते हैं या UPI ID कॉपी कर सकते हैं।
                </span>
              </div>
            )}
          </div>

          {/* Manual verification disclaimer */}
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              <strong>ध्यान दें:</strong> असली भुगतान की पक्की जाँच अपने आप नहीं होगी। पैसे भेजने के बाद नीचे वाला बटन दबाएँ — दुकानदार हाथ से भुगतान देखकर पक्का करेंगे।
            </p>
          </div>

          {/* Confirm Button */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={onConfirmPaid}
              className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-base font-bold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
            >
              <Check className="w-5 h-5 pointer-events-none" />
              <span>पैसे दे दिए, पक्का करें</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              वापस जाएँ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
