import React, { useState, useMemo } from 'react';
import { useTrading } from '../context/TradingContext';
import { RegisteredUser, SUPERADMIN_EMAIL, SUPERADMIN_EMAILS } from '../types/user';
import { ClosedTrade } from '../types/market';
import { MasterTrader, MasterTraderDeal, MasterTraderClosedDeal } from '../data/copytradingData';
import { formatPrice } from '../utils/tradingMath';
import { CryptoLogo } from './CryptoLogo';
import { Identicon } from './Identicon';
import { GmailSenderConnectionCard } from './GmailVerificationModal';
import { ProfitCalendar } from './ProfitCalendar';
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  DollarSign,
  TrendingUp,
  History,
  UserCheck,
  UserPlus,
  Edit3,
  Trash2,
  PlusCircle,
  Check,
  CheckCircle2,
  AlertCircle,
  Search,
  ArrowRight,
  ExternalLink,
  Calendar as CalendarIcon,
  Sparkles,
  Zap,
  Lock,
  ArrowUpDown,
  RefreshCw,
  Award,
  Flame,
  ChevronRight,
  ChevronDown,
  X,
  Sliders,
  Wallet,
} from 'lucide-react';

interface AdminPanelProps {
  onBackToTerminal?: () => void;
  onNavigateToCalendar?: () => void;
  onNavigateToCopytrading?: () => void;
}

