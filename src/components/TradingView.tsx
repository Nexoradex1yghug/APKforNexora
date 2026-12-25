import React, { useState } from 'react';
import { PositionSide } from '../types/market';
import { useTrading } from '../context/TradingContext';
import { InteractiveChart } from './InteractiveChart';
import { OrderBook } from './OrderBook';
import { TradingPanel } from './TradingPanel';
import { PositionsTracker } from './PositionsTracker';
import { formatPrice, formatCompactUsd } from '../utils/tradingMath';
import { CryptoLogo } from './CryptoLogo';
import { ArrowLeft, ChevronDown, Search, ArrowUpRight, ArrowDownRight, Star, X } from 'lucide-react';

interface TradingViewProps {
  onBackToMarkets: () => void;
  onOpenCalendar?: () => void;
}

type MobileTradeTab = 'chart' | 'trade' | 'book' | 'positions';

export const TradingView: React.FC<TradingViewProps> = ({ onBackToMarkets, onOpenCalendar }) => {
  const {
    t,
    markets,
    selectedMarket,
    setSelectedMarket,
    positions,
    closePosition,
    favorites,
    toggleFavorite,
    isDemoMode,
    setTradingMode,
    resetDemoBalance,
    buyButtonColor,
  } = useTrading();

  const isBuyGreen = buyButtonColor === 'green';

  const [activeSubTab, setActiveSubTab] = useState<MobileTradeTab>('chart');
  const [tabletBottomTab, setTabletBottomTab] = useState<'positions' | 'book'>('positions');
  const [showMarketPicker, setShowMarketPicker] = useState<boolean>(false);
  const [dropdownSearch, setDropdownSearch] = useState<string>('');
  const [selectedLimitPrice, setSelectedLimitPrice] = useState<number | undefined>(undefined);
  const [selectedSide, setSelectedSide] = useState<PositionSide>('long');

  const filteredDropdownMarkets = markets.filter(m =>
    m.symbol.toLowerCase().includes(dropdownSearch.toLowerCase()) ||
    m.name.toLowerCase().includes(dropdownSearch.toLowerCase())
  );

  const isUp = selectedMarket.change24h >= 0;
  const isFav = favorites.includes(selectedMarket.id);
  const modePositions = positions.filter(p => (isDemoMode ? Boolean(p.isDemo) : !p.isDemo));

  const handleQuickSide = (side: PositionSide) => {
    setSelectedSide(side);
    setActiveSubTab('trade');
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Compact Mobile Asset Header */}
      <div className="bg-[#08090d] border border-[#1e293b]/70 rounded-2xl p-3 shadow-xl space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={onBackToMarkets}
              className="w-10 h-10 rounded-xl bg-[#141620] hover:bg-[#1e293b] text-slate-300 hover:text-white flex items-center justify-center shrink-0 transition-colors active:scale-95"
              title={t('backToAllMarkets')}
              aria-label={t('backToAllMarkets')}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowMarketPicker(true)}
              className="h-10 flex items-center gap-2 bg-[#121520] hover:bg-[#1a1f2e] border border-[#1e293b] rounded-xl px-2.5 transition-all min-w-0 active:scale-95"
            >
              <CryptoLogo symbol={selectedMarket.baseAsset} size="sm" />
              <span className="font-extrabold text-white text-sm font-mono tracking-tight truncate">
                {selectedMarket.symbol}
              </span>
              {selectedMarket.leverageMax > 1 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-[#00d2ff]/10 text-[#00d2ff] border border-[#00d2ff]/30 shrink-0">
                  {selectedMarket.leverageMax}x
                </span>
              )}
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              onClick={() => toggleFavorite(selectedMarket.id)}
              className="w-10 h-10 rounded-xl bg-[#121520] border border-[#1e293b] flex items-center justify-center text-slate-400 hover:text-amber-400 shrink-0 transition-colors active:scale-95"
              aria-label="Favorite market"
            >
              <Star className={`w-4 h-4 ${isFav ? 'text-amber-400 fill-amber-400' : ''}`} />
            </button>
          </div>

          {/* Live Price & Change */}
          <div className="text-right font-mono shrink-0">
            <div className={`text-base font-extrabold tabular-nums leading-tight ${isUp ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
              {formatPrice(selectedMarket.price, selectedMarket.precision)}
            </div>
            <div className={`text-[11px] font-bold flex items-center justify-end ${isUp ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
              {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              <span>{isUp ? '+' : ''}{selectedMarket.change24h}%</span>
            </div>
          </div>
        </div>

        {/* Horizontally Scrollable 24h Stats Strip */}
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pt-2 border-t border-[#1e293b]/60 font-mono text-[11px]">
          <div className="shrink-0">
            <span className="text-[10px] text-slate-500 font-sans mr-1">{t('high24h')}</span>
            <span className="text-slate-200 font-semibold tabular-nums">{formatPrice(selectedMarket.high24h, selectedMarket.precision)}</span>
          </div>
          <div className="shrink-0">
            <span className="text-[10px] text-slate-500 font-sans mr-1">{t('low24h')}</span>
            <span className="text-slate-200 font-semibold tabular-nums">{formatPrice(selectedMarket.low24h, selectedMarket.precision)}</span>
          </div>
          <div className="shrink-0">
            <span className="text-[10px] text-slate-500 font-sans mr-1">{t('volume24h')}</span>
            <span className="text-slate-200 font-semibold tabular-nums">{formatCompactUsd(selectedMarket.volume24h)}</span>
          </div>
          {selectedMarket.fundingRate !== undefined && (
            <div className="shrink-0">
              <span className="text-[10px] text-slate-500 font-sans mr-1">{t('fundingRate')}</span>
              <span className={`font-semibold tabular-nums ${selectedMarket.fundingRate >= 0 ? 'text-[#00d2ff]' : 'text-red-400'}`}>
                {(selectedMarket.fundingRate * 100).toFixed(4)}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Demo Banner */}
      {isDemoMode && (
        <div className="bg-gradient-to-r from-[#00d2ff]/15 via-[#0c1626] to-[#00d2ff]/10 border border-[#00d2ff]/40 rounded-2xl p-3 flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <div className="font-extrabold text-[#00d2ff] font-mono uppercase tracking-wide text-[11px]">
              {t('demoMode')} · BTC 50x
            </div>
            <div className="text-[11px] text-slate-300 truncate">{t('demoNotice')}</div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => resetDemoBalance()}
              className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-mono font-bold bg-[#101826] text-[#00d2ff] border border-[#00d2ff]/40 active:scale-95"
            >
              Reset
            </button>
            <button
              onClick={() => setTradingMode('live')}
              className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold bg-white text-black active:scale-95"
            >
              Live
            </button>
          </div>
        </div>
      )}

      {/* Segmented Terminal Navigation (Mobile Only) */}
      <div className="grid grid-cols-4 gap-1 bg-[#08090d] p-1 rounded-2xl border border-[#1e293b]/80 md:hidden">
        {([
          { id: 'chart', label: t('chart', 'Chart') },
          { id: 'trade', label: t('trade', 'Trade') },
          { id: 'book', label: t('orderBook', 'Book') },
          { id: 'positions', label: `${t('positions', 'Pos')} (${modePositions.length})` },
        ] as { id: MobileTradeTab; label: string }[]).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`min-h-[40px] px-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap truncate active:scale-95 ${
              activeSubTab === tab.id
                ? 'bg-[#00d2ff] text-black shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Mobile Sub-Tab Content */}
      <div className="md:hidden">
        {activeSubTab === 'chart' && (
          <div className="flex flex-col gap-3">
            <div className="h-[350px] w-full">
              <InteractiveChart
                market={selectedMarket}
                activePositions={modePositions}
                onClosePosition={closePosition}
              />
            </div>

            {/* Inline Thumb-Friendly Buy / Sell Action Bar */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => handleQuickSide('long')}
                className={`h-12 rounded-xl text-black font-extrabold text-sm shadow-lg flex items-center justify-center gap-1.5 active:scale-95 transition-all ${
                  isBuyGreen
                    ? 'bg-[#10b981] hover:bg-[#059669] shadow-emerald-500/25'
                    : 'bg-[#00d2ff] hover:bg-[#00bfe8] shadow-[#00d2ff]/20'
                }`}
              >
                <span>{t('buyLong')}</span>
              </button>
              <button
                onClick={() => handleQuickSide('short')}
                className="h-12 rounded-xl bg-[#ff4d4d] hover:bg-[#e03d3d] text-white font-extrabold text-sm shadow-lg shadow-[#ff4d4d]/20 flex items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <span>{t('sellShort')}</span>
              </button>
            </div>

            {modePositions.length > 0 && (
              <PositionsTracker
                onSelectMarket={(id) => {
                  const m = markets.find(item => item.id === id);
                  if (m) setSelectedMarket(m);
                }}
                onOpenCalendar={onOpenCalendar}
              />
            )}
          </div>
        )}

        {activeSubTab === 'trade' && (
          <TradingPanel
            market={selectedMarket}
            initialPrice={selectedLimitPrice}
            initialSide={selectedSide}
          />
        )}

        {activeSubTab === 'book' && (
          <div className="h-[460px]">
            <OrderBook
              market={selectedMarket}
              onSelectPrice={(price) => {
                setSelectedLimitPrice(price);
                setActiveSubTab('trade');
              }}
            />
          </div>
        )}

        {activeSubTab === 'positions' && (
          <PositionsTracker
            onSelectMarket={(id) => {
              const m = markets.find(item => item.id === id);
              if (m) setSelectedMarket(m);
            }}
            onOpenCalendar={onOpenCalendar}
          />
        )}
      </div>

      {/* Tablet & Desktop Multi-Column Terminal Layout (md+) */}
      <div className="hidden md:grid md:grid-cols-12 md:gap-3.5 items-start">
        {/* Left: Chart + Below-Chart Positions / OrderBook */}
        <div className="md:col-span-7 lg:col-span-8 xl:col-span-6 flex flex-col gap-3.5 min-w-0">
          <div className="h-[390px] lg:h-[440px] xl:h-[480px] w-full">
            <InteractiveChart
              market={selectedMarket}
              activePositions={modePositions}
              onClosePosition={closePosition}
            />
          </div>

          {/* On Tablet (md-lg): Switcher between Positions and OrderBook below the chart */}
          <div className="xl:hidden flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-1 bg-[#08090d] p-1 rounded-xl border border-[#1e293b]/80">
              <button
                type="button"
                onClick={() => setTabletBottomTab('positions')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  tabletBottomTab === 'positions'
                    ? 'bg-[#1a2132] text-[#00d2ff] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t('positions')} ({modePositions.length})
              </button>
              <button
                type="button"
                onClick={() => setTabletBottomTab('book')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  tabletBottomTab === 'book'
                    ? 'bg-[#1a2132] text-[#00d2ff] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t('orderBook')}
              </button>
            </div>

            {tabletBottomTab === 'positions' ? (
              <PositionsTracker
                onSelectMarket={(id) => {
                  const m = markets.find(item => item.id === id);
                  if (m) setSelectedMarket(m);
                }}
                onOpenCalendar={onOpenCalendar}
              />
            ) : (
              <div className="h-[430px]">
                <OrderBook
                  market={selectedMarket}
                  onSelectPrice={(price) => setSelectedLimitPrice(price)}
                />
              </div>
            )}
          </div>

          {/* On xl+ Wide Displays: Positions always visible below chart */}
          <div className="hidden xl:block">
            <PositionsTracker
              onSelectMarket={(id) => {
                const m = markets.find(item => item.id === id);
                if (m) setSelectedMarket(m);
              }}
              onOpenCalendar={onOpenCalendar}
            />
          </div>
        </div>

        {/* Middle (xl+): Live Order Book Column */}
        <div className="hidden xl:block xl:col-span-3 h-[540px]">
          <OrderBook
            market={selectedMarket}
            onSelectPrice={(price) => setSelectedLimitPrice(price)}
          />
        </div>

        {/* Right: Persistent Order Execution Panel */}
        <div className="md:col-span-5 lg:col-span-4 xl:col-span-3 md:sticky md:top-20">
          <TradingPanel
            market={selectedMarket}
            initialPrice={selectedLimitPrice}
            initialSide={selectedSide}
          />
        </div>
      </div>

      {/* Responsive Market Picker Modal (Bottom Sheet on Phone, Centered Dialog on Tablet+) */}
      {showMarketPicker && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center md:p-4 justify-center bg-black/75 backdrop-blur-sm"
          onClick={() => setShowMarketPicker(false)}
        >
          <div
            className="w-full max-w-[440px] md:max-w-lg bg-[#0a0c10] border-t border-x md:border border-[#1e293b] rounded-t-3xl md:rounded-3xl shadow-2xl p-4 md:p-5 pb-safe max-h-[82dvh] flex flex-col animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-slate-700 mx-auto mb-3 shrink-0 md:hidden" />
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="text-sm font-bold text-white">{t('selectMarket', 'Select Market')}</h3>
              <button
                onClick={() => setShowMarketPicker(false)}
                className="w-9 h-9 rounded-xl bg-[#141620] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative mb-3 shrink-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={dropdownSearch}
                onChange={(e) => setDropdownSearch(e.target.value)}
                placeholder={t('searchPair')}
                autoFocus
                className="w-full h-11 bg-[#141620] border border-[#1e293b] rounded-xl pl-10 pr-3 text-base text-white placeholder-slate-500 focus:outline-none focus:border-[#00d2ff]"
              />
            </div>

            <div className="overflow-y-auto divide-y divide-[#1e293b]/40 flex-1">
              {filteredDropdownMarkets.map(m => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedMarket(m);
                    setShowMarketPicker(false);
                  }}
                  className="w-full min-h-[56px] px-2 py-2.5 hover:bg-[#141620] rounded-xl flex items-center justify-between text-left gap-2 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CryptoLogo symbol={m.baseAsset} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white font-mono text-sm">{m.symbol}</span>
                        {m.leverageMax > 1 && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-[#00d2ff]/10 text-[#00d2ff]">
                            {m.leverageMax}x
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 truncate block">{m.name}</span>
                    </div>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <div className="text-white font-bold text-sm tabular-nums">{formatPrice(m.price, m.precision)}</div>
                    <div className={`text-[11px] font-semibold tabular-nums ${m.change24h >= 0 ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
                      {m.change24h >= 0 ? '+' : ''}{m.change24h}%
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
