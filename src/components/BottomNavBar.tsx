import React from 'react';
import { useTrading } from '../context/TradingContext';
import { LayoutGrid, CandlestickChart, Calendar, Users, Settings, Briefcase, UserPlus, Lock, LogIn, ShieldAlert } from 'lucide-react';
import { AppView } from '../App';
import { SUPERADMIN_EMAIL } from '../types/user';

interface BottomNavBarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenWallet: () => void;
  onOpenSettings: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentView,
  onNavigate,
  onOpenWallet,
  onOpenSettings,
  onOpenAuth,
}) => {
  const { positions, t, isLoggedIn, currentUser, isAdmin } = useTrading();

  const itemsCount = isAdmin ? 6 : 5;

  return (
    <nav className="fixed bottom-0 md:bottom-3 left-1/2 -translate-x-1/2 w-full max-w-[480px] md:max-w-2xl z-40 bg-[#08090d]/95 backdrop-blur-md border-t md:border border-[#1e293b] md:rounded-2xl md:shadow-[0_12px_40px_rgba(0,0,0,0.65)] px-1.5 md:px-3 pt-1 pb-safe md:pb-1 lg:hidden">
      <div className={`grid ${itemsCount === 6 ? 'grid-cols-6' : 'grid-cols-5'} items-center`}>
        {/* Markets Tab */}
        <button
          onClick={() => onNavigate('markets')}
          className={`flex flex-col items-center justify-center min-h-[54px] md:min-h-[58px] py-1 transition-all relative active:scale-95 ${
            currentView === 'markets' ? 'text-[#00d2ff]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {currentView === 'markets' && (
            <span className="absolute top-0 w-6 md:w-8 h-0.5 bg-[#00d2ff] rounded-full" />
          )}
          <div className="relative">
            <LayoutGrid className="w-5 h-5 mb-1" />
            {!isLoggedIn && (
              <Lock className="w-2.5 h-2.5 text-amber-400 absolute -top-1 -right-1.5" />
            )}
          </div>
          <span className="text-[10px] md:text-[11px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[68px] md:max-w-[110px]">
            {t('markets')}
          </span>
        </button>

        {/* Trade Terminal Tab */}
        <button
          onClick={() => onNavigate('trade')}
          className={`flex flex-col items-center justify-center min-h-[54px] md:min-h-[58px] py-1 transition-all relative active:scale-95 ${
            currentView === 'trade' ? 'text-[#00d2ff]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {currentView === 'trade' && (
            <span className="absolute top-0 w-6 md:w-8 h-0.5 bg-[#00d2ff] rounded-full" />
          )}
          <div className="relative">
            <CandlestickChart className="w-5 h-5 mb-1" />
            {positions.length > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#00d2ff] text-black text-[9px] font-extrabold flex items-center justify-center">
                {positions.length}
              </span>
            )}
          </div>
          <span className="text-[10px] md:text-[11px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[68px] md:max-w-[110px]">
            {t('trade')}
          </span>
        </button>

        {/* Copytrading Tab */}
        <button
          onClick={() => onNavigate('copytrading')}
          className={`flex flex-col items-center justify-center min-h-[54px] md:min-h-[58px] py-1 transition-all relative active:scale-95 ${
            currentView === 'copytrading' ? 'text-[#00d2ff]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {currentView === 'copytrading' && (
            <span className="absolute top-0 w-6 md:w-8 h-0.5 bg-[#00d2ff] rounded-full" />
          )}
          <div className="relative">
            <Users className="w-5 h-5 mb-1" />
            {!isLoggedIn && (
              <Lock className="w-2.5 h-2.5 text-amber-400 absolute -top-1 -right-1.5" />
            )}
          </div>
          <span className="text-[10px] md:text-[11px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[68px] md:max-w-[110px]">
            {t('copytrading')}
          </span>
        </button>

        {/* Profit Calendar Tab */}
        <button
          onClick={() => onNavigate('calendar')}
          className={`flex flex-col items-center justify-center min-h-[54px] md:min-h-[58px] py-1 transition-all relative active:scale-95 ${
            currentView === 'calendar' ? 'text-[#00d2ff]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {currentView === 'calendar' && (
            <span className="absolute top-0 w-6 md:w-8 h-0.5 bg-[#00d2ff] rounded-full" />
          )}
          <div className="relative">
            <Calendar className="w-5 h-5 mb-1" />
            {!isLoggedIn && (
              <Lock className="w-2.5 h-2.5 text-amber-400 absolute -top-1 -right-1.5" />
            )}
          </div>
          <span className="text-[10px] md:text-[11px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[68px] md:max-w-[110px]">
            {t('calendar')}
          </span>
        </button>

        {/* Portfolio Tab */}
        <button
          onClick={() => onNavigate('portfolio')}
          className={`flex flex-col items-center justify-center min-h-[54px] md:min-h-[58px] py-1 transition-all relative active:scale-95 ${
            currentView === 'portfolio' ? 'text-[#00d2ff]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {currentView === 'portfolio' && (
            <span className="absolute top-0 w-6 md:w-8 h-0.5 bg-[#00d2ff] rounded-full" />
          )}
          <div className="relative">
            <Briefcase className="w-5 h-5 mb-1" />
            {!isLoggedIn && (
              <Lock className="w-2.5 h-2.5 text-amber-400 absolute -top-1 -right-1.5" />
            )}
          </div>
          <span className="text-[10px] md:text-[11px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[68px] md:max-w-[110px]">
            {t('portfolio', 'Portfolio')}
          </span>
        </button>

        {/* Admin Tab (Exclusive to SuperAdmins) */}
        {isAdmin && (
          <button
            onClick={() => onNavigate('admin')}
            className={`flex flex-col items-center justify-center min-h-[54px] md:min-h-[58px] py-1 transition-all relative active:scale-95 ${
              currentView === 'admin' ? 'text-amber-400 font-bold' : 'text-amber-400/80 hover:text-amber-300'
            }`}
          >
            {currentView === 'admin' && (
              <span className="absolute top-0 w-6 md:w-8 h-0.5 bg-amber-400 rounded-full" />
            )}
            <ShieldAlert className="w-5 h-5 mb-1 text-amber-400" />
            <span className="text-[10px] md:text-[11px] font-bold tracking-tight whitespace-nowrap truncate max-w-[68px] md:max-w-[110px]">
              {t('admin')}
            </span>
          </button>
        )}
      </div>
    </nav>
  );
};
