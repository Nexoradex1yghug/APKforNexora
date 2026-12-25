import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { PrivyWalletModal } from './PrivyWalletModal';
import { AuthModal } from './AuthModal';
import { PWAInstallButton } from './PWAInstallButton';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import {
  Wallet,
  Bell,
  Activity,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  ExternalLink,
  Calendar,
  Settings,
  Users,
  Briefcase,
  User,
  UserPlus,
  LogIn,
  LogOut,
  ChevronDown,
  Sparkles,
  Shield,
  ShieldAlert,
  CreditCard,
  Zap,
  RefreshCw,
  Lock,
  Sun,
  Moon,
} from 'lucide-react';
import { AppView } from '../App';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenSettings?: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onOpenSettings,
  onOpenAuth,
}) => {
  const {
    isConnected,
    walletBalance,
    totalPortfolioValue,
    walletAddress,
    notifications,
    dismissNotification,
    t,
    language,
    currentUser,
    isLoggedIn,
    logoutUser,
    tradingMode,
    setTradingMode,
    toggleTradingMode,
    theme,
    setTheme,
    hideFlag,
    isAdmin,
  } = useTrading();

  const [showWalletModal, setShowWalletModal] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
  const [localAuthModal, setLocalAuthModal] = useState<'register' | 'login' | null>(null);

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  const handleOpenAuth = (mode: 'register' | 'login') => {
    setShowUserMenu(false);
    if (onOpenAuth) {
      onOpenAuth(mode);
    } else {
      setLocalAuthModal(mode);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#050608]/95 backdrop-blur-md border-b border-[#1e293b]/80 px-2.5 sm:px-3 md:px-5 lg:px-6 pt-safe transition-all">
      <div className="h-14 md:h-16 flex items-center justify-between gap-2 md:gap-4">
        {/* Brand Zone */}
        <button
          onClick={() => onNavigate('auth')}
          className="flex items-center gap-1.5 md:gap-2 cursor-pointer group select-none shrink-0 min-h-[40px]"
          title="Nexora — Return to Overview & FAQ"
        >
          <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-xl overflow-hidden bg-[#05080f] border border-[#38bdf8]/40 shadow-[0_0_12px_rgba(56,189,248,0.2)] shrink-0">
            <img
              src="/assets/aistudio/signal-2026-11-19-06-44-03-203_d369e7fa.jpg"
              alt="Nexora DEX"
              className="w-full h-full object-cover scale-110"
            />
          </div>
          <span className="text-xs sm:text-sm md:text-base font-extrabold tracking-tight text-white font-sans whitespace-nowrap">
            NEXORA <span className="hidden min-[390px]:inline text-[#00d2ff]">DEX</span>
          </span>
        </button>

        {/* Tablet Landscape & Desktop Navigation Links */}
        {isLoggedIn && (
          <nav className="hidden lg:flex items-center gap-1 bg-[#0b0e16] border border-[#1e293b]/80 p-1 rounded-xl">
            {([
              { id: 'markets', label: t('markets'), icon: Activity },
              { id: 'trade', label: t('trade'), icon: Zap },
              { id: 'copytrading', label: t('copytrading'), icon: Users },
              { id: 'calendar', label: t('calendar'), icon: Calendar },
              { id: 'portfolio', label: t('portfolio', 'Portfolio'), icon: Briefcase },
            ] as const).map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`h-9 px-3 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#1a2132] text-[#00d2ff] shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-[#121724]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className={`h-9 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  currentView === 'admin'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-amber-400/80 hover:text-amber-300 hover:bg-amber-500/10'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>{t('admin')}</span>
              </button>
            )}
          </nav>
        )}

        {/* Right Action Zone */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Admin quick button if SuperAdmin */}
          {isAdmin && (
            <button
              onClick={() => onNavigate('admin')}
              className={`w-8 h-8 min-[390px]:w-9 min-[390px]:h-9 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                currentView === 'admin'
                  ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-black shadow-md shadow-amber-400/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
              }`}
              title="SuperAdmin Panel"
              aria-label="SuperAdmin Panel"
            >
              <ShieldAlert className="w-4 h-4" />
            </button>
          )}

          {/* Separate Live & Demo Mode Buttons */}
          <div className="flex items-center p-0.5 rounded-xl bg-[#0e111a] border border-[#1e293b] shrink-0">
            <button
              type="button"
              onClick={() => setTradingMode('live')}
              className={`h-8 px-2 rounded-[9px] text-[10px] sm:text-[11px] font-extrabold transition-all flex items-center justify-center whitespace-nowrap active:scale-95 cursor-pointer ${
                tradingMode === 'live'
                  ? 'bg-blue-500 text-white shadow-[0_0_10px_rgba(59,130,246,0.35)]'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Switch to Live Trading"
            >
              {t('liveUpper', 'LIVE')}
            </button>
            <button
              type="button"
              onClick={() => {
                setTradingMode('demo');
                onNavigate('trade');
              }}
              className={`h-8 px-2 rounded-[9px] text-[10px] sm:text-[11px] font-extrabold transition-all flex items-center justify-center whitespace-nowrap active:scale-95 cursor-pointer ${
                tradingMode === 'demo'
                  ? 'bg-[#00d2ff] text-black shadow-[0_0_10px_rgba(0,210,255,0.4)]'
                  : 'text-slate-300 hover:text-[#00d2ff]'
              }`}
              title="Switch to Demo 50x Trading"
            >
              {t('demoUpper', 'DEMO')}
            </button>
          </div>

          {/* Balance / Auth Pill */}
          {isLoggedIn ? (
            <button
              onClick={() => setShowWalletModal(true)}
              className={`h-9 px-2 rounded-xl bg-[#0e111a] hover:bg-[#151a28] flex items-center gap-1 text-[11px] sm:text-xs font-mono border transition-all active:scale-95 shrink-0 ${
                tradingMode === 'demo'
                  ? 'border-[#00d2ff]/50'
                  : 'border-[#1e293b]'
              }`}
              title="Manage Wallet & Deposit"
            >
              <Wallet className={`w-3.5 h-3.5 shrink-0 ${tradingMode === 'demo' ? 'text-[#00d2ff]' : 'text-blue-400'}`} />
              <span className="font-bold tabular-nums text-white whitespace-nowrap">
                ${totalPortfolioValue >= 100000
                  ? `${(totalPortfolioValue / 1000).toFixed(1)}k`
                  : totalPortfolioValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </button>
          ) : (
            <button
              onClick={() => handleOpenAuth('login')}
              className="h-9 px-2.5 rounded-xl bg-gradient-to-r from-[#00d2ff] to-[#0099ff] text-black font-extrabold text-xs flex items-center gap-1 whitespace-nowrap shrink-0 active:scale-95"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t('signIn')}</span>
            </button>
          )}

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(false);
                setShowNotifications(!showNotifications);
              }}
              className="w-8 h-8 min-[390px]:w-9 min-[390px]:h-9 rounded-xl bg-[#0e111a] hover:bg-[#151a28] border border-[#1e293b] text-slate-300 hover:text-white flex items-center justify-center transition-all relative"
              title={t('notifications')}
              aria-label={t('notifications')}
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#00d2ff] rounded-full shadow-[0_0_6px_#00d2ff]" />
              )}
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/40"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="fixed inset-x-3 md:inset-x-auto md:right-6 top-16 md:w-96 max-w-[416px] md:max-w-none mx-auto bg-[#0c0e15] border border-[#1e293b] rounded-2xl shadow-2xl p-3.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#1e293b]/60 mb-2.5">
                    <span className="text-xs font-bold text-white">{t('liveActivityFills')}</span>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="w-8 h-8 rounded-lg bg-[#141620] flex items-center justify-center text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">No recent notifications</p>
                  ) : (
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#1e293b]/30 space-y-2">
                      {notifications.map(n => (
                        <div key={n.id} className="pt-2 first:pt-0 flex items-start justify-between gap-2 text-xs">
                          <div className="flex items-start gap-2">
                            {n.type === 'success' ? (
                              <CheckCircle className="w-4 h-4 text-[#00d2ff] shrink-0 mt-0.5" />
                            ) : n.type === 'warning' ? (
                              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            ) : (
                              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <div className="font-semibold text-white">{n.title}</div>
                              <div className="text-[11px] text-slate-400">{n.message}</div>
                            </div>
                          </div>
                          <button
                            onClick={() => dismissNotification(n.id)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Settings Trigger */}
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="h-8 min-[390px]:h-9 px-2 min-[390px]:px-2.5 rounded-xl bg-[#0e111a] hover:bg-[#151a28] border border-[#1e293b] text-slate-300 hover:text-white flex items-center gap-1 transition-all shrink-0"
              title={t('settings')}
              aria-label={t('settings')}
            >
              {!hideFlag && <span className="hidden min-[390px]:inline text-xs leading-none select-none">{currentLangObj.flag}</span>}
              <Settings className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Privy Wallet Modal */}
      {showWalletModal && (
        <PrivyWalletModal onClose={() => setShowWalletModal(false)} />
      )}

      {/* Local Auth Modal */}
      {localAuthModal && (
        <AuthModal
          initialMode={localAuthModal}
          onClose={() => setLocalAuthModal(null)}
        />
      )}
    </header>
  );
};
