import React from 'react';
import { FontFamilyChoice, FontSizeChoice, TextStyleConfig } from '../types';

export function getFontFamilyClass(family: FontFamilyChoice): string {
  if (family === 'serif') return 'font-brand';
  if (family === 'sans') return 'font-latin';
  return '';
}

export function getTextSizeClass(
  size: FontSizeChoice,
  preset: 'brandTitle' | 'brandSubtitle' | 'heroTitle' | 'heroTagline' | 'proverb'
): string {
  const map: Record<typeof preset, Record<FontSizeChoice, string>> = {
    brandTitle: {
      sm: 'text-sm sm:text-base',
      md: 'text-[15px] sm:text-lg',
      lg: 'text-base sm:text-xl',
    },
    brandSubtitle: {
      sm: 'text-[11px] sm:text-xs',
      md: 'text-xs sm:text-sm',
      lg: 'text-sm sm:text-base',
    },
    heroTitle: {
      sm: 'text-xl sm:text-3xl',
      md: 'text-2xl sm:text-4xl',
      lg: 'text-3xl sm:text-5xl',
    },
    heroTagline: {
      sm: 'text-xs sm:text-sm',
      md: 'text-sm sm:text-base',
      lg: 'text-base sm:text-lg',
    },
    proverb: {
      sm: 'text-base sm:text-lg',
      md: 'text-lg sm:text-xl',
      lg: 'text-xl sm:text-2xl',
    },
  };
  return map[preset][size] || map[preset].md;
}

export function getTextStyleProps(
  cfg: TextStyleConfig,
  preset: 'brandTitle' | 'brandSubtitle' | 'heroTitle' | 'heroTagline' | 'proverb'
): { className: string; style: React.CSSProperties } {
  const classes = [
    getFontFamilyClass(cfg.fontFamily),
    getTextSizeClass(cfg.size, preset),
    cfg.bold ? 'font-bold' : 'font-normal',
    cfg.italic ? 'italic' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const style: React.CSSProperties = cfg.color ? { color: cfg.color } : {};
  return { className: classes, style };
}
