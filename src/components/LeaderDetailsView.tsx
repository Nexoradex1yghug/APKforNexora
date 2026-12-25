import React, { useState } from 'react';
import { MasterTrader } from '../data/copytradingData';
import { Identicon } from './Identicon';
import { useTrading } from '../context/TradingContext';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Copy,
  Check,
  Share2,
  Search,
  Info,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  SlidersHorizontal,
} from 'lucide-react';

interface LeaderDetailsViewProps {
  trader: MasterTrader;
  onBack: () => void;
  onCopyTrader: (trader: MasterTrader) => void;
}

type TimeframeOption = '1 Day' | '7 Days' | '1 Month' | '90 Days' | '1 Year' | 'All Time';

export const LeaderDetailsView: React.FC<LeaderDetailsViewProps> = ({
  trader,
  onBack,
  onCopyTrader,
}) => {
  const { t } = useTrading();
  const [copiedAddress, setCopiedAddress] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeframeOption>('1 Month');
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; val: number; date: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'positions' | 'history'>('positions');

  const handleCopyAddress = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(trader.address || trader.name);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.origin + '#copytrading-' + trader.id);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  // Generate realistic chart curve matching the screenshot wave
  // Screenshot shows: starts ~ mid, rises smoothly, dips down, rebounds, drops down, series of jagged ripples
  const chartPointsByTimeframe: Record<TimeframeOption, number[]> = {
    '1 Day': [40, 42, 45, 43, 39, 36, 38, 41, 40, 37, 34, 32, 30, 28, 29, 27],
    '7 Days': [50, 48, 55, 62, 58, 48, 42, 38, 45, 52, 44, 35, 30, 26, 28, 22],
    '1 Month': [
      48, 52, 60, 68, 64, 56, 54, 53, 52, 46, 38, 42, 40, 44, 52, 54, 48,
      40, 36, 34, 35, 33, 31, 28, 29, 26, 28, 25, 24, 27, 23, 21, 24, 20
    ],
    '90 Days': [
      30, 35, 42, 58, 65, 72, 68, 55, 48, 44, 50, 56, 52, 40, 32, 28, 25, 22
    ],
    '1 Year': [
      20, 25, 30, 42, 58, 70, 75, 68, 60, 54, 58, 62, 48, 38, 30, 25, 24, 21
    ],
    'All Time': [
      15, 20, 28, 40, 55, 72, 85, 78, 65, 58, 62, 66, 50, 40, 32, 28, 25, 22
    ],
  };

  const activePoints = chartPointsByTimeframe[selectedTimeframe] || chartPointsByTimeframe['1 Month'];
  const minVal = Math.min(...activePoints);
  const maxVal = Math.max(...activePoints);
  const valRange = maxVal - minVal || 1;

  // Chart dimensions
  const chartWidth = 900;
  const chartHeight = 240;
  const paddingX = 10;
  const paddingY = 20;

  const coords = activePoints.map((val, idx) => {
    const x = paddingX + (idx / (activePoints.length - 1)) * (chartWidth - paddingX * 2);
    const y = chartHeight - paddingY - ((val - minVal) / valRange) * (chartHeight - paddingY * 2);
    return { x, y, val };
  });

  // Build smooth bezier path
  let pathD = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const mx = (p0.x + p1.x) / 2;
    pathD += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
  }

  // Gradient area closed path
  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${chartHeight} L ${coords[0].x} ${chartHeight} Z`;

  // Is predominantly negative/drawdown like in screenshot?
  const isRedWave = trader.lead30dPnlPercent <= 0 || trader.id === '0x7271...1e2c';
  const strokeColor = isRedWave ? '#f87171' : '#00d2ff';
  const gradientId = `area-gradient-${trader.id.replace(/[^a-zA-Z0-9]/g, '')}`;

  const updateScrubFromClientX = (clientX: number, rect: DOMRect) => {
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const idx = Math.round(ratio * (coords.length - 1));
    const pt = coords[idx];
    if (pt) {
      setHoveredPoint({
        x: pt.x,
        y: pt.y,
        val: pt.val,
        date: `Day ${idx + 1}`,
      });
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 text-white font-sans animate-in fade-in duration-200">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-400">
        <button
          onClick={onBack}
          className="min-h-[40px] px-2.5 -ml-1 rounded-xl hover:text-white hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t('copytrading')}</span>
        </button>
        <span className="text-slate-200 font-semibold text-xs">{t('leaderDetails')}</span>
      </div>

      {/* Main Trader Profile Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3.5 bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-4">
        <div className="flex items-center gap-3 min-w-0">
          <Identicon seed={trader.address || trader.name} size={46} className="border-2 border-slate-700/80 shrink-0" />
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base md:text-lg font-extrabold text-white tracking-tight font-mono truncate">
                {trader.name}
              </h1>
              {trader.verified && (
                <div className="w-4 h-4 rounded-full bg-[#00d2ff]/20 text-[#00d2ff] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 fill-[#00d2ff] text-black" />
                </div>
              )}
            </div>

            {/* Address with copy button */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono mt-0.5">
              <span className="truncate">{trader.address || trader.shortAddress}</span>
              <button
                onClick={handleCopyAddress}
                className="w-8 h-8 -my-1 hover:text-white transition-colors rounded-lg hover:bg-slate-800 flex items-center justify-center shrink-0"
                title="Copy address"
              >
                {copiedAddress ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons (Share, Search, Copy Trader) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleShare}
            className="w-11 h-11 rounded-xl bg-[#121620] hover:bg-[#1a202e] border border-[#232a3b] text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
            title="Share profile"
          >
            {copiedShare ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onBack}
            className="w-11 h-11 rounded-xl bg-[#121620] hover:bg-[#1a202e] border border-[#232a3b] text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
            title="Search leaders"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={() => onCopyTrader(trader)}
            className="flex-1 md:flex-initial h-11 px-4 md:px-6 rounded-xl bg-[#e2e8f0] text-black font-extrabold text-sm hover:bg-white shadow-lg active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            {t('copyTrader')}
          </button>
        </div>
      </div>

      {/* Perps Total Value & Sub-Metrics Grid */}
      <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-4 flex flex-col gap-3.5">
        <div className="flex flex-col">
          <span className="text-xs text-slate-400 font-medium">{t('perpsTotalValue')}</span>
          <span className="text-3xl font-extrabold text-white tracking-tight font-mono tabular-nums mt-0.5">
            ${(trader.perpsTotalValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 text-xs">
          {/* Unrealized PnL */}
          <div className="p-2.5 rounded-xl bg-[#10131c] border border-[#1e293b]/70 flex flex-col">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <span className="truncate">{t('unrealizedPnl')}</span>
              <Info className="w-3 h-3 text-slate-500 shrink-0" />
            </div>
            <div className="flex items-center flex-wrap gap-1 font-mono font-semibold tabular-nums mt-1">
              <span className={trader.unrealizedPnl >= 0 ? 'text-[#00d2ff]' : 'text-red-400'}>
                ${Math.abs(trader.unrealizedPnl || 0).toFixed(2)}
              </span>
              <span className={`text-[11px] ${trader.unrealizedPnlPercent >= 0 ? 'text-[#00d2ff]' : 'text-red-400'}`}>
                ({trader.unrealizedPnlPercent >= 0 ? '+' : ''}{(trader.unrealizedPnlPercent || 0).toFixed(2)}%)
              </span>
            </div>
          </div>

          {/* 30d PnL */}
          <div className="p-2.5 rounded-xl bg-[#10131c] border border-[#1e293b]/70 flex flex-col">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <span className="truncate">{t('pnl30d')}</span>
              <Info className="w-3 h-3 text-slate-500 shrink-0" />
            </div>
            <div className="flex items-center flex-wrap gap-1 font-mono font-semibold tabular-nums mt-1">
              <span className={trader.lead30dPnlAmount >= 0 ? 'text-[#00d2ff]' : 'text-red-400'}>
                ${Math.abs(trader.lead30dPnlAmount || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
              <span className={`text-[11px] ${trader.lead30dPnlPercent >= 0 ? 'text-[#00d2ff]' : 'text-red-400'}`}>
                ({trader.lead30dPnlPercent >= 0 ? '+' : ''}{(trader.lead30dPnlPercent || 0).toFixed(1)}%)
              </span>
            </div>
          </div>

          {/* 30d ROI */}
          <div className="p-2.5 rounded-xl bg-[#10131c] border border-[#1e293b]/70 flex flex-col">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <span>{t('roi30d')}</span>
              <Info className="w-3 h-3 text-slate-500 shrink-0" />
            </div>
            <div className={`font-mono font-bold tabular-nums mt-1 text-sm ${trader.lead30dPnlPercent >= 0 ? 'text-[#00d2ff]' : 'text-red-400'}`}>
              {trader.lead30dPnlPercent >= 0 ? '+' : ''}{(trader.lead30dPnlPercent || 0).toFixed(2)}%
            </div>
          </div>

          {/* Margin Used */}
          <div className="p-2.5 rounded-xl bg-[#10131c] border border-[#1e293b]/70 flex flex-col">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <span>{t('marginUsed')}</span>
              <Info className="w-3 h-3 text-slate-500 shrink-0" />
            </div>
            <div className="font-mono font-semibold tabular-nums mt-1 text-white">
              ${(trader.marginUsed || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          {/* Available Margin */}
          <div className="col-span-2 md:col-span-1 p-2.5 rounded-xl bg-[#10131c] border border-[#1e293b]/70 flex md:flex-col items-center md:items-start justify-between md:justify-start">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <span>{t('availableMargin')}</span>
              <Info className="w-3 h-3 text-slate-500 shrink-0" />
            </div>
            <div className="font-mono font-semibold tabular-nums md:mt-1 text-white">
              ${(trader.availableMargin || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Timeframe Switcher (Scrollable Mobile Strip) */}
      <div className="w-full overflow-x-auto no-scrollbar">
        <div className="inline-flex items-center gap-1 bg-[#0b0e14] p-1 rounded-xl border border-[#1e2430] min-w-full justify-between">
          {([
            { id: '1 Day', label: '1D' },
            { id: '7 Days', label: '7D' },
            { id: '1 Month', label: '1M' },
            { id: '90 Days', label: '90D' },
            { id: '1 Year', label: '1Y' },
            { id: 'All Time', label: t('allTime') },
          ] as { id: TimeframeOption; label: string }[]).map((tf) => (
            <button
              key={tf.id}
              onClick={() => setSelectedTimeframe(tf.id)}
              className={`flex-1 min-h-[36px] px-2.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                selectedTimeframe === tf.id
                  ? 'bg-[#1e2430] text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Touch-Scrubbable Mountain Area Chart */}
      <div className="relative w-full h-[220px] md:h-[270px] bg-[#07080c] rounded-2xl border border-[#141824] p-3 overflow-hidden flex flex-col justify-between">
        {/* Top live scrubbed or summary readout */}
        <div className="flex items-center justify-between text-[11px] font-mono z-10">
          <span className="text-slate-400">
            {hoveredPoint ? hoveredPoint.date : selectedTimeframe}
          </span>
          <span className="font-bold text-[#00d2ff]">
            {hoveredPoint
              ? `$${(hoveredPoint.val * 2400).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
              : `${trader.lead30dPnlPercent >= 0 ? '+' : ''}${trader.lead30dPnlPercent.toFixed(2)}%`}
          </span>
        </div>

        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-[170px] md:h-[220px] overflow-visible touch-none select-none"
          preserveAspectRatio="none"
          onMouseMove={(e) => updateScrubFromClientX(e.clientX, e.currentTarget.getBoundingClientRect())}
          onMouseLeave={() => setHoveredPoint(null)}
          onTouchStart={(e) => {
            if (e.touches[0]) {
              updateScrubFromClientX(e.touches[0].clientX, e.currentTarget.getBoundingClientRect());
            }
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) {
              updateScrubFromClientX(e.touches[0].clientX, e.currentTarget.getBoundingClientRect());
            }
          }}
          onTouchEnd={() => setHoveredPoint(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={isRedWave ? '#f87171' : '#00d2ff'}
                stopOpacity="0.45"
              />
              <stop
                offset="40%"
                stopColor={isRedWave ? '#dc2626' : '#0284c7'}
                stopOpacity="0.20"
              />
              <stop
                offset="100%"
                stopColor="#000000"
                stopOpacity="0.0"
              />
            </linearGradient>
          </defs>

          {/* Area Fill */}
          <path d={areaD} fill={`url(#${gradientId})`} />

          {/* Smooth Stroke Line */}
          <path
            d={pathD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Active scrubbed crosshair & point */}
          {hoveredPoint && (
            <>
              <line
                x1={hoveredPoint.x}
                y1={0}
                x2={hoveredPoint.x}
                y2={chartHeight}
                stroke="#334155"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <circle
                cx={hoveredPoint.x}
                cy={hoveredPoint.y}
                r="7"
                fill={strokeColor}
                stroke="#07080c"
                strokeWidth="3"
              />
            </>
          )}
        </svg>
      </div>

      {/* Stacked / 3-Col Tablet Performance, Volume & Style Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Card 1: Trading Performance */}
        <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">{t('tradingPerformance')}</h2>
            <span className="text-xs text-slate-400 font-mono">{t('days30')}</span>
          </div>
          <div className="flex flex-col gap-2 text-xs text-slate-400 font-mono">
            <div className="flex justify-between items-center py-1.5 border-b border-[#141824]">
              <span>{t('winRate')}</span>
              <span className="text-white font-semibold tabular-nums">
                {trader.winRate30d > 0 ? `${trader.winRate30d.toFixed(2)}%` : '--'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#141824]">
              <span>{t('profitFactor')}</span>
              <span className="text-white font-semibold tabular-nums">
                {trader.sharpeRatio ? trader.sharpeRatio.toFixed(2) : '3.84'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#141824]">
              <span>{t('maxDrawdown30d')}</span>
              <span className="text-white font-semibold tabular-nums">
                {trader.maxDrawdown30d.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span>{t('avgTradesPerDay')}</span>
              <span className="text-white font-semibold tabular-nums">
                {trader.avgTradesPerDay}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Volume */}
        <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">{t('volume')}</h2>
          </div>
          <div className="flex flex-col gap-2 text-xs text-slate-400 font-mono">
            <div className="flex justify-between items-center py-1.5 border-b border-[#141824]">
              <span>{t('volume24hLabel')}</span>
              <span className="text-white font-semibold tabular-nums">$0.00</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#141824]">
              <span>{t('volume30d')}</span>
              <span className="text-white font-semibold tabular-nums">{trader.volume30d}</span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span>{t('aum')}</span>
              <span className="text-white font-semibold tabular-nums">{trader.aumFormatted}</span>
            </div>
          </div>
        </div>

        {/* Card 3: Trading Style */}
        <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">{t('tradingStyle')}</h2>
          </div>
          <div className="flex flex-col gap-2 text-xs text-slate-400 font-mono">
            <div className="flex justify-between items-center gap-2 py-1.5 border-b border-[#141824]">
              <span>{t('style')}</span>
              <div className="flex items-center flex-wrap justify-end gap-1.5">
                {(trader.tradingStylePills || ['Perps', 'Active']).map((pill) => (
                  <span
                    key={pill}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#131b26] text-[#00d2ff] border border-[#00d2ff]/30"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#141824]">
              <span>{t('favToken')}</span>
              <span className="text-white font-semibold">{trader.favToken || 'BTC-PERP'}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#141824]">
              <span>{t('avgHoldingTime')}</span>
              <span className="text-white font-semibold">{trader.avgHoldingTime || '2h 15m'}</span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span>{t('leverage')}</span>
              <span className="text-white font-semibold">{trader.leverageRange || '3x - 10x'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Positions & Deal History Cards */}
      <div className="flex flex-col gap-3 pt-2">
        <div className="grid grid-cols-2 gap-1.5 bg-[#0b0e14] border border-[#1e293b]/70 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('positions')}
            className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'positions'
                ? 'bg-[#1e293b] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('positions')} ({trader.activeDeals.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'history'
                ? 'bg-[#1e293b] text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('tradeHistory')} ({trader.closedDeals.length})
          </button>
        </div>

        {activeTab === 'positions' ? (
          trader.activeDeals.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-[#090b10] rounded-2xl border border-[#161a24]">
              {t('noActiveDealsLeader')}
            </div>
          ) : (
            <div className="space-y-2.5 md:space-y-0 md:grid md:grid-cols-2 md:gap-3">
              {trader.activeDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-3.5 font-mono text-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">{deal.marketSymbol}</span>
                      <span
                        className={`font-bold uppercase text-[10px] px-2 py-0.5 rounded ${
                          deal.side === 'long'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        {deal.leverage}x {deal.side}
                      </span>
                    </div>
                    <span
                      className={`font-bold text-right ${
                        deal.unrealizedPnl >= 0 ? 'text-[#00d2ff]' : 'text-red-400'
                      }`}
                    >
                      {deal.unrealizedPnl >= 0 ? '+' : ''}${deal.unrealizedPnl.toFixed(2)} ({deal.unrealizedPnlPercent >= 0 ? '+' : ''}{deal.unrealizedPnlPercent}%)
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#141824] text-[11px]">
                    <div>
                      <span className="text-slate-500 block">{t('entryPrice')}</span>
                      <span className="text-slate-300 font-semibold">${deal.entryPrice.toLocaleString()}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 block">{t('markPrice')}</span>
                      <span className="text-white font-semibold">${deal.currentPrice.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : trader.closedDeals.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-[#090b10] rounded-2xl border border-[#161a24]">
            {t('noClosedDeals')}
          </div>
        ) : (
          <div className="space-y-2.5 md:space-y-0 md:grid md:grid-cols-2 md:gap-3">
            {trader.closedDeals.map((deal) => (
              <div
                key={deal.id}
                className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-3.5 font-mono text-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{deal.marketSymbol}</span>
                    <span
                      className={`font-bold uppercase text-[10px] px-2 py-0.5 rounded ${
                        deal.side === 'long'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}
                    >
                      {deal.side}
                    </span>
                  </div>
                  <span
                    className={`font-bold ${
                      deal.realizedPnl >= 0 ? 'text-[#00d2ff]' : 'text-red-400'
                    }`}
                  >
                    {deal.realizedPnl >= 0 ? '+' : ''}${deal.realizedPnl.toFixed(2)} (+{deal.realizedPnlPercent}%)
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#141824] text-[11px] text-slate-400">
                  <span>{t('exitPrice')}: <strong className="text-slate-200">${deal.exitPrice.toLocaleString()}</strong></span>
                  <span className="text-slate-500">{deal.closedTime}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
