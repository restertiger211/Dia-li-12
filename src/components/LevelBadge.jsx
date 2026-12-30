import React from 'react';

const LEVEL_STYLES = {
  biet: {
    label: 'Biết',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  hieu: {
    label: 'Hiểu',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  'van-dung': {
    label: 'Vận dụng',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export function LevelBadge({ level, size = 'sm' }) {
  const cfg = LEVEL_STYLES[level] || LEVEL_STYLES.biet;
  const sizeClass = size === 'xs' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5';
  return (
    <span className={`inline-flex items-center font-semibold rounded-full border ${sizeClass} ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

const THEME_STYLES = {
  'tu-nhien': {
    label: 'Địa lí tự nhiên',
    className: 'bg-emerald-100/70 text-emerald-800 border-emerald-200',
  },
  'dan-cu': {
    label: 'Địa lí dân cư',
    className: 'bg-sky-100/70 text-sky-800 border-sky-200',
  },
  'kinh-te': {
    label: 'Địa lí kinh tế',
    className: 'bg-indigo-100/70 text-indigo-800 border-indigo-200',
  },
};

export function ThemeBadge({ themeId }) {
  const cfg = THEME_STYLES[themeId] || THEME_STYLES['tu-nhien'];
  return (
    <span className={`inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full border ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}
