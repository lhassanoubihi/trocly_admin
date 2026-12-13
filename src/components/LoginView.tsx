import React from 'react';
import { Globe, Moon, Sun } from 'lucide-react';
import { LIVE_API_URL, LOCAL_API_URL } from '../api';

interface LoginViewProps {
  isAr: boolean;
  dark: boolean;
  setDark: (dark: boolean) => void;
  setLang: (lang: 'fr' | 'ar') => void;
  canSwitchApi: boolean;
  apiUrl: string;
  setApiUrlState: (url: string) => void;
  loginMode: 'admin' | 'otp';
  setLoginMode: (mode: 'admin' | 'otp') => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  otpSent: boolean;
  otpCode: string;
  setOtpCode: (v: string) => void;
  authLoading: boolean;
  authError: string;
  onAdminLogin: (e: React.FormEvent) => void;
  onOtpSubmit: (e: React.FormEvent) => void;
}

/**
 * Unauthenticated administrator sign-in screen supporting email/password and WhatsApp OTP flows.
 * Target API switching is strictly restricted to localhost development environments.
 */
export const LoginView: React.FC<LoginViewProps> = ({
  isAr,
  dark,
  setDark,
  setLang,
  canSwitchApi,
  apiUrl,
  setApiUrlState,
  loginMode,
  setLoginMode,
  email,
  setEmail,
  password,
  setPassword,
  phone,
  setPhone,
  otpSent,
  otpCode,
  setOtpCode,
  authLoading,
  authError,
  onAdminLogin,
  onOtpSubmit,
}) => (
  <div
    dir={isAr ? 'rtl' : 'ltr'}
    className={`min-h-screen flex items-center justify-center p-6 transition-colors ${
      dark ? 'bg-[#12100E] text-[#FAF5F0]' : 'bg-[#FAF5F0] text-[#181512]'
    }`}
  >
    <div
      className={`w-full max-w-md rounded-3xl p-8 shadow-2xl border ${
        dark ? 'bg-[#1E1A17] border-white/10' : 'bg-white border-black/5'
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-extrabold tracking-tight">
              trocly<span className="text-[#EB764E]">.</span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EB764E]/15 text-[#EB764E]">
              Admin Web
            </span>
          </div>
          <p className="text-sm opacity-70 mt-1">
            {isAr
              ? 'لوحة التحكم ومراجعة الإعلانات وإدارة الأعضاء'
              : 'Back-office, validation avant publication & gestion membres'}
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setLang(isAr ? 'fr' : 'ar')}
            className="p-2 rounded-xl border border-current/15 hover:bg-[#EB764E]/10"
            title={isAr ? 'اللغة' : 'Langue'}
            aria-label={isAr ? 'تبديل اللغة' : 'Changer de langue'}
          >
            <Globe className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDark(!dark)}
            className="p-2 rounded-xl border border-current/15 hover:bg-[#EB764E]/10"
            title={isAr ? 'المظهر' : 'Thème'}
            aria-label={isAr ? 'تبديل الوضع الليلي' : 'Basculer le mode sombre'}
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {canSwitchApi && (
        <div className="mb-5">
          <label className="text-xs font-semibold opacity-70 block mb-1.5">
            {isAr ? 'خادم API (تطوير محلي)' : 'Serveur API cible (Dev local)'}
          </label>
          <div className="flex gap-2 mb-2">
            <button
              type="button"
              onClick={() => setApiUrlState(LIVE_API_URL)}
              className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold border transition ${
                apiUrl === LIVE_API_URL
                  ? 'bg-[#EB764E] text-white border-[#EB764E]'
                  : 'border-current/15 opacity-75'
              }`}
            >
              Cloud Railway
            </button>
            <button
              type="button"
              onClick={() => setApiUrlState(LOCAL_API_URL)}
              className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold border transition ${
                apiUrl === LOCAL_API_URL
                  ? 'bg-[#EB764E] text-white border-[#EB764E]'
                  : 'border-current/15 opacity-75'
              }`}
            >
              Localhost:3000
            </button>
          </div>
          <input
            value={apiUrl}
            onChange={(e) => setApiUrlState(e.target.value)}
            className={`w-full px-3.5 py-2 rounded-xl text-xs border outline-none ${
              dark
                ? 'bg-black/30 border-white/10 text-white'
                : 'bg-[#FAF5F0] border-black/10'
            }`}
          />
        </div>
      )}

      <div className="flex rounded-xl p-1 bg-current/[0.06] mb-5">
        <button
          type="button"
          onClick={() => setLoginMode('admin')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            loginMode === 'admin'
              ? 'bg-white text-[#181512] shadow-sm'
              : 'opacity-70'
          }`}
        >
          {isAr ? 'بريد المدير' : 'Compte Admin'}
        </button>
        <button
          type="button"
          onClick={() => setLoginMode('otp')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            loginMode === 'otp'
              ? 'bg-white text-[#181512] shadow-sm'
              : 'opacity-70'
          }`}
        >
          WhatsApp OTP
        </button>
      </div>

      {loginMode === 'admin' ? (
        <form onSubmit={onAdminLogin} className="space-y-4">
          <div>
            <label className="text-xs font-semibold opacity-75 block mb-1">
              {isAr ? 'البريد الإلكتروني' : 'E-mail administrateur'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@trocly.ma"
              autoComplete="username"
              required
              className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:border-[#EB764E] ${
                dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
              }`}
            />
          </div>
          <div>
            <label className="text-xs font-semibold opacity-75 block mb-1">
              {isAr ? 'كلمة المرور' : 'Mot de passe'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:border-[#EB764E] ${
                dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
              }`}
            />
          </div>
          {authError && (
            <div role="alert" className="p-3 rounded-xl bg-red-500/10 text-red-500 text-xs font-medium">
              {authError}
            </div>
          )}
          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3 rounded-2xl bg-[#EB764E] hover:bg-[#d9653e] text-white font-bold text-sm shadow-lg shadow-[#EB764E]/25 transition disabled:opacity-60"
          >
            {authLoading
              ? isAr
                ? 'جارٍ الاتصال...'
                : 'Connexion...'
              : isAr
                ? 'دخول إلى لوحة الإدارة'
                : 'Accéder au panneau Admin'}
          </button>
        </form>
      ) : (
        <form onSubmit={onOtpSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold opacity-75 block mb-1">
              {isAr ? 'رقم واتساب المغربي' : 'Numéro WhatsApp (+212)'}
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="06XXXXXXXX"
              required
              className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none ${
                dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
              }`}
            />
          </div>
          {otpSent && (
            <div>
              <label className="text-xs font-semibold opacity-75 block mb-1">
                {isAr ? 'رمز التحقق (6 أرقام)' : 'Code OTP (6 chiffres)'}
              </label>
              <input
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="6 digits"
                required
                className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none ${
                  dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                }`}
              />
            </div>
          )}
          {authError && (
            <div role="alert" className="p-3 rounded-xl bg-red-500/10 text-red-500 text-xs font-medium">
              {authError}
            </div>
          )}
          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3 rounded-2xl bg-[#EB764E] hover:bg-[#d9653e] text-white font-bold text-sm shadow-lg shadow-[#EB764E]/25 transition"
          >
            {otpSent
              ? isAr
                ? 'تأكيد الرمز'
                : 'Valider le code OTP'
              : isAr
                ? 'إرسال رمز واتساب'
                : 'Envoyer le code WhatsApp'}
          </button>
        </form>
      )}
    </div>
  </div>
);
