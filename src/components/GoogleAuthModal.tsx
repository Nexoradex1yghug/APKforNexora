import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { X, ArrowRight, RefreshCw } from 'lucide-react';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'register' | 'login';
  onConfirmGoogleAuth: (email: string, name: string) => void;
  isSubmitting?: boolean;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  mode = 'login',
  onConfirmGoogleAuth,
  isSubmitting = false,
}) => {
  const { t } = useTrading();
  const [customEmail, setCustomEmail] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [customError, setCustomError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomError(null);

    const emailTrim = customEmail.trim().toLowerCase();
    if (!emailTrim || !emailTrim.includes('@')) {
      setCustomError('Please enter a valid Google email address.');
      return;
    }
    const nameTrim = customName.trim() || emailTrim.split('@')[0];
    onConfirmGoogleAuth(emailTrim, nameTrim);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] md:max-w-lg bg-[#0e1118] border-t border-x md:border border-[#212838] rounded-t-3xl md:rounded-3xl shadow-2xl overflow-y-auto max-h-[90dvh] pb-safe md:pb-2 font-sans text-white"
      >
        {/* Top Google Colors Accent Bar */}
        <div className="grid grid-cols-4 h-1.5 w-full rounded-t-3xl overflow-hidden">
          <div className="bg-[#4285F4]" />
          <div className="bg-[#EA4335]" />
          <div className="bg-[#FBBC05]" />
          <div className="bg-[#34A853]" />
        </div>

        <div className="pt-2.5 flex justify-center md:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-700" />
        </div>

        {/* Modal Close Button */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-3.5 w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-[#1a2130] flex items-center justify-center transition-colors"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-4 pt-2">
          {/* Google Identity Header */}
          <div className="flex items-center gap-3 mb-4 pr-10">
            <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-md shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {mode === 'register' ? t('registerWithGoogle', 'Register with Google') : t('signInWithGoogle', 'Sign in with Google')}
              </h3>
              <p className="text-xs text-slate-400">
                {t('enterGoogleAccount', 'Enter your Google account to continue to')} <span className="text-[#00d2ff] font-semibold">Nexora DEX</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitCustom} className="space-y-3.5 mb-2 text-xs font-mono">
            <div>
              <label className="text-slate-400 block mb-1.5">{t('yourFullName', 'Your Full Name')}</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Alex Rivera"
                className="w-full h-11 bg-[#141824] border border-[#242e42] rounded-xl px-3.5 text-white text-base focus:outline-none focus:border-[#4285F4]"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1.5">{t('googleEmailAddress', 'Google Email Address')}</label>
              <input
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="name@gmail.com"
                required
                className="w-full h-11 bg-[#141824] border border-[#242e42] rounded-xl px-3.5 text-white text-base focus:outline-none focus:border-[#4285F4]"
              />
            </div>

            {customError && (
              <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2.5 rounded-xl font-sans">
                {customError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 h-12 rounded-xl bg-[#4285F4] hover:bg-[#3367D6] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50 font-sans"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t('verifyingGoogleAccount', 'Verifying Google Account...')}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'register' ? t('registerWithGoogle', 'Register with Google') : t('signInWithGoogle', 'Sign In with Google')}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Privacy & Trust Footnote */}
          <div className="mt-4 pt-3.5 border-t border-[#1b2230] text-[11px] text-slate-500 text-center leading-relaxed font-sans">
            {t('googlePrivacyFootnote', 'To continue, Google will share your verified name, email address, and language preference with Nexora DEX. Zero private key exposure.')}
          </div>
        </div>
      </div>
    </div>
  );
};
