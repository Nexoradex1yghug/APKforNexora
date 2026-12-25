import React, { useState, useMemo, useEffect } from 'react';
import { useTrading } from '../context/TradingContext';
import { ClosedTrade } from '../types/market';
import { RegisteredUser } from '../types/user';
import { formatPrice } from '../utils/tradingMath';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Award,
  BarChart3,
  CheckCircle,
  XCircle,
  X,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
} from 'lucide-react';

interface ProfitCalendarProps {
  onTradeMarket?: (marketId: string) => void;
  targetUser?: RegisteredUser | null;
}

export const ProfitCalendar: React.FC<ProfitCalendarProps> = ({ onTradeMarket, targetUser }) => {
  const { closedTrades, currentUser, t } = useTrading();
  const activeAccount = targetUser || currentUser;

  // Profit Calendar is strictly for Real/Live trades — Demo balance trades never go to Profit Calendar
  const modeClosedTrades = useMemo(() => {
    if (!activeAccount) return [];
    const curId = activeAccount.id;
    const curEmail = activeAccount.email?.trim().toLowerCase();
    const isPrimaryAdmin = curId === 'NX-94718' || curEmail === 'anatolimarcenko980@gmail.com';

    return closedTrades.filter(tr => {
      if (tr.isDemo) return false;
      if (tr.userId && tr.userId === curId) return true;
      if (tr.userEmail && curEmail && tr.userEmail.trim().toLowerCase() === curEmail) return true;
      if (!tr.userId && !tr.userEmail && isPrimaryAdmin) return true;
      return false;
    });
  }, [closedTrades, activeAccount]);

  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(() => new Date().getMonth());
  const [selectedDayTrades, setSelectedDayTrades] = useState<{
    dateStr: string;
    dayNum: number;
    monthName: string;
    year: number;
    pnl: number;
    trades: ClosedTrade[];
  } | null>(null);

  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  // Auto-focus calendar month when switching accounts:
  // - If the account has closed real trades, jump to its latest trade month (or Sep 2026 for primary admin historical trades)
  // - If the account has no trades, show the current real month
  useEffect(() => {
    setSelectedDayTrades(null);
    if (!activeAccount) return;

    const isPrimaryAdmin =
      activeAccount.id === 'NX-94718' ||
      activeAccount.email?.trim().toLowerCase() === 'anatolimarcenko980@gmail.com';

    if (modeClosedTrades.length > 0) {
      if (isPrimaryAdmin && modeClosedTrades.some(tr => tr.dateString.startsWith('2026-09'))) {
        setCurrentYear(2026);
        setCurrentMonth(8);
        return;
      }
      const latest = [...modeClosedTrades].sort((a, b) => (b.closedAt || 0) - (a.closedAt || 0))[0];
      if (latest?.dateString) {
        const parts = latest.dateString.split('-');
        if (parts.length === 3) {
          const y = parseInt(parts[0], 10);
          const m = parseInt(parts[1], 10) - 1;
          if (!isNaN(y) && !isNaN(m) && m >= 0 && m <= 11) {
            setCurrentYear(y);
            setCurrentMonth(m);
            return;
          }
        }
      }
    }

    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
  }, [activeAccount?.id]);

  const monthNames = [
    t('monthJanuary'), t('monthFebruary'), t('monthMarch'), t('monthApril'), t('monthMay'), t('monthJune'),
    t('monthJuly'), t('monthAugust'), t('monthSeptember'), t('monthOctober'), t('monthNovember'), t('monthDecember')
  ];

  // Group trades by date 'YYYY-MM-DD'
  const tradesByDate = useMemo(() => {
    const map = new Map<string, ClosedTrade[]>();
    modeClosedTrades.forEach(trade => {
      const list = map.get(trade.dateString) || [];
      list.push(trade);
      map.set(trade.dateString, list);
    });
    return map;
  }, [modeClosedTrades]);

  // Aggregate stats for the currently viewed month
  const monthStats = useMemo(() => {
    const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
    const monthTrades = modeClosedTrades.filter(t => t.dateString.startsWith(monthPrefix));

    let netPnl = 0;
    let winCount = 0;
    let lossCount = 0;
    let totalVolume = 0;
    let totalGains = 0;
    let totalLosses = 0;

    // Daily totals map for best/worst day
    const dailyPnlMap = new Map<string, number>();

    monthTrades.forEach(t => {
      netPnl += t.pnl;
      totalVolume += t.sizeUsdc;
      if (t.pnl >= 0) {
        winCount++;
        totalGains += t.pnl;
      } else {
        lossCount++;
        totalLosses += Math.abs(t.pnl);
      }

      const dayCurrent = dailyPnlMap.get(t.dateString) || 0;
      dailyPnlMap.set(t.dateString, dayCurrent + t.pnl);
    });

    let bestDay = { date: '', pnl: 0 };
    let worstDay = { date: '', pnl: 0 };
    let greenDays = 0;
    let redDays = 0;

    dailyPnlMap.forEach((pnl, date) => {
      if (pnl > 0) greenDays++;
      else if (pnl < 0) redDays++;

      if (pnl > bestDay.pnl) bestDay = { date, pnl };
      if (pnl < worstDay.pnl) worstDay = { date, pnl };
    });

    const totalTrades = winCount + lossCount;
    const winRate = totalTrades > 0 ? (winCount / totalTrades) * 100 : 0;
    const profitFactor = totalLosses > 0 ? totalGains / totalLosses : (totalGains > 0 ? 99 : 0);

    return {
      netPnl,
      totalTrades,
      winRate,
      greenDays,
      redDays,
      profitFactor,
      bestDay,
      worstDay,
      totalVolume,
      monthTrades,
    };
  }, [modeClosedTrades, currentYear, currentMonth]);

  // Calendar matrix calculation
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const weeks: Array<Array<{
      dayNumber: number;
      dateString: string;
      isCurrentMonth: boolean;
      pnl: number;
      trades: ClosedTrade[];
    }>> = [];

    let currentWeek: Array<{
      dayNumber: number;
      dateString: string;
      isCurrentMonth: boolean;
      pnl: number;
      trades: ClosedTrade[];
    }> = [];

    // Previous month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const dateString = `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const dayTrades = tradesByDate.get(dateString) || [];
      const dayPnl = dayTrades.reduce((sum, t) => sum + t.pnl, 0);

      currentWeek.push({
        dayNumber: dayNum,
        dateString,
        isCurrentMonth: false,
        pnl: dayPnl,
        trades: dayTrades,
      });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayTrades = tradesByDate.get(dateString) || [];
      const dayPnl = dayTrades.reduce((sum, t) => sum + t.pnl, 0);

      currentWeek.push({
        dayNumber: day,
        dateString,
        isCurrentMonth: true,
        pnl: dayPnl,
        trades: dayTrades,
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    // Next month padding to complete last row
    if (currentWeek.length > 0) {
      let nextDay = 1;
      const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;

      while (currentWeek.length < 7) {
        const dateString = `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-${String(nextDay).padStart(2, '0')}`;
        const dayTrades = tradesByDate.get(dateString) || [];
        const dayPnl = dayTrades.reduce((sum, t) => sum + t.pnl, 0);

        currentWeek.push({
          dayNumber: nextDay,
          dateString,
          isCurrentMonth: false,
          pnl: dayPnl,
          trades: dayTrades,
        });
        nextDay++;
      }
      weeks.push(currentWeek);
    }

    return weeks;
  }, [currentYear, currentMonth, tradesByDate]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
  };

  // Format date readable
  const formatReadableDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1;
    const day = parseInt(parts[2]);
    return `${monthNames[month]} ${day}, ${year}`;
  };

  const formatCompactCellPnl = (val: number): string => {
    const abs = Math.abs(val);
    const sign = val >= 0 ? '+' : '-';
    if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}k`;
    if (abs >= 100) return `${sign}$${Math.round(abs)}`;
    if (abs >= 10) return `${sign}$${abs.toFixed(0)}`;
    return `${sign}$${abs.toFixed(1)}`;
  };

  return (
    <div className="flex flex-col gap-3.5 w-full">
      {/* Top Header & Month Navigation */}
      <div className="flex flex-col gap-3 bg-[#08090d] border border-[#1e293b]/70 rounded-2xl p-3.5 shadow-xl">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#00d2ff]/15 border border-[#00d2ff]/30 flex items-center justify-center text-[#00d2ff] shrink-0">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-white font-sans truncate">
                {t('tradingProfitLossCalendar')}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {activeAccount ? `@${activeAccount.username} · ${activeAccount.id}` : t('dailyPerformanceLog')}
              </p>
            </div>
          </div>

          <button
            onClick={handleGoToToday}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold shrink-0 transition-all border ${
              currentMonth === new Date().getMonth() && currentYear === new Date().getFullYear()
                ? 'bg-[#00d2ff] text-black border-[#00d2ff] font-bold'
                : 'bg-[#10131c] text-slate-300 border-[#1e293b] hover:text-white'
            }`}
          >
            {t('today', 'Today')}
          </button>
        </div>

        {/* Month Selector + View Switcher */}
        <div className="flex flex-col md:flex-row md:items-center gap-2.5">
          <div className="flex items-center justify-between flex-1 bg-[#10131c] p-1 rounded-xl border border-[#1e293b]">
            <button
              onClick={handlePrevMonth}
              className="w-10 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-[#1e293b] flex items-center justify-center transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-1.5 text-xs md:text-sm font-bold text-white font-mono whitespace-nowrap truncate">
              {monthNames[currentMonth]} {currentYear}
            </span>

            <button
              onClick={handleNextMonth}
              className="w-10 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-[#1e293b] flex items-center justify-center transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* View Mode Switcher */}
          <div className="grid grid-cols-2 md:w-72 gap-1 bg-[#10131c] p-1 rounded-xl border border-[#1e293b] shrink-0">
            <button
              onClick={() => setViewMode('calendar')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'calendar' ? 'bg-[#1e293b] text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('calendarView')}
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'list' ? 'bg-[#1e293b] text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('tradeLog')} ({monthStats.monthTrades.length})
            </button>
          </div>
        </div>
      </div>

      {/* Monthly Performance KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
        {/* Net Realized PnL */}
        <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span className="truncate">{t('monthlyNetPnl')}</span>
            {monthStats.netPnl >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-[#00d2ff] shrink-0" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-[#ff4d4d] shrink-0" />
            )}
          </div>
          <div
            className={`text-xl font-extrabold font-mono tabular-nums ${
              monthStats.netPnl >= 0 ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'
            }`}
          >
            {monthStats.netPnl >= 0 ? '+' : ''}${monthStats.netPnl.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-500 font-sans mt-1 truncate">
            {monthStats.totalTrades} {t('closedTradesCount')}
          </div>
        </div>

        {/* Win Rate */}
        <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span className="truncate">{t('winRate')}</span>
            <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          </div>
          <div className="text-xl font-extrabold font-mono text-white tabular-nums">
            {monthStats.winRate.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-400 font-sans mt-1 truncate">
            <span className="text-emerald-400 font-semibold">{monthStats.greenDays}W</span> ·{' '}
            <span className="text-red-400 font-semibold">{monthStats.redDays}L</span> {t('days')}
          </div>
        </div>

        {/* Best Day */}
        <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span className="truncate">{t('bestDay')}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#00d2ff] shrink-0" />
          </div>
          <div className="text-lg font-bold font-mono text-[#00d2ff] tabular-nums">
            {monthStats.bestDay.pnl > 0 ? `+$${monthStats.bestDay.pnl.toFixed(2)}` : '$0.00'}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1 truncate">
            {monthStats.bestDay.date ? formatReadableDate(monthStats.bestDay.date) : t('noTrades')}
          </div>
        </div>

        {/* Worst Day */}
        <div className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
            <span className="truncate">{t('worstDay')}</span>
            <ArrowDownRight className="w-3.5 h-3.5 text-[#ff4d4d] shrink-0" />
          </div>
          <div className="text-lg font-bold font-mono text-[#ff4d4d] tabular-nums">
            {monthStats.worstDay.pnl < 0 ? `-$${Math.abs(monthStats.worstDay.pnl).toFixed(2)}` : '$0.00'}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1 truncate">
            {monthStats.worstDay.date ? formatReadableDate(monthStats.worstDay.date) : t('noTrades')}
          </div>
        </div>

        {/* Profit Factor */}
        <div className="col-span-2 md:col-span-1 bg-[#0a0c10] border border-[#1e293b]/70 rounded-xl p-3 flex md:flex-col items-center md:items-stretch justify-between">
          <div className="flex items-center md:justify-between gap-2 text-slate-400 text-xs md:text-[11px] md:mb-1">
            <span className="md:order-1 order-2">{t('profitFactor')}</span>
            <BarChart3 className="w-4 h-4 md:w-3.5 md:h-3.5 text-purple-400 shrink-0 md:order-2 order-1" />
          </div>
          <div className="text-lg md:text-xl font-extrabold font-mono text-white tabular-nums">
            {monthStats.profitFactor.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Main View: Calendar Matrix OR Mobile Trade Cards */}
      {viewMode === 'calendar' ? (
        <div className="bg-[#08090d] border border-[#1e293b]/70 rounded-2xl overflow-hidden shadow-2xl p-2.5 md:p-4">
          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 gap-1 md:gap-2 mb-1.5 text-center text-[10px] md:text-xs font-mono font-semibold text-slate-400 border-b border-[#1e293b]/60 pb-1.5">
            <span>{t('daySun').slice(0, 3)}</span>
            <span>{t('dayMon').slice(0, 3)}</span>
            <span>{t('dayTue').slice(0, 3)}</span>
            <span>{t('dayWed').slice(0, 3)}</span>
            <span>{t('dayThu').slice(0, 3)}</span>
            <span>{t('dayFri').slice(0, 3)}</span>
            <span>{t('daySat').slice(0, 3)}</span>
          </div>

          {/* Calendar Grid Cells */}
          <div className="flex flex-col gap-1 md:gap-2">
            {calendarDays.map((week, weekIndex) => (
              <div key={'week-' + weekIndex} className="grid grid-cols-7 gap-1 md:gap-2">
                {week.map((dayData, dayIndex) => {
                  const hasTrades = dayData.trades.length > 0;
                  const isProfit = dayData.pnl > 0;
                  const isLoss = dayData.pnl < 0;

                  return (
                    <div
                      key={'day-' + dayIndex}
                      onClick={() => {
                        if (hasTrades) {
                          setSelectedDayTrades({
                            dateStr: dayData.dateString,
                            dayNum: dayData.dayNumber,
                            monthName: monthNames[currentMonth],
                            year: currentYear,
                            pnl: dayData.pnl,
                            trades: dayData.trades,
                          });
                        }
                      }}
                      className={`min-h-[54px] md:min-h-[82px] p-1 md:p-2 rounded-lg md:rounded-xl border transition-all flex flex-col justify-between overflow-hidden ${
                        !dayData.isCurrentMonth
                          ? 'bg-[#06070a]/40 border-[#141620] opacity-30'
                          : hasTrades
                          ? isProfit
                            ? 'bg-[#00d2ff]/[0.06] border-[#00d2ff]/45 active:scale-95 cursor-pointer'
                            : 'bg-red-500/[0.06] border-red-500/45 active:scale-95 cursor-pointer'
                          : 'bg-[#0c0e15] border-[#1e293b]/40'
                      }`}
                    >
                      {/* Top row: Day number & trade count badge */}
                      <div className="flex items-center justify-between gap-0.5 leading-none">
                        <span
                          className={`text-[10px] md:text-xs font-mono font-bold ${
                            !dayData.isCurrentMonth
                              ? 'text-slate-600'
                              : hasTrades
                              ? 'text-white'
                              : 'text-slate-400'
                          }`}
                        >
                          {dayData.dayNumber}
                        </span>
                        {hasTrades && (
                          <span className="text-[9px] md:text-[10px] font-mono text-slate-400 font-semibold">
                            {dayData.trades.length}
                          </span>
                        )}
                      </div>

                      {/* Daily Compact PnL Display */}
                      <div className="text-center leading-tight pb-0.5">
                        {hasTrades ? (
                          <span
                            className={`block text-[10px] md:text-xs font-extrabold font-mono tracking-tighter tabular-nums truncate ${
                              isProfit
                                ? 'text-[#00d2ff]'
                                : isLoss
                                ? 'text-[#ff4d4d]'
                                : 'text-slate-300'
                            }`}
                          >
                            {formatCompactCellPnl(dayData.pnl)}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-700 font-mono">—</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Quick Legend / Guide */}
          <div className="flex items-center justify-between pt-3 mt-2.5 border-t border-[#1e293b]/50 text-[11px] text-slate-400 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-[#00d2ff]/25 border border-[#00d2ff]" />
                <span>{t('profitableDayGreen')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-red-500/25 border border-red-500" />
                <span>{t('lossDayRed')}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Trade Log Cards */
        <div className="space-y-2.5 md:space-y-0 md:grid md:grid-cols-2 md:gap-3">
          {monthStats.monthTrades.length === 0 ? (
            <div className="bg-[#08090d] border border-[#1e293b]/70 rounded-2xl p-8 text-center text-xs text-slate-500 font-sans md:col-span-2">
              {t('noTradesRecordedFor')} {monthNames[currentMonth]} {currentYear}.
            </div>
          ) : (
            monthStats.monthTrades.map((trade) => {
              const isProfit = trade.pnl >= 0;
              return (
                <div
                  key={trade.id}
                  className="bg-[#0a0c10] border border-[#1e293b]/70 rounded-2xl p-3.5 font-mono text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-white text-sm">{trade.symbol}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          trade.side === 'long'
                            ? 'bg-[#00d2ff]/15 text-[#00d2ff]'
                            : 'bg-red-500/15 text-[#ff4d4d]'
                        }`}
                      >
                        {trade.leverage}x {trade.side}
                      </span>
                    </div>
                    <div className={`text-right font-bold tabular-nums ${isProfit ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
                      {isProfit ? '+' : ''}${trade.pnl.toFixed(2)} ({isProfit ? '+' : ''}{trade.pnlPercent.toFixed(1)}%)
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#141824] text-[11px] text-slate-400">
                    <span>{formatPrice(trade.entryPrice)} → {formatPrice(trade.exitPrice)}</span>
                    <span className="text-slate-500">{trade.dateString} · ${trade.sizeUsdc.toFixed(0)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Day Details Modal */}
      {selectedDayTrades && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedDayTrades(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[440px] md:max-w-lg bg-[#0a0c10] border-t border-x md:border border-[#1e293b] rounded-t-3xl md:rounded-3xl p-4 md:p-5 pb-safe md:pb-5 shadow-2xl overflow-y-auto max-h-[90dvh] font-sans"
          >
            <div className="w-10 h-1 rounded-full bg-slate-700 mx-auto mb-3 md:hidden" />

            <button
              onClick={() => setSelectedDayTrades(null)}
              className="absolute top-3.5 right-3.5 w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-[#1e293b] flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="mb-3 pr-10">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                {t('dailyPerformanceLog')}
              </span>
              <h3 className="text-base font-bold text-white">
                {formatReadableDate(selectedDayTrades.dateStr)}
              </h3>
            </div>

            {/* Net PnL Card */}
            <div
              className={`p-3.5 rounded-xl border mb-3.5 font-mono flex items-center justify-between ${
                selectedDayTrades.pnl >= 0
                  ? 'bg-[#00d2ff]/10 border-[#00d2ff]/40 text-[#00d2ff]'
                  : 'bg-red-500/10 border-red-500/40 text-[#ff4d4d]'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase tracking-wider block opacity-80">
                  {t('totalDayNetPnl')}
                </span>
                <span className="text-xl font-black">
                  {selectedDayTrades.pnl >= 0 ? '+' : ''}${selectedDayTrades.pnl.toFixed(2)} USD
                </span>
              </div>
              <div className="text-right text-xs">
                <span>{selectedDayTrades.trades.length} {t('tradesExecutedLabel')}</span>
              </div>
            </div>

            {/* List of Trades for this day */}
            <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
              <span className="text-xs font-bold text-slate-400 block mb-1">
                {t('executionBreakdown')}
              </span>
              {selectedDayTrades.trades.map((tItem, idx) => {
                const isWin = tItem.pnl >= 0;
                return (
                  <div
                    key={tItem.id || idx}
                    className="p-3 bg-[#11141e] border border-[#1e293b]/70 rounded-xl flex items-center justify-between text-xs font-mono"
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{tItem.symbol}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                            tItem.side === 'long' ? 'bg-[#00d2ff]/20 text-[#00d2ff]' : 'bg-red-500/20 text-[#ff4d4d]'
                          }`}
                        >
                          {tItem.leverage}x {tItem.side}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 mt-0.5">
                        {formatPrice(tItem.entryPrice)} → {formatPrice(tItem.exitPrice)}
                      </span>
                    </div>

                    <div className="text-right">
                      <div className={`font-bold text-sm ${isWin ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
                        {isWin ? '+' : ''}${tItem.pnl.toFixed(2)}
                      </div>
                      <div className={`text-[10px] ${isWin ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'}`}>
                        {isWin ? '+' : ''}{tItem.pnlPercent.toFixed(2)}% ROI
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Close button */}
            <div className="mt-4 pt-3 border-t border-[#1e293b]/60">
              <button
                onClick={() => setSelectedDayTrades(null)}
                className="w-full h-12 rounded-xl bg-[#00d2ff] hover:bg-[#00bfe8] text-black font-bold text-sm transition-colors"
              >
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
