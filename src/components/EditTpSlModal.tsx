import React, { useState } from 'react';
import { Position } from '../types/market';
import { formatPrice } from '../utils/tradingMath';
import { useTrading } from '../context/TradingContext';
import { X, Target, ShieldCheck } from 'lucide-react';

interface EditTpSlModalProps {
  position: Position;
  onSave: (tpPrice?: number, slPrice?: number) => void;
  onClose: () => void;
}

export const EditTpSlModal: React.FC<EditTpSlModalProps> = ({ position, onSave, onClose }) => {
  const { t } = useTrading();
  const [tpPrice, setTpPrice] = useState<string>(position.tpPrice ? position.tpPrice.toString() : '');
  const [slPrice, setSlPrice] = useState<string>(position.slPrice ? position.slPrice.toString() : '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const tp = tpPrice ? parseFloat(tpPrice) : undefined;
    const sl = slPrice ? parseFloat(slPrice) : undefined;
    onSave(tp, sl);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] md:max-w-lg bg-[#0a0c10] border-t border-x md:border border-[#1e293b] rounded-t-3xl md:rounded-3xl p-4 md:p-5 pb-safe md:pb-5 shadow-2xl overflow-y-auto max-h-[90dvh] font-sans"
      >
        <div className="w-10 h-1 rounded-full bg-slate-700 mx-auto mb-3 md:hidden" />

        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-10 h-10 rounded-xl text-slate-400 hover:text-white hover:bg-[#1e293b] flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-base font-bold text-white mb-1 pr-10">
          {t('adjustTpSl')}
        </h3>
        <p className="text-xs text-slate-400 mb-4 font-mono">
          {position.symbol} · {position.leverage}x {position.side.toUpperCase()} @ {formatPrice(position.entryPrice)}
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <Target className="w-3.5 h-3.5 text-[#00d2ff]" />
              <span>{t('tpPriceUsdc')}</span>
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={tpPrice}
              onChange={(e) => setTpPrice(e.target.value)}
              placeholder="e.g. 92500"
              className="w-full h-11 bg-[#12151e] border border-[#1e293b] rounded-xl px-3.5 text-white font-mono text-base focus:outline-none focus:border-[#00d2ff]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ff4d4d]" />
              <span>{t('slPriceUsdc')}</span>
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={slPrice}
              onChange={(e) => setSlPrice(e.target.value)}
              placeholder="e.g. 84200"
              className="w-full h-11 bg-[#12151e] border border-[#1e293b] rounded-xl px-3.5 text-white font-mono text-base focus:outline-none focus:border-[#ff4d4d]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-12 px-3 rounded-xl bg-[#141620] hover:bg-[#1e293b] border border-[#1e293b] text-slate-300 text-sm font-medium transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="h-12 px-3 rounded-xl bg-[#00d2ff] hover:bg-[#00bfe8] text-black text-sm font-bold transition-colors"
            >
              {t('saveTriggers')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
