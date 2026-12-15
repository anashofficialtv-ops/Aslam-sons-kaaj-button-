import React, { useState } from 'react';
import {
  Lock,
  LogIn,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  ArrowLeft,
  Lightbulb,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { AppRoute } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import { SpeakButton } from '../../components/SpeakButton';

interface AdminLoginPageProps {
  store: ShopStore;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

const NIN_POEM =
  'सुई-धागे से सजे हर परिधान, काज-बटन से बने कपड़ों की जान। मेहनत और हुनर से चमकती है दुकान, हारून मार्केट मलाई की यही है पहचान।';

function normalizeAnswer(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/[-_।.,!?]/g, ' ')
    .replace(/\s+/g, ' ');
}

function isAnswer1Correct(input: string): boolean {
  const n = normalizeAnswer(input);
  if (!n) return false;
  const accepted = ['काज बटन', 'काज', 'kaj button', 'kaaj button', 'kaj batan', 'kaaj batan'];
  return accepted.some((kw) => n.includes(kw));
}

function isAnswer2Correct(input: string): boolean {
  const n = normalizeAnswer(input);
  if (!n) return false;
  const accepted = ['हारून मार्केट', 'हारुन मार्केट', 'हारून', 'हारुन', 'harun market', 'haroon market', 'harun', 'haroon'];
  return accepted.some((kw) => n.includes(kw));
}

export function AdminLoginPage({ store, navigate, showToast }: AdminLoginPageProps) {
  // Stage 1: "NIN 😊" Poem & Riddle Gate
  const [riddleSolved, setRiddleSolved] = useState(false);
  const [ans1, setAns1] = useState('');
  const [ans2, setAns2] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [riddleError, setRiddleError] = useState('');

  // Stage 2: Email / Mobile + Password Login
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Forgot Password recovery flow
  const [resetMode, setResetMode] = useState(false);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [verifiedSecurity, setVerifiedSecurity] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetError, setResetError] = useState('');

  const handleRiddleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok1 = isAnswer1Correct(ans1);
    const ok2 = isAnswer2Correct(ans2);
    if (!ok1 && !ok2) {
      setRiddleError('दोनों सवालों के जवाब कविता पढ़कर सही से लिखें। मदद के लिए “हिंट” बटन दबाएँ।');
      return;
    }
    if (!ok1) {
      setRiddleError('सवाल 1 का जवाब सही नहीं है। कविता की दूसरी लाइन ध्यान से पढ़ें।');
      return;
    }
    if (!ok2) {
      setRiddleError('सवाल 2 का जवाब सही नहीं है। कविता की आखिरी लाइन ध्यान से पढ़ें।');
      return;
    }
    setRiddleError('');
    setRiddleSolved(true);
    showToast('शाबाश! पहेली हल हुई — अब दुकानदार लॉगिन करें।');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setLoginError('कृपया अपना ईमेल या मोबाइल नंबर डालें।');
      return;
    }
    if (!password.trim()) {
      setLoginError('कृपया पासवर्ड डालें।');
      return;
    }
    const ok = store.loginAdmin(identifier, password);
    if (!ok) {
      setLoginError('ईमेल / मोबाइल नंबर या पासवर्ड ग़लत है। कृपया सही जानकारी डालें।');
      return;
    }
    setLoginError('');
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

  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 4) {
      setResetError('कृपया कम से कम 4 अक्षर/अंकों का नया पासवर्ड लिखें।');
      return;
    }
    const saved = store.resetAdminPassword(newPassword);
    if (!saved) {
      setResetError('पासवर्ड सेव नहीं हो सका, कृपया फिर प्रयास करें।');
      return;
    }
    setResetError('');
    setResetMode(false);
    setVerifiedSecurity(false);
    setSecurityAnswer('');
    setPassword(newPassword.trim());
    setNewPassword('');
    showToast('नया पासवर्ड सेव हो गया! अब लॉगिन करें।');
  };

  return (
    <div className="max-w-lg mx-auto py-5">
      {!riddleSolved ? (
        /* STAGE 1: Secret "NIN 😊" Poem & Riddle Gate */
        <div className="rounded-2xl bg-white dark:bg-[#0D1D34] brown:bg-[#FFFAF3] border border-[#C99A2E]/50 p-6 sm:p-7 space-y-5 shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 text-center space-y-1.5 pl-9">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C99A2E]/15 text-[#9A6F10] dark:text-[#E8C25B] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>गुप्त सुरक्षा पहेली</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-wide text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214]">
                NIN 😊
              </h1>
            </div>
            <SpeakButton
              id="nin-riddle-voice"
              text={`एन आई एन सुरक्षा स्क्रीन। पहले यह कविता सुनें: ${NIN_POEM} अब नीचे दो सवालों के जवाब दें। पहला सवाल: कपड़ों की जान किससे बनती है? दूसरा सवाल: यह दुकान किस मार्केट में है? मदद के लिए हिंट बटन दबाएँ।`}
            />
          </div>

          {/* Hindi Poem Box */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0B1F3A] to-[#13325C] brown:from-[#3B2214] brown:to-[#5A341E] text-white p-5 border border-[#C99A2E]/50 text-center space-y-2 shadow-sm">
            <p className="text-base sm:text-lg leading-relaxed font-semibold text-[#F5D98B]">
              “{NIN_POEM}”
            </p>
          </div>

          {/* 2 Riddle Questions */}
          <form onSubmit={handleRiddleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="riddle-q1"
                className="block text-sm font-bold text-[#0B1F3A] dark:text-slate-100 brown:text-[#2C1810] mb-1.5"
              >
                1. कपड़ों की जान किससे बनती है?
              </label>
              <input
                id="riddle-q1"
                type="text"
                required
                value={ans1}
                onChange={(e) => {
                  setAns1(e.target.value);
                  setRiddleError('');
                }}
                placeholder="कविता से सही जवाब लिखें..."
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="riddle-q2"
                className="block text-sm font-bold text-[#0B1F3A] dark:text-slate-100 brown:text-[#2C1810] mb-1.5"
              >
                2. यह दुकान किस मार्केट में है?
              </label>
              <input
                id="riddle-q2"
                type="text"
                required
                value={ans2}
                onChange={(e) => {
                  setAns2(e.target.value);
                  setRiddleError('');
                }}
                placeholder="मार्केट का नाम लिखें..."
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            {/* Hint Button + Hint Box */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="flex-1 min-h-[48px] px-4 py-2 rounded-xl border border-[#C99A2E]/60 bg-[#FAF6EC] dark:bg-[#081426] text-[#9A6F10] dark:text-[#E8C25B] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#C99A2E]/15 transition cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 pointer-events-none" />
                  <span>{showHint ? 'हिंट छुपाएँ (Hide Hint)' : 'हिंट देखें (Hint)'}</span>
                </button>
                <SpeakButton
                  id="nin-hint-voice"
                  text="हिंट: पहले सवाल का जवाब कविता की दूसरी लाइन में है — काज बटन से बने कपड़ों की जान। दूसरे सवाल का जवाब आखिरी लाइन में है — हारून मार्केट मलाई की यही है पहचान।"
                />
              </div>

              {showHint && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-3.5 text-xs sm:text-sm text-amber-950 dark:text-amber-200 space-y-1.5">
                  <p>
                    <strong>हिंट 1:</strong> कविता की दूसरी लाइन देखें — “<em>_____ से बने कपड़ों की जान</em>”
                  </p>
                  <p>
                    <strong>हिंट 2:</strong> कविता की आखिरी लाइन देखें — “<em>_____ मलाई की यही है पहचान</em>”
                  </p>
                </div>
              )}
            </div>

            {riddleError && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
                {riddleError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5 pointer-events-none" />
              <span>जवाब जाँचें और लॉगिन खोलें</span>
            </button>
          </form>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
            >
              ← मुख्य ग्राहक पेज पर वापस जाएँ
            </button>
          </div>
        </div>
      ) : (
        /* STAGE 2: Email OR Mobile Number + Password Login & Forgot Password */
        <div className="rounded-2xl bg-white dark:bg-[#0D1D34] brown:bg-[#FFFAF3] border border-slate-200 dark:border-slate-800 p-6 sm:p-7 space-y-5 shadow-md">
          {/* Header with Speaker Guide */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 text-center space-y-2 pl-9">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0B1F3A] brown:bg-[#3B2214] text-[#E8C25B] flex items-center justify-center">
                {resetMode ? <KeyRound className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>
              <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white brown:text-[#2C1810]">
                {resetMode ? 'नया पासवर्ड सेट करें' : 'दुकानदार लॉगिन'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {resetMode
                  ? 'सुरक्षा सवाल का जवाब देकर अपना नया पासवर्ड सेव करें'
                  : 'अपने ईमेल या मोबाइल नंबर और पासवर्ड से लॉगिन करें'}
              </p>
            </div>
            <SpeakButton
              id="admin-login-header-guide"
              text={
                resetMode
                  ? 'यह पासवर्ड रीसेट करने का सेक्शन है। दुकान किस मार्केट या गांव में है उसका सही जवाब लिखें और अपना नया पासवर्ड सेव करें।'
                  : 'पहेली हल हो गई! अब दुकानदार लॉगिन करने के लिए अपना ईमेल या मोबाइल नंबर डालें और नीचे पासवर्ड लिखें। आंख आइकन दबाकर पासवर्ड देख या छुपा सकते हैं।'
              }
            />
          </div>

          {!resetMode ? (
            <>
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="shopkeeper-identifier"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    ईमेल या मोबाइल नंबर (Email / Mobile)
                  </label>
                  <input
                    id="shopkeeper-identifier"
                    type="text"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setLoginError('');
                    }}
                    placeholder="ईमेल पता या 10 अंकों का मोबाइल नंबर"
                    className="w-full min-h-[50px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm font-latin"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="shopkeeper-password-input"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      पासवर्ड (Password)
                    </label>
                    <SpeakButton
                      id="admin-password-eye-guide"
                      text="इस बॉक्स में दुकानदार का पासवर्ड डालें। दाईं तरफ बनी आंख पर दबाकर आप पासवर्ड साफ देख सकते हैं और दोबारा दबाकर छुपा सकते हैं।"
                    />
                  </div>
                  <div className="relative">
                    <input
                      id="shopkeeper-password-input"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setLoginError('');
                      }}
                      placeholder="पासवर्ड डालें"
                      className="w-full min-h-[50px] pl-3.5 pr-14 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-base font-bold font-latin"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'पासवर्ड छुपाएँ' : 'पासवर्ड दिखाएँ'}
                      title={showPassword ? 'पासवर्ड छुपाएँ' : 'पासवर्ड दिखाएँ'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5 pointer-events-none" />
                      ) : (
                        <Eye className="w-5 h-5 pointer-events-none" />
                      )}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-[#C99A2E] dark:hover:bg-[#DDB145] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <LogIn className="w-4 h-4 pointer-events-none" />
                  <span>लॉगिन करें</span>
                </button>
              </form>

              {/* Forgot Password Button with Voice Guide */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setVerifiedSecurity(false);
                    setResetError('');
                  }}
                  className="flex-1 min-h-[48px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#C99A2E] text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-[#E8C25B] brown:text-[#3B2214] flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 pointer-events-none shrink-0" />
                  <span>पासवर्ड भूल गए? (Forgot Password)</span>
                </button>
                <SpeakButton
                  id="admin-forgot-pass-guide"
                  text="अगर आप पासवर्ड भूल गए हैं तो पासवर्ड भूल गए बटन दबाएँ। सुरक्षा सवाल का जवाब देकर आप तुरंत नया पासवर्ड बना सकते हैं।"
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
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold cursor-pointer"
                  >
                    जवाब जाँचें और आगे बढ़ें
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSaveNewPassword} className="space-y-4">
                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    सुरक्षा जाँच सफल ✔ अब अपना नया पासवर्ड लिखें और सेव करें।
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      नया पासवर्ड (कम से कम 4 अक्षर/अंक)
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setResetError('');
                        }}
                        placeholder="नया पासवर्ड लिखें"
                        className="w-full min-h-[50px] pl-3.5 pr-14 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-base font-bold font-latin"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={showNewPassword ? 'पासवर्ड छुपाएँ' : 'पासवर्ड दिखाएँ'}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
                      >
                        {showNewPassword ? (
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
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] brown:bg-[#3B2214] text-white dark:text-[#061326] text-sm font-bold cursor-pointer"
                  >
                    नया पासवर्ड सेव करें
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
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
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
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
            >
              ← मुख्य ग्राहक पेज पर वापस जाएँ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
