import React from 'react';
import { Search, Flame, Plane, Coins, Radio, Dice5, Bomb, Grid, X, Sparkles, Layers, Disc } from 'lucide-react';
import { AppCategoryItem, GameCategory, GameProvider } from '../types';
import { CATEGORIES, PROVIDERS } from '../data/games';

interface CategoryFilterProps {
  selectedCategory: GameCategory;
  onSelectCategory: (category: GameCategory) => void;
  selectedProvider: GameProvider;
  onSelectProvider: (provider: GameProvider) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalGamesCount: number;
  categories?: AppCategoryItem[];
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedProvider,
  onSelectProvider,
  searchQuery,
  onSearchChange,
  totalGamesCount,
  categories,
}) => {
  const categoryList = React.useMemo(() => {
    if (categories && categories.length > 0) {
      return categories.filter((c) => c.isActive !== false);
    }
    return CATEGORIES.map((c, idx) => ({
      id: c.id,
      labelBn: c.labelBn,
      iconName: c.iconName,
      isActive: true,
      sortOrder: idx,
    }));
  }, [categories]);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flame': return <Flame className="w-4 h-4 text-rose-500" />;
      case 'Plane': return <Plane className="w-4 h-4 text-sky-400" />;
      case 'Coins': return <Coins className="w-4 h-4 text-amber-400" />;
      case 'Radio': return <Radio className="w-4 h-4 text-emerald-400" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4 text-yellow-400" />;
      case 'Layers': return <Layers className="w-4 h-4 text-blue-400" />;
      case 'Disc': return <Disc className="w-4 h-4 text-red-400" />;
      case 'Dice5': return <Dice5 className="w-4 h-4 text-purple-400" />;
      case 'Bomb': return <Bomb className="w-4 h-4 text-orange-400" />;
      default: return <Grid className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-3 mb-6">
      {/* Category Tabs: Horizontal Scrollable */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categoryList.map(cat => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id as GameCategory)}
              className={`flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 shadow-md shadow-amber-500/35 border border-yellow-200/80'
                  : 'bg-white/95 hover:bg-amber-50 dark:bg-[#0d1018] dark:hover:bg-[#171207] text-slate-700 dark:text-amber-100/85 border border-amber-200/80 dark:border-amber-500/25 dark:hover:border-amber-400/55 shadow-2xs'
              }`}
            >
              {getCategoryIcon(cat.iconName)}
              <span>{cat.labelBn}</span>
            </button>
          );
        })}
      </div>

      {/* Search Bar & Provider Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-amber-600/70 dark:text-amber-400/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="গেম খুঁজুন (যেমন: Crazy Time, Baccarat, Roulette)..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            className="w-full min-h-[42px] bg-white/95 dark:bg-[#0d1018] border border-amber-200/80 dark:border-amber-500/30 focus:border-amber-500 dark:focus:border-amber-400 rounded-xl pl-9 pr-10 py-2 text-xs text-slate-900 dark:text-amber-50 placeholder-slate-400 dark:placeholder-amber-200/45 focus:outline-none shadow-2xs transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="অনুসন্ধান মুছুন"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-800 dark:text-amber-300/70 dark:hover:text-amber-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Provider Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] text-slate-600 dark:text-amber-200/75 font-semibold shrink-0 hidden md:inline tabular-nums">
            প্রোভাইডার ({totalGamesCount}):
          </span>
          {PROVIDERS.map(prov => (
            <button
              key={prov}
              type="button"
              onClick={() => onSelectProvider(prov as GameProvider)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                selectedProvider === prov
                  ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400 dark:border-amber-400/60 shadow-2xs'
                  : 'bg-white/95 dark:bg-[#0d1018] text-slate-600 dark:text-amber-100/75 hover:bg-amber-50 hover:text-slate-900 dark:hover:bg-[#171207] dark:hover:text-amber-200 border border-slate-200 dark:border-amber-500/20'
              }`}
            >
              {prov === 'All' ? 'সব প্রোভাইডার' : prov}
            </button>
          ))}
        </div>
      </div>

      {/* Counter */}
      <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-amber-200/70 px-1 pt-1">
        <span>মোট গেম: <strong className="text-amber-700 dark:text-amber-400 font-mono">{totalGamesCount}</strong> টি</span>
        <span className="text-slate-600 dark:text-amber-200/70 font-medium">Babu22 লাইভ ক্যাসিনো প্ল্যাটফর্ম</span>
      </div>
    </div>
  );
};
