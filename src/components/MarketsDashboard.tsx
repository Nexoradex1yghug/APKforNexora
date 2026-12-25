import React, { useState, useMemo } from 'react';
import { Market, MarketCategory } from '../types/market';
import { useTrading } from '../context/TradingContext';
import { formatPrice, formatCompactUsd } from '../utils/tradingMath';
import { Search, Star, TrendingUp, TrendingDown, Flame, Zap, ArrowUpRight, ArrowDownRight, Layers, BarChart2, Calendar, Users, Briefcase, UserPlus } from 'lucide-react';
import { CryptoLogo } from './CryptoLogo';

interface MarketsDashboardProps {
  onSelectMarket: (market: Market) => void;
  onOpenCalendar?: () => void;
  onOpenCopytrading?: () => void;
  onOpenPortfolio?: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

type MetricFilter = 'all' | 'gainers' | 'losers' | 'volume' | 'favorites';

export const MarketsDashboard: React.FC<MarketsDashboardProps> = ({
  onSelectMarket,
  onOpenCalendar,
  onOpenCopytrading,
  onOpenPortfolio,
  onOpenAuth,
}) => {
  const { markets, lastPriceFlash, favorites, toggleFavorite, currentUser, isLoggedIn, t, tradingMode, setTradingMode } = useTrading();
  
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<MarketCategory | 'all'>('all');
  const [metricFilter, setMetricFilter] = useState<MetricFilter>('all');
  const [sortBy, setSortBy] = useState<'volume' | 'change' | 'price'>('volume');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Summary Metrics
  const totalVolume = useMemo(() => {
    return markets.reduce((sum, m) => sum + m.volume24h, 0);
  }, [markets]);

  const topGainer = useMemo(() => {
    return [...markets].sort((a, b) => b.change24h - a.change24h)[0];
  }, [markets]);

  const topVolume = useMemo(() => {
    return [...markets].sort((a, b) => b.volume24h - a.volume24h)[0];
  }, [markets]);

  // Filtered and Sorted Markets
  const filteredMarkets = useMemo(() => {
    return markets.filter(market => {
      // Category match
      if (selectedCategory !== 'all' && market.category !== selectedCategory) {
        return false;
      }
      
      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesSymbol = market.symbol.toLowerCase().includes(q);
        const matchesName = market.name.toLowerCase().includes(q);
        const matchesBase = market.baseAsset.toLowerCase().includes(q);
        if (!matchesSymbol && !matchesName && !matchesBase) return false;
      }

      // Metric Filter
      if (metricFilter === 'favorites' && !favorites.includes(market.id)) {
        return false;
      }
      if (metricFilter === 'gainers' && market.change24h <= 0) {
        return false;
      }
      if (metricFilter === 'losers' && market.change24h >= 0) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      let valA = 0;
      let valB = 0;

      if (sortBy === 'volume') {
        valA = a.volume24h;
        valB = b.volume24h;
      } else if (sortBy === 'change') {
        valA = a.change24h;
        valB = b.change24h;
      } else if (sortBy === 'price') {
        valA = a.price;
        valB = b.price;
      }

      return sortOrder === 'desc' ? valB - valA : valA - valB;
    });
  }, [markets, selectedCategory, searchQuery, metricFilter, favorites, sortBy, sortOrder]);

  // Featured Hot Assets Cards
  const hotAssets = useMemo(() => {
    return markets.filter(m => m.isHot).slice(0, 4);
  }, [markets]);

  const handleSort = (type: 'volume' | 'change' | 'price') => {
    if (sortBy === type) {
      setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(type);
      setSortOrder('desc');
    }
  };

