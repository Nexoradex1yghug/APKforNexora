import React, { useState } from 'react';
import { Position } from '../types/market';
import { useTrading } from '../context/TradingContext';
import { formatPrice } from '../utils/tradingMath';
import { SharePnlModal } from './SharePnlModal';
import { EditTpSlModal } from './EditTpSlModal';
import { Share2, SlidersHorizontal, XCircle, ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';
import { CryptoLogo } from './CryptoLogo';

interface PositionsTrackerProps {
  onSelectMarket?: (marketId: string) => void;
  onOpenCalendar?: () => void;
}

export const PositionsTracker: React.FC<PositionsTrackerProps> = ({ onSelectMarket, onOpenCalendar }) => {
  const { positions, orders, closedTrades, demoClosedTrades, closePosition, updateTpSl, cancelOrder, isDemoMode, currentUser, t } = useTrading();
  const [activeTab, setActiveTab] = useState<'positions' | 'orders' | 'history'>('positions');
  const [sharePosition, setSharePosition] = useState<Position | null>(null);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);

  const modePositions = positions.filter(p => (isDemoMode ? Boolean(p.isDemo) : !p.isDemo));
  const sourceHistory = isDemoMode ? demoClosedTrades : closedTrades;
  const modeClosedTrades = sourceHistory.filter(tr => {
    if (!currentUser) return false;
    const curId = currentUser.id;
    const curEmail = currentUser.email?.trim().toLowerCase();
    const isPrimaryAdmin = curId === 'NX-94718' || curEmail === 'anatolimarcenko980@gmail.com';
    if (tr.userId && tr.userId === curId) return true;
    if (tr.userEmail && curEmail && tr.userEmail.trim().toLowerCase() === curEmail) return true;
    if (!tr.userId && !tr.userEmail && isPrimaryAdmin) return true;
    return false;
  });

  return (
    <div className="flex flex-col bg-[#08090d] border border-[#1e293b]/70 rounded-xl overflow-hidden shadow-2xl text-xs font-sans">
      {/* Tracker Header & Tabs */}
      <div className="flex flex-col gap-2 px-3 py-2.5 border-b border-[#1e293b] bg-[#0c0d12]">
        <div className="flex items-center gap-1 bg-[#14161f] p-1 rounded-xl border border-[#1e293b]/60 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('positions')}
            className={`flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'positions'
                ? 'bg-[#1e293b] text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{t('positions')}</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${modePositions.length > 0 ? 'bg-[#00d2ff]/20 text-[#00d2ff]' : 'bg-slate-800 text-slate-500'}`}>
              {modePositions.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-[#1e293b] text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{t('openOrders')}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-slate-800 text-slate-500">
              {orders.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-[#1e293b] text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{t('tradeHistory')}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-slate-800 text-slate-400">
              {modeClosedTrades.length}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono">
          <div className="text-slate-400">
            {t('netUnrlPnl')}:{' '}
            <span
              className={`font-bold ${
                modePositions.reduce((s, p) => s + p.unrealizedPnl, 0) >= 0 ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'
              }`}
            >
              ${modePositions.reduce((s, p) => s + p.unrealizedPnl, 0).toFixed(2)}
            </span>
          </div>
          {onOpenCalendar && !isDemoMode && (
            <button
              onClick={onOpenCalendar}
              className="text-[11px] font-mono text-[#00d2ff] hover:underline font-semibold"
            >
              {t('profitCalendar')} →
            </button>
          )}
        </div>
      </div>

      {/* Main Tab Content (Mobile Cards) */}
      <div>
        {activeTab === 'positions' ? (
          modePositions.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <div className="w-11 h-11 rounded-full bg-[#141620] border border-[#1e293b] flex items-center justify-center mx-auto mb-2.5 text-slate-500">
                <Layers className="w-5 h-5" />
              </div>
              <p className="text-slate-300 font-medium text-xs mb-1">{t('noOpenPositions')}</p>
            </div>
          ) : (
            <div className="divide-y divide-[#1e293b]/50">
              {modePositions.map((pos) => {
                const isLong = pos.side === 'long';
                const isProfit = pos.unrealizedPnl >= 0;

                return (
                  <div
                    key={pos.id}
                    className="p-3.5 flex flex-col gap-2.5"
                  >
                    {/* Header Row: Market + Side + PnL */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CryptoLogo symbol={pos.baseAsset || pos.symbol.split('-')[0]} size="xs" />
                        <button
                          onClick={() => onSelectMarket?.(pos.marketId)}
                          className="font-bold text-white hover:text-[#00d2ff] transition-colors font-mono text-sm truncate"
                        >
                          {pos.symbol}
                        </button>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase shrink-0 ${
                            isLong
                              ? 'bg-[#00d2ff]/15 text-[#00d2ff] border border-[#00d2ff]/30'
                              : 'bg-[#ff4d4d]/15 text-[#ff4d4d] border border-[#ff4d4d]/30'
                          }`}
                        >
                          {pos.leverage}x {pos.side}
                        </span>
                      </div>

                      <div className="text-right font-mono shrink-0">
                        <div className={`font-bold text-sm tabular-nums ${isProfit ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
                          {isProfit ? '+' : ''}${pos.unrealizedPnl.toFixed(2)}
                        </div>
                        <div className={`text-[10px] tabular-nums ${isProfit ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
                          ({isProfit ? '+' : ''}{pos.unrealizedPnlPercent.toFixed(2)}%)
                        </div>
                      </div>
                    </div>

                    {/* 2x2 Metrics Grid */}
                    <div className="grid grid-cols-2 gap-2 bg-[#0c0e15] border border-[#1e293b]/50 rounded-xl p-2.5 font-mono text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[10px] font-sans">{t('size')}</span>
                        <span className="text-slate-200 font-semibold">{pos.size.toFixed(4)} {pos.baseAsset}</span>
                        <span className="text-slate-500 text-[10px] ml-1">(${pos.sizeUsdc.toFixed(0)})</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block text-[10px] font-sans">{t('entryPrice')}</span>
                        <span className="text-slate-200 font-semibold tabular-nums">{formatPrice(pos.entryPrice)}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] font-sans">{t('markPrice')}</span>
                        <span className="text-white font-semibold tabular-nums">{formatPrice(pos.markPrice)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block text-[10px] font-sans">{t('liqPrice')}</span>
                        <span className="text-[#ff4d4d] font-bold tabular-nums">
                          {pos.liqPrice > 0 ? formatPrice(pos.liqPrice) : t('none')}
                        </span>
                      </div>
                    </div>

                    {/* Touch-comfortable Action Row */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setEditingPosition(pos)}
                        className="min-h-[40px] px-2.5 rounded-xl bg-[#141620] hover:bg-[#1e293b] text-slate-200 border border-[#1e293b] text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                        <span>TP/SL</span>
                      </button>

                      <button
                        onClick={() => setSharePosition(pos)}
                        className="min-h-[40px] px-2.5 rounded-xl bg-[#141620] hover:bg-[#1e293b] text-slate-200 border border-[#1e293b] text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95"
                      >
                        <Share2 className="w-3.5 h-3.5 text-[#00d2ff]" />
                        <span>{t('share')}</span>
                      </button>

                      <button
                        onClick={() => closePosition(pos.id)}
                        className="min-h-[40px] px-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 font-bold text-xs font-mono flex items-center justify-center transition-colors active:scale-95"
                      >
                        {t('marketClose')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : activeTab === 'orders' ? (
          orders.length === 0 ? (
            <div className="py-10 px-4 text-center text-slate-500 text-xs">
              {t('noOpenOrders')}
            </div>
          ) : (
            <div className="divide-y divide-[#1e293b]/40">
              {orders.map(order => (
                <div key={order.id} className="p-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CryptoLogo symbol={order.symbol.split('-')[0]} size="xs" />
                    <div className="min-w-0">
                      <span className="font-bold text-white font-mono block truncate">{order.symbol}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">
                        {order.side} · {order.type}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => cancelOrder(order.id)}
                    className="min-h-[38px] px-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-1 shrink-0 active:scale-95"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{t('cancel')}</span>
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          modeClosedTrades.length === 0 ? (
            <div className="py-10 px-4 text-center text-slate-500 text-xs">
              {t('noClosedTrades')}
            </div>
          ) : (
            <div className="divide-y divide-[#1e293b]/40">
              {modeClosedTrades.slice(0, 12).map(trade => {
                const isProfit = trade.pnl >= 0;
                return (
                  <div key={trade.id} className="p-3.5 flex flex-col gap-1.5 font-mono text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CryptoLogo symbol={trade.symbol.split('-')[0]} size="xs" />
                        <span className="font-bold text-white truncate">{trade.symbol}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          trade.side === 'long' ? 'bg-[#00d2ff]/15 text-[#00d2ff]' : 'bg-red-500/15 text-[#ff4d4d]'
                        }`}>
                          {trade.leverage}x {trade.side}
                        </span>
                      </div>
                      <span className={`font-bold tabular-nums shrink-0 ${isProfit ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
                        {isProfit ? '+' : ''}${trade.pnl.toFixed(2)} ({isProfit ? '+' : ''}{trade.pnlPercent.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{trade.dateString}</span>
                      <span>
                        {formatPrice(trade.entryPrice)} → {formatPrice(trade.exitPrice)} · ${trade.sizeUsdc.toFixed(0)}
                      </span>
                    </div>
                  </div>
                );
              })}

              {onOpenCalendar && !isDemoMode && (
                <div className="p-3 bg-[#0c0e15] text-center border-t border-[#1e293b]/40">
                  <button
                    onClick={onOpenCalendar}
                    className="min-h-[40px] px-4 text-xs text-[#00d2ff] hover:underline font-semibold font-mono"
                  >
                    {t('viewAllTradesInCalendar')} ({modeClosedTrades.length}) →
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </div>

      {/* Share PnL Modal */}
      {sharePosition && (
        <SharePnlModal
          position={sharePosition}
          onClose={() => setSharePosition(null)}
        />
      )}

      {/* Edit TP/SL Modal */}
      {editingPosition && (
        <EditTpSlModal
          position={editingPosition}
          onSave={(tp, sl) => updateTpSl(editingPosition.id, tp, sl)}
          onClose={() => setEditingPosition(null)}
        />
      )}
    </div>
  );
};
