import React, { useState } from 'react';
import { Lock, LogIn } from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';

interface AdminLoginPageProps {
  store: ShopStore;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

export function AdminLoginPage({ store, navigate, showToast }: AdminLoginPageProps) {
  const [email, setEmail] = useState(store.adminCreds.email);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = store.loginAdmin(email, password);
    if (!ok) {
      setError('ईमेल या पासवर्ड ग़लत है। कृपया सही विवरण डालें।');
      return;
    }
    setError('');
    showToast('दुकानदार लॉगिन सफल रहा!');
    navigate('/admin/today');
  };

  return (
    <div className="max-w-md mx-auto py-6">
      <div className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-5 shadow-sm">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0B1F3A] text-[#E8C25B] flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">दुकानदार लॉगिन</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            आज का हिसाब, बुकिंग, ऑर्डर, उधारी, स्टॉक और सेटिंग देखने के लिए लॉगिन करें
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              ईमेल पता
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aslamsons.in"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              पासवर्ड
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] text-white dark:text-[#061326] text-sm font-bold flex items-center justify-center gap-2 transition"
          >
            <LogIn className="w-4 h-4" />
            <span>लॉगिन करें</span>
          </button>
        </form>

        <div className="rounded-xl bg-[#FAF8F2] dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
          <p className="font-semibold text-[#0B1F3A] dark:text-[#E8C25B]">शुरुआती लॉगिन जानकारी (लोकल मोड):</p>
          <p className="font-latin">
            Email: <strong>{store.adminCreds.email}</strong>
          </p>
          <p className="font-latin">
            Password: <strong>{store.adminCreds.password}</strong>
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
            आप लॉगिन के बाद सेटिंग पेज से अपना ईमेल व पासवर्ड बदल सकते हैं।
          </p>
        </div>
      </div>
    </div>
  );
}
