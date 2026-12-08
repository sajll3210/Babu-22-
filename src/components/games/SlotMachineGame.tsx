import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Sparkles,
  RefreshCw,
  Zap,
  Trophy,
  HelpCircle,
  Wallet,
} from 'lucide-react';
import { GameItem } from '../../types';
import { sound } from '../../utils/audio';

interface SlotMachineGameProps {
  game?: GameItem;
  balance: number;
  onUpdateBalance: (amount: number, reason: string) => void;
  onClose: () => void;
  onOpenDeposit?: () => void;
}

interface SymbolItem {
  id: string;
  name: string;
  icon: string;
  payout3: number;
  color: string;
}

interface SlotThemeConfig {
  accentBorder: string;
  marqueeGradient: string;
  symbols: SymbolItem[];
  rtpLabel: string;
}

function getSlotThemeForGame(game?: GameItem): SlotThemeConfig {
  const title = (game?.titleEn || '').toLowerCase();
  const theme = (game?.slotTheme || game?.studioName || '').toLowerCase();

  if (title.includes('lion') || title.includes('frozen') || theme.includes('lion')) {
    return {
      accentBorder: 'border-amber-400/50',
      marqueeGradient: 'from-amber-700/35 via-slate-900 to-slate-950',
      rtpLabel: 'RTP 96.5%',
      symbols: [
        { id: 'lion', name: 'গোল্ডেন লায়ন', icon: '🦁', payout3: 50, color: 'text-amber-400' },
        { id: 'dragon', name: 'ফিনিক্স ড্রাগন', icon: '🐉', payout3: 30, color: 'text-emerald-400' },
        { id: 'koi', name: 'লাকি কোই', icon: '🐟', payout3: 18, color: 'text-orange-400' },
        { id: 'turtle', name: 'গোল্ড টার্টল', icon: '🐢', payout3: 12, color: 'text-yellow-300' },
        { id: 'ingot', name: 'ইয়ানবাও', icon: '🪙', payout3: 8, color: 'text-amber-300' },
        { id: 'lantern', name: 'লণ্ঠন', icon: '🏮', payout3: 5, color: 'text-rose-400' },
      ],
    };
  }

  if (
    title.includes('dragon') ||
    title.includes('heist') ||
    title.includes('squad') ||
    title.includes('famil') ||
    title.includes('mariachi') ||
    title.includes('jewel') ||
    title.includes('quest') ||
    title.includes('nile') ||
    title.includes('elephant') ||
    title.includes('explorer') ||
    title.includes('skull') ||
    title.includes('lantern') ||
    title.includes('caribbean') ||
    theme.includes('adventure')
  ) {
    return {
      accentBorder: 'border-emerald-400/50',
      marqueeGradient: 'from-emerald-900/35 via-slate-900 to-slate-950',
      rtpLabel: 'RTP 96.7%',
      symbols: [
        { id: 'dragon', name: 'গোল্ডেন ড্রাগন', icon: '🐲', payout3: 60, color: 'text-emerald-400' },
        { id: 'crown', name: 'রয়্যাল ক্রাউন', icon: '👑', payout3: 30, color: 'text-amber-400' },
        { id: 'gem', name: 'অ্যামাজন জেম', icon: '💎', payout3: 20, color: 'text-cyan-400' },
        { id: 'treasure', name: 'ট্রেজার চেস্ট', icon: '💰', payout3: 12, color: 'text-yellow-400' },
        { id: 'sword', name: 'গোল্ডেন ব্লেড', icon: '⚔️', payout3: 8, color: 'text-sky-300' },
        { id: 'flame', name: 'ড্রাগন ফায়ার', icon: '🔥', payout3: 5, color: 'text-orange-400' },
      ],
    };
  }

  if (
    title.includes('hold & win') ||
    title.includes("hold 'n' link") ||
    title.includes('cash') ||
    title.includes('coin') ||
    title.includes('bullet') ||
    title.includes('bounty') ||
    title.includes('riches') ||
    title.includes('dolphin') ||
    title.includes('cai shen') ||
    theme.includes('hold')
  ) {
    return {
      accentBorder: 'border-yellow-400/50',
      marqueeGradient: 'from-yellow-700/30 via-slate-900 to-slate-950',
      rtpLabel: 'RTP 96.9%',
      symbols: [
        { id: 'coin', name: 'হোল্ড কয়েন', icon: '🪙', payout3: 55, color: 'text-yellow-300' },
        { id: 'seven', name: 'ব্লেজিং ৭', icon: '7️⃣', payout3: 35, color: 'text-rose-400' },
        { id: 'crown', name: 'জ্যাকপট ক্রাউন', icon: '👑', payout3: 20, color: 'text-amber-400' },
        { id: 'bag', name: 'গোল্ড ব্যাগ', icon: '💰', payout3: 12, color: 'text-emerald-400' },
        { id: 'bell', name: 'গোল্ডেন বেল', icon: '🔔', payout3: 8, color: 'text-amber-300' },
        { id: 'gem', name: 'ডায়মন্ড', icon: '💎', payout3: 5, color: 'text-cyan-400' },
      ],
    };
  }

  if (
    title.includes('joker') ||
    title.includes('fruit') ||
    title.includes('clover') ||
    title.includes('pop') ||
    title.includes('candy') ||
    title.includes('lobster') ||
    title.includes('fishing') ||
    title.includes('carnival') ||
    title.includes('cactus') ||
    (title.includes('rush') && !title.includes('777')) ||
    theme.includes('crazy')
  ) {
    return {
      accentBorder: 'border-fuchsia-400/50',
      marqueeGradient: 'from-fuchsia-900/35 via-slate-900 to-slate-950',
      rtpLabel: 'RTP 96.6%',
      symbols: [
        { id: 'joker', name: 'সুপার জোকার', icon: '🃏', payout3: 50, color: 'text-fuchsia-400' },
        { id: 'seven', name: 'লাকি ৭', icon: '7️⃣', payout3: 30, color: 'text-rose-400' },
        { id: 'clover', name: '৪-পাতার ক্লোভার', icon: '🍀', payout3: 18, color: 'text-emerald-400' },
        { id: 'star', name: 'গোল্ডেন স্টার', icon: '⭐', payout3: 12, color: 'text-amber-400' },
        { id: 'melon', name: 'ওয়াটারমেলন', icon: '🍉', payout3: 8, color: 'text-green-400' },
        { id: 'cherry', name: 'চেরি ফল', icon: '🍒', payout3: 5, color: 'text-red-400' },
      ],
    };
  }

  return {
    accentBorder: 'border-amber-500/40',
    marqueeGradient: 'from-amber-700/30 via-slate-900 to-slate-950',
    rtpLabel: game?.rtp || 'RTP 96.8%',
    symbols: [
      { id: 'seven', name: 'লাকি ৭', icon: '7️⃣', payout3: 50, color: 'text-rose-500' },
      { id: 'diamond', name: 'ডায়মন্ড', icon: '💎', payout3: 25, color: 'text-cyan-400' },
      { id: 'bar', name: 'গোল্ড বার', icon: '🥇', payout3: 15, color: 'text-amber-400' },
      { id: 'bell', name: 'গোল্ডেন বেল', icon: '🔔', payout3: 10, color: 'text-yellow-400' },
      { id: 'clover', name: 'লাকি ক্লোভার', icon: '🍀', payout3: 8, color: 'text-emerald-400' },
      { id: 'cherry', name: 'চেরি ফল', icon: '🍒', payout3: 5, color: 'text-red-400' },
    ],
  };
}

