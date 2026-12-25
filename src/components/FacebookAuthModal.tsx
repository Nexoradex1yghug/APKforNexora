import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { X, ArrowRight, RefreshCw, ShieldCheck } from 'lucide-react';

interface FacebookAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'register' | 'login';
  onConfirmFacebookAuth: (email: string, name: string) => void;
  isSubmitting?: boolean;
}

export const FacebookAuthModal: React.FC<FacebookAuthModalProps> = ({
  isOpen,
  onClose,
  mode = 'login',
  onConfirmFacebookAuth,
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
      setCustomError('Please enter a valid Facebook email address or phone number.');
      return;
    }
    const nameTrim = customName.trim() || emailTrim.split('@')[0];
    onConfirmFacebookAuth(emailTrim, nameTrim);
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
        {/* Top Facebook Blue Accent Bar */}
        <div className="h-1.5 w-full rounded-t-3xl bg-gradient-to-r from-[#1877F2] via-[#0866FF] to-[#0052cc]" />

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
          {/* Facebook Identity Header */}
          <div className="flex items-center gap-3 mb-4 pr-10">
            <div className="w-10 h-10 rounded-2xl bg-[#1877F2] flex items-center justify-center shadow-md shrink-0">
              {/* Official Facebook SVG Logo */}
              <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {mode === 'register' ? t('signUpWithFacebook', 'Sign up with Facebook') : t('logInWithFacebook', 'Log in with Facebook')}
              </h3>
              <p className="text-xs text-slate-400">
                <span className="font-semibold text-white">Nexora DEX</span>
              </p>
            </div>
          </div>

          {/* Privacy & Permissions notice */}
          <div className="mb-4 p-3 rounded-2xl bg-[#121622] border border-[#1e2433] flex items-start gap-2.5 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5" />
            <div>
              <span className="font-medium text-white">Nexora DEX</span> {t('fbPrivacyNotice', 'will receive your public profile name and email address.')}
            </div>
          </div>

          <form onSubmit={handleSubmitCustom} className="space-y-3.5">
            <div className="text-xs font-semibold text-slate-300">
              {t('enterFacebookDetails', 'Enter your Facebook Account Details')}
            </div>

            {customError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {customError}
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{t('yourName', 'Your Name')}</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Alex Rivera"
                className="w-full h-11 px-3.5 rounded-xl bg-[#12151f] border border-[#232c40] text-base text-white placeholder-slate-500 focus:outline-none focus:border-[#1877F2]"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{t('fbEmailOrPhone', 'Facebook Email or Phone')}</label>
              <input
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="alex.rivera@meta.com"
                className="w-full h-11 px-3.5 rounded-xl bg-[#12151f] border border-[#232c40] text-base text-white placeholder-slate-500 focus:outline-none focus:border-[#1877F2]"
                required
              />
            </div>

            <div className="pt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="h-12 px-4 rounded-xl bg-[#141824] border border-[#232c40] text-sm font-semibold text-slate-300 hover:text-white hover:bg-[#1a2130] transition-all cursor-pointer"
              >
                {t('cancel', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-12 px-4 rounded-xl text-sm font-bold text-white bg-[#1877F2] hover:bg-[#166fe5] shadow-[0_0_15px_rgba(24,119,242,0.35)] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t('authenticating', 'Authenticating...')}</span>
                  </>
                ) : (
                  <>
                    <span className="truncate">{t('continueWithFacebook', 'Continue')}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
