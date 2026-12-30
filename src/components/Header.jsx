import React from 'react';
import { BookOpen, Calculator, ClipboardCheck, Globe2, Sparkles } from 'lucide-react';

const NAV_TABS = [
  { id: 'study', label: 'Ôn tập chuyên đề', shortLabel: 'Ôn tập', icon: BookOpen },
  { id: 'exam', label: 'Luyện đề chuẩn Ma trận', shortLabel: 'Thi thử', icon: ClipboardCheck },
  { id: 'calc', label: 'Kỹ năng tính toán', shortLabel: 'Tính toán', icon: Calculator },
];

export default function Header({ activeTab, onChangeTab, onOpenFormulas }) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onChangeTab('study')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Globe2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900">
                  Địa lí 12 <span className="text-sky-600">HK1</span>
                </span>
                <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  GDPT 2018
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-tight">
                Ôn tập & Thi thử • Năm học 2026–2027
              </p>
            </div>
          </button>

          {/* Desktop Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-sky-700 shadow-xs ring-1 ring-sky-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Quick Formula Utility Button */}
          <button
            type="button"
            onClick={onOpenFormulas}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-xs hover:shadow-sm transition-all cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">Xem công thức nhanh</span>
            <span className="sm:hidden">Công thức</span>
          </button>
        </div>

        {/* Mobile Tabs */}
        <div className="flex md:hidden items-center gap-1 pb-2.5 overflow-x-auto">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
