import React from 'react';
import { LogOut } from 'lucide-react';
import { AppRoute } from '../../types';

interface AdminSubNavProps {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  onLogout?: () => void;
}

const TABS: { route: AppRoute; label: string }[] = [
  { route: '/admin/today', label: 'आज का हिसाब' },
  { route: '/admin/bookings', label: 'बुकिंग' },
  { route: '/admin/orders', label: 'ऑर्डर' },
  { route: '/admin/udhari', label: 'खाता बुक' },
  { route: '/admin/reviews', label: 'रिव्यू' },
  { route: '/admin/stock', label: 'स्टॉक / सामान' },
  { route: '/admin/settings', label: 'सेटिंग' },
];

export function AdminSubNav({ route, navigate, onLogout }: AdminSubNavProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div className="overflow-x-auto pb-1 -mx-1 px-1">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800">
          {TABS.map((tab) => {
            const active = route === tab.route;
            return (
              <button
                key={tab.route}
                type="button"
                onClick={() => navigate(tab.route)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition cursor-pointer touch-manipulation ${
                  active
                    ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="min-h-[48px] px-4 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/70 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer touch-manipulation"
        >
          <LogOut className="w-4 h-4 pointer-events-none" />
          <span>लॉगआउट (Logout)</span>
        </button>
      )}
    </div>
  );
}
