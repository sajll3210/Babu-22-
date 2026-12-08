import React, { useState, useMemo, useRef, useEffect } from 'react';
import { X, Sparkles, Trophy, RotateCw, Clock } from 'lucide-react';
import { sound } from '../utils/audio';
import type { DailySpinFeatureConfig, DailySpinSegmentConfig } from '../types';
import { DEFAULT_DAILY_SPIN_CONFIG } from '../data/featureDefaults';

export function formatDailySpinCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

export interface SpinRewardResult {
  amount: number;
  label: string;
  type: 'good_luck' | 'cash' | 'free_game' | 'jackpot_500';
}

interface DailySpinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRewardWon: (result: SpinRewardResult) => void;
  remainingMs?: number;
  onSpinStart?: () => void;
  config?: DailySpinFeatureConfig;
}

type WheelSegment = DailySpinSegmentConfig & { numericId: number };

function polarToCartesian(cx: number, cy: number, r: number, angleDegFromTop: number) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createWedgePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, r, endDeg);
  const end = polarToCartesian(cx, cy, r, startDeg);
  const largeArcFlag = endDeg - startDeg <= 180 ? '0' : '1';
  return [
    'M', cx, cy,
    'L', start.x, start.y,
    'A', r, r, 0, largeArcFlag, 0, end.x, end.y,
    'Z',
  ].join(' ');
}

