import React, { useState } from 'react';
import { Lock, LogIn, Eye, EyeOff, KeyRound, ShieldCheck, ArrowLeft } from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import { SpeakButton } from '../../components/SpeakButton';

interface AdminLoginPageProps {
  store: ShopStore;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

export function AdminLoginPage({ store, navigate, showToast }: AdminLoginPageProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  // Forgot PIN / Reset flow
  const [resetMode, setResetMode] = useState(false);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [verifiedSecurity, setVerifiedSecurity] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [showNewPin, setShowNewPin] = useState(false);
  const [resetError, setResetError] = useState('');

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('कृपया सही 4 अंकों का PIN डालें।');
      return;
    }
    const ok = store.loginAdminWithPin(pin);
    if (!ok) {
      setError('PIN ग़लत है। कृपया सही 4 अंकों का PIN डालें या नीचे से रीसेट करें।');
      return;
    }
    setError('');
    showToast('दुकानदार लॉगिन सफल रहा!');
    navigate('/admin/today');
  };

  const handleVerifySecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!store.verifySecurityAnswer(securityAnswer)) {
      setResetError('जवाब सही नहीं है। कृपया दुकान के मार्केट या गांव का सही नाम लिखें।');
      return;
    }
    setResetError('');
    setVerifiedSecurity(true);
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setResetError('कृपया नया 4 अंकों का नंबर PIN लिखें (जैसे 1234)।');
      return;
    }
    const saved = store.updateAdminPin(newPin);
    if (!saved) {
      setResetError('PIN सेव नहीं हो सका, कृपया 4 अंक डालें।');
      return;
    }
    setResetError('');
    setResetMode(false);
    setVerifiedSecurity(false);
    setSecurityAnswer('');
    setPin(newPin);
    setNewPin('');
    showToast('नया 4 अंकों का PIN सेव हो गया! अब लॉगिन करें।');
  };

  return (
    <div className="max-w-md mx-auto py-6">
      <div className="rounded-2xl bg-white dark:bg-[#0D1D34] brown:bg-[#FFFAF3] border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-5 shadow-sm">
        {/* Header with Speaker Guide */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 text-center space-y-2 pl-9">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0B1F3A] brown:bg-[#3B2214] text-[#E8C25B] flex items-center justify-center">
              {resetMode ? <KeyRound className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>
            <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
              {resetMode ? 'नया PIN सेट करें (Reset PIN)' : 'गुप्त दुकानदार लॉगिन'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {resetMode
                ? 'सुरक्षा सवाल का जवाब देकर अपना नया 4-अंकों का PIN बनाएँ'
                : 'हिसाब, बुकिंग, ऑर्डर, उधारी, स्टॉक और सेटिंग खोलने के लिए 4-अंकों का PIN डालें'}
            </p>
          </div>
          <SpeakButton
            id="admin-login-header-guide"
            text={
              resetMode
                ? 'यह पासवर्ड रीसेट करने का सेक्शन है। दुकान किस मार्केट या गांव में है, उसका सही जवाब लिखें और अपना नया चार अंकों का पिन सेव करें।'
                : 'यह दुकानदार का गुप्त लॉगिन बॉक्स है। यहाँ अपना चार अंकों का पिन डालें। दाईं तरफ बनी आंख आइकन पर दबाकर पिन देख या छुपा सकते हैं। पिन भूल जाने पर नीचे पासवर्ड भूल गए बटन दबाएँ।'
            }
          />
        </div>

        {!resetMode ? (
          <>
            <form onSubmit={handlePinSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="shopkeeper-pin-input"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    4-अंकों का दुकानदार PIN
                  </label>
                  <SpeakButton
                    id="admin-pin-eye-guide"
                    text="इस बॉक्स में चार अंकों का गुप्त पिन डालें। बॉक्स के दाईं तरफ आंख का निशान है, उस पर दबाने से आपका पिन साफ अंकों में दिखेगा और दोबारा दबाने से फिर छुप जाएगा।"
                  />
                </div>
                <div className="relative">
                  <input
                    id="shopkeeper-pin-input"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    required
                    value={pin}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
                      setPin(digits);
                      setError('');
                    }}
                    placeholder="•••• (4 अंक)"
                    className="w-full min-h-[52px] pl-4 pr-14 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-lg font-bold tracking-[0.35em] text-center font-latin tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-label={showPin ? 'PIN छुपाएँ' : 'PIN दिखाएँ'}
                    title={showPin ? 'PIN छुपाएँ' : 'PIN दिखाएँ'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer touch-manipulation"
                  >
                    {showPin ? (
                      <EyeOff className="w-5 h-5 pointer-events-none" />
                    ) : (
                      <Eye className="w-5 h-5 pointer-events-none" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer touch-manipulation"
              >
                <LogIn className="w-4 h-4 pointer-events-none" />
                <span>लॉगिन करें</span>
              </button>
            </form>

            {/* Forgot Password / Reset PIN Button with Voice Guide */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setResetMode(true);
                  setVerifiedSecurity(false);
                  setResetError('');
                }}
                className="flex-1 min-h-[48px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#C99A2E] text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] flex items-center justify-center gap-1.5 transition cursor-pointer touch-manipulation"
              >
                <KeyRound className="w-4 h-4 pointer-events-none shrink-0" />
                <span>पासवर्ड भूल गए? (Forgot PIN)</span>
              </button>
              <SpeakButton
                id="admin-forgot-pin-guide"
                text="अगर आप अपना पिन भूल गए हैं तो पासवर्ड भूल गए बटन पर दबाएँ। आपसे दुकान के मार्केट या गांव का नाम पूछा जाएगा, सही जवाब देकर नया चार अंकों का पिन बना लें।"
              />
            </div>
          </>
        ) : (
          <div className="space-y-4">
            {!verifiedSecurity ? (
              <form onSubmit={handleVerifySecurity} className="space-y-4">
                <div className="rounded-xl bg-[#FAF8F2] dark:bg-[#081426] border border-[#C99A2E]/40 p-3.5 space-y-1">
                  <p className="text-xs font-bold text-[#9A6F10] dark:text-[#E8C25B] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>सुरक्षा सवाल (Security Question)</span>
                  </p>
                  <p className="text-sm font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                    दुकान किस मार्केट या गांव में है?
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    सही जवाब लिखें (हिंदी या English में)
                  </label>
                  <input
                    type="text"
                    required
                    value={securityAnswer}
                    onChange={(e) => {
                      setSecurityAnswer(e.target.value);
                      setResetError('');
                    }}
                    placeholder="मार्केट या गांव का नाम लिखें..."
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>

                {resetError && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
                    {resetError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold cursor-pointer touch-manipulation"
                >
                  जवाब जाँचें और आगे बढ़ें
                </button>
              </form>
            ) : (
              <form onSubmit={handleSaveNewPin} className="space-y-4">
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  सुरक्षा जाँच सफल ✔ अब अपना नया 4-अंकों का PIN लिखें और सेव करें।
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    नया 4-अंकों का PIN
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPin ? 'text' : 'password'}
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={4}
                      required
                      value={newPin}
                      onChange={(e) => {
                        setNewPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4));
                        setResetError('');
                      }}
                      placeholder="नया 4 अंकों का PIN"
                      className="w-full min-h-[52px] pl-4 pr-14 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-lg font-bold tracking-[0.35em] text-center font-latin tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPin((prev) => !prev)}
                      aria-label={showNewPin ? 'PIN छुपाएँ' : 'PIN दिखाएँ'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer touch-manipulation"
                    >
                      {showNewPin ? (
                        <EyeOff className="w-5 h-5 pointer-events-none" />
                      ) : (
                        <Eye className="w-5 h-5 pointer-events-none" />
                      )}
                    </button>
                  </div>
                </div>

                {resetError && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
                    {resetError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold cursor-pointer touch-manipulation"
                >
                  नया PIN सेव करें
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setVerifiedSecurity(false);
                setResetError('');
              }}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
            >
              <ArrowLeft className="w-4 h-4 pointer-events-none" />
              <span>वापस लॉगिन पर जाएँ</span>
            </button>
          </div>
        )}

        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer touch-manipulation"
          >
            ← मुख्य ग्राहक पेज पर वापस जाएँ
          </button>
        </div>
      </div>
    </div>
  );
}