  return (
    <div className="flex flex-col gap-3.5 w-full">
      {/* Top KPI Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
        {/* Total Volume */}
        <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-3 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span className="truncate">{t('dexVolume24h')}</span>
            <BarChart2 className="w-3.5 h-3.5 text-[#00d2ff] shrink-0" />
          </div>
          <div className="text-lg font-extrabold font-mono text-white tabular-nums">
            {formatCompactUsd(totalVolume)}
          </div>
          <div className="text-[10px] text-slate-500 font-sans mt-0.5">
            {markets.length} {t('markets')}
          </div>
        </div>

        {/* Top Volume Asset */}
        {topVolume && (
          <button
            onClick={() => onSelectMarket(topVolume)}
            className="bg-[#0a0c10] border border-[#1e293b]/70 hover:border-[#00d2ff]/40 rounded-2xl p-3 shadow-lg text-left transition-all flex flex-col justify-between active:scale-[0.98]"
          >
            <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1 w-full">
              <span className="flex items-center gap-1 truncate">
                <Flame className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{t('topVolume')}</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between w-full gap-1">
              <span className="font-extrabold text-white text-sm font-mono truncate">{topVolume.symbol}</span>
              <span className="font-mono text-[11px] text-slate-300 shrink-0">{formatCompactUsd(topVolume.volume24h)}</span>
            </div>
            <div className="text-[11px] font-mono text-[#00d2ff] mt-0.5 font-semibold truncate w-full">
              {formatPrice(topVolume.price, topVolume.precision)}
            </div>
          </button>
        )}

        {/* Top Gainer Asset */}
        {topGainer && (
          <button
            onClick={() => onSelectMarket(topGainer)}
            className="bg-[#0a0c10] border border-[#1e293b]/70 hover:border-[#00d2ff]/40 rounded-2xl p-3 shadow-lg text-left transition-all flex flex-col justify-between active:scale-[0.98]"
          >
            <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1 w-full">
              <span className="flex items-center gap-1 truncate">
                <TrendingUp className="w-3 h-3 text-[#00d2ff] shrink-0" />
                <span className="truncate">{t('topGainer')}</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between w-full gap-1">
              <span className="font-extrabold text-white text-sm font-mono truncate">{topGainer.symbol}</span>
              <span className="font-mono text-xs font-bold text-[#00d2ff] shrink-0">+{topGainer.change24h}%</span>
            </div>
            <div className="text-[11px] font-mono text-slate-300 mt-0.5 truncate w-full">
              {formatPrice(topGainer.price, topGainer.precision)}
            </div>
          </button>
        )}

        {/* Profit Calendar Highlight Card */}
        <button
          onClick={onOpenCalendar}
          className="bg-[#0a0c10] border border-[#1e293b]/70 hover:border-[#00d2ff]/50 rounded-2xl p-3 shadow-lg text-left flex flex-col justify-between transition-all active:scale-[0.98]"
        >
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1 w-full">
            <span className="flex items-center gap-1 text-[#00d2ff] truncate">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span className="font-semibold text-white truncate">{t('profitCalendar')}</span>
            </span>
          </div>
          <div className="text-sm font-extrabold text-[#00d2ff] font-mono">
            +68.2% {t('winRate')}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
            +$56 / -$12
          </div>
        </button>
      </div>

      {/* Featured Quick Tickers */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-3 md:overflow-visible md:pb-0">
        {hotAssets.map((asset) => {
          const isUp = asset.change24h >= 0;
          return (
            <button
              key={asset.id}
              onClick={() => onSelectMarket(asset)}
              className="bg-[#0a0c10] border border-[#1e293b]/70 hover:border-[#00d2ff]/50 rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2.5 shrink-0 md:shrink cursor-pointer transition-all shadow-md active:scale-95 text-left"
            >
              <CryptoLogo symbol={asset.baseAsset} size="sm" />
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-white font-mono text-xs">{asset.symbol}</span>
                  {asset.leverageMax > 1 && (
                    <span className="text-[9px] font-mono font-bold text-[#00d2ff] px-1 bg-[#00d2ff]/10 rounded">
                      {asset.leverageMax}x
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-slate-500 font-sans">{asset.name}</span>
              </div>

              <div className="text-right font-mono ml-1">
                <div className="text-xs font-bold text-white tabular-nums">
                  {formatPrice(asset.price, asset.precision)}
                </div>
                <div className={`text-[10px] font-bold flex items-center justify-end tabular-nums ${isUp ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
                  {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  <span>{isUp ? '+' : ''}{asset.change24h}%</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Demo Mode Notice Banner in Markets */}
      {tradingMode === 'demo' && (
        <div className="bg-gradient-to-r from-[#00d2ff]/15 via-[#0a1526] to-[#00d2ff]/10 border border-[#00d2ff]/50 rounded-2xl p-3.5 md:p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs shadow-lg">
          <div>
            <span className="font-extrabold text-[#00d2ff] font-mono block text-xs uppercase">
              {t('demoPaperTrading')} · {t('demoBtc50x')}
            </span>
            <span className="text-slate-300 text-[11px]">{t('demoBannerMarkets')}</span>
          </div>
          <div className="grid grid-cols-2 md:flex md:items-center gap-2 shrink-0">
            <button
              onClick={() => {
                const btc = markets.find(m => m.id === 'BTC-USDC') || markets[0];
                onSelectMarket(btc);
              }}
              className="h-10 px-3 md:px-4 rounded-xl bg-[#00d2ff] text-black font-extrabold text-xs shadow-md transition-all active:scale-95"
            >
              {t('trade')} BTC-USDC 50x
            </button>
            <button
              onClick={() => setTradingMode('live')}
              className="h-10 px-3 md:px-4 rounded-xl bg-[#141a27] border border-[#232c3f] text-slate-200 text-xs font-semibold transition-colors active:scale-95"
            >
              {t('backToLive')}
            </button>
          </div>
        </div>
      )}

      {/* Registration Callout Banner for guests */}
      {!isLoggedIn && onOpenAuth && (
        <div className="bg-gradient-to-r from-[#00d2ff]/10 via-[#0a1222] to-[#120a22] border border-[#00d2ff]/40 rounded-2xl p-3.5 md:p-4 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00d2ff] to-cyan-400 p-0.5 flex-shrink-0">
              <div className="w-full h-full bg-[#050912] rounded-[10px] flex items-center justify-center text-[#00d2ff]">
                <UserPlus className="w-5 h-5 text-[#00d2ff]" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white text-sm truncate">
                  {t('signInOrRegister')}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                {t('readyToTradeSubtitle')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:flex md:items-center gap-2 shrink-0">
            <button
              onClick={() => onOpenAuth('register')}
              className="h-10 px-3 md:px-4 rounded-xl bg-gradient-to-r from-[#00d2ff] to-[#0099ff] text-black font-extrabold text-xs flex items-center justify-center gap-1.5 active:scale-95"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{t('createAccount')}</span>
            </button>
            <button
              onClick={() => onOpenAuth('login')}
              className="h-10 px-3 md:px-4 rounded-xl bg-[#10141f] border border-[#1e293b] text-slate-200 font-bold text-xs active:scale-95"
            >
              <span>{t('logIn')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Markets Explorer Card */}
      <div className="flex flex-col gap-3 bg-[#08090d] border border-[#1e293b]/70 rounded-2xl p-3.5 shadow-xl">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchMarkets')}
            className="w-full h-11 bg-[#10131c] border border-[#1e293b] rounded-xl pl-10 pr-16 text-base text-white placeholder-slate-500 focus:outline-none focus:border-[#00d2ff] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-xs text-slate-300 bg-[#1a2030] rounded-lg"
            >
              {t('clear')}
            </button>
          )}
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-1.5 bg-[#10131c] p-1 rounded-xl border border-[#1e293b]/70 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: t('allMarkets') },
            { id: 'perps', label: t('perps') },
            { id: 'stocks', label: t('stocks') },
            { id: 'indices', label: t('indices') },
            { id: 'commodities', label: t('commodities') },
            { id: 'spot', label: t('spot') },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as MarketCategory | 'all')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-[#00d2ff] text-black shadow-md shadow-[#00d2ff]/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Metric Filters & Sort Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => setMetricFilter('all')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
              metricFilter === 'all'
                ? 'bg-[#1e293b] text-white border border-slate-700'
                : 'text-slate-400 bg-[#0d1018] border border-[#1e293b]/60'
            }`}
          >
            {t('allAssets')} ({filteredMarkets.length})
          </button>
          <button
            onClick={() => setMetricFilter('gainers')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 ${
              metricFilter === 'gainers'
                ? 'bg-emerald-500/20 text-[#00d2ff] border border-[#00d2ff]/40'
                : 'text-slate-400 bg-[#0d1018] border border-[#1e293b]/60'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#00d2ff]" />
            <span>{t('gainers')}</span>
          </button>
          <button
            onClick={() => setMetricFilter('losers')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 ${
              metricFilter === 'losers'
                ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                : 'text-slate-400 bg-[#0d1018] border border-[#1e293b]/60'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5 text-red-400" />
            <span>{t('losers')}</span>
          </button>
          <button
            onClick={() => setMetricFilter('favorites')}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 ${
              metricFilter === 'favorites'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                : 'text-slate-400 bg-[#0d1018] border border-[#1e293b]/60'
            }`}
          >
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>{favorites.length}</span>
          </button>

          <button
            onClick={() => handleSort('volume')}
            className={`min-h-[36px] px-2.5 rounded-xl text-[11px] font-mono font-semibold whitespace-nowrap shrink-0 border ${
              sortBy === 'volume' ? 'border-[#00d2ff]/50 text-[#00d2ff] bg-[#00d2ff]/10' : 'border-[#1e293b]/60 text-slate-400 bg-[#0d1018]'
            }`}
          >
            Vol {sortBy === 'volume' ? (sortOrder === 'desc' ? '↓' : '↑') : ''}
          </button>
          <button
            onClick={() => handleSort('change')}
            className={`min-h-[36px] px-2.5 rounded-xl text-[11px] font-mono font-semibold whitespace-nowrap shrink-0 border ${
              sortBy === 'change' ? 'border-[#00d2ff]/50 text-[#00d2ff] bg-[#00d2ff]/10' : 'border-[#1e293b]/60 text-slate-400 bg-[#0d1018]'
            }`}
          >
            24h% {sortBy === 'change' ? (sortOrder === 'desc' ? '↓' : '↑') : ''}
          </button>
        </div>

        {/* Market Tap Rows / Tablet Card Grid */}
        <div className="divide-y divide-[#1e293b]/50 md:divide-y-0 md:grid md:grid-cols-2 xl:grid-cols-3 md:gap-2.5 -mx-1 md:mx-0">
          {filteredMarkets.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs md:col-span-2 xl:col-span-3">
              {t('noMarketsFound')} &quot;{searchQuery}&quot;.
            </div>
          ) : (
            filteredMarkets.map((market) => {
              const isUp = market.change24h >= 0;
              const flash = lastPriceFlash[market.id];
              const isFav = favorites.includes(market.id);

              return (
                <div
                  key={market.id}
                  onClick={() => onSelectMarket(market)}
                  className="min-h-[68px] px-2 md:px-3 py-2.5 md:border md:border-[#1e293b]/60 md:bg-[#0b0d13]/70 hover:bg-[#0f121b] md:hover:border-[#00d2ff]/35 active:bg-[#141824] rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  {/* Left: Star + Logo + Symbol/Leverage + Vol */}
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(market.id);
                      }}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:text-amber-400 shrink-0"
                      aria-label="Toggle favorite"
                    >
                      <Star
                        className={`w-4 h-4 transition-colors ${
                          isFav ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                        }`}
                      />
                    </button>

                    <CryptoLogo symbol={market.baseAsset} size="sm" />

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-white text-sm font-mono tracking-tight truncate">
                          {market.symbol}
                        </span>
                        {market.leverageMax > 1 && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold font-mono bg-[#00d2ff]/10 text-[#00d2ff] border border-[#00d2ff]/30 shrink-0">
                            {market.leverageMax}x
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {market.name} · <span className="font-mono text-slate-500">Vol {formatCompactUsd(market.volume24h)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Price + 24h Change Badge */}
                  <div className="text-right font-mono shrink-0 flex flex-col items-end gap-1">
                    <span
                      className={`font-bold text-sm tabular-nums px-1.5 py-0.5 rounded transition-all ${
                        flash === 'up'
                          ? 'bg-[#00d2ff]/20 text-[#00d2ff]'
                          : flash === 'down'
                          ? 'bg-red-500/20 text-[#ff4d4d]'
                          : 'text-white'
                      }`}
                    >
                      {formatPrice(market.price, market.precision)}
                    </span>
                    <span
                      className={`inline-flex items-center font-bold px-2 py-0.5 rounded-md text-[11px] tabular-nums ${
                        isUp
                          ? 'bg-[#00d2ff]/15 text-[#00d2ff] border border-[#00d2ff]/30'
                          : 'bg-red-500/15 text-[#ff4d4d] border border-red-500/30'
                      }`}
                    >
                      {isUp ? '+' : ''}{market.change24h}%
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
