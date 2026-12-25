import React, { useState, useMemo, useEffect } from 'react';
import { Market, PositionSide, MarginMode, OrderType } from '../types/market';
import { useTrading } from '../context/TradingContext';
import { formatPrice, calculateLiquidationPrice } from '../utils/tradingMath';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { CryptoLogo } from './CryptoLogo';

interface TradingPanelProps {
  market: Market;
  initialPrice?: number;
  initialSide?: PositionSide;
}

export const TradingPanel: React.FC<TradingPanelProps> = ({ market, initialPrice, initialSide }) => {
  const { t, availableBalance, openPosition, isDemoMode, setTradingMode, resetDemoBalance, buyButtonColor, candleColors, defaultMarginMode } = useTrading();

  const isBuyGreen = buyButtonColor === 'green' || (candleColors === 'emerald-ruby' && buyButtonColor !== 'cyan');

  const [side, setSide] = useState<PositionSide>(initialSide || 'long');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [marginMode, setMarginMode] = useState<MarginMode>(defaultMarginMode || 'cross');
  const [leverage, setLeverage] = useState<number>(isDemoMode ? 50 : Math.min(20, market.leverageMax));
  
  // Size inputs
  const [inputUnit, setInputUnit] = useState<'USDC' | 'ASSET'>('USDC');
  const [amountStr, setAmountStr] = useState<string>('500');
  
  // Limit / Trigger price
  const [limitPriceStr, setLimitPriceStr] = useState<string>(
    initialPrice ? initialPrice.toString() : market.price.toString()
  );

  // Sync external limit price taps from OrderBook
  useEffect(() => {
    if (initialPrice !== undefined) {
      setOrderType('limit');
      setLimitPriceStr(initialPrice.toString());
    }
  }, [initialPrice]);

  // Sync external side selection from Chart quick-action buttons
  useEffect(() => {
    if (initialSide) {
      setSide(initialSide);
    }
  }, [initialSide]);

  // Auto-set 50x leverage when entering Demo mode
  useEffect(() => {
    if (isDemoMode) {
      setLeverage(Math.min(50, market.leverageMax || 50));
    }
  }, [isDemoMode, market.leverageMax]);

  // TP / SL
  const [enableTpSl, setEnableTpSl] = useState<boolean>(false);
  const [tpPriceStr, setTpPriceStr] = useState<string>('');
  const [slPriceStr, setSlPriceStr] = useState<string>('');

  // UI state
  const [isSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Ensure leverage stays within bounds of this market
  const maxLeverage = market.leverageMax || 20;
  const currentLeverage = Math.min(leverage, maxLeverage);

  // Calculations
  const numericAmount = parseFloat(amountStr) || 0;
  const executionPrice = orderType === 'market' ? market.price : (parseFloat(limitPriceStr) || market.price);

  // Margin required and Notional position size
  const marginRequired = inputUnit === 'USDC' ? numericAmount : (numericAmount * executionPrice) / currentLeverage;
  const notionalSize = marginRequired * currentLeverage;
  const sizeInAsset = executionPrice > 0 ? notionalSize / executionPrice : 0;

  // Estimated Liquidation Price
  const estimatedLiqPrice = useMemo(() => {
    return calculateLiquidationPrice(executionPrice, side, currentLeverage);
  }, [executionPrice, side, currentLeverage]);

  // Quick % allocator
  const handlePercentClick = (pct: number) => {
    const margin = (availableBalance * pct) / 100;
    if (inputUnit === 'USDC') {
      setAmountStr(margin.toFixed(2));
    } else {
      const assetSize = ((margin * currentLeverage) / market.price);
      setAmountStr(assetSize.toFixed(market.sizePrecision));
    }
  };

  // Handle position submit
  const handleOpenPosition = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (marginRequired <= 0) {
      setErrorMsg('Please enter a valid order size');
      return;
    }
    if (marginRequired > availableBalance) {
      setErrorMsg(`Insufficient margin. Max available: $${availableBalance.toFixed(2)}`);
      return;
    }

    const tp = enableTpSl && parseFloat(tpPriceStr) ? parseFloat(tpPriceStr) : undefined;
    const sl = enableTpSl && parseFloat(slPriceStr) ? parseFloat(slPriceStr) : undefined;

    const res = openPosition({
      market,
      side,
      leverage: currentLeverage,
      marginMode,
      marginAmount: marginRequired,
      tpPrice: tp,
      slPrice: sl,
    });

    if (!res.success) {
      setErrorMsg(res.error || 'Failed to open position');
    } else {
      setErrorMsg(null);
      setSuccessMsg(`✓ ${side.toUpperCase()} ${currentLeverage}x position opened at ${formatPrice(executionPrice, market.precision)}!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  const leveragePresets = Array.from(new Set([1, 5, 10, 25, maxLeverage].filter(v => v <= maxLeverage)));

  return (
    <div className="flex flex-col bg-[#08090d] border border-[#1e293b]/70 rounded-2xl overflow-hidden shadow-2xl p-3.5 text-xs font-sans">
      {/* Trading Environment Indicator (Demo vs Live) */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#1e293b]/70">
        {isDemoMode ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <CryptoLogo symbol={market.baseAsset} size="xs" />
            <span className="text-[11px] font-extrabold text-[#00d2ff] font-mono tracking-tight uppercase truncate">
              {t('demoTrading')} ({market.baseAsset} 50x)
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 min-w-0">
            <CryptoLogo symbol={market.baseAsset} size="xs" />
            <span className="text-[11px] font-extrabold text-blue-400 font-mono tracking-tight uppercase truncate">
              {t('liveTrading')} ({market.baseAsset})
            </span>
          </div>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          {isDemoMode ? (
            <>
              <button
                type="button"
                onClick={() => resetDemoBalance()}
                className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-mono font-bold text-[#00d2ff] bg-[#00d2ff]/10 border border-[#00d2ff]/30 cursor-pointer active:scale-95"
                title={t('resetDemoBalance')}
              >
                {t('resetDemoBalance', 'Reset')}
              </button>
              <button
                type="button"
                onClick={() => setTradingMode('live')}
                className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold text-slate-200 bg-[#141620] border border-[#1e293b] cursor-pointer active:scale-95"
              >
                {t('liveUpper', 'LIVE')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setTradingMode('demo')}
              className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-extrabold text-black bg-[#00d2ff] hover:bg-[#38bdf8] shadow-sm cursor-pointer active:scale-95"
              title="Switch to Demo 50x"
            >
              {t('demoUpper', 'DEMO')} 50x
            </button>
          )}
        </div>
      </div>

      {/* Side Selector Tabs (Long vs Short) */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-[#0f1118] rounded-xl border border-[#1e293b]/60 mb-3">
        <button
          onClick={() => setSide('long')}
          className={`h-11 px-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-1.5 active:scale-95 ${
            side === 'long'
              ? isBuyGreen
                ? 'bg-[#10b981] text-black shadow-lg shadow-emerald-500/25'
                : 'bg-[#00d2ff] text-black shadow-lg shadow-[#00d2ff]/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {t('buyLong')}
        </button>
        <button
          onClick={() => setSide('short')}
          className={`h-11 px-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-1.5 active:scale-95 ${
            side === 'short'
              ? 'bg-[#ff4d4d] text-white shadow-lg shadow-[#ff4d4d]/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {t('sellShort')}
        </button>
      </div>

      {/* Margin Mode & Leverage Controls */}
      <div className="flex items-center justify-between mb-3 bg-[#0f1118] p-2 rounded-xl border border-[#1e293b]/50">
        <div className="flex items-center gap-1 bg-[#161822] p-1 rounded-lg border border-[#1e293b]/70">
          <button
            onClick={() => setMarginMode('cross')}
            className={`px-3 min-h-[34px] rounded-md text-xs font-semibold transition-all ${
              marginMode === 'cross' ? 'bg-[#1e293b] text-white' : 'text-slate-400'
            }`}
          >
            {t('cross')}
          </button>
          <button
            onClick={() => setMarginMode('isolated')}
            className={`px-3 min-h-[34px] rounded-md text-xs font-semibold transition-all ${
              marginMode === 'isolated' ? 'bg-[#1e293b] text-white' : 'text-slate-400'
            }`}
          >
            {t('isolated')}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 font-medium">{t('leverage')}:</span>
          <span className="text-xs font-bold text-[#00d2ff] font-mono px-2.5 py-1 bg-[#00d2ff]/10 rounded-lg border border-[#00d2ff]/30">
            {currentLeverage}x
          </span>
        </div>
      </div>

      {/* Leverage Preset Chips & Slider */}
      <div className="mb-3 space-y-2.5">
        <div className="grid grid-cols-5 gap-1.5">
          {leveragePresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setLeverage(preset)}
              className={`min-h-[36px] rounded-lg text-xs font-mono font-bold border transition-all active:scale-95 ${
                currentLeverage === preset
                  ? 'bg-[#00d2ff]/15 border-[#00d2ff] text-[#00d2ff]'
                  : 'bg-[#0f1118] border-[#1e293b] text-slate-400 hover:text-white'
              }`}
            >
              {preset}x
            </button>
          ))}
        </div>
        <div className="px-1">
          <input
            type="range"
            min="1"
            max={maxLeverage}
            step="1"
            value={currentLeverage}
            onChange={(e) => setLeverage(parseInt(e.target.value) || 1)}
            className="w-full h-2 bg-[#1e293b] rounded-lg appearance-none cursor-pointer accent-[#00d2ff]"
          />
        </div>
      </div>

      {/* Order Type Tabs */}
      <div className="grid grid-cols-4 gap-1 mb-3 border-b border-[#1e293b]/60 pb-2.5">
        {(['market', 'limit', 'stop_market', 'tp_sl'] as OrderType[]).map((type) => {
          const label =
            type === 'market'
              ? t('marketOrder')
              : type === 'limit'
              ? t('limitOrder')
              : type === 'stop_market'
              ? t('stopMarket')
              : 'TP / SL';
          return (
            <button
              key={type}
              onClick={() => setOrderType(type)}
              className={`min-h-[38px] px-1.5 rounded-lg text-[11px] font-semibold transition-all truncate ${
                orderType === type
                  ? 'bg-[#1a1f2c] text-white border border-[#334155]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Limit Price Input if not market order */}
      {orderType !== 'market' && (
        <div className="mb-3">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5">
            <span>{t('price')} ({market.quoteAsset})</span>
            <button
              onClick={() => setLimitPriceStr(market.price.toString())}
              className="text-[#00d2ff] hover:underline text-xs font-semibold px-2 py-1"
            >
              {t('mid')}
            </button>
          </div>
          <div className="relative">
            <input
              type="number"
              inputMode="decimal"
              value={limitPriceStr}
              onChange={(e) => setLimitPriceStr(e.target.value)}
              className="w-full h-11 bg-[#0f1118] border border-[#1e293b] rounded-xl px-3.5 pr-16 text-white font-mono text-base focus:outline-none focus:border-[#00d2ff]"
              placeholder="0.00"
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono">
              {market.quoteAsset}
            </span>
          </div>
        </div>
      )}

      {/* Order Size Input with Unit Toggle */}
      <div className="mb-3">
        <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5">
          <span>{t('orderSize')}</span>
          <div className="flex items-center gap-1 bg-[#141620] p-0.5 rounded-lg border border-[#1e293b]">
            <button
              onClick={() => setInputUnit('USDC')}
              className={`px-2.5 py-1 rounded-md text-[11px] ${inputUnit === 'USDC' ? 'bg-[#1e293b] text-[#00d2ff] font-bold' : 'text-slate-400'}`}
            >
              {t('marginUsdc')}
            </button>
            <button
              onClick={() => setInputUnit('ASSET')}
              className={`px-2.5 py-1 rounded-md text-[11px] ${inputUnit === 'ASSET' ? 'bg-[#1e293b] text-[#00d2ff] font-bold' : 'text-slate-400'}`}
            >
              {market.baseAsset}
            </button>
          </div>
        </div>

        <div className="relative">
          <input
            type="number"
            inputMode="decimal"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
            className="w-full h-11 bg-[#0f1118] border border-[#1e293b] rounded-xl px-3.5 pr-16 text-white font-mono text-base focus:outline-none focus:border-[#00d2ff]"
            placeholder="0.00"
          />
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono">
            {inputUnit === 'USDC' ? 'USDC' : market.baseAsset}
          </span>
        </div>

        {/* Quick Percent Allocation Pills */}
        <div className="grid grid-cols-4 gap-2 mt-2.5">
          {[25, 50, 75, 100].map(pct => (
            <button
              key={pct}
              onClick={() => handlePercentClick(pct)}
              className="min-h-[40px] px-2 bg-[#141620] hover:bg-[#1e293b] border border-[#1e293b]/70 rounded-xl text-xs font-mono text-slate-200 font-semibold transition-colors active:scale-95"
            >
              {pct}%
            </button>
          ))}
        </div>
      </div>

      {/* Take Profit & Stop Loss Optional Inputs */}
      <div className="mb-3 bg-[#0f1118] px-3 py-2 rounded-xl border border-[#1e293b]/50">
        <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-200 min-h-[36px] font-medium">
          <input
            type="checkbox"
            checked={enableTpSl}
            onChange={(e) => setEnableTpSl(e.target.checked)}
            className="w-4 h-4 rounded bg-[#1e293b] border-slate-700 text-[#00d2ff] focus:ring-0"
          />
          <span>{t('tpSlProtection')}</span>
        </label>

        {enableTpSl && (
          <div className="grid grid-cols-2 gap-2.5 mt-2 pt-2.5 border-t border-[#1e293b]/40">
            <div>
              <span className="text-[11px] text-slate-400 block mb-1">{t('takeProfit')}</span>
              <input
                type="number"
                inputMode="decimal"
                value={tpPriceStr}
                onChange={(e) => setTpPriceStr(e.target.value)}
                placeholder={formatPrice(executionPrice * (side === 'long' ? 1.05 : 0.95), market.precision).replace('$', '')}
                className="w-full h-10 bg-[#161822] border border-[#1e293b] rounded-lg px-2.5 text-white font-mono text-base focus:outline-none focus:border-[#00d2ff]"
              />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block mb-1">{t('stopLoss')}</span>
              <input
                type="number"
                inputMode="decimal"
                value={slPriceStr}
                onChange={(e) => setSlPriceStr(e.target.value)}
                placeholder={formatPrice(executionPrice * (side === 'long' ? 0.95 : 1.05), market.precision).replace('$', '')}
                className="w-full h-10 bg-[#161822] border border-[#1e293b] rounded-lg px-2.5 text-white font-mono text-base focus:outline-none focus:border-[#ff4d4d]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Order Metrics Breakdown */}
      <div className="space-y-1.5 bg-[#0b0c10] p-3 rounded-xl border border-[#1e293b]/50 mb-3.5 font-mono text-[11px]">
        <div className="flex justify-between text-slate-400">
          <span>{t('availableMargin')}</span>
          <span className="text-white tabular-nums font-semibold">${availableBalance.toFixed(2)} USDC</span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>{t('marginRequired')}</span>
          <span className="text-slate-200 tabular-nums">${marginRequired.toFixed(2)} USDC</span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>{t('notionalSize')}</span>
          <span className="text-slate-200 tabular-nums">
            ${notionalSize.toFixed(2)} ({sizeInAsset.toFixed(market.sizePrecision)} {market.baseAsset})
          </span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>{t('estLiqPrice')}</span>
          <span className="text-[#ff4d4d] font-bold tabular-nums">
            {estimatedLiqPrice > 0 ? formatPrice(estimatedLiqPrice, market.precision) : t('none')}
          </span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>{t('estSlippageFee')}</span>
          <span className="text-slate-300">0.02% (-0.01% / 0.035%)</span>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="flex items-center gap-2 p-2.5 mb-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Success Message */}
      {successMsg && (
        <div className="flex items-center gap-2 p-3 mb-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-semibold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Big Action Execution Button */}
      <button
        onClick={handleOpenPosition}
        disabled={isSubmitting}
        className={`w-full h-12 px-4 rounded-xl font-extrabold text-sm transition-all transform active:scale-[0.98] shadow-lg flex items-center justify-center gap-2 ${
          side === 'long'
            ? isBuyGreen
              ? 'bg-[#10b981] hover:bg-[#059669] text-black shadow-emerald-500/25'
              : 'bg-[#00d2ff] hover:bg-[#00bfe8] text-black shadow-[#00d2ff]/25'
            : 'bg-[#ff4d4d] hover:bg-[#e03d3d] text-white shadow-[#ff4d4d]/25'
        }`}
      >
        {isSubmitting ? (
          <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
        ) : (
          <span>
            {side === 'long'
              ? `${t('openPositionLong')} (${currentLeverage}x)${isDemoMode ? ` · ${t('demoUpper')}` : ''}`
              : `${t('openPositionShort')} (${currentLeverage}x)${isDemoMode ? ` · ${t('demoUpper')}` : ''}`}
          </span>
        )}
      </button>
    </div>
  );
};
