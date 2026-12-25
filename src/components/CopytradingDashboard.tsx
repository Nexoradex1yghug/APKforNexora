import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { MasterTrader } from '../data/copytradingData';
import { Identicon } from './Identicon';
import { SparklineChart } from './SparklineChart';
import { LeaderDetailsView } from './LeaderDetailsView';
import {
  Star,
  Search,
  SlidersHorizontal,
  X,
  Check,
  TrendingUp,
  Shield,
  Zap,
  Info,
  DollarSign,
  AlertCircle,
  Clock,
  ChevronDown,
} from 'lucide-react';

interface CopytradingDashboardProps {
  onTradeMarket?: (marketId: string) => void;
}

export const CopytradingDashboard: React.FC<CopytradingDashboardProps> = ({ onTradeMarket }) => {
  const {
    masterTraders,
    copyTraderById,
    stopCopyingTrader,
    copiedTraders,
    availableBalance,
    t,
  } = useTrading();

  // Selected leader to view details (matching Screenshot 2)
  const [selectedLeader, setSelectedLeader] = useState<MasterTrader | null>(null);

  // Tab: 'all' vs 'favorites'
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [favorites, setFavorites] = useState<string[]>(['0xd839...7255', '0x6859...7e1e']);

  // Copy trading enabled state
  const [copyTradingEnabled, setCopyTradingEnabled] = useState<boolean>(true);
  const [enabledToast, setEnabledToast] = useState<string | null>(null);

  // Search & Filter state
  const [showSearchBar, setShowSearchBar] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFilterMenu, setShowFilterMenu] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'pnl' | 'winrate' | 'aum' | 'drawdown'>('pnl');

  // Copy modal state
  const [modalTrader, setModalTrader] = useState<MasterTrader | null>(null);
  const [copyMargin, setCopyMargin] = useState<number>(500);
  const [copySlPercent, setCopySlPercent] = useState<number>(15);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleEnableToggle = () => {
    setCopyTradingEnabled(prev => !prev);
    setEnabledToast(!copyTradingEnabled ? 'Copy Trading activated on Hyperliquid L1' : 'Copy Trading paused');
    setTimeout(() => setEnabledToast(null), 3000);
  };

  const handleOpenCopyModal = (trader: MasterTrader, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setModalTrader(trader);
    setCopyStatus(null);
  };

  const handleConfirmCopy = () => {
    if (!modalTrader) return;
    const res = copyTraderById(modalTrader.id, copyMargin, copySlPercent);
    if (res.success) {
      setCopyStatus(`Successfully copied ${modalTrader.name}! Trades will mirror automatically.`);
      setTimeout(() => {
        setModalTrader(null);
        setCopyStatus(null);
      }, 1500);
    } else {
      setCopyStatus(res.error || 'Failed to copy trader.');
    }
  };

  // Filter & sort
  const filteredTraders = masterTraders
    .filter(t => {
      if (activeTab === 'favorites' && !favorites.includes(t.id)) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.address.toLowerCase().includes(q) ||
        t.shortAddress.toLowerCase().includes(q) ||
        t.bias.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'pnl') return b.lead30dPnlPercent - a.lead30dPnlPercent;
      if (sortBy === 'winrate') return b.winRate30d - a.winRate30d;
      if (sortBy === 'aum') return b.aum - a.aum;
      if (sortBy === 'drawdown') return a.maxDrawdown30d - b.maxDrawdown30d;
      return 0;
    });

  // If a leader is selected, render LeaderDetailsView
  if (selectedLeader) {
    return (
      <LeaderDetailsView
        trader={selectedLeader}
        onBack={() => setSelectedLeader(null)}
        onCopyTrader={(trader) => handleOpenCopyModal(trader)}
      />
    );
  }

  return (
    <div className="w-full flex flex-col gap-4 text-white font-sans animate-in fade-in duration-200">
      {/* Toast Notification */}
      {enabledToast && (
        <div className="fixed top-16 md:top-20 left-1/2 -translate-x-1/2 z-50 max-w-[400px] md:max-w-md w-[calc(100%-24px)] bg-[#00d2ff] text-black font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2">
          <Zap className="w-4 h-4 fill-black shrink-0" />
          <span>{enabledToast}</span>
        </div>
      )}

      {/* Top Mobile Header Section */}
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {t('copytrading')}
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#1e293b]/70 text-slate-300 border border-[#334155]/60 uppercase">
              {t('beta')}
            </span>
          </div>

          <button
            type="button"
            onClick={handleEnableToggle}
            className={`min-h-[38px] px-3.5 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0 ${
              copyTradingEnabled
                ? 'bg-[#e2e8f0] text-black hover:bg-white active:scale-95'
                : 'bg-[#1e293b] text-slate-300 hover:bg-[#334155]'
            }`}
          >
            {copyTradingEnabled ? t('enableCopyTrading') : 'Paused'}
          </button>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          {t('copyTradingSubtitle')}
        </p>
      </div>

      {/* Navigation Sub-Bar + Search + Filters */}
      <div className="flex flex-col gap-2.5 border-b border-[#1b202e] pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-5 text-sm font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`min-h-[36px] relative pb-1.5 transition-colors cursor-pointer ${
                activeTab === 'all' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t('allLeaders')}</span>
              {activeTab === 'all' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#7dd3fc] rounded-full" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('favorites')}
              className={`min-h-[36px] relative pb-1.5 transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'favorites' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t('myFavorites')}</span>
              {favorites.length > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#1b2230] text-slate-300 font-mono">
                  {favorites.length}
                </span>
              )}
              {activeTab === 'favorites' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#7dd3fc] rounded-full" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowSearchBar(prev => !prev)}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                showSearchBar || searchQuery
                  ? 'bg-[#7dd3fc]/15 border-[#7dd3fc]/50 text-[#7dd3fc]'
                  : 'bg-[#0d1017] border-[#1e2536] text-slate-300 hover:text-white'
              }`}
              title={t('searchTradersPlaceholder')}
            >
              <Search className="w-4 h-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowFilterMenu(prev => !prev)}
                className="min-h-[40px] px-3 rounded-xl bg-[#0d1017] border border-[#1e2536] text-slate-300 hover:text-white flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{t('filters')}</span>
              </button>

              {showFilterMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-[#0c0f17] border border-[#232a3b] rounded-2xl shadow-2xl p-2 z-30 text-xs font-mono">
                  <span className="text-[10px] text-slate-500 uppercase px-2.5 py-1 block">{t('sortLeadersBy')}</span>
                  {[
                    { id: 'pnl', label: t('pnl30d') },
                    { id: 'winrate', label: t('winRate') },
                    { id: 'aum', label: t('aum') },
                    { id: 'drawdown', label: t('lowestDrawdown') },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => { setSortBy(opt.id as typeof sortBy); setShowFilterMenu(false); }}
                      className={`w-full text-left px-2.5 py-2.5 rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                        sortBy === opt.id ? 'bg-[#182030] text-[#00d2ff]' : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {showSearchBar && (
          <div className="flex items-center bg-[#0c0f16] border border-[#232a3b] rounded-xl px-3 h-11 gap-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchTradersPlaceholder')}
              className="bg-transparent text-white text-base focus:outline-none flex-1 font-mono"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Responsive Leader Cards Grid */}
      {filteredTraders.length === 0 ? (
        <div className="p-10 text-center bg-[#090b10] border border-[#1b202e] rounded-2xl flex flex-col items-center justify-center gap-3">
          <Info className="w-8 h-8 text-slate-500" />
          <h3 className="text-base font-bold text-white">{t('noLeadersFound')}</h3>
          <button
            type="button"
            onClick={() => { setActiveTab('all'); setSearchQuery(''); }}
            className="min-h-[40px] px-5 rounded-xl bg-[#1e293b] text-white text-xs font-semibold hover:bg-[#334155] cursor-pointer"
          >
            {t('resetFilters')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredTraders.map((trader) => {
            const isFav = favorites.includes(trader.id);
            const isCopied = copiedTraders.some(c => c.traderId === trader.id);

            return (
              <div
                key={trader.id}
                onClick={() => setSelectedLeader(trader)}
                className="bg-[#0b0d13] hover:bg-[#0e111a] border border-[#181d2a] rounded-2xl p-4 flex flex-col justify-between transition-all cursor-pointer shadow-lg active:scale-[0.99]"
              >
                {/* Card Top: Identicon + Name + Star + Copy */}
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Identicon seed={trader.address || trader.name} size={40} />
                    <div className="flex flex-col min-w-0">
                      <span className="font-mono font-bold text-sm text-white truncate">
                        {trader.name}
                      </span>
                      <span className="text-[11px] text-slate-500 font-mono truncate">
                        {trader.shortAddress || trader.name}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(trader.id, e)}
                      className="w-10 h-10 rounded-xl hover:bg-white/5 flex items-center justify-center transition-colors text-slate-500 hover:text-amber-400 cursor-pointer"
                      title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleOpenCopyModal(trader, e)}
                      className={`min-h-[38px] px-4 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-500 text-black'
                          : 'bg-[#e2e8f0] text-black hover:bg-white active:scale-95'
                      }`}
                    >
                      {isCopied ? t('copiedBadge') : t('copy')}
                    </button>
                  </div>
                </div>

                {/* Card Middle: 30D PnL + Sparkline */}
                <div className="flex items-center justify-between gap-2 py-3">
                  <div className="flex flex-col">
                    <span className="text-[11px] text-slate-500 font-sans">{t('leadTrader30dPnl')}</span>
                    <div className="text-2xl font-extrabold text-[#00d2ff] tracking-tight font-mono tabular-nums mt-0.5">
                      {trader.lead30dPnlPercent >= 0 ? '+' : ''}
                      {trader.lead30dPnlPercent.toFixed(2)}%
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono mt-0.5">
                      <span className="text-slate-300 tabular-nums font-semibold">
                        {trader.lead30dPnlAmount >= 0 ? '+' : '-'}${Math.abs(trader.lead30dPnlAmount).toLocaleString()}
                      </span>
                      <span
                        className={`text-[11px] ${
                          trader.bias.toLowerCase().includes('bearish')
                            ? 'text-[#f87171]'
                            : trader.bias.toLowerCase().includes('bullish')
                            ? 'text-emerald-400'
                            : 'text-slate-400'
                        }`}
                      >
                        · {trader.bias}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <SparklineChart data={trader.sparkline} width={118} height={44} />
                  </div>
                </div>

                {/* Compact 2-Col Metrics Strip */}
                <div className="border-t border-[#161a26] pt-2.5 grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('aum')}</span>
                    <span className="text-slate-200 tabular-nums font-medium">{trader.aumFormatted}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('winRate30d')}</span>
                    <span className="text-slate-200 tabular-nums font-medium">{trader.winRate30d.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('volume30d')}</span>
                    <span className="text-slate-200 tabular-nums font-medium">{trader.volume30d}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Max DD</span>
                    <span className="text-slate-200 tabular-nums font-medium">{trader.maxDrawdown30d.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Copy Modal */}
      {modalTrader && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setModalTrader(null)}
        >
          <div
            className="relative w-full max-w-[440px] md:max-w-lg bg-[#0a0d14] border-t border-x md:border border-[#212631] rounded-t-3xl md:rounded-3xl shadow-2xl p-5 pb-safe md:pb-5 max-h-[90dvh] overflow-y-auto font-sans"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-700 mx-auto mb-3 md:hidden" />
            <button
              type="button"
              onClick={() => setModalTrader(null)}
              className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <Identicon seed={modalTrader.address || modalTrader.name} size={44} />
              <div className="flex flex-col">
                <h3 className="text-base font-extrabold text-white font-mono">
                  {t('copy')} {modalTrader.name}
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  {t('roi30d')}: +{modalTrader.lead30dPnlPercent}% · {t('winRate')}: {modalTrader.winRate30d}%
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-4 mt-5">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{t('allocationMarginUsdc')}</span>
                  <span className="text-slate-500 font-mono">${availableBalance.toLocaleString()}</span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-slate-500 font-mono text-sm">$</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={copyMargin}
                    onChange={(e) => setCopyMargin(parseFloat(e.target.value) || 0)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl pl-8 pr-3 text-white font-mono text-base focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{t('copyStopLossDrawdown')}</span>
                  <span className="text-slate-400 font-mono">{copySlPercent}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={copySlPercent}
                  onChange={(e) => setCopySlPercent(parseInt(e.target.value))}
                  className="w-full accent-[#00d2ff] h-8 cursor-pointer"
                />
              </div>

              {copyStatus && (
                <div className="p-3 rounded-xl bg-[#00d2ff]/10 border border-[#00d2ff]/30 text-[#00d2ff] text-xs font-mono">
                  {copyStatus}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalTrader(null)}
                  className="h-12 rounded-xl bg-[#151924] hover:bg-[#1f2536] text-slate-300 font-semibold text-xs cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCopy}
                  className="h-12 rounded-xl bg-[#e2e8f0] hover:bg-white text-black font-extrabold text-xs shadow-lg active:scale-95 transition-all cursor-pointer"
                >
                  {t('confirmCopy')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
