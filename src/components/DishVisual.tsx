import React, { useState } from 'react';
import { getCanonicalIngredient } from '../data/ingredients';
import type { Recipe, RecipeCategory } from '../types';

interface DishVisualProps {
  recipe: Recipe;
  className?: string;
  aspect?: 'square' | 'wide' | 'hero';
  showCookwareBadge?: boolean;
}

const CATEGORY_PALETTES: Record<
  RecipeCategory,
  { bg: string; plate: string; rim: string; accent: string; accent2: string; garnish: string }
> = {
  'airfryer-meat': { bg: '#F7E7DA', plate: '#FFFDF9', rim: '#E5CEBA', accent: '#C84E24', accent2: '#9E3818', garnish: '#3F7D4C' },
  'airfryer-egg-tofu': { bg: '#F7EFE0', plate: '#FFFDF8', rim: '#E7D8BE', accent: '#E5A62E', accent2: '#C77A28', garnish: '#4E8A52' },
  'airfryer-veg': { bg: '#EBF3E8', plate: '#FCFDF9', rim: '#D3E1CE', accent: '#4C8B4F', accent2: '#D97B29', garnish: '#2E6234' },
  'airfryer-seafood': { bg: '#E9F1F4', plate: '#FDFEFE', rim: '#CEE0E8', accent: '#E26A46', accent2: '#D98E34', garnish: '#4B8E5C' },
  'airfryer-breakfast-snack': { bg: '#F9EEDB', plate: '#FFFDF8', rim: '#E9D6B6', accent: '#D88227', accent2: '#B55B24', garnish: '#5E8A4E' },
  'ricecooker-braised-rice': { bg: '#F4EAE0', plate: '#FDFBF7', rim: '#DFCBB8', accent: '#B85426', accent2: '#D98C36', garnish: '#3F7D4B' },
  'ricecooker-stew-soup': { bg: '#F2E8E2', plate: '#FDFBF9', rim: '#DEC9BE', accent: '#B8442C', accent2: '#DA8A3A', garnish: '#4B8A54' },
  'ricecooker-other': { bg: '#F6EFE3', plate: '#FFFDF9', rim: '#E4D6BE', accent: '#D69A32', accent2: '#B86E2E', garnish: '#4D8753' },
  'quick-stirfry': { bg: '#F5E9DF', plate: '#FFFDF9', rim: '#E3CFC0', accent: '#CF4627', accent2: '#E39A2D', garnish: '#3C7E46' },
  'lazy-staple-noodle': { bg: '#F6EDE1', plate: '#FFFDF9', rim: '#E2D0BA', accent: '#C95B24', accent2: '#DF9B35', garnish: '#46844E' },
};

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Hybrid dish visual:
 * - Renders curated local WebP food photography when available.
 * - Renders a bespoke warm-ceramic culinary artwork composed from the dish's
 *   real ingredients, cookware & flavor palette for all 240 dishes (100% offline).
 */
