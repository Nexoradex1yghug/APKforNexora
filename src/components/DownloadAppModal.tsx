import React, { useEffect, useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  X,
  Smartphone,
  Share,
  PlusSquare,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Download,
  Copy,
  Check,
  Compass,
} from 'lucide-react';

interface DownloadAppModalProps {
  onClose: () => void;
}

export const DownloadAppModal: React.FC<DownloadAppModalProps> = ({ onClose }) => {
  const { t } = useTrading();
  const { isInstallable, isInstalled, isAndroid, install } = usePWAInstall();
  const [activePlatform, setActivePlatform] = useState<'ios' | 'android'>('ios');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [installingNative, setInstallingNative] = useState(false);

  useEffect(() => {
    if (isAndroid) {
      setActivePlatform('android');
    } else {
      setActivePlatform('ios');
    }
  }, [isAndroid]);

  const handleCopySafariLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // Fallback ignored in restricted contexts
    }
  };

  const handleNativeInstall = async () => {
    setInstallingNative(true);
    try {
      await install();
    } finally {
      setInstallingNative(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] md:max-w-lg bg-[#090d16] border-t border-x md:border border-[#22304a] rounded-t-3xl md:rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.75)] p-5 pb-safe md:pb-5 font-sans flex flex-col max-h-[92dvh] overflow-y-auto animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-slate-700 mx-auto mb-3 shrink-0 md:hidden" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl text-slate-400 hover:text-white bg-[#131d2f] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2 mb-5 pt-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#0e1726] border border-[#1f2c44] text-xs font-mono text-[#7dd3fc]">
            <Compass className="w-3.5 h-3.5" />
            <span>{t('nexoraMobileTerminal', 'Safari & Home Screen Web App')}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {t('addToHomeScreenTitle', 'Add Nexora DEX to Home Screen')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
            No App Store or APK download needed — install directly from your browser with full-screen display and instant launch.
          </p>
        </div>

        {/* Standalone Active Status Banner */}
        {isInstalled && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Nexora DEX is already running in standalone Home Screen app mode.</span>
          </div>
        )}

        {/* Platform Selector Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#060910] border border-[#1a2438] rounded-xl mb-5">
          <button
            type="button"
            onClick={() => setActivePlatform('ios')}
            className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
              activePlatform === 'ios'
                ? 'bg-[#7dd3fc] text-[#04131d] border-[#bae6fd] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-[#101827]'
            }`}
          >
            <span>iPhone / iPad (Safari)</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePlatform('android')}
            className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
              activePlatform === 'android'
                ? 'bg-[#7dd3fc] text-[#04131d] border-[#bae6fd] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-[#101827]'
            }`}
          >
            <span>Android / Chrome</span>
          </button>
        </div>

        {/* Platform Instructions */}
        {activePlatform === 'ios' ? (
          <div className="space-y-4">
            <div className="bg-[#0c121e] border border-[#1d2a42] rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#7dd3fc]" />
                  <span>{t('iosOption1Title', 'Add via Safari (iOS & iPadOS)')}</span>
                </span>
                <span className="text-[10px] font-mono text-[#7dd3fc] bg-[#7dd3fc]/10 border border-[#7dd3fc]/30 px-2 py-0.5 rounded">
                  PWA Ready
                </span>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-md bg-[#132033] border border-[#7dd3fc]/35 text-[#7dd3fc] font-mono font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <p className="leading-relaxed">
                    Open this link in <strong className="text-white">Safari</strong> on your iPhone or iPad (Apple restricts Home Screen installs inside third-party in-app browsers).
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-md bg-[#132033] border border-[#7dd3fc]/35 text-[#7dd3fc] font-mono font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <p className="leading-relaxed flex items-center flex-wrap gap-1.5">
                    <span>Tap the</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#141f31] border border-[#283956] text-[#bae6fd] font-semibold">
                      <Share className="w-3 h-3" />
                      Share
                    </span>
                    <span>icon in the Safari toolbar.</span>
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-md bg-[#132033] border border-[#7dd3fc]/35 text-[#7dd3fc] font-mono font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <p className="leading-relaxed flex items-center flex-wrap gap-1.5">
                    <span>Scroll down and tap</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#141f31] border border-[#283956] text-[#bae6fd] font-semibold">
                      <PlusSquare className="w-3 h-3" />
                      Add to Home Screen
                    </span>
                    <span>then tap <strong className="text-white">Add</strong>.</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Copy URL Helper for Safari */}
            <div className="bg-[#0c121e] border border-[#1d2a42] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-white">Not in Safari yet?</div>
                <div className="text-[11px] text-slate-400">
                  Copy this link and paste it into Safari to add Nexora DEX to your Home Screen.
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopySafariLink}
                className="px-3.5 py-2 rounded-xl bg-[#7dd3fc] hover:bg-[#bae6fd] text-[#04131d] font-bold text-xs border border-[#bae6fd] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link for Safari</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {isInstallable && (
              <div className="bg-[#0d192b] border border-[#7dd3fc]/40 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#7dd3fc]" />
                  <span>Direct Browser Install Ready</span>
                </div>
                <p className="text-xs text-slate-300">
                  Install Nexora DEX directly to your home screen or app drawer with zero APK files required.
                </p>
                <button
                  type="button"
                  onClick={handleNativeInstall}
                  disabled={installingNative}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#7dd3fc] hover:bg-[#bae6fd] text-[#04131d] font-extrabold text-xs border border-[#bae6fd] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  <span>{installingNative ? 'Installing...' : 'Install Nexora DEX App'}</span>
                </button>
              </div>
            )}

            <div className="bg-[#0c121e] border border-[#1d2a42] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#7dd3fc]" />
                  <span>Direct Android APK (Android Only)</span>
                </span>
                <span className="text-[10px] font-mono text-[#7dd3fc] bg-[#7dd3fc]/10 border border-[#7dd3fc]/30 px-2 py-0.5 rounded">
                  v2.8.4
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Download the Android APK package directly to your Android phone or tablet.
              </p>
              <a
                href={
                  (import.meta.env.VITE_ANDROID_APK_URL as string | undefined)?.trim() ||
                  '/downloads/nexora-dex-v2.8.4-android.apk'
                }
                download="nexora-dex-v2.8.4-android.apk"
                className="w-full py-2.5 px-4 rounded-xl bg-[#7dd3fc] hover:bg-[#bae6fd] text-[#04131d] font-extrabold text-xs border border-[#bae6fd] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Nexora Android APK</span>
              </a>
            </div>

            <div className="bg-[#0c121e] border border-[#1d2a42] rounded-xl p-4 space-y-3">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <PlusSquare className="w-4 h-4 text-[#7dd3fc]" />
                <span>{t('androidOption1Title', 'Chrome / Edge Install Steps')}</span>
              </span>
              <ol className="space-y-2 text-xs text-slate-300 list-decimal pl-4">
                <li>{t('androidStep1', 'Open this page in Chrome on your Android device or desktop.')}</li>
                <li>{t('androidStep2', 'Tap the browser menu (⋮) in the top-right corner.')}</li>
                <li>{t('androidStep3', 'Tap "Install App" or "Add to Home Screen".')}</li>
                <li>{t('androidStep4', 'Launch Nexora DEX full-screen right from your home screen.')}</li>
              </ol>
            </div>
          </div>
        )}

        {/* Feature Highlights */}
        <div className="mt-5 pt-4 border-t border-[#182235] grid grid-cols-2 gap-3 text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#7dd3fc]" />
            <span>{t('selfCustodial100', '100% Self-Custodial')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#7dd3fc]" />
            <span>{t('zeroGasEngine', 'Full-Screen Web App')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
