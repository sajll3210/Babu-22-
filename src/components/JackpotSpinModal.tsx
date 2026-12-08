import React, { useState, useMemo, useRef, useEffect } from 'react';
import { X, Sparkles, Trophy, RotateCw, Clock, Lock, PlusCircle } from 'lucide-react';
import { sound } from '../utils/audio';
import { formatDailySpinCountdown } from './DailySpinModal';
import type { JackpotSpinFeatureConfig } from '../types';
import { DEFAULT_JACKPOT_SPIN_CONFIG } from '../data/featureDefaults';

export interface JackpotSpinRewardResult {
  amount: number;
  label: string;
  type: 'good_luck' | 'jackpot_cash';
}

interface InternalSegment {
  id: string;
  label: string;
  wheelText: string;
  amount: number;
  type: 'good_luck' | 'jackpot_cash';
  color: string;
  textColor: string;
  canWin: boolean;
  angle: number;
  startDeg: number;
  endDeg: number;
  midDeg: number;
}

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

interface JackpotSpinModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasMinDeposit: boolean;
  minDepositRequired?: number;
  currentBalance: number;
  remainingMs?: number;
  onSpinStart?: () => void;
  onRewardWon: (result: JackpotSpinRewardResult) => void;
  onRequestDeposit: () => void;
  config?: JackpotSpinFeatureConfig;
}