export const SlotMachineGame: React.FC<SlotMachineGameProps> = ({
  game,
  balance,
  onUpdateBalance,
  onClose,
  onOpenDeposit,
}) => {
  const theme = useMemo(() => getSlotThemeForGame(game), [game]);
  const symbols = theme.symbols;

  const [betAmount, setBetAmount] = useState<number>(() => (balance >= 20 ? 20 : 10));
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [demoBalance, setDemoBalance] = useState<number>(10000);
  const [insufficientMsg, setInsufficientMsg] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [reels, setReels] = useState<SymbolItem[][]>(() => [
    [symbols[0], symbols[1], symbols[2]],
    [symbols[0], symbols[0], symbols[0]],
    [symbols[2], symbols[3], symbols[4]],
  ]);
  const [winningLines, setWinningLines] = useState<number[]>([]);
  const [lastWin, setLastWin] = useState<number>(0);
  const [isBigWin, setIsBigWin] = useState<boolean>(false);
  const [isTurbo, setIsTurbo] = useState<boolean>(false);
  const [autoSpinCount, setAutoSpinCount] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showPaytable, setShowPaytable] = useState<boolean>(false);

  // Sync reels when switching to a different themed slot game
  useEffect(() => {
    setReels([
      [symbols[0], symbols[1], symbols[2]],
      [symbols[0], symbols[0], symbols[0]],
      [symbols[2], symbols[3], symbols[4]],
    ]);
    setWinningLines([]);
    setLastWin(0);
    setIsBigWin(false);
    setAutoSpinCount(0);
    setInsufficientMsg(null);
    setIsDemoMode(false);
  }, [game?.id, symbols]);

  const tickIntervalRef = useRef<number | null>(null);
  const spinTimeoutRef = useRef<number | null>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (tickIntervalRef.current !== null) clearInterval(tickIntervalRef.current);
      if (spinTimeoutRef.current !== null) clearTimeout(spinTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (balance >= betAmount) {
      setInsufficientMsg(null);
    }
  }, [balance, betAmount]);

  const activeBalance = isDemoMode ? demoBalance : balance;

  const spinReels = useCallback(() => {
    if (isSpinning) return;

    if (!isDemoMode && balance < betAmount) {
      setAutoSpinCount(0);
      setInsufficientMsg(
        `অপর্যাপ্ত টাকা (Insufficient Balance)! ৳${betAmount} স্পিন করতে ডিপোজিট করুন।`
      );
      if (soundEnabled) sound.playCrash();
      if (onOpenDeposit) {
        onOpenDeposit();
      }
      return;
    }

    setInsufficientMsg(null);

    if (isDemoMode && demoBalance < betAmount) {
      setDemoBalance(10000);
    }

    if (isDemoMode) {
      setDemoBalance(prev => Math.max(0, +(prev - betAmount).toFixed(2)));
    } else {
      onUpdateBalance(-betAmount, `${game?.titleEn || 'স্লট মেশিন'} স্পিন`);
    }

    setIsSpinning(true);
    setWinningLines([]);
    setLastWin(0);
    setIsBigWin(false);
    if (soundEnabled) sound.playClick();

    if (tickIntervalRef.current !== null) clearInterval(tickIntervalRef.current);
    if (spinTimeoutRef.current !== null) clearTimeout(spinTimeoutRef.current);

    tickIntervalRef.current = window.setInterval(() => {
      if (soundEnabledRef.current) sound.playSpinTick();
    }, 100);

    const spinDuration = isTurbo ? 600 : 1200;

    spinTimeoutRef.current = window.setTimeout(() => {
      if (tickIntervalRef.current !== null) {
        clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
      spinTimeoutRef.current = null;

      const newReels: SymbolItem[][] = [
        [
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
        ],
        [
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
        ],
        [
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
        ],
      ];

      const hits: number[] = [];
      let totalMultiplier = 0;

      for (let row = 0; row < 3; row++) {
        if (
          newReels[0][row].id === newReels[1][row].id &&
          newReels[1][row].id === newReels[2][row].id
        ) {
          hits.push(row);
          totalMultiplier += newReels[0][row].payout3;
        }
      }

      if (
        newReels[0][0].id === newReels[1][1].id &&
        newReels[1][1].id === newReels[2][2].id
      ) {
        hits.push(3);
        totalMultiplier += newReels[0][0].payout3;
      }
      if (
        newReels[0][2].id === newReels[1][1].id &&
        newReels[1][1].id === newReels[2][0].id
      ) {
        hits.push(4);
        totalMultiplier += newReels[0][2].payout3;
      }

      setReels(newReels);
      setWinningLines(hits);
      setIsSpinning(false);

      if (totalMultiplier > 0) {
        const winAmount = betAmount * totalMultiplier;
        setLastWin(winAmount);
        if (isDemoMode) {
          setDemoBalance(prev => +(prev + winAmount).toFixed(2));
        } else {
          onUpdateBalance(winAmount, `${game?.titleEn || 'স্লট'} জয় (${totalMultiplier}x)`);
        }
        if (totalMultiplier >= 20) {
          setIsBigWin(true);
          if (soundEnabledRef.current) sound.playJackpot();
        } else {
          if (soundEnabledRef.current) sound.playWinChime();
        }
      }
    }, spinDuration);
  }, [
    isSpinning,
    isDemoMode,
    balance,
    betAmount,
    demoBalance,
    onOpenDeposit,
    onUpdateBalance,
    game?.titleEn,
    soundEnabled,
    isTurbo,
    symbols,
  ]);

  // Auto-spin watcher
  useEffect(() => {
    if (autoSpinCount > 0 && !isSpinning) {
      const timer = setTimeout(() => {
        spinReels();
        setAutoSpinCount(c => c - 1);
      }, isTurbo ? 400 : 1000);
      return () => clearTimeout(timer);
    }
  }, [autoSpinCount, isSpinning, isTurbo, spinReels]);

  const gameTitle = game?.titleEn || 'GOLDEN 777';
  const gameProvider = game?.providerLabel || game?.provider || 'Pragmatic Play';

  return (
    <div className="flex flex-col h-full bg-[#0d111d] text-white select-none relative overflow-y-auto">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#161c2e] border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-gray-300 bg-gray-800 hover:bg-gray-700 rounded transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>লবিতে ফিরুন</span>
          </button>
          {game?.image && (
            <img
              src={game.image}
              alt={gameTitle}
              className="w-8 h-8 rounded-lg object-cover border border-amber-500/40 shrink-0 hidden sm:block"
            />
          )}
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-extrabold text-xs sm:text-sm tracking-wide text-amber-400 truncate max-w-[180px] sm:max-w-[260px]">
              {gameTitle}
            </span>
            <span className="text-[10px] text-gray-300 bg-gray-800/90 px-1.5 py-0.5 rounded shrink-0">
              {gameProvider}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {/* Play Mode Switcher: Demo vs Real */}
          <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-700 text-[10px]">
            <button
              type="button"
              onClick={() => {
                setIsDemoMode(true);
                if (soundEnabled) sound.playClick();
              }}
              className={`px-2 py-1 rounded font-bold transition-colors cursor-pointer ${
                isDemoMode ? 'bg-amber-500 text-slate-950' : 'text-gray-400 hover:text-white'
              }`}
            >
              ফ্রি ডেমো
            </button>
            <button
              type="button"
              onClick={() => {
                setIsDemoMode(false);
                if (soundEnabled) sound.playClick();
              }}
              className={`px-2 py-1 rounded font-bold transition-colors cursor-pointer ${
                !isDemoMode ? 'bg-emerald-500 text-slate-950' : 'text-gray-400 hover:text-white'
              }`}
            >
              রিয়েল প্লে
            </button>
          </div>

          <div className="text-right">
            <div className="text-[10px] text-gray-400">
              {isDemoMode ? 'ডেমো ক্রেডিট' : 'রিয়েল ব্যালেন্স'}
            </div>
            <div
              className={`text-xs font-bold font-mono tabular-nums ${
                isDemoMode ? 'text-amber-300' : 'text-emerald-400'
              }`}
            >
              ৳ {activeBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {onOpenDeposit && (
            <button
              type="button"
              onClick={onOpenDeposit}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold cursor-pointer"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>ডিপোজিট</span>
            </button>
          )}

          <button
            onClick={() => setShowPaytable(!showPaytable)}
            className="p-1.5 text-gray-400 hover:text-white bg-gray-800 rounded transition-colors cursor-pointer"
            title="পে-টেবিল"
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" />
          </button>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-1.5 text-gray-400 hover:text-white bg-gray-800 rounded transition-colors cursor-pointer"
            title="সাউন্ড"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-gray-500" />
            )}
          </button>
        </div>
      </div>

      {/* Insufficient Balance Warning Banner */}
      {insufficientMsg && !isDemoMode && (
        <div
          role="alert"
          className="bg-rose-950/80 border-b border-rose-500/40 px-3 py-2 text-xs text-rose-200 flex flex-wrap items-center justify-center gap-2 text-center font-semibold"
        >
          <span>{insufficientMsg}</span>
          {onOpenDeposit && (
            <button
              type="button"
              onClick={onOpenDeposit}
              className="font-bold text-amber-300 hover:text-amber-200 underline cursor-pointer"
            >
              ডিপোজিট করুন
            </button>
          )}
        </div>
      )}

      {/* Demo Mode Notice Banner */}
      {isDemoMode && (
        <div className="bg-amber-950/40 border-b border-amber-500/25 px-3 py-1.5 text-[11px] text-amber-200 flex flex-wrap items-center justify-center gap-2 text-center">
          <span>
            ফ্রি ট্রায়াল মোড চালু আছে (৳১০,০০০ ডেমো ক্রেডিট) — আসল টাকায় খেলতে ডিপোজিট করুন।
          </span>
          {onOpenDeposit && (
            <button
              type="button"
              onClick={onOpenDeposit}
              className="font-bold text-amber-400 hover:text-amber-300 underline cursor-pointer"
            >
              ডিপোজিট করুন
            </button>
          )}
        </div>
      )}

      {/* Main Slot Cabinet */}
      <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-6 max-w-2xl mx-auto w-full">
        {/* Slot Machine Frame */}
        <div
          className={`relative w-full max-w-lg bg-gradient-to-b ${theme.marqueeGradient} p-3 sm:p-5 rounded-3xl border-2 ${theme.accentBorder} shadow-2xl shadow-amber-950/40`}
        >
          {/* Header Marquee */}
          <div className="text-center pb-3 border-b border-amber-500/20 mb-3 flex items-center justify-between gap-2">
            <div className="text-[11px] text-amber-300/80 font-medium shrink-0">
              {game?.studioName || '৫ পে-লাইন স্লট'}
            </div>
            <div className="text-xs sm:text-sm font-black tracking-wide text-amber-400 flex items-center gap-1 truncate">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin shrink-0" />
              <span className="truncate uppercase">{gameTitle}</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin shrink-0" />
            </div>
            <div className="text-[11px] text-emerald-400 font-medium shrink-0">{theme.rtpLabel}</div>
          </div>

          {/* Reels Display Box (3 Columns x 3 Rows) */}
          <div className="bg-[#070a13] rounded-2xl p-3 border border-amber-500/30 grid grid-cols-3 gap-2 relative shadow-inner overflow-hidden">
            {winningLines.includes(1) && (
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-amber-400 shadow-[0_0_12px_#f59e0b] z-20 pointer-events-none" />
            )}
            {winningLines.includes(0) && (
              <div className="absolute left-0 right-0 top-[20%] h-1 bg-amber-400 shadow-[0_0_12px_#f59e0b] z-20 pointer-events-none" />
            )}
            {winningLines.includes(2) && (
              <div className="absolute left-0 right-0 bottom-[20%] h-1 bg-amber-400 shadow-[0_0_12px_#f59e0b] z-20 pointer-events-none" />
            )}

            {[0, 1, 2].map(colIdx => (
              <div
                key={colIdx}
                className="flex flex-col gap-2 bg-[#0d1322] rounded-xl p-1.5 border border-slate-800 overflow-hidden"
              >
                {[0, 1, 2].map(rowIdx => {
                  const symbol = reels[colIdx][rowIdx];
                  return (
                    <div
                      key={rowIdx}
                      className={`h-16 sm:h-20 rounded-lg flex flex-col items-center justify-center transition-transform ${
                        isSpinning
                          ? 'animate-pulse scale-90 opacity-60 blur-[1px]'
                          : 'scale-100 opacity-100'
                      } bg-[#131b2e] border border-slate-700/50 shadow-sm`}
                    >
                      <span className="text-3xl sm:text-4xl">{symbol.icon}</span>
                      <span className={`text-[10px] font-bold mt-0.5 ${symbol.color}`}>
                        {symbol.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Last Win Ticker */}
          <div className="mt-3 py-2 px-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-gray-400">সর্বশেষ জয়:</span>
            <span
              className={`font-mono font-bold text-sm sm:text-base ${
                lastWin > 0 ? 'text-amber-400 animate-bounce' : 'text-gray-400'
              }`}
            >
              {lastWin > 0 ? `+ ৳${lastWin.toLocaleString('en-US')}` : '৳ ০.০০'}
            </span>
          </div>

          {/* Controls Panel */}
          <div className="mt-4 flex flex-col gap-3">
            {/* Bet Selector */}
            <div className="flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-slate-800">
              <span className="text-xs text-gray-300 font-medium pl-1">বেটের পরিমাণ:</span>
              <div className="flex items-center gap-1.5">
                {[10, 20, 50, 100, 200].map(amt => (
                  <button
                    key={amt}
                    onClick={() => setBetAmount(amt)}
                    disabled={isSpinning}
                    className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold transition-all cursor-pointer ${
                      betAmount === amt
                        ? 'bg-amber-500 text-black shadow-md shadow-amber-500/30'
                        : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                    }`}
                  >
                    ৳{amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="grid grid-cols-12 gap-2">
              <button
                onClick={() => setIsTurbo(!isTurbo)}
                className={`col-span-3 py-3 rounded-xl flex flex-col items-center justify-center text-xs font-semibold border transition-all cursor-pointer ${
                  isTurbo
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-slate-800/80 border-slate-700 text-gray-400 hover:text-gray-200'
                }`}
              >
                <Zap className={`w-4 h-4 mb-0.5 ${isTurbo ? 'text-amber-400 fill-amber-400' : ''}`} />
                <span>টার্বো</span>
              </button>

              <button
                onClick={() => {
                  if (autoSpinCount > 0) {
                    setAutoSpinCount(0);
                  } else {
                    setAutoSpinCount(10);
                  }
                }}
                className={`col-span-3 py-3 rounded-xl flex flex-col items-center justify-center text-xs font-semibold border transition-all cursor-pointer ${
                  autoSpinCount > 0
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-slate-800/80 border-slate-700 text-gray-400 hover:text-gray-200'
                }`}
              >
                <RefreshCw
                  className={`w-4 h-4 mb-0.5 ${autoSpinCount > 0 ? 'animate-spin text-rose-400' : ''}`}
                />
                <span>{autoSpinCount > 0 ? `অটো (${autoSpinCount})` : 'অটো'}</span>
              </button>

              <button
                onClick={spinReels}
                disabled={isSpinning}
                className="col-span-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 active:scale-95 text-slate-950 font-black text-base shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-slate-950" />
                <span>{isSpinning ? 'স্পিন হচ্ছে...' : 'স্পিন করুন'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Paytable Modal */}
      {showPaytable && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111726] border border-amber-500/30 rounded-2xl max-w-md w-full p-4 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <h3 className="font-bold text-sm text-amber-400 flex items-center gap-2">
                <Trophy className="w-4 h-4" /> {gameTitle} — পে-টেবিল ও গুণক
              </h3>
              <button
                onClick={() => setShowPaytable(false)}
                className="text-gray-400 hover:text-white text-xs px-2 py-1 bg-gray-800 rounded cursor-pointer"
              >
                বন্ধ
              </button>
            </div>
            <div className="py-3 space-y-2 text-xs">
              {symbols.map(sym => (
                <div key={sym.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-800/40">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{sym.icon}</span>
                    <span className="font-medium text-gray-200">{sym.name} (৩টি এক লাইনে)</span>
                  </div>
                  <span className="font-mono font-bold text-amber-400 text-sm">{sym.payout3}x গুণক</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Big Win Celebration Overlay */}
      {isBigWin && (
        <div
          onClick={() => setIsBigWin(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center cursor-pointer p-4"
        >
          <div className="text-center animate-bounce">
            <div className="text-xl font-bold text-amber-300 uppercase tracking-widest">
              জ্যাকপট জয়! BIG WIN!
            </div>
            <div className="text-5xl sm:text-6xl font-black text-amber-400 font-mono mt-2 drop-shadow-[0_0_30px_#f59e0b]">
              ৳ {lastWin.toLocaleString('en-US')}
            </div>
            <div className="text-xs text-gray-400 mt-4">স্ক্রিনে চাপুন বন্ধ করতে</div>
          </div>
        </div>
      )}
    </div>
  );
};
