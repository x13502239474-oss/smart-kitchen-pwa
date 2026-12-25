import React from 'react';
import { Clock, Flame, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useKitchen } from '../hooks/useKitchenStore';
import type { Recipe } from '../types';
import { DishVisual } from './DishVisual';

interface RecipeCardProps {
  recipe: Recipe;
  compact?: boolean;
  reason?: string;
  matchPercent?: number;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  compact = false,
  reason,
  matchPercent,
}) => {
  const { favorites, toggleFavorite } = useKitchen();
  const isFav = favorites.includes(recipe.id);

  if (compact) {
    return (
      <Link
        to={`/recipe/${recipe.id}`}
        className="group flex items-center gap-3.5 rounded-2xl border border-kitchen-border bg-kitchen-surface p-2.5 shadow-soft transition hover:border-kitchen-accent/40 dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
      >
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl">
          <DishVisual recipe={recipe} aspect="wide" showCookwareBadge={false} className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[15px] font-semibold text-kitchen-ink dark:text-kitchen-darkInk">
              {recipe.name}
            </h3>
            <button
              type="button"
              aria-label={isFav ? '取消收藏' : '加入收藏'}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleFavorite(recipe.id);
              }}
              className="shrink-0 rounded-full p-1 text-kitchen-muted transition hover:text-kitchen-accent"
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-kitchen-accent text-kitchen-accent' : ''}`} />
            </button>
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
            {reason ?? recipe.description}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
            <span className="rounded-md bg-kitchen-surfaceAlt px-1.5 py-0.5 font-medium text-kitchen-ink dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkInk">
              {recipe.cookware[0]}
            </span>
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <Clock className="h-3 w-3" />
              {recipe.totalTime}分钟
            </span>
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <Flame className="h-3 w-3 text-kitchen-accent" />
              {recipe.nutrition.calories} kcal
            </span>
            {matchPercent !== undefined && matchPercent > 0 && (
              <span className="font-semibold text-kitchen-herb tabular-nums">
                匹配 {matchPercent}%
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/recipe/${recipe.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-kitchen-border bg-kitchen-surface shadow-soft transition hover:-translate-y-0.5 hover:shadow-card dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
    >
      <div className="relative">
        <DishVisual recipe={recipe} aspect="wide" />
        <button
          type="button"
          aria-label={isFav ? '取消收藏' : '加入收藏'}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(recipe.id);
          }}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-kitchen-ink shadow-sm backdrop-blur-sm transition hover:scale-105 dark:bg-kitchen-darkSurface/90 dark:text-kitchen-darkInk"
        >
          <Heart className={`h-4 w-4 ${isFav ? 'fill-kitchen-accent text-kitchen-accent' : ''}`} />
        </button>
        {matchPercent !== undefined && matchPercent >= 70 && (
          <span className="absolute bottom-2.5 right-2.5 rounded-full bg-kitchen-herb/95 px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums shadow-sm">
            食材匹配 {matchPercent}%
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-[15px] font-bold text-kitchen-ink dark:text-kitchen-darkInk">
            {recipe.name}
          </h3>
          <span className="shrink-0 text-xs font-medium text-kitchen-muted tabular-nums dark:text-kitchen-darkMuted">
            ¥{recipe.estimatedCost}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-kitchen-muted dark:text-kitchen-darkMuted">
          {reason ?? recipe.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-kitchen-accent" />
            {recipe.totalTime}分钟 · {recipe.difficulty}
          </span>
          <span className="inline-flex items-center gap-0.5 tabular-nums">
            <Flame className="h-3.5 w-3.5 text-kitchen-amber" />
            约{recipe.nutrition.calories} kcal
          </span>
        </div>
      </div>
    </Link>
  );
};