type AdminTab = 'balances' | 'trades' | 'copytrading' | 'overview';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onBackToTerminal,
  onNavigateToCalendar,
  onNavigateToCopytrading,
}) => {
  const {
    currentUser,
    registeredUsers,
    updateUserBalance,
    updateUserTrades,
    adminAddTrade,
    adminEditTrade,
    adminDeleteTrade,
    adminPromoteToMasterTrader,
    adminRemoveMasterTrader,
    adminUpdateMasterTrader,
    adminCreateUser,
    adminDeleteUser,
    switchUser,
    masterTraders,
    closedTrades,
    markets,
    liveBalance,
    isAdmin,
    loginUser,
    t,
  } = useTrading();

  const [activeTab, setActiveTab] = useState<AdminTab>('balances');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Authorization Check: Strictly restricted to anatolimarcenko980@gmail.com
  const isAuthorizedAdmin = Boolean(
    isAdmin &&
    currentUser &&
    currentUser.email?.trim().toLowerCase() === SUPERADMIN_EMAIL.toLowerCase()
  );

  // Selected User for details / edit
  const [selectedUserId, setSelectedUserId] = useState<string>(
    currentUser?.id || registeredUsers[0]?.id || 'NX-94718'
  );
  const selectedUser = useMemo(() => {
    return registeredUsers.find((u) => u.id === selectedUserId) || registeredUsers[0];
  }, [registeredUsers, selectedUserId]);

  // Balance Editing Modal / Form
  const [editingBalanceUser, setEditingBalanceUser] = useState<RegisteredUser | null>(null);
  const [newUsdcBalance, setNewUsdcBalance] = useState<string>('0');
  const [tokenAdjustments, setTokenAdjustments] = useState<Record<string, string>>({
    BTC: '0.25',
    ETH: '3.5',
    SOL: '25.0',
    HYPE: '150.0',
  });

  // Trades Management State
  const [tradeSearchUser, setTradeSearchUser] = useState<string>('');
  const [isAddingTradeModal, setIsAddingTradeModal] = useState<boolean>(false);
  const [editingTrade, setEditingTrade] = useState<ClosedTrade | null>(null);
  const [showUserCalendarPreview, setShowUserCalendarPreview] = useState<boolean>(true);

  // New Trade Form Fields
  const [tradeMarketId, setTradeMarketId] = useState<string>('BTC-USDC');
  const [tradeSide, setTradeSide] = useState<'long' | 'short'>('long');
  const [tradeLeverage, setTradeLeverage] = useState<number>(50);
  const [tradeEntryPrice, setTradeEntryPrice] = useState<string>('86420.00');
  const [tradeExitPrice, setTradeExitPrice] = useState<string>('87150.00');
  const [tradeSizeUsdc, setTradeSizeUsdc] = useState<string>('4925.94');
  const [tradePnl, setTradePnl] = useState<string>('56.00');
  const [tradePnlPercent, setTradePnlPercent] = useState<string>('42.24');
  const [tradeDate, setTradeDate] = useState<string>('2026-09-23');

  // Copytrading Promotion Modal
  const [isPromoteModalOpen, setIsPromoteModalOpen] = useState<boolean>(false);
  const [promoteUserId, setPromoteUserId] = useState<string>('');
  const [promoteName, setPromoteName] = useState<string>('');
  const [promoteHandle, setPromoteHandle] = useState<string>('');
  const [promoteBio, setPromoteBio] = useState<string>('');
  const [promoteRank, setPromoteRank] = useState<number>(1);
  const [promote30dPnlPct, setPromote30dPnlPct] = useState<string>('92.40');
  const [promote30dPnlAmt, setPromote30dPnlAmt] = useState<string>('68450');
  const [promoteWinRate, setPromoteWinRate] = useState<string>('96.80');
  const [promoteAum, setPromoteAum] = useState<string>('245000');
  const [promoteCopiers, setPromoteCopiers] = useState<string>('3920');
  const [promoteDrawdown, setPromoteDrawdown] = useState<string>('0.00');
  const [promoteProfitShare, setPromoteProfitShare] = useState<number>(10);
  const [promoteBias, setPromoteBias] = useState<string>('Bullish');
  const [promoteVerified, setPromoteVerified] = useState<boolean>(true);
  const [promoteStyleTags, setPromoteStyleTags] = useState<string>('Perps, HFT, Alpha, Hyperliquid L1');

  // Search in user list
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');

  const filteredUsers = useMemo(() => {
    if (!userSearchQuery.trim()) return registeredUsers;
    const q = userSearchQuery.toLowerCase();
    return registeredUsers.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        (u.fullName && u.fullName.toLowerCase().includes(q))
    );
  }, [registeredUsers, userSearchQuery]);

  // Trades associated with currently selected user (Real/Live trades only)
  const userTrades = useMemo(() => {
    if (!selectedUser) return [];
    return closedTrades.filter(
      (tradeItem) =>
        !tradeItem.isDemo &&
        (tradeItem.userId === selectedUser.id ||
          tradeItem.userEmail?.toLowerCase() === selectedUser.email.toLowerCase() ||
          (!tradeItem.userId && selectedUser.id === 'NX-94718'))
    );
  }, [closedTrades, selectedUser]);

  // Show Toast
  const triggerFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 3500);
  };

  // If NOT authorized admin
  if (!isAuthorizedAdmin) {
    return (
      <div className="w-full py-10 px-1 font-sans text-center">
        <div className="bg-[#0b0e14] border border-red-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-white mb-2">{t('accessDenied', 'Access Denied')}</h2>
          <p className="text-slate-400 text-xs leading-relaxed mb-5 break-words">
            The SuperAdmin Management Panel is strictly restricted to{' '}
            <strong className="text-white font-mono">{SUPERADMIN_EMAIL}</strong>.
          </p>

          {onBackToTerminal && (
            <button
              onClick={onBackToTerminal}
              className="w-full h-12 px-5 rounded-xl bg-[#141a27] hover:bg-[#1d2538] border border-[#222a3d] text-slate-200 text-sm font-semibold transition-colors active:scale-[0.98]"
            >
              {t('backToTradingTerminal', 'Back to Trading Terminal')}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Handle Quick Balance Set
  const handleQuickAddBalance = (user: RegisteredUser, delta: number) => {
    const isCurrent =
      user.id === currentUser?.id ||
      Boolean(currentUser && user.email.toLowerCase() === currentUser.email.toLowerCase());
    const current = isCurrent ? liveBalance : (user.balance ?? 0.0);
    const updated = Math.max(0, current + delta);
    updateUserBalance(user.id, updated, undefined, isCurrent);
    triggerFeedback(
      'success',
      `Updated ${user.username}'s USDC balance: $${current.toLocaleString()} → $${updated.toLocaleString()}${
        isCurrent ? ' (Reflected in Header & Terminal)' : ''
      }`
    );
  };

  // Handle Custom Balance Save
  const handleSaveCustomBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBalanceUser) return;
    const num = parseFloat(newUsdcBalance);
    if (isNaN(num) || num < 0) {
      triggerFeedback('error', 'Please enter a valid positive number for balance.');
      return;
    }
    const tokenParsed: Record<string, number> = {};
    Object.entries(tokenAdjustments).forEach(([k, v]) => {
      const parsed = parseFloat(v);
      if (!isNaN(parsed) && parsed >= 0) {
        tokenParsed[k] = parsed;
      }
    });

    const isCurrent =
      editingBalanceUser.id === currentUser?.id ||
      Boolean(currentUser && editingBalanceUser.email.toLowerCase() === currentUser.email.toLowerCase());

    updateUserBalance(editingBalanceUser.id, num, tokenParsed, isCurrent);
    triggerFeedback(
      'success',
      `Saved ${editingBalanceUser.username}'s balance: $${num.toLocaleString()} USDC${
        isCurrent ? ' (Reflected in Header & Terminal)' : ''
      }`
    );
    setEditingBalanceUser(null);
  };

  // Open Trade Add Modal with sensible defaults
  const handleOpenAddTrade = () => {
    setTradeMarketId('BTC-USDC');
    setTradeSide('long');
    setTradeLeverage(50);
    const currentPrice = markets.find((m) => m.id === 'BTC-USDC')?.price || 87850;
    setTradeEntryPrice((currentPrice * 0.99).toFixed(2));
    setTradeExitPrice((currentPrice * 1.01).toFixed(2));
    setTradeSizeUsdc('5000.00');
    setTradePnl('56.00');
    setTradePnlPercent('42.24');
    setTradeDate(new Date().toISOString().split('T')[0]);
    setEditingTrade(null);
    setIsAddingTradeModal(true);
  };

  // Open Trade Edit Modal
  const handleOpenEditTrade = (trade: ClosedTrade) => {
    setEditingTrade(trade);
    setTradeMarketId(trade.marketId);
    setTradeSide(trade.side);
    setTradeLeverage(trade.leverage);
    setTradeEntryPrice(trade.entryPrice.toString());
    setTradeExitPrice(trade.exitPrice.toString());
    setTradeSizeUsdc(trade.sizeUsdc.toString());
    setTradePnl(trade.pnl.toString());
    setTradePnlPercent(trade.pnlPercent.toString());
    setTradeDate(trade.dateString);
    setIsAddingTradeModal(true);
  };

  // Submit Trade (Add or Edit)
  const handleSaveTrade = (e: React.FormEvent) => {
    e.preventDefault();
    const entry = parseFloat(tradeEntryPrice);
    const exit = parseFloat(tradeExitPrice);
    const notional = parseFloat(tradeSizeUsdc);
    const pnlVal = parseFloat(tradePnl);
    const pnlPct = parseFloat(tradePnlPercent);

    if (isNaN(entry) || isNaN(exit) || isNaN(pnlVal)) {
      triggerFeedback('error', 'Please fill all numeric fields correctly.');
      return;
    }

    if (editingTrade) {
      adminEditTrade(editingTrade.id, {
        marketId: tradeMarketId,
        symbol: tradeMarketId,
        side: tradeSide,
        leverage: tradeLeverage,
        entryPrice: entry,
        exitPrice: exit,
        sizeUsdc: notional,
        pnl: pnlVal,
        pnlPercent: pnlPct,
        dateString: tradeDate,
      });
      triggerFeedback('success', `Trade ${editingTrade.id} successfully updated!`);
    } else {
      const targetUser = selectedUser;
      adminAddTrade(targetUser.id, {
        userId: targetUser.id,
        userEmail: targetUser.email,
        marketId: tradeMarketId,
        symbol: tradeMarketId,
        side: tradeSide,
        leverage: tradeLeverage,
        entryPrice: entry,
        exitPrice: exit,
        size: entry > 0 ? notional / entry : 0.1,
        sizeUsdc: notional,
        pnl: pnlVal,
        pnlPercent: pnlPct,
        closedAt: new Date(tradeDate).getTime() || Date.now(),
        dateString: tradeDate,
        isDemo: false,
      });
      triggerFeedback(
        'success',
        `New trade added for ${targetUser.username}: ${pnlVal >= 0 ? '+' : ''}$${pnlVal} on ${tradeDate}!`
      );
    }
    setIsAddingTradeModal(false);
    setEditingTrade(null);
  };

  // Open Promotion Modal for a specific user
  const handleOpenPromote = (user: RegisteredUser) => {
    setPromoteUserId(user.id);
    setPromoteName(user.fullName || user.username);
    setPromoteHandle(`@${user.username}`);
    setPromoteBio(
      `Hyperliquid L1 algorithmic HFT scalper & perpetuals specialist. Powered by ${user.username}'s quant engine.`
    );
    setPromoteRank(masterTraders.length + 1);
    setPromote30dPnlPct('94.50');
    setPromote30dPnlAmt('84200');
    setPromoteWinRate('97.30');
    setPromoteAum('245000');
    setPromoteCopiers('3840');
    setPromoteDrawdown('0.00');
    setPromoteProfitShare(10);
    setPromoteBias('Bullish');
    setPromoteVerified(true);
    setPromoteStyleTags('Perps, HFT, Alpha, Low Drawdown');
    setIsPromoteModalOpen(true);
  };

  // Confirm Promotion to Copytrading
  const handleConfirmPromotion = (e: React.FormEvent) => {
    e.preventDefault();
    const userToPromote = registeredUsers.find((u) => u.id === promoteUserId);
    if (!userToPromote) return;

    const tagsArray = promoteStyleTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const activeDeals: MasterTraderDeal[] = [
      {
        id: 'deal-adm-1',
        marketSymbol: 'BTC-USDC',
        marketName: 'Bitcoin Perpetual',
        side: 'long',
        leverage: 20,
        entryPrice: 87400.0,
        currentPrice: 88250.0,
        size: 2.5,
        unrealizedPnl: 2125.0,
        unrealizedPnlPercent: 19.45,
        openTime: '1 hour ago',
        tpPrice: 91500.0,
        slPrice: 86000.0,
      },
      {
        id: 'deal-adm-2',
        marketSymbol: 'SOL-USDC',
        marketName: 'Solana Perpetual',
        side: 'long',
        leverage: 15,
        entryPrice: 182.5,
        currentPrice: 186.2,
        size: 50,
        unrealizedPnl: 185.0,
        unrealizedPnlPercent: 30.41,
        openTime: '3 hours ago',
        tpPrice: 198.0,
        slPrice: 177.0,
      },
    ];

    const closedDeals: MasterTraderClosedDeal[] = [
      {
        id: 'closed-adm-1',
        marketSymbol: 'ETH-USDC',
        side: 'long',
        leverage: 25,
        entryPrice: 2620.0,
        exitPrice: 2695.0,
        realizedPnl: 4687.5,
        realizedPnlPercent: 71.56,
        closedTime: 'Oct 24, 2026',
        duration: '18 hours',
      },
    ];

    const res = adminPromoteToMasterTrader(userToPromote.id, {
      id: userToPromote.walletAddress || userToPromote.id,
      name: promoteName.trim() || userToPromote.username,
      handle: promoteHandle.trim().startsWith('@')
        ? promoteHandle.trim()
        : `@${promoteHandle.trim()}`,
      address: userToPromote.walletAddress || '0x7F41...b92E',
      shortAddress: userToPromote.walletAddress
        ? `${userToPromote.walletAddress.slice(0, 6)}...${userToPromote.walletAddress.slice(-4)}`
        : userToPromote.id,
      verified: promoteVerified,
      avatarColor: 'from-amber-400 to-rose-600',
      avatarInitials: (promoteName || userToPromote.username).slice(0, 2).toUpperCase(),
      rank: promoteRank,
      bio: promoteBio,
      isTopProfitable: parseFloat(promote30dPnlPct) > 50,
      totalPnl: parseFloat(promote30dPnlAmt) || 68450,
      totalPnlPercent: parseFloat(promote30dPnlPct) || 94.5,
      winRate: parseFloat(promoteWinRate) || 97.3,
      copiersCount: parseInt(promoteCopiers) || 3840,
      aum: parseFloat(promoteAum) || 245000,
      maxDrawdown: parseFloat(promoteDrawdown) || 0.0,
      profitSharePercent: promoteProfitShare || 10,
      sharpeRatio: 4.52,
      bias: promoteBias,
      volume30d: `$${((parseFloat(promoteAum) || 245000) * 0.45).toFixed(1)}M`,
      aumFormatted: `$${((parseFloat(promoteAum) || 245000) / 1000).toFixed(1)}K`,
      avgTradesPerDay: 48.5,
      winRate30d: parseFloat(promoteWinRate) || 97.3,
      maxDrawdown30d: parseFloat(promoteDrawdown) || 0.0,
      lead30dPnlPercent: parseFloat(promote30dPnlPct) || 94.5,
      lead30dPnlAmount: parseFloat(promote30dPnlAmt) || 68450,
      sparkline: [20, 24, 30, 38, 45, 52, 60, 68, 74, 82, 88, 94.5],
      perpsTotalValue: parseFloat(promoteAum) || 245000,
      unrealizedPnl: 2310.0,
      unrealizedPnlPercent: 1.15,
      marginUsed: 45000.0,
      availableMargin: 200000.0,
      tradingStylePills: tagsArray.length > 0 ? tagsArray : ['Perps', 'HFT', 'Alpha'],
      favToken: 'BTC-PERP',
      avgHoldingTime: '2h 45m',
      leverageRange: '5x - 50x',
      tags: ['Verified Master', '#1 30D PnL', 'Zero Drawdown', 'Hyperliquid Native'],
      activeDeals,
      closedDeals,
    });

    if (res.success) {
      triggerFeedback(
        'success',
        `Successfully promoted ${userToPromote.username} to Copytrading Master Leaders!`
      );
      setIsPromoteModalOpen(false);
    } else {
      triggerFeedback('error', res.error || 'Failed to promote to copytrading.');
    }
  };

  return (
    <div className="w-full space-y-4 font-sans text-white animate-in fade-in duration-200">
      {/* Toast Feedback */}
      {feedback && (
        <div
          className={`fixed top-16 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[416px] z-50 px-3.5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-mono font-bold animate-in slide-in-from-top-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-500 text-black shadow-emerald-500/25'
              : 'bg-red-500 text-white shadow-red-500/25'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="leading-snug break-words">{feedback.message}</span>
        </div>
      )}

      {/* Top SuperAdmin Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-[#141208] via-[#10131d] to-[#080d19] border border-amber-500/40 shadow-xl relative overflow-hidden space-y-3.5">
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-start gap-3 relative z-10">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-600 p-0.5 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
            <div className="w-full h-full bg-[#0a0d14] rounded-[14px] flex items-center justify-center text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base font-black text-white tracking-tight leading-tight">
                {t('superAdminControlTerminal', 'SuperAdmin Control Terminal')}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                {t('masterRootAccess', 'MASTER ROOT')}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-mono truncate">
              <strong className="text-white">{SUPERADMIN_EMAIL}</strong>
            </p>
          </div>
        </div>

        {/* Quick Return & Fast Links */}
        <div className="flex items-center gap-2 flex-wrap md:flex-nowrap relative z-10">
          {onNavigateToCalendar && (
            <button
              onClick={onNavigateToCalendar}
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#141a27] hover:bg-[#1f283d] border border-[#232c40] text-xs font-mono text-slate-200 transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <CalendarIcon className="w-3.5 h-3.5 text-[#00d2ff] shrink-0" />
              <span className="truncate">{t('profitCalendar', 'Calendar')}</span>
            </button>
          )}
          {onNavigateToCopytrading && (
            <button
              onClick={onNavigateToCopytrading}
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#141a27] hover:bg-[#1f283d] border border-[#232c40] text-xs font-mono text-slate-200 transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <Users className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span className="truncate">{t('copytrading', 'Copy')}</span>
            </button>
          )}
          {onBackToTerminal && (
            <button
              onClick={onBackToTerminal}
              className="w-full md:w-auto md:flex-1 min-h-[42px] px-4 rounded-xl bg-white text-black font-extrabold text-xs hover:bg-slate-200 transition-all flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98]"
            >
              <span>{t('backToTrade', 'Back to Trade')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Gmail Verification Sender Setup */}
      <GmailSenderConnectionCard />

      {/* Admin KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
        <div className="p-3.5 rounded-2xl bg-[#090b10] border border-[#1b2130] shadow-lg">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
            <span className="truncate">{t('registeredUsers', 'Users')}</span>
            <Users className="w-4 h-4 text-[#00d2ff] shrink-0" />
          </div>
          <div className="text-xl font-black text-white font-mono tabular-nums">
            {registeredUsers.length}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 truncate">{t('accountProfile', 'Accounts')}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#090b10] border border-[#1b2130] shadow-lg">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
            <span className="truncate">{t('totalLoggedTrades', 'Logged Trades')}</span>
            <History className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <div className="text-xl font-black text-white font-mono tabular-nums">
            {closedTrades.length}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 truncate">{t('tradeHistoryCalendar', 'Trade History')}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#090b10] border border-[#1b2130] shadow-lg">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
            <span className="truncate">{t('masterTraders', 'Master Traders')}</span>
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <div className="text-xl font-black text-white font-mono tabular-nums">
            {masterTraders.length}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 truncate">{t('copytradingLeaders', 'Copy Leaders')}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#090b10] border border-[#1b2130] shadow-lg">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
            <span className="truncate">{t('superAdminAccount', 'Root Auth')}</span>
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <div className="text-sm font-bold text-amber-300 font-mono truncate">
            {SUPERADMIN_EMAIL.split('@')[0]}
          </div>
          <div className="text-[10px] text-emerald-400 mt-0.5 font-mono font-semibold truncate">
            {t('allPermissionsActive', 'Active')}
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="flex items-center gap-1.5 p-1 bg-[#0b0e14] border border-[#1b2130] rounded-2xl overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('balances')}
          className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 ${
            activeTab === 'balances'
              ? 'bg-[#00d2ff] text-black shadow-lg shadow-[#00d2ff]/20'
              : 'text-slate-400 hover:text-white hover:bg-[#121622]'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5 shrink-0" />
          <span>{t('userBalances', 'Balances')}</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-black/20 text-current">
            {registeredUsers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('trades')}
          className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 ${
            activeTab === 'trades'
              ? 'bg-emerald-400 text-black shadow-lg shadow-emerald-400/20'
              : 'text-slate-400 hover:text-white hover:bg-[#121622]'
          }`}
        >
          <History className="w-3.5 h-3.5 shrink-0" />
          <span>{t('tradingHistoryPnl', 'Trade History')}</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-black/20 text-current">
            {closedTrades.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('copytrading')}
          className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 ${
            activeTab === 'copytrading'
              ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-black shadow-lg shadow-amber-400/20'
              : 'text-slate-400 hover:text-white hover:bg-[#121622]'
          }`}
        >
          <Award className="w-3.5 h-3.5 shrink-0" />
          <span>{t('addToCopytrading', 'Copy Leaders')}</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-black/20 text-current">
            {masterTraders.length}
          </span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: USER BALANCES & ACCOUNT MANAGEMENT
          ======================================================== */}
      {activeTab === 'balances' && (
        <div className="space-y-3.5 animate-in fade-in duration-200">
          {/* Active Session Wallet Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0c1322] via-[#0e1627] to-[#0a101d] border border-[#00d2ff]/40 shadow-xl space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00d2ff]/15 border border-[#00d2ff]/40 flex items-center justify-center text-[#00d2ff] shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-sm text-white">
                    {t('activeSessionBalance', 'Active Session Balance')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {t('liveSync', 'LIVE SYNC')}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">
                  {currentUser?.fullName || currentUser?.username} • {currentUser?.id}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#070b13] border border-[#1a2538]">
              <div className="text-[10px] text-slate-400 font-mono uppercase">{t('currentLiveBalance', 'Current Live Balance')}</div>
              <div className="text-2xl font-black text-[#00d2ff] font-mono tracking-tight tabular-nums mt-0.5">
                ${liveBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC
              </div>
            </div>

            {/* Fast 1-Click Balance Adjusters for Active Session */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {[
                  { label: '+$1K', delta: 1000 },
                  { label: '+$5K', delta: 5000 },
                  { label: '+$10K', delta: 10000 },
                  { label: '$10K', exact: 10000 },
                  { label: '$25K', exact: 25000 },
                  { label: '$50K', exact: 50000 },
                  { label: '$100K', exact: 100000 },
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const targetAmt = preset.exact !== undefined ? preset.exact : liveBalance + (preset.delta || 0);
                      const targetId = currentUser?.id || 'current';
                      updateUserBalance(targetId, targetAmt, undefined, true);
                      triggerFeedback('success', `Active wallet balance updated to $${targetAmt.toLocaleString()} USDC!`);
                    }}
                    className="min-h-[36px] px-3 rounded-xl bg-[#151f33] hover:bg-[#1e2d4a] border border-[#233555] text-xs font-mono font-bold text-slate-200 transition-all active:scale-95 shrink-0 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  if (currentUser) {
                    setEditingBalanceUser(currentUser);
                    setNewUsdcBalance(liveBalance.toString());
                  }
                }}
                className="w-full h-11 rounded-xl bg-[#00d2ff] hover:bg-[#38bdf8] text-black font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>{t('customBalance', 'Set Custom Balance')}</span>
              </button>
            </div>
          </div>

          {/* Search & Count Bar */}
          <div className="bg-[#0b0e14] border border-[#1b2130] p-3 rounded-2xl space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder={t('searchUsersPlaceholder', 'Search user by name, email, or ID...')}
                className="w-full h-11 bg-[#11151f] border border-[#1e2536] focus:border-[#00d2ff] rounded-xl pl-10 pr-4 text-base text-white placeholder-slate-500 focus:outline-none font-mono"
              />
            </div>
            <div className="text-[11px] font-mono text-slate-400 px-1">
              <span className="text-white font-bold">{filteredUsers.length}</span> {t('registeredAccounts', 'registered accounts')}
            </div>
          </div>

          {/* Registered User Cards Grid */}
          <div className="space-y-3 md:space-y-0 md:grid md:grid-cols-2 xl:grid-cols-3 md:gap-3">
            {filteredUsers.map((user) => {
              const isSuper = SUPERADMIN_EMAILS.some(e => e.toLowerCase() === user.email.toLowerCase());
              const isCurrent =
                user.id === currentUser?.id ||
                Boolean(currentUser && user.email.toLowerCase() === currentUser.email.toLowerCase());
              const curBal = isCurrent ? liveBalance : (user.balance ?? 0.0);

              return (
                <div
                  key={user.id}
                  className={`p-3.5 rounded-2xl border transition-colors space-y-3 ${
                    isCurrent
                      ? 'bg-[#0e1726] border-[#00d2ff]/60 ring-1 ring-[#00d2ff]/20'
                      : selectedUserId === user.id
                      ? 'bg-[#101522] border-[#293550]'
                      : 'bg-[#0b0e14] border-[#1b2130]'
                  }`}
                >
                  {/* Top Row: Avatar + Name + Badges */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Identicon seed={user.walletAddress || user.id} size={38} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-white text-sm truncate max-w-[170px]">
                            {user.fullName || user.username}
                          </span>
                          {isSuper && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                              ADMIN
                            </span>
                          )}
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#00d2ff]/20 text-[#00d2ff] border border-[#00d2ff]/40">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono truncate">
                          {user.email}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          ID: <strong className="text-slate-300">{user.id}</strong>
                          {user.walletAddress ? ` • ${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0 font-mono">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00d2ff]/10 text-[#00d2ff] border border-[#00d2ff]/30">
                        {user.vipTier}
                      </span>
                      {user.isMasterTrader && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                          MASTER
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Balance Bar */}
                  <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#070a10] border border-[#171e2d] font-mono">
                    <span className="text-[11px] text-slate-400">USDC Collateral</span>
                    <span className="text-base font-extrabold text-white tabular-nums">
                      ${curBal.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>

                  {/* Quick Adjust Grid */}
                  <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
                    <button
                      onClick={() => handleQuickAddBalance(user, 1000)}
                      className="min-h-[38px] rounded-xl bg-[#161d2a] hover:bg-[#20293a] text-emerald-400 border border-[#232c3d] font-bold transition-all active:scale-95"
                    >
                      +$1K
                    </button>
                    <button
                      onClick={() => handleQuickAddBalance(user, 5000)}
                      className="min-h-[38px] rounded-xl bg-[#161d2a] hover:bg-[#20293a] text-emerald-400 border border-[#232c3d] font-bold transition-all active:scale-95"
                    >
                      +$5K
                    </button>
                    <button
                      onClick={() => handleQuickAddBalance(user, 10000)}
                      className="min-h-[38px] rounded-xl bg-[#161d2a] hover:bg-[#20293a] text-emerald-400 border border-[#232c3d] font-bold transition-all active:scale-95"
                    >
                      +$10K
                    </button>
                    <button
                      onClick={() => handleQuickAddBalance(user, -1000)}
                      className="min-h-[38px] rounded-xl bg-[#161d2a] hover:bg-[#20293a] text-red-400 border border-[#232c3d] font-bold transition-all active:scale-95"
                    >
                      -$1K
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setEditingBalanceUser(user);
                        setNewUsdcBalance(curBal.toString());
                      }}
                      className="min-h-[40px] px-3 rounded-xl bg-[#00d2ff]/15 hover:bg-[#00d2ff]/25 text-[#00d2ff] border border-[#00d2ff]/30 text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{t('editBalance', 'Edit Balance')}</span>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setActiveTab('trades');
                      }}
                      className="min-h-[40px] px-3 rounded-xl bg-[#182030] hover:bg-[#222c42] text-slate-200 border border-[#273550] text-xs font-semibold transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <History className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{t('tradesBtn', 'Trades')}</span>
                    </button>

                    {!isCurrent && (
                      <button
                        onClick={() => {
                          switchUser(user.id);
                          triggerFeedback('success', `Switched active wallet to ${user.username} (${user.id})`);
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-[#141a27] hover:bg-[#1d2638] text-slate-200 border border-[#232c3f] text-xs font-semibold transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                        <span>{t('switchBtn', 'Switch')}</span>
                      </button>
                    )}

                    {!user.isMasterTrader && (
                      <button
                        onClick={() => handleOpenPromote(user)}
                        className="min-h-[40px] px-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>{t('addToCopy', 'Add to Copy')}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: TRADING HISTORY & PNL INJECTION
          ======================================================== */}
      {activeTab === 'trades' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Target User Switcher Card */}
          <div className="p-3.5 bg-[#0b0e14] border border-[#1b2130] rounded-2xl space-y-3">
            <div>
              <label className="text-[11px] text-slate-400 font-mono block mb-1.5">
                {t('editingHistoryFor', 'Editing History for')}
              </label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full h-11 bg-[#121622] text-white font-mono text-base font-bold border border-[#222b3d] rounded-xl px-3 focus:outline-none focus:border-[#00d2ff]"
              >
                {registeredUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName || u.username} ({u.id})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleOpenAddTrade}
              className="w-full h-11 px-4 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 hover:brightness-110 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4 text-black" />
              <span>{t('injectNewTrade', 'Inject New Trade')}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShowUserCalendarPreview(prev => !prev)}
                className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  showUserCalendarPreview
                    ? 'bg-[#00d2ff]/20 border-[#00d2ff]/50 text-[#00d2ff]'
                    : 'bg-[#141a27] hover:bg-[#1f283d] border-[#232c40] text-slate-300'
                }`}
              >
                <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{showUserCalendarPreview ? t('hideCalendar', 'Hide Calendar') : t('viewProfitCalendar', 'Calendar')}</span>
              </button>

              <button
                onClick={() => {
                  adminAddTrade(selectedUser.id, {
                    userId: selectedUser.id,
                    userEmail: selectedUser.email,
                    marketId: 'BTC-USDC',
                    symbol: 'BTC-USDC',
                    side: 'long',
                    leverage: 50,
                    entryPrice: 86420.0,
                    exitPrice: 87150.0,
                    size: 0.057,
                    sizeUsdc: 4925.94,
                    pnl: 56.0,
                    pnlPercent: 42.24,
                    closedAt: new Date(2026, 8, 23, 14, 20).getTime(),
                    dateString: '2026-09-23',
                    isDemo: false,
                  });
                  adminAddTrade(selectedUser.id, {
                    userId: selectedUser.id,
                    userEmail: selectedUser.email,
                    marketId: 'ETH-USDC',
                    symbol: 'ETH-USDC',
                    side: 'short',
                    leverage: 25,
                    entryPrice: 2640.0,
                    exitPrice: 2652.0,
                    size: 1.0,
                    sizeUsdc: 2640.0,
                    pnl: -12.0,
                    pnlPercent: -11.36,
                    closedAt: new Date(2026, 8, 24, 11, 15).getTime(),
                    dateString: '2026-09-24',
                    isDemo: false,
                  });
                  triggerFeedback(
                    'success',
                    `Injected Sep 23 (+$56.00) & Sep 24 (-$12.00) into ${selectedUser.username}'s calendar!`
                  );
                }}
                className="min-h-[40px] px-2.5 rounded-xl bg-[#141a27] hover:bg-[#1f283d] border border-[#232c40] text-[11px] font-mono font-bold text-[#00d2ff] transition-all flex items-center justify-center gap-1 active:scale-[0.98]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#00d2ff] shrink-0" />
                <span className="truncate">Sep 23/24 Preset</span>
              </button>
            </div>
          </div>

          {/* Per-Account Profit Calendar Preview */}
          {showUserCalendarPreview && selectedUser && (
            <div className="bg-[#090b10] border border-[#1b2130] rounded-2xl p-3 shadow-xl">
              <ProfitCalendar targetUser={selectedUser} />
            </div>
          )}

          {/* User History Stats Box */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
            <div className="bg-[#090b10] border border-[#1b2130] p-3.5 rounded-2xl">
              <span className="text-[10px] text-slate-500 font-mono block">{t('totalClosedTrades', 'Closed Trades')}</span>
              <span className="text-lg font-bold font-mono text-white tabular-nums">{userTrades.length}</span>
            </div>
            <div className="bg-[#090b10] border border-[#1b2130] p-3.5 rounded-2xl">
              <span className="text-[10px] text-slate-500 font-mono block">{t('netRealizedPnl', 'Net Realized PnL')}</span>
              <span
                className={`text-lg font-bold font-mono tabular-nums ${
                  userTrades.reduce((s, tradeItem) => s + tradeItem.pnl, 0) >= 0 ? 'text-[#00d2ff]' : 'text-red-400'
                }`}
              >
                {userTrades.reduce((s, tradeItem) => s + tradeItem.pnl, 0) >= 0 ? '+' : ''}$
                {userTrades.reduce((s, tradeItem) => s + tradeItem.pnl, 0).toFixed(2)}
              </span>
            </div>
            <div className="bg-[#090b10] border border-[#1b2130] p-3.5 rounded-2xl">
              <span className="text-[10px] text-slate-500 font-mono block">{t('winRate', 'Win Rate')}</span>
              <span className="text-lg font-bold font-mono text-white tabular-nums">
                {userTrades.length > 0
                  ? (
                      (userTrades.filter((tradeItem) => tradeItem.pnl >= 0).length / userTrades.length) *
                      100
                    ).toFixed(1) + '%'
                  : '0%'}
              </span>
            </div>
            <div className="bg-[#090b10] border border-[#1b2130] p-3.5 rounded-2xl">
              <span className="text-[10px] text-slate-500 font-mono block">{t('volumeTraded', 'Volume')}</span>
              <span className="text-lg font-bold font-mono text-white tabular-nums">
                ${userTrades.reduce((s, tradeItem) => s + tradeItem.sizeUsdc, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
            </div>
          </div>

          {/* Trades List Cards */}
          <div className="space-y-2.5 md:space-y-0 md:grid md:grid-cols-2 md:gap-3">
            {userTrades.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-slate-500 bg-[#0b0e14] border border-[#1b2130] rounded-2xl md:col-span-2">
                {t('noTradesForUser', 'No closed trades found for this user. Tap "Inject New Trade" to add records.')}
              </div>
            ) : (
              userTrades.map((tradeItem) => {
                const isProfit = tradeItem.pnl >= 0;
                return (
                  <div
                    key={tradeItem.id}
                    className="p-3.5 rounded-2xl bg-[#0b0e14] border border-[#1b2130] space-y-2.5 font-mono"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-sm">{tradeItem.symbol}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              tradeItem.side === 'long'
                                ? 'bg-[#00d2ff]/15 text-[#00d2ff] border border-[#00d2ff]/30'
                                : 'bg-red-500/15 text-[#ff4d4d] border border-red-500/30'
                            }`}
                          >
                            {tradeItem.leverage}x {tradeItem.side}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{tradeItem.dateString}</div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`text-sm font-extrabold tabular-nums ${
                            isProfit ? 'text-[#00d2ff]' : 'text-[#ff4d4d]'
                          }`}
                        >
                          {isProfit ? '+' : ''}${tradeItem.pnl.toFixed(2)}
                        </div>
                        <div className={`text-[10px] tabular-nums ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isProfit ? '+' : ''}{tradeItem.pnlPercent.toFixed(2)}%
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#151a26] text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[10px]">Entry</span>
                        <span className="text-slate-200 font-semibold">{formatPrice(tradeItem.entryPrice)}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Exit</span>
                        <span className="text-slate-200 font-semibold">{formatPrice(tradeItem.exitPrice)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block text-[10px]">Notional</span>
                        <span className="text-slate-200 font-semibold">${tradeItem.sizeUsdc.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => handleOpenEditTrade(tradeItem)}
                        className="w-10 h-10 rounded-xl bg-[#182030] hover:bg-[#222c42] text-slate-200 flex items-center justify-center transition-colors active:scale-95"
                        title={t('editTradeRecord', 'Edit Trade')}
                      >
                        <Edit3 className="w-4 h-4 text-[#00d2ff]" />
                      </button>
                      <button
                        onClick={() => {
                          adminDeleteTrade(tradeItem.id);
                          triggerFeedback('success', `Deleted trade record ${tradeItem.id}.`);
                        }}
                        className="w-10 h-10 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center transition-colors active:scale-95"
                        title={t('remove', 'Delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: COPYTRADING PROMOTION & MASTER LEADERS
          ======================================================== */}
      {activeTab === 'copytrading' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 bg-[#0b0e14] border border-[#1b2130] rounded-2xl space-y-3">
            <div>
              <h2 className="text-sm font-bold text-white">
                {t('masterLeadersRegistry', 'Copytrading Master Leaders Registry')}
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                {t('copyTradingSubtitle', 'Follow verified top-performing traders on Hyperliquid L1 automatically')}
              </p>
            </div>

            <button
              onClick={() => handleOpenPromote(selectedUser)}
              className="w-full h-11 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 hover:brightness-110 text-black font-extrabold text-xs shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <UserPlus className="w-4 h-4 text-black" />
              <span>{t('promoteToMasterLeader', 'Promote User to Master Leader')}</span>
            </button>
          </div>

          {/* Master Leaders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {masterTraders.map((trader) => (
              <div
                key={trader.id}
                className="bg-[#0b0e14] border border-[#1b2130] rounded-2xl p-4 flex flex-col justify-between transition-all shadow-lg space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Identicon seed={trader.address || trader.name} size={40} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white text-sm font-mono truncate">
                          {trader.name}
                        </span>
                        {trader.verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 fill-[#00d2ff] text-black shrink-0" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono truncate block">
                        {trader.handle}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#1e293b] text-amber-300 border border-amber-500/30 shrink-0">
                    #{trader.rank}
                  </span>
                </div>

                {/* 30D Performance PnL */}
                <div className="p-3 bg-[#11141e] border border-[#1e2536] rounded-xl font-mono">
                  <span className="text-[10px] text-slate-400 block mb-0.5">{t('roi30d', '30D ROI')} &amp; {t('pnlLabel', 'PnL')}</span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-extrabold text-[#00d2ff] tabular-nums">
                      +{trader.lead30dPnlPercent.toFixed(2)}%
                    </span>
                    <span className="text-xs text-slate-300 font-bold tabular-nums">
                      +${trader.lead30dPnlAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 mt-2 border-t border-[#1e2536]">
                    <span>{t('winRate', 'Win Rate')}: <strong className="text-white">{trader.winRate30d.toFixed(1)}%</strong></span>
                    <span>{t('copiers', 'Copiers')}: <strong className="text-white">{trader.copiersCount.toLocaleString()}</strong></span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {trader.bio}
                </p>

                {/* Footer Actions */}
                <div className="pt-2.5 border-t border-[#181d2a] flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400">
                    {t('aum', 'AUM')}: <strong className="text-slate-200">{trader.aumFormatted}</strong>
                  </span>
                  <button
                    onClick={() => {
                      adminRemoveMasterTrader(trader.id);
                      triggerFeedback('success', `Removed ${trader.name} from Master Traders.`);
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold transition-colors active:scale-95"
                  >
                    {t('remove', 'Remove')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: EDIT USER BALANCE
          ======================================================== */}
      {editingBalanceUser && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingBalanceUser(null);
          }}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div className="relative w-full max-w-[440px] md:max-w-lg bg-[#090b10] border-t border-x md:border border-[#212631] rounded-t-3xl md:rounded-3xl p-4 md:p-5 pt-3 md:pt-5 pb-safe md:pb-5 max-h-[90dvh] overflow-y-auto shadow-2xl font-sans animate-in slide-in-from-bottom-6 duration-200">
            <div className="w-10 h-1 rounded-full bg-slate-700 mx-auto mb-3 md:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#00d2ff]/15 border border-[#00d2ff]/30 flex items-center justify-center text-[#00d2ff] shrink-0">
                  <Wallet className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">
                    {t('adjustBalance', 'Adjust Balance')}: {editingBalanceUser.fullName || editingBalanceUser.username}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono truncate block">
                    {editingBalanceUser.email} • {editingBalanceUser.id}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setEditingBalanceUser(null)}
                className="w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-[#161a24] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomBalance} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Live USDC Margin Balance
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-slate-400">$</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={newUsdcBalance}
                    onChange={(e) => setNewUsdcBalance(e.target.value)}
                    placeholder="10000.00"
                    required
                    className="w-full h-11 bg-[#121622] border border-[#21283b] focus:border-[#00d2ff] rounded-xl pl-8 pr-3 text-white font-mono text-base focus:outline-none"
                  />
                </div>
              </div>

              {/* Quick Presets */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {[1000, 5000, 10000, 25000, 50000, 100000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setNewUsdcBalance(preset.toString())}
                    className="min-h-[36px] px-3 rounded-xl bg-[#141a27] hover:bg-[#1e2638] border border-[#222b3d] text-xs font-mono text-slate-200 shrink-0 active:scale-95"
                  >
                    ${preset >= 1000 ? `${preset / 1000}K` : preset}
                  </button>
                ))}
              </div>

              {/* Individual Token Balance Adjustments */}
              <div className="p-3 bg-[#11141e] border border-[#1e2536] rounded-xl space-y-2.5">
                <span className="text-xs font-semibold text-slate-300 block">
                  Spot Cryptocurrency Holdings
                </span>
                <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                  {['BTC', 'ETH', 'SOL', 'HYPE'].map((sym) => (
                    <div key={sym} className="space-y-1">
                      <label className="text-[11px] text-slate-400 flex items-center gap-1">
                        <CryptoLogo symbol={sym} size="xs" />
                        <span>{sym}</span>
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        step="any"
                        value={tokenAdjustments[sym] || ''}
                        onChange={(e) =>
                          setTokenAdjustments((prev) => ({ ...prev, [sym]: e.target.value }))
                        }
                        className="w-full h-11 bg-[#0a0d14] border border-[#1e2536] rounded-xl px-3 text-white font-mono text-base focus:outline-none focus:border-[#00d2ff]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBalanceUser(null)}
                  className="h-12 rounded-xl bg-[#141a27] text-slate-300 hover:text-white text-sm font-semibold active:scale-[0.98]"
                >
                  {t('cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="h-12 rounded-xl bg-[#00d2ff] hover:bg-[#38bdf8] text-black font-extrabold text-sm shadow-lg transition-all active:scale-[0.98]"
                >
                  {t('saveBalances', 'Save Balances')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: ADD / EDIT TRADING HISTORY RECORD
          ======================================================== */}
      {isAddingTradeModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsAddingTradeModal(false);
              setEditingTrade(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div className="relative w-full max-w-[440px] md:max-w-lg bg-[#090b10] border-t border-x md:border border-[#212631] rounded-t-3xl md:rounded-3xl p-4 md:p-5 pt-3 md:pt-5 pb-safe md:pb-5 shadow-2xl font-sans max-h-[90dvh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-200">
            <div className="w-10 h-1 rounded-full bg-slate-700 mx-auto mb-3 md:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <History className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">
                    {editingTrade ? t('editTradeRecord', 'Edit Trade Record') : t('injectTradeRecord', 'Inject Trade Record')}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono truncate block">
                    {selectedUser.fullName || selectedUser.username} ({selectedUser.email})
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsAddingTradeModal(false);
                  setEditingTrade(null);
                }}
                className="w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-[#161a24] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTrade} className="space-y-3.5 text-xs font-mono">
              <div className="space-y-3">
                <div>
                  <label className="text-slate-400 block mb-1">{t('market', 'Market')}</label>
                  <select
                    value={tradeMarketId}
                    onChange={(e) => setTradeMarketId(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  >
                    {markets.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.symbol} ({m.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">{t('side', 'Side')}</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTradeSide('long')}
                      className={`h-11 rounded-xl font-bold uppercase text-xs transition-all ${
                        tradeSide === 'long'
                          ? 'bg-[#00d2ff] text-black font-extrabold shadow-md'
                          : 'bg-[#121622] text-slate-400 border border-[#21283b]'
                      }`}
                    >
                      LONG
                    </button>
                    <button
                      type="button"
                      onClick={() => setTradeSide('short')}
                      className={`h-11 rounded-xl font-bold uppercase text-xs transition-all ${
                        tradeSide === 'short'
                          ? 'bg-[#ff4d4d] text-white font-extrabold shadow-md'
                          : 'bg-[#121622] text-slate-400 border border-[#21283b]'
                      }`}
                    >
                      SHORT
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-slate-400 block mb-1">{t('leverage', 'Leverage')} (x)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="100"
                    value={tradeLeverage}
                    onChange={(e) => setTradeLeverage(parseInt(e.target.value) || 1)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('notionalSize', 'Position Size')} ($)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={tradeSizeUsdc}
                    onChange={(e) => setTradeSizeUsdc(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('entryPrice', 'Entry Price')} ($)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={tradeEntryPrice}
                    onChange={(e) => setTradeEntryPrice(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('exitPrice', 'Exit Price')} ($)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={tradeExitPrice}
                    onChange={(e) => setTradeExitPrice(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('realizedPnl', 'Realized PnL')} ($)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={tradePnl}
                    onChange={(e) => setTradePnl(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff] font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('pnlLabel', 'PnL')} (%)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={tradePnlPercent}
                    onChange={(e) => setTradePnlPercent(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">
                  {t('date', 'Date')} ({t('profitCalendar', 'Profit Calendar')})
                </label>
                <input
                  type="date"
                  value={tradeDate}
                  onChange={(e) => setTradeDate(e.target.value)}
                  className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#1b2130]">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingTradeModal(false);
                    setEditingTrade(null);
                  }}
                  className="h-12 rounded-xl bg-[#141a27] text-slate-300 hover:text-white text-sm font-semibold active:scale-[0.98]"
                >
                  {t('cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="h-12 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-sm font-extrabold shadow-lg transition-all active:scale-[0.98]"
                >
                  {editingTrade ? t('updateTrade', 'Update Trade') : t('injectTrade', 'Inject Trade')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: PROMOTE USER TO COPYTRADING MASTER TRADER
          ======================================================== */}
      {isPromoteModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPromoteModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div className="relative w-full max-w-[440px] md:max-w-lg bg-[#090b10] border-t border-x md:border border-[#212631] rounded-t-3xl md:rounded-3xl p-4 md:p-5 pt-3 md:pt-5 pb-safe md:pb-5 shadow-2xl font-sans max-h-[90dvh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-200">
            <div className="w-10 h-1 rounded-full bg-slate-700 mx-auto mb-3 md:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shrink-0">
                  <div className="w-full h-full bg-[#0a0d14] rounded-[10px] flex items-center justify-center text-amber-400">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white leading-tight">
                    {t('promoteToMasterLeader', 'Add Master Leader')}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Hyperliquid L1
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsPromoteModalOpen(false)}
                className="w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-[#161a24] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmPromotion} className="space-y-3.5 text-xs font-mono">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-slate-400 block mb-1">{t('fullName', 'Display Name')}</label>
                  <input
                    type="text"
                    value={promoteName}
                    onChange={(e) => setPromoteName(e.target.value)}
                    required
                    placeholder="e.g. Anatoli Marchenko"
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('username', 'Handle')}</label>
                  <input
                    type="text"
                    value={promoteHandle}
                    onChange={(e) => setPromoteHandle(e.target.value)}
                    required
                    placeholder="@Anatoli_Alpha"
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">{t('tradingStyle', 'Strategy & Bio')}</label>
                <textarea
                  rows={2}
                  value={promoteBio}
                  onChange={(e) => setPromoteBio(e.target.value)}
                  placeholder="Describe trading methodology..."
                  className="w-full bg-[#121622] border border-[#21283b] rounded-xl px-3 py-2.5 text-base text-white focus:outline-none focus:border-[#00d2ff] font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-slate-400 block mb-1">{t('roi30d', '30D ROI')} (%)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={promote30dPnlPct}
                    onChange={(e) => setPromote30dPnlPct(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('pnl30d', '30D PnL')} ($)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={promote30dPnlAmt}
                    onChange={(e) => setPromote30dPnlAmt(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('winRate', 'Win Rate')} (%)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={promoteWinRate}
                    onChange={(e) => setPromoteWinRate(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('aum', 'Pool AUM')} ($)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={promoteAum}
                    onChange={(e) => setPromoteAum(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('copiers', 'Copiers')}</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={promoteCopiers}
                    onChange={(e) => setPromoteCopiers(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('maxDrawdown30d', 'Max DD')} (%)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={promoteDrawdown}
                    onChange={(e) => setPromoteDrawdown(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-slate-400 block mb-1">{t('style', 'Bias')}</label>
                  <select
                    value={promoteBias}
                    onChange={(e) => setPromoteBias(e.target.value)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  >
                    <option value="Bullish">Bullish</option>
                    <option value="Bearish">Bearish</option>
                    <option value="Neutral">Neutral</option>
                    <option value="Delta Neutral">Delta Neutral</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">{t('profitFactor', 'Profit Share')} (%)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={promoteProfitShare}
                    onChange={(e) => setPromoteProfitShare(parseInt(e.target.value) || 10)}
                    className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">{t('tradingStyle', 'Tags')}</label>
                <input
                  type="text"
                  value={promoteStyleTags}
                  onChange={(e) => setPromoteStyleTags(e.target.value)}
                  placeholder="Perps, HFT, Alpha, Hyperliquid"
                  className="w-full h-11 bg-[#121622] border border-[#21283b] rounded-xl px-3 text-base text-white focus:outline-none focus:border-[#00d2ff]"
                />
              </div>

              <label className="flex items-center gap-2.5 min-h-[40px] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  id="promoteVerified"
                  checked={promoteVerified}
                  onChange={(e) => setPromoteVerified(e.target.checked)}
                  className="w-4 h-4 rounded border-[#21283b] bg-[#121622] text-[#00d2ff]"
                />
                <span className="text-slate-300 font-sans text-xs">
                  {t('activeVerified', 'Active & Verified')}
                </span>
              </label>

              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#1b2130]">
                <button
                  type="button"
                  onClick={() => setIsPromoteModalOpen(false)}
                  className="h-12 rounded-xl bg-[#141a27] text-slate-300 hover:text-white text-sm font-semibold active:scale-[0.98]"
                >
                  {t('cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="h-12 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 hover:brightness-110 text-black text-sm font-extrabold shadow-lg transition-all active:scale-[0.98]"
                >
                  {t('publishMasterLeader', 'Publish Leader')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