export const DishVisual: React.FC<DishVisualProps> = ({
  recipe,
  className = '',
  aspect = 'wide',
  showCookwareBadge = true,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const aspectClass =
    aspect === 'square'
      ? 'aspect-square'
      : aspect === 'hero'
        ? 'aspect-[16/10] sm:aspect-[21/10]'
        : 'aspect-[4/3]';

  const palette = CATEGORY_PALETTES[recipe.category];
  const seed = hashSeed(recipe.id);
  const ingColors = recipe.ingredients
    .slice(0, 3)
    .map((ing) => getCanonicalIngredient(ing.ingredientId)?.accentColor)
    .filter((c): c is string => Boolean(c));

  const primaryColor = ingColors[0] ?? palette.accent;
  const secondaryColor = ingColors[1] ?? palette.accent2;
  const tertiaryColor = ingColors[2] ?? palette.garnish;

  const isSoupOrRice =
    recipe.category === 'ricecooker-braised-rice' ||
    recipe.category === 'ricecooker-stew-soup' ||
    recipe.category === 'ricecooker-other' ||
    recipe.category === 'lazy-staple-noodle';

  const isAirFryer = recipe.cookware.includes('空气炸锅');

  return (
    <div
      className={`relative overflow-hidden bg-kitchen-surfaceAlt dark:bg-kitchen-darkSurfaceAlt ${aspectClass} ${className}`}
    >
      {recipe.photoUrl && !imgFailed ? (
        <img
          src={recipe.photoUrl}
          alt={recipe.name}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full bg-kitchen-surfaceAlt object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full select-none"
          role="img"
          aria-label={recipe.name}
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id={`bg-${recipe.id}`} cx="50%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor={palette.bg} stopOpacity="1" />
            </radialGradient>
            <radialGradient id={`dish-${recipe.id}`} cx="42%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor={primaryColor} stopOpacity="0.96" />
            </radialGradient>
          </defs>

          {/* Warm linen tabletop background */}
          <rect width="400" height="300" fill={palette.bg} />
          <rect width="400" height="300" fill={`url(#bg-${recipe.id})`} />

          {/* Subtle warm wooden napkin stripe */}
          <rect x="0" y="220" width="400" height="80" fill={palette.rim} opacity="0.25" />

          {/* Soft table shadow under vessel */}
          <ellipse cx="204" cy="166" rx="108" ry="88" fill="#241F1B" opacity="0.09" />

          {/* Ceramic Plate / Bowl / Air-Fryer Liner */}
          {isAirFryer ? (
            <>
              <rect
                x="104"
                y="56"
                width="192"
                height="182"
                rx="34"
                fill={palette.plate}
                stroke={palette.rim}
                strokeWidth="5"
              />
              {/* Parchment liner texture */}
              <rect
                x="118"
                y="70"
                width="164"
                height="154"
                rx="24"
                fill="#F7F1E5"
                stroke="#E4D6BF"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            </>
          ) : isSoupOrRice ? (
            <>
              <circle cx="200" cy="150" r="102" fill={palette.plate} stroke={palette.rim} strokeWidth="6" />
              <circle cx="200" cy="150" r="84" fill="#FBF7EF" stroke={palette.rim} strokeWidth="2" />
              <circle cx="200" cy="150" r="76" fill={secondaryColor} opacity="0.16" />
            </>
          ) : (
            <>
              <ellipse cx="200" cy="152" rx="112" ry="86" fill={palette.plate} stroke={palette.rim} strokeWidth="5" />
              <ellipse cx="200" cy="152" rx="90" ry="67" fill="none" stroke={palette.rim} strokeWidth="1.5" opacity="0.7" />
            </>
          )}

          {/* Organic plated food morsels derived from dish seed & real ingredient colors */}
          <g transform="translate(200 150)">
            {/* Base sauce / rice bed */}
            <ellipse cx="0" cy="6" rx="64" ry="44" fill={primaryColor} opacity="0.2" />

            {/* 5 main glazed food pieces */}
            {[0, 1, 2, 3, 4].map((idx) => {
              const angle = ((idx * 72 + (seed % 35)) * Math.PI) / 180;
              const dist = idx === 0 ? 0 : 28 + ((seed + idx * 13) % 14);
              const cx = Math.cos(angle) * dist;
              const cy = Math.sin(angle) * (dist * 0.72);
              const rx = 20 + ((seed + idx * 7) % 10);
              const ry = 13 + ((seed + idx * 5) % 8);
              const rot = (seed + idx * 47) % 160;
              const fill = idx % 2 === 0 ? `url(#dish-${recipe.id})` : secondaryColor;
              return (
                <g key={idx} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot})`}>
                  <ellipse cx="2" cy="3" rx={rx} ry={ry} fill="#241F1B" opacity="0.14" />
                  <ellipse cx="0" cy="0" rx={rx} ry={ry} fill={fill} />
                  {/* Gloss highlight */}
                  <ellipse
                    cx={-rx * 0.25}
                    cy={-ry * 0.28}
                    rx={rx * 0.35}
                    ry={ry * 0.22}
                    fill="#FFFFFF"
                    opacity="0.32"
                  />
                </g>
              );
            })}

            {/* Secondary garnish cubes & scallion/sesame accents */}
            {[0, 1, 2, 3, 4, 5].map((g) => {
              const a = ((g * 60 + 25 + (seed % 20)) * Math.PI) / 180;
              const d = 18 + ((seed + g * 19) % 36);
              const gx = Math.cos(a) * d;
              const gy = Math.sin(a) * (d * 0.75);
              return (
                <circle
                  key={`g-${g}`}
                  cx={gx.toFixed(1)}
                  cy={gy.toFixed(1)}
                  r={g % 2 === 0 ? 5.5 : 3.2}
                  fill={g % 3 === 0 ? tertiaryColor : g % 2 === 0 ? palette.garnish : '#FFF5DF'}
                  opacity="0.9"
                />
              );
            })}

            {/* Warm steam wisps */}
            <path
              d="M -24 -56 Q -30 -72 -20 -86"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.6"
            />
            <path
              d="M 4 -62 Q -2 -80 8 -94"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M 28 -52 Q 22 -68 32 -80"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.45"
            />
          </g>

          {/* Subtle dish title pill at bottom-left of artwork */}
          <g transform="translate(18 256)">
            <rect width="128" height="26" rx="13" fill="#241F1B" opacity="0.52" />
            <text
              x="12"
              y="17"
              fill="#FAF7F2"
              fontSize="11.5"
              fontWeight="600"
              fontFamily="-apple-system, BlinkMacSystemFont, PingFang SC, sans-serif"
            >
              {recipe.ingredients
                .slice(0, 2)
                .map((i) => i.name)
                .join(' · ')
                .slice(0, 10)}
            </text>
          </g>
        </svg>
      )}

      {/* Subtle bottom gradient for badge legibility */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/35 via-black/10 to-transparent" />

      {showCookwareBadge && (
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          <span className="rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-semibold text-kitchen-ink shadow-sm backdrop-blur-sm dark:bg-kitchen-darkSurface/90 dark:text-kitchen-darkInk">
            {recipe.cookware[0]}
          </span>
          {recipe.airFryerParams && (
            <span className="rounded-full bg-kitchen-accent/90 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums shadow-sm">
              {recipe.airFryerParams.stage1TempC}°C
            </span>
          )}
        </div>
      )}
    </div>
  );
};