export const DailySpinModal: React.FC<DailySpinModalProps> = ({
  isOpen,
  onClose,
  onRewardWon,
  remainingMs = 0,
  onSpinStart,
  config = DEFAULT_DAILY_SPIN_CONFIG,
}) => {
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [rotation, setRotation] = useState<number>(0);
  const [wonSegment, setWonSegment] = useState<
    (WheelSegment & { startDeg: number; endDeg: number; midDeg: number }) | null
  >(null);
  const tickIntervalRef = useRef<number | null>(null);
  const spinTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      if (tickIntervalRef.current !== null) {
        window.clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
      if (spinTimeoutRef.current !== null) {
        window.clearTimeout(spinTimeoutRef.current);
        spinTimeoutRef.current = null;
      }
      setIsSpinning(false);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (tickIntervalRef.current !== null) window.clearInterval(tickIntervalRef.current);
      if (spinTimeoutRef.current !== null) window.clearTimeout(spinTimeoutRef.current);
    };
  }, []);

  const isCooldownActive = remainingMs > 0;
  const countdownText = formatDailySpinCountdown(remainingMs);
  const cooldownHours = config.cooldownHours || 24;
  const winVipPoints = config.winVipPoints ?? 30;

  const segments = useMemo(() => {
    const source = config.segments?.length >= 2 ? config.segments : DEFAULT_DAILY_SPIN_CONFIG.segments;
    const totalWeight = source.reduce((acc, s) => acc + Math.max(10, Number(s.angle) || 40), 0);
    let cursor = 0;
    return source.map((seg, idx) => {
      const normalizedAngle =
        idx === source.length - 1
          ? Math.max(1, 360 - cursor)
          : (Math.max(10, Number(seg.angle) || 40) / totalWeight) * 360;
      const startDeg = cursor;
      const endDeg = cursor + normalizedAngle;
      const midDeg = startDeg + normalizedAngle / 2;
      cursor = endDeg;
      return {
        ...seg,
        numericId: idx,
        angle: normalizedAngle,
        startDeg,
        endDeg,
        midDeg,
      };
    });
  }, [config.segments]);

  if (!isOpen) return null;

  const handleSpin = () => {
    if (isSpinning || isCooldownActive) return;
    setIsSpinning(true);
    setWonSegment(null);
    sound.playClick();
    onSpinStart?.();

    const eligibleSegments = segments.filter((s) => s.canWin);
    const pool = eligibleSegments.length > 0 ? eligibleSegments : segments;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    const safeOffset = (Math.random() - 0.5) * (chosen.angle * 0.42);
    const desiredMod = ((360 - ((chosen.midDeg + safeOffset) % 360)) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;

    const targetRotation = rotation + 360 * 5 + deltaMod;
    setRotation(targetRotation);

    if (tickIntervalRef.current !== null) window.clearInterval(tickIntervalRef.current);
    if (spinTimeoutRef.current !== null) window.clearTimeout(spinTimeoutRef.current);

    tickIntervalRef.current = window.setInterval(() => {
      sound.playSpinTick();
    }, 150);

    spinTimeoutRef.current = window.setTimeout(() => {
      if (tickIntervalRef.current !== null) {
        window.clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
      spinTimeoutRef.current = null;
      setWonSegment(chosen);
      setIsSpinning(false);
      if (chosen.amount > 0) {
        sound.playJackpot();
      } else {
        sound.playClick();
      }
      onRewardWon({
        amount: chosen.amount,
        label: chosen.label,
        type: chosen.type,
      });
    }, 3800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={config.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div className="bg-[#0f172a] border border-amber-500/40 rounded-3xl max-w-md w-full p-4 sm:p-5 text-white shadow-2xl relative my-auto animate-fade-in text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute top-3.5 right-3.5 min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-400 hover:text-white rounded-full bg-gray-800/80 hover:bg-gray-700 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-center gap-1.5 text-amber-400 font-black text-sm sm:text-base mb-1">
          <Sparkles className="w-4 h-4" />
          <span>{config.title}</span>
          <Sparkles className="w-4 h-4" />
        </div>
        <p className="text-xs text-gray-300 mb-3">
          {config.modalSubtitle}
        </p>

        {/* Casino Fortune Wheel */}
        <div data-keep-dark="true" className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto my-2 flex items-center justify-center select-none">
          <div
            aria-hidden="true"
            className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-30 drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)]"
          >
            <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[24px] border-t-amber-300" />
          </div>

          <div className="w-60 h-60 sm:w-68 sm:h-68 rounded-full bg-gradient-to-b from-red-500 via-red-600 to-red-800 p-2.5 shadow-[0_12px_30px_rgba(220,38,38,0.45)] border-2 border-amber-300/80 relative flex items-center justify-center">
            <div
              className="w-full h-full rounded-full overflow-hidden shadow-inner transition-transform duration-[3800ms] ease-out will-change-transform"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              <svg viewBox="0 0 320 320" className="w-full h-full">
                {segments.map((seg) => {
                  const pathD = createWedgePath(160, 160, 158, seg.startDeg, seg.endDeg);
                  const textRadius = seg.isSmallBox ? 118 : 102;
                  const textPos = polarToCartesian(160, 160, textRadius, seg.midDeg);
                  return (
                    <g key={seg.numericId}>
                      <path
                        d={pathD}
                        fill={seg.color}
                        stroke="#fbbf24"
                        strokeWidth="1.5"
                      />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        fill={seg.textColor}
                        fontSize={seg.isSmallBox ? '8.5' : '10.5'}
                        fontWeight="800"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${seg.midDeg - 90}, ${textPos.x}, ${textPos.y})`}
                      >
                        {seg.wheelText}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="absolute w-11 h-11 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 border-2 border-white/80 flex items-center justify-center shadow-lg z-20">
              <Trophy className="w-5 h-5 text-slate-950" />
            </div>
          </div>
        </div>

        {/* Result Banner */}
        {wonSegment && (
          <div
            className={`my-2.5 p-2.5 rounded-xl border font-bold text-xs ${
              wonSegment.amount > 0
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                : 'bg-slate-800/90 border-amber-500/40 text-amber-200'
            }`}
          >
            {wonSegment.amount > 0
              ? `🎉 অভিনন্দন! আপনি জিতেছেন: ${wonSegment.label}! (+${winVipPoints} VIP পয়েন্ট)`
              : '🍀 Good Luck! পরের স্পিনে আবার চেষ্টা করুন।'}
          </div>
        )}

        {/* Prize Boxes Overview Grid */}
        <div className="mt-3 text-left">
          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300 mb-2 flex items-center justify-between">
            <span>বক্স তালিকা (মোট {segments.length}টি বক্স)</span>
            <span className="text-[11px] text-slate-600 dark:text-gray-300 font-semibold">
              ১টি স্পিনে যেকোনো ১টি
            </span>
          </div>
          <div data-keep-dark="true" className="grid grid-cols-3 gap-2 items-stretch">
            {segments.map((seg, idx) => {
              const isWinner = wonSegment?.numericId === seg.numericId;
              const goodLuckPalette = [
                'bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 border-indigo-300 text-white shadow-md shadow-indigo-500/30',
                'bg-gradient-to-br from-sky-500 via-cyan-500 to-blue-600 border-sky-200 text-white shadow-md shadow-sky-500/30',
                'bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 border-orange-200 text-white shadow-md shadow-orange-500/30',
                'bg-gradient-to-br from-rose-500 via-red-500 to-rose-600 border-rose-200 text-white shadow-md shadow-rose-500/30',
              ];

              let boxStyleClass = '';
              if (seg.type === 'jackpot_500' || seg.isSmallBox) {
                boxStyleClass =
                  'bg-gradient-to-br from-fuchsia-600 via-purple-600 to-violet-700 border-fuchsia-300 text-yellow-200 font-black shadow-md shadow-purple-500/40';
              } else if (seg.type === 'cash') {
                boxStyleClass =
                  'bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-400 border-yellow-100 text-slate-950 font-black shadow-md shadow-amber-500/40';
              } else if (seg.type === 'free_game') {
                boxStyleClass =
                  'bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 border-emerald-200 text-white font-black shadow-md shadow-emerald-500/40';
              } else {
                boxStyleClass = `${goodLuckPalette[idx % goodLuckPalette.length]} font-extrabold`;
              }

              return (
                <div
                  key={seg.numericId}
                  className={`rounded-xl border px-2 py-2.5 text-[11px] sm:text-xs leading-tight flex items-center justify-center text-center transition-all tabular-nums ${boxStyleClass} ${
                    isWinner
                      ? 'ring-2 ring-yellow-300 scale-[1.04] shadow-xl shadow-amber-400/50 brightness-110'
                      : 'hover:brightness-110'
                  }`}
                >
                  <span className="drop-shadow-sm">{seg.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {!isSpinning && isCooldownActive && (
          <div className="mt-3 p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/35 flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-amber-200 font-semibold">
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{cooldownHours} ঘন্টা পর পরবর্তী স্পিন</span>
            </span>
            <span className="font-mono font-black text-amber-300 tracking-wider tabular-nums">
              {countdownText}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning || isCooldownActive}
          className={`mt-3.5 w-full py-3 font-black text-sm rounded-xl border transition-all flex items-center justify-center gap-2 ${
            isSpinning
              ? 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 text-slate-950 border-yellow-200/70 opacity-75 cursor-wait'
              : isCooldownActive
              ? 'bg-slate-800/90 text-amber-200/80 border-amber-500/30 cursor-not-allowed tabular-nums'
              : 'auth-btn-sheen bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 hover:from-amber-400 hover:via-yellow-200 hover:to-amber-300 text-slate-950 border-yellow-200/70 shadow-lg shadow-amber-500/30 active:scale-[0.98] cursor-pointer'
          }`}
        >
          {isSpinning ? (
            <>
              <RotateCw className="w-4 h-4 stroke-[2.5] animate-spin" />
              <span>স্পিন হচ্ছে...</span>
            </>
          ) : isCooldownActive ? (
            <>
              <Clock className="w-4 h-4 text-amber-400" />
              <span className="font-mono tabular-nums">পরবর্তী স্পিন: {countdownText}</span>
            </>
          ) : (
            <>
              <RotateCw className="w-4 h-4 stroke-[2.5]" />
              <span>হুইল স্পিন করুন (ফ্রি)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

