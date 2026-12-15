import React, { useMemo, useState } from 'react';
import { Star, Trash2, MessageSquareQuote } from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import { formatHindiDate } from '../../utils/helpers';
import { SpeakButton } from '../../components/SpeakButton';
import { AdminSubNav } from './AdminSubNav';

interface AdminReviewsPageProps {
  store: ShopStore;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

export function AdminReviewsPage({ store, route, navigate, showToast }: AdminReviewsPageProps) {
  const { reviews, deleteReview, logoutAdmin } = store;
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '0.0';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="flex items-start gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
              ग्राहकों के रिव्यू (Reviews Manager)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              यहाँ ग्राहकों द्वारा दिए गए सभी रिव्यू और स्टार रेटिंग देखें या अनावश्यक रिव्यू हटाएँ
            </p>
          </div>
          <SpeakButton
            id="admin-reviews-voice"
            text={`अभी कुल ${reviews.length} ग्राहकों के रिव्यू हैं और औसत रेटिंग ${averageRating} स्टार है। किसी भी रिव्यू को हटाने के लिए उसके नीचे हटाएँ बटन दबाएँ।`}
          />
        </div>

        <div className="rounded-xl bg-[#FAF6EC] dark:bg-[#0D1D34] border border-[#C99A2E]/40 px-4 py-2.5 flex items-center gap-3 self-start sm:self-auto">
          <div className="flex items-center gap-1 text-[#C99A2E]">
            <Star className="w-5 h-5 fill-[#C99A2E] text-[#C99A2E]" />
            <span className="text-xl font-bold tabular-nums text-[#0B1F3A] dark:text-white">
              {averageRating}
            </span>
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            कुल {reviews.length} रिव्यू
          </span>
        </div>
      </div>

      <AdminSubNav
        route={route}
        navigate={navigate}
        onLogout={() => {
          logoutAdmin();
          showToast('दुकानदार लॉगआउट हो गया');
          navigate('/');
        }}
      />

      {reviews.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
          <MessageSquareQuote className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            अभी कोई ग्राहक रिव्यू मौजूद नहीं है।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                      {rev.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatHindiDate(rev.dateISO)}
                    </p>
                  </div>
                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    aria-label={`${rev.rating} में से 5 स्टार`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= rev.rating
                            ? 'fill-[#C99A2E] text-[#C99A2E]'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  “{rev.comment}”
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                {confirmDeleteId === rev.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        deleteReview(rev.id);
                        setConfirmDeleteId(null);
                        showToast('रिव्यू हटा दिया गया');
                      }}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      पक्का हटाएँ
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      नहीं
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(rev.id)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-red-300 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 pointer-events-none" />
                    <span>रिव्यू हटाएँ</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