export const JackpotSpinModal: React.FC<JackpotSpinModalProps> = ({
  isOpen,
  onClose,
  hasMinDeposit,
  minDepositRequired,
  currentBalance,
  remainingMs = 0,
  onSpinStart,
  onRewardWon,
  onRequestDeposit,
  config = DEFAULT_JACKPOT_SPIN_CONFIG,
}) => {
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [rotation, setRotation] = useState<number>(0);
  const [wonSegment, setWonSegment] = useState<InternalSegment | null>(null);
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

  const segments = useMemo<InternalSegment[]>(() => {
    const source =
      config.segments && config.segments.length > 0
        ? config.segments
        : DEFAULT_JACKPOT_SPIN_CONFIG.segments;
    const totalWeight = source.reduce((acc, s) => acc + (s.angle > 0 ? s.angle : 30), 0) || 360;
    let cursor = 0;
    return source.map((seg, idx) => {
      const weight = seg.angle > 0 ? seg.angle : 30;
      const normalizedAngle =
        idx === source.length - 1 ? Math.max(1, 360 - cursor) : (weight / totalWeight) * 360;
      const startDeg = cursor;
      const endDeg = cursor + normalizedAngle;
      const midDeg = startDeg + normalizedAngle / 2;
      cursor = endDeg;
      return {
        id: seg.id,
        label: seg.label,
        wheelText: seg.amount > 0 ? `৳${seg.amount.toLocaleString('en-US')}` : seg.label,
        amount: seg.amount,
        type: seg.type === 'good_luck' ? 'good_luck' : 'jackpot_cash',
        color: seg.color || '#d97706',
        textColor: seg.color === '#d97706' ? '#0f172a' : '#ffffff',
        canWin: seg.canWin,
        angle: normalizedAngle,
        startDeg,
        endDeg,
        midDeg,
      };
    });
  }, [config.segments]);

  if (!isOpen) return null;

  const reqDeposit = minDepositRequired ?? config.minDepositRequired ?? 500;
  const isCooldownActive = remainingMs > 0;
  const countdownText = formatDailySpinCountdown(remainingMs);

  const handleSpin = () => {
    if (!hasMinDeposit || isSpinning || isCooldownActive) return;
    setIsSpinning(true);
    setWonSegment(null);
    sound.playClick();
    onSpinStart?.();

    const eligible = segments.filter((s) => s.canWin);
    const pool = eligible.length > 0 ? eligible : segments;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    const safeOffset = (Math.random() - 0.5) * (chosen.angle * 0.42);
    const desiredMod = ((360 - ((chosen.midDeg + safeOffset) % 360)) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;

    const targetRotation = rotation + 360 * 6 + deltaMod;
    setRotation(targetRotation);

    if (tickIntervalRef.current !== null) window.clearInterval(tickIntervalRef.current);
    if (spinTimeoutRef.current !== null) window.clearTimeout(spinTimeoutRef.current);

    tickIntervalRef.current = window.setInterval(() => {
      sound.playSpinTick();
    }, 135);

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
    }, 4000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={config.modalTitle || 'জ্যাকপট স্পিন'}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div
        data-keep-dark="true"
        className="bg-gradient-to-b from-[#170f04] via-[#0b0d14] to-[#120b03] border-2 border-amber-400/60 rounded-3xl max-w-md w-full p-4 sm:p-5 text-white shadow-[0_0_40px_rgba(245,158,11,0.3)] relative my-auto animate-fade-in text-center"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute top-3.5 right-3.5 min-w-[36px] min-h-[36px] flex items-center justify-center text-amber-200 hover:text-white rounded-full bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/30 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-center gap-1.5 text-amber-300 font-black text-base sm:text-lg mb-1">
          <Trophy className="w-5 h-5 text-amber-400" />
          <span>{config.modalTitle || 'জ্যাকপট স্পিন (Jackpot Wheel)'}</span>
          <Sparkles className="w-4 h-4 text-yellow-300" />
        </div>
        <p className="text-xs text-amber-200/80 mb-3">
          {config.modalSubtitle || `সর্বনিম্ন ৳${reqDeposit} ডিপোজিট / ব্যালেন্স থাকলে জ্যাকপট হুইল ঘুরিয়ে জিতুন মেগা পুরস্কার!`}
        </p>

        <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto my-2 flex items-center justify-center select-none">
          <div
            aria-hidden="true"
            className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-30 drop-shadow-[0_4px_6px_rgba(0,0,0,0.75)]"
          >
            <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[24px] border-t-amber-300" />
          </div>

          <div className="w-60 h-60 sm:w-68 sm:h-68 rounded-full bg-gradient-to-b from-yellow-300 via-amber-500 to-amber-700 p-2.5 shadow-[0_0_32px_rgba(245,158,11,0.55)] border-2 border-yellow-200 relative flex items-center justify-center">
            <div
              className="w-full h-full rounded-full overflow-hidden shadow-inner transition-transform duration-[4000ms] ease-out will-change-transform"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              <svg viewBox="0 0 320 320" className="w-full h-full">
                {segments.map((seg) => {
                  const pathD = createWedgePath(160, 160, 158, seg.startDeg, seg.endDeg);
                  const textPos = polarToCartesian(160, 160, 108, seg.midDeg);
                  return (
                    <g key={seg.id}>
                      <path
                        d={pathD}
                        fill={seg.color}
                        stroke="#fde047"
                        strokeWidth="1.5"
                      />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        fill={seg.textColor}
                        fontSize="10"
                        fontWeight="900"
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

            <div className="absolute w-14 h-14 rounded-full bg-gradient-to-br from-yellow-100 via-amber-400 to-red-600 border-2 border-yellow-100 flex flex-col items-center justify-center shadow-lg z-20">
              <span className="text-[8px] font-black text-slate-950 leading-none">GOOD</span>
              <span className="text-[9px] font-black text-slate-950 leading-none">LUCK</span>
            </div>
          </div>
        </div>

        {wonSegment && (
          <div
            className={`my-2.5 p-2.5 rounded-xl border font-bold text-xs ${
              wonSegment.amount > 0
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
            }`}
          >
            {wonSegment.amount > 0
              ? `🎉 অভিনন্দন! জ্যাকপট স্পিনে জিতেছেন: ${wonSegment.label}!`
              : '🍀 Good Luck! পরের জ্যাকপট স্পিনে আবার চেষ্টা করুন।'}
          </div>
        )}

        {!hasMinDeposit ? (
          <div className="mt-3 space-y-2.5">
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-400/50 text-xs text-rose-100 flex items-center justify-center gap-2">
              <Lock className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                জ্যাকপট স্পিন খেলতে সর্বনিম্ন ৳{reqDeposit} ডিপোজিট প্রয়োজন (বর্তমান ব্যালেন্স: ৳{currentBalance.toLocaleString('en-US')})
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onRequestDeposit();
              }}
              className="auth-btn-sheen w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 hover:from-amber-400 hover:to-yellow-200 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.5]" />
              <span>এখনই ৳{reqDeposit}+ ডিপোজিট করুন</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={isSpinning || isCooldownActive}
            onClick={handleSpin}
            className={
              isCooldownActive
                ? 'mt-3 w-full py-3 rounded-xl bg-slate-800/90 border border-amber-500/35 text-amber-200 font-mono font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-not-allowed'
                : 'auth-btn-sheen mt-3 w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 hover:from-amber-400 hover:to-yellow-200 disabled:opacity-60 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/35 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]'
            }
          >
            {isSpinning ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin stroke-[2.75]" />
                <span>জ্যাকপট চাকা ঘুরছে...</span>
              </>
            ) : isCooldownActive ? (
              <>
                <Clock className="w-4 h-4 text-amber-400" />
                <span>পরবর্তী স্পিন: {countdownText} পর</span>
              </>
            ) : (
              <>
                <Trophy className="w-4 h-4 stroke-[2.5]" />
                <span>জ্যাকপট স্পিন করুন!</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
