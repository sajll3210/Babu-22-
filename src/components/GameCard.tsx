import React, { useEffect, useState } from 'react';
import { Play, Gamepad2 } from 'lucide-react';
import { GameItem } from '../types';
import { Babu22Logo } from './Babu22Logo';

interface GameCardProps {
  game: GameItem;
  onSelectGame: (game: GameItem) => void;
  index?: number;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onSelectGame, index = 0 }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [game.image]);

  const badgeLabel = game.badge || (game.isLive ? 'LIVE' : null);

  return (
    <button
      type="button"
      onClick={() => onSelectGame(game)}
      style={{ animationDelay: `${Math.min(index, 16) * 24}ms` }}
      className="game-card-surface animate-stagger-in group relative flex flex-col text-left bg-white dark:bg-gradient-to-b dark:from-[#151824] dark:to-[#0a0c13] rounded-2xl border border-amber-200/80 dark:border-amber-500/25 hover:border-amber-500 dark:hover:border-amber-400/90 overflow-hidden cursor-pointer shadow-sm hover:shadow-xl hover:shadow-amber-500/15 dark:shadow-[0_6px_20px_rgba(0,0,0,0.45)] dark:hover:shadow-[0_14px_32px_rgba(245,158,11,0.22)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 min-h-[44px]"
    >
      {/* Thumbnail Aspect Ratio 4:3 */}
      <div data-keep-dark="true" className="relative aspect-[4/3] w-full bg-[#090d16] overflow-hidden">
        {game.playableType === 'babu22' ? (
          <div className="w-full h-full flex items-center justify-center p-2.5 bg-gradient-to-b from-[#171e30] to-[#070a12]">
            <Babu22Logo className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105" />
          </div>
        ) : imgError || !game.image ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-2.5 bg-gradient-to-br from-[#1b1528] via-[#0d111e] to-[#07090f] text-center">
            <Gamepad2 className="w-6 h-6 text-amber-400/90" />
            <span className="text-[10px] font-bold text-amber-200/85 line-clamp-1">
              {game.titleEn}
            </span>
          </div>
        ) : (
          <img
            src={game.image}
            alt={game.titleEn}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        )}

        {/* Measured Scrim & Subtle Top Provider/Status Line */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/35 pointer-events-none" />

        <div className="absolute top-2 inset-x-2 z-10 flex items-center justify-between gap-1 text-[9px] font-bold tracking-wide pointer-events-none">
          <span className="text-amber-200/90 drop-shadow truncate">{game.provider}</span>
          {badgeLabel && (
            <span
              className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-black shadow ${
                badgeLabel === 'LIVE'
                  ? 'bg-emerald-500 text-slate-950'
                  : badgeLabel === 'JACKPOT'
                  ? 'bg-amber-400 text-slate-950'
                  : badgeLabel === 'NEW'
                  ? 'bg-sky-400 text-slate-950'
                  : 'bg-gradient-to-r from-rose-600 to-amber-500 text-white'
              }`}
            >
              {badgeLabel}
            </span>
          )}
        </div>

        {/* Play Trigger Overlay on Hover */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="w-11 h-11 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/50 transform scale-75 group-hover:scale-100 transition-transform duration-200">
            <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
          </div>
        </div>
      </div>

      {/* Card Info Details */}
      <div className="p-2.5 flex flex-col justify-between flex-1 w-full bg-white dark:bg-gradient-to-b dark:from-[#131622] dark:to-[#0a0c13]">
        <div>
          <h3 className="font-['Outfit'] font-bold text-xs sm:text-sm text-slate-900 dark:text-amber-50 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors truncate">
            {game.titleEn}
          </h3>
          <p className="text-[11px] text-slate-600 dark:text-amber-200/65 truncate mt-0.5">
            {game.titleBn}
          </p>
        </div>

        {/* Unboxed Footer Metadata with Typographic Separator */}
        <div className="mt-2 pt-1.5 border-t border-slate-200/80 dark:border-amber-500/15 flex items-center justify-between text-[10px] text-slate-600 dark:text-amber-200/70 tabular-nums">
          <span>
            মিনিমাম <strong className="text-amber-700 dark:text-amber-300 font-mono">৳{game.minBet}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-400 dark:text-amber-500/40">·</span>
          <span className="text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
            RTP {game.rtp}
          </span>
        </div>
      </div>
    </button>
  );
};
