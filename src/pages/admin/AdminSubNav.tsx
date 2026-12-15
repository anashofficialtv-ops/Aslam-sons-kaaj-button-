import React from 'react';
import { AppRoute } from '../../types';

interface AdminSubNavProps {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
}

const TABS: { route: AppRoute; label: string }[] = [
  { route: '/admin/today', label: 'आज का हिसाब' },
  { route: '/admin/bookings', label: 'बुकिंग' },
  { route: '/admin/orders', label: 'ऑर्डर' },
  { route: '/admin/udhari', label: 'उधारी' },
  { route: '/admin/stock', label: 'स्टॉक / सामान' },
  { route: '/admin/settings', label: 'सेटिंग' },
];

export function AdminSubNav({ route, navigate }: AdminSubNavProps) {
  return (
    <div className="overflow-x-auto pb-1 -mx-1 px-1">
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800">
        {TABS.map((tab) => {
          const active = route === tab.route;
          return (
            <button
              key={tab.route}
              type="button"
              onClick={() => navigate(tab.route)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition ${
                active
                  ? 'bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
