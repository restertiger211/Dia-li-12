import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CALC_CATEGORIES, CALC_EXERCISES } from '../data/calcPracticeData';
import { checkShortAnswer } from '../utils/scoring';
import DataTable from './DataTable';
import { LevelBadge } from './LevelBadge';

export default function CalculationMode({ onOpenFormulas }) {
  const [category, setCategory] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [inputs, setInputs] = useState({});
  const [results, setResults] = useState({});
  const [hintsOpen, setHintsOpen] = useState({});
  const [solutionsOpen, setSolutionsOpen] = useState({});

  const filtered = useMemo(() => {
    return CALC_EXERCISES.filter((ex) => {
      if (category !== 'all' && ex.category !== category) return false;
      if (levelFilter !== 'all' && ex.level !== levelFilter) return false;
      return true;
    });
  }, [category, levelFilter]);

  const solvedCount = useMemo(
    () => Object.values(results).filter((r) => r?.isCorrect).length,
    [results]
  );

  const handleCheck = (ex) => {
    const raw = inputs[ex.id] || '';
    const check = checkShortAnswer(raw, ex);
    setResults((prev) => ({ ...prev, [ex.id]: check }));
    if (check.isCorrect) {
      setSolutionsOpen((prev) => ({ ...prev, [ex.id]: true }));
    }
  };

  const handleResetAll = () => {
    setInputs({});
    setResults({});
    setHintsOpen({});
    setSolutionsOpen({});
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white/15 border border-white/25 mb-2">
              <Calculator className="w-3.5 h-3.5" />
              Chuyên mục Phần III — Trả lời ngắn (1,5 điểm trong đề thi)
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold">
              Luyện kỹ năng tính toán Địa lí 12
            </h1>
            <p className="text-sm text-emerald-50 mt-1 max-w-2xl">
              Rèn thành thạo 4 dạng toán bắt buộc trong ma trận: tốc độ tăng trưởng dân số/thành thị, cơ cấu tỷ trọng
              GDP, sản lượng & cơ cấu công nghiệp, và điện bình quân theo đầu người. Chấp nhận cả dấu chấm{' '}
              <code className="bg-white/20 px-1.5 py-0.5 rounded font-bold">.</code> và dấu phẩy{' '}
              <code className="bg-white/20 px-1.5 py-0.5 rounded font-bold">,</code>!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/15 backdrop-blur-xs border border-white/25 px-4 py-3 text-center">
              <p className="text-xs text-emerald-50 font-medium">Đã hoàn thành đúng</p>
              <p className="text-2xl font-extrabold">
                {solvedCount} <span className="text-base font-semibold text-emerald-100">/ {CALC_EXERCISES.length}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenFormulas}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-teal-800 font-bold text-sm hover:bg-emerald-50 shadow-xs cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Sổ tay công thức
            </button>
          </div>
        </div>
      </section>

      {/* Filters & Progress */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CALC_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                category === cat.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {[
              { id: 'all', label: 'Mọi mức độ' },
              { id: 'hieu', label: 'Hiểu' },
              { id: 'van-dung', label: 'Vận dụng' },
            ].map((lv) => (
              <button
                key={lv.id}
                type="button"
                onClick={() => setLevelFilter(lv.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  levelFilter === lv.id ? 'bg-white text-sky-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lv.label}
              </button>
            ))}
          </div>

          {Object.keys(results).length > 0 && (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm lại hết
            </button>
          )}
        </div>
      </div>

      {/* Exercise Cards */}
      <div className="grid grid-cols-1 gap-5">
        {filtered.map((ex, idx) => {
          const res = results[ex.id];
          const hintVisible = !!hintsOpen[ex.id];
          const solVisible = !!solutionsOpen[ex.id];

          return (
            <article
              key={ex.id}
              className={`rounded-2xl bg-white border transition-all shadow-xs overflow-hidden ${
                res?.isCorrect
                  ? 'border-emerald-300 ring-1 ring-emerald-200/70'
                  : res && !res.isCorrect
                  ? 'border-amber-300'
                  : 'border-slate-200'
              }`}
            >
              {/* Card Header */}
              <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-sky-600 text-white text-xs font-extrabold">
                    {idx + 1}
                  </span>
                  <h2 className="font-bold text-slate-900 text-sm sm:text-base">{ex.title}</h2>
                  <LevelBadge level={ex.level} />
                </div>
                {res?.isCorrect && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Chính xác
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="p-5 space-y-4">
                <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">{ex.question}</p>

                {ex.table && <DataTable table={ex.table} />}

                {/* Hint toggle + Input Row */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                  <div className="flex-1 flex items-center gap-2 max-w-md">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={inputs[ex.id] || ''}
                        onChange={(e) => setInputs((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCheck(ex);
                        }}
                        placeholder="Nhập đáp số (vd: 38,2 hoặc 38.2)"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 pr-24 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        {ex.unit}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCheck(ex)}
                      className="px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 transition-colors shrink-0 cursor-pointer"
                    >
                      Kiểm tra
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHintsOpen((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      {hintVisible ? 'Ẩn gợi ý' : 'Gợi ý công thức'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSolutionsOpen((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                    >
                      <BookOpenCheck className="w-3.5 h-3.5" />
                      Lời giải
                      {solVisible ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Hint Box */}
                {hintVisible && (
                  <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Công thức gợi ý: </span>
                      <span className="font-mono font-semibold">{ex.formulaHint}</span>
                      <span className="block text-xs text-amber-800 mt-1">
                        Quy tắc làm tròn yêu cầu: làm tròn {ex.roundingRule}.
                      </span>
                    </div>
                  </div>
                )}

                {/* Result Feedback */}
                {res && (
                  <div
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium flex items-start gap-2.5 border ${
                      res.isCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : res.feedbackType === 'unit_error' || res.feedbackType === 'rounding'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {res.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : res.feedbackType === 'unit_error' || res.feedbackType === 'rounding' ? (
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <span>{res.message}</span>
                  </div>
                )}

                {/* Step-by-step Solution */}
                {solVisible && (
                  <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4 space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-sky-800">
                      Lời giải chi tiết từng bước (Đáp số: {ex.displayAnswer} {ex.unit})
                    </p>
                    <ol className="space-y-1.5 list-decimal list-inside text-xs sm:text-sm text-slate-800">
                      {ex.solutionSteps.map((step, sIdx) => (
                        <li key={sIdx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
