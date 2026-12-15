import React from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';

interface ConfirmationModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  summaryLines: string[];
  whatsappUrl: string;
  onClose: () => void;
}

export function ConfirmationModal({
  open,
  title,
  subtitle,
  summaryLines,
  whatsappUrl,
  onClose,
}: ConfirmationModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D1D34] text-[#0B1F3A] dark:text-[#F1F5F9] shadow-2xl border border-slate-200 dark:border-slate-700/80 p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-sm">
          {summaryLines.map((line, i) => (
            <p key={i} className="text-slate-700 dark:text-slate-200">
              {line}
            </p>
          ))}
        </div>

        <div className="space-y-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#1E8E4A] hover:bg-[#17783D] text-white text-sm sm:text-base font-bold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
          >
            <MessageCircle className="w-5 h-5 shrink-0 pointer-events-none" />
            <span>सीधे WhatsApp (9671513062) पर पर्ची भेजें</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            बंद करें
          </button>
        </div>
      </div>
    </div>
  );
}
