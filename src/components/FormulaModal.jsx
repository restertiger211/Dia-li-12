import React, { useEffect } from 'react';
import { ArrowRightLeft, Calculator, Info, X } from 'lucide-react';
import { FORMULAS, UNIT_CONVERSIONS } from '../data/matrixSpec';

const BADGE_CLASSES = {
  sky: 'bg-sky-100 text-sky-800',
  emerald: 'bg-emerald-100 text-emerald-800',
  indigo: 'bg-indigo-100 text-indigo-800',
  amber: 'bg-amber-100 text-amber-800',
  teal: 'bg-teal-100 text-teal-800',
  cyan: 'bg-cyan-100 text-cyan-800',
};

export default function FormulaModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-sky-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-sky-600 to-emerald-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold leading-tight">
                Sổ tay công thức tính toán Địa lí 12 (HK1)
              </h2>
              <p className="text-xs text-sky-100">
                Tra cứu nhanh tốc độ tăng trưởng, tỷ trọng GDP, dân số & điện bình quân đầu người
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng công thức"
            className="p-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Core Formulas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FORMULAS.map((f) => (
              <div
                key={f.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col justify-between hover:border-sky-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        BADGE_CLASSES[f.badgeColor] || BADGE_CLASSES.sky
                      }`}
                    >
                      {f.category}
                    </span>
                    <span className="text-xs font-medium text-slate-500">Đơn vị: {f.unit}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm mb-2">{f.title}</h3>
                  <div className="rounded-lg bg-white border border-sky-200/80 px-3 py-2.5 font-mono text-xs sm:text-[13px] font-semibold text-sky-900 whitespace-pre-line mb-2.5 shadow-2xs">
                    {f.formula}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-2">
                    <span className="font-semibold text-slate-800">Lưu ý: </span>
                    {f.note}
                  </p>
                </div>
                <div className="text-xs bg-emerald-50/80 border border-emerald-100 rounded-lg px-3 py-2 text-emerald-900">
                  <span className="font-semibold">Ví dụ: </span>
                  {f.example}
                </div>
              </div>
            ))}
          </div>

          {/* Unit Conversion Cheat Sheet */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <div className="flex items-center gap-2 mb-3">
              <ArrowRightLeft className="w-4 h-4 text-amber-700" />
              <h3 className="font-bold text-sm text-amber-950">
                Mẹo đổi đơn vị & Quy tắc làm tròn khi điền Phần III
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mb-3">
              {UNIT_CONVERSIONS.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white/90 rounded-lg border border-amber-200/70 px-3 py-2 text-xs"
                >
                  <p className="font-bold text-slate-800">{item.from}</p>
                  <p className="text-amber-800 font-medium mt-0.5">= {item.to}</p>
                </div>
              ))}
            </div>
            <div className="flex items-start gap-2 text-xs text-amber-950 bg-white/70 rounded-lg p-2.5 border border-amber-200/60">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                Hệ thống chấm tự động chấp nhận cả dấu chấm (<code className="font-bold">.</code>) và dấu phẩy (
                <code className="font-bold">,</code>) cho số thập phân. Hãy giữ nguyên số chính xác ở các bước tính
                trung gian và chỉ làm tròn ở bước kết quả cuối cùng!
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors cursor-pointer"
          >
            Đã hiểu, quay lại làm bài
          </button>
        </div>
      </div>
    </div>
  );
}
