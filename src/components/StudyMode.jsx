import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  HelpCircle,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
  Table2,
  XCircle,
} from 'lucide-react';
import { PART1_BANK } from '../data/bank/part1Bank';
import { FORMULAS, MATRIX_ROWS, THEMES, UNIT_CONVERSIONS } from '../data/matrixSpec';
import { FLASHCARDS, STUDY_TOPICS } from '../data/studyData';
import { LevelBadge } from './LevelBadge';

const THEME_CARD_STYLES = {
  emerald: {
    border: 'border-emerald-200',
    headerBg: 'bg-emerald-50/80',
    badge: 'bg-emerald-100 text-emerald-800',
    dot: 'bg-emerald-500',
    text: 'text-emerald-800',
  },
  sky: {
    border: 'border-sky-200',
    headerBg: 'bg-sky-50/80',
    badge: 'bg-sky-100 text-sky-800',
    dot: 'bg-sky-500',
    text: 'text-sky-800',
  },
  indigo: {
    border: 'border-indigo-200',
    headerBg: 'bg-indigo-50/80',
    badge: 'bg-indigo-100 text-indigo-800',
    dot: 'bg-indigo-500',
    text: 'text-indigo-800',
  },
};

export default function StudyMode({ initialTheme = 'all', onStartExam, onGoCalc }) {
  const [subTab, setSubTab] = useState('notes'); // 'notes' | 'flashcards' | 'formulas'
  const [themeFilter, setThemeFilter] = useState(initialTheme);
  const [openUnits, setOpenUnits] = useState(() => {
    const map = {};
    STUDY_TOPICS.forEach((t) =>
      t.units.forEach((u, idx) => {
        map[u.id] = idx === 0;
      })
    );
    return map;
  });

  // Flashcards state
  const [fcTheme, setFcTheme] = useState('all');
  const [deck, setDeck] = useState(FLASHCARDS);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownIds, setKnownIds] = useState(() => new Set());

  // Topic Quick Quiz state (from official uploaded question bank)
  const [quizUnit, setQuizUnit] = useState('all');
  const [quizAnswers, setQuizAnswers] = useState({});

  const quizUnits = useMemo(() => {
    const map = new Map();
    PART1_BANK.forEach((q) => {
      if (!map.has(q.unitId)) map.set(q.unitId, q.unitName);
    });
    return [{ id: 'all', name: `Tất cả (${PART1_BANK.length} câu)` }, ...Array.from(map.entries()).map(([id, name]) => ({ id, name }))];
  }, []);

  const filteredQuiz = useMemo(() => {
    if (quizUnit === 'all') return PART1_BANK;
    return PART1_BANK.filter((q) => q.unitId === quizUnit);
  }, [quizUnit]);

  const quizStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    filteredQuiz.forEach((q) => {
      if (quizAnswers[q.id] !== undefined) {
        answered += 1;
        if (quizAnswers[q.id] === q.correctIndex) correct += 1;
      }
    });
    return { answered, correct, total: filteredQuiz.length };
  }, [filteredQuiz, quizAnswers]);

  useEffect(() => {
    if (initialTheme && initialTheme !== 'all') {
      setThemeFilter(initialTheme);
      setSubTab('notes');
      // Auto-expand all units in the selected theme
      const target = STUDY_TOPICS.find((t) => t.id === initialTheme);
      if (target) {
        setOpenUnits((prev) => {
          const next = { ...prev };
          target.units.forEach((u) => {
            next[u.id] = true;
          });
          return next;
        });
      }
    }
  }, [initialTheme]);

  const filteredTopics = useMemo(() => {
    if (themeFilter === 'all') return STUDY_TOPICS;
    return STUDY_TOPICS.filter((t) => t.id === themeFilter);
  }, [themeFilter]);

  const filteredDeck = useMemo(() => {
    if (fcTheme === 'all') return deck;
    return deck.filter((c) => c.themeId === fcTheme);
  }, [deck, fcTheme]);

  const activeCard = filteredDeck[cardIndex] || filteredDeck[0];

  const handleFilterFlashcards = (themeId) => {
    setFcTheme(themeId);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleShuffle = () => {
    setDeck((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleToggleKnown = (id) => {
    setKnownIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const goCard = (delta) => {
    if (filteredDeck.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + delta + filteredDeck.length) % filteredDeck.length);
  };

  const toggleUnit = (id) => {
    setOpenUnits((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = (expand) => {
    const next = {};
    STUDY_TOPICS.forEach((t) => t.units.forEach((u) => (next[u.id] = expand)));
    setOpenUnits(next);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-600 via-sky-500 to-emerald-500 text-white p-6 sm:p-8 shadow-md">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold mb-3 border border-white/25">
              <Sparkles className="w-3.5 h-3.5" />
              Chuẩn Chương trình GDPT 2018 • Học kì 1 (2026–2027)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              Ôn tập & Thi thử Địa lí 12 (Không chuyên)
            </h1>
            <p className="mt-2 text-sm sm:text-base text-sky-50/95 leading-relaxed">
              Hệ thống hóa trọn bộ kiến thức trọng tâm 3 chủ đề, luyện ghi nhớ nhanh bằng thẻ Flashcard 3D và thực
              chiến bộ đề thi thử đúng 100% ma trận 36 lệnh hỏi (10 điểm).
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onStartExam}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-sky-700 font-bold text-sm hover:bg-sky-50 shadow-sm transition-all cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Vào thi thử 45 phút
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onGoCalc}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700/35 text-white font-semibold text-sm border border-white/30 hover:bg-emerald-700/50 transition-all cursor-pointer"
              >
                <Calculator className="w-4 h-4" />
                Luyện kỹ năng tính toán
              </button>
            </div>
          </div>

          {/* Matrix Weight Quick Cards */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0 lg:w-80">
            {THEMES.map((t) => (
              <div
                key={t.id}
                className="rounded-xl bg-white/15 backdrop-blur-xs border border-white/25 p-3 text-center"
              >
                <p className="text-xl sm:text-2xl font-extrabold">{t.weightPercent}%</p>
                <p className="text-[11px] font-medium text-sky-50 mt-0.5 leading-tight">{t.shortName}</p>
                <p className="text-[10px] text-sky-100/80 mt-1">{t.maxCommands} lệnh</p>
              </div>
            ))}
          </div>
        </div>
        {/* Decorative subtle circles */}
        <div className="pointer-events-none absolute -right-12 -top-12 w-52 h-52 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -left-10 -bottom-14 w-56 h-56 rounded-full bg-emerald-300/20 blur-2xl" />
      </section>

      {/* Sub-navigation inside Study Mode */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'notes', label: 'Kiến thức trọng tâm (10 bài)', icon: BookOpen },
            { id: 'flashcards', label: `Thẻ ghi nhớ (${FLASHCARDS.length} thẻ)`, icon: Layers },
            { id: 'quiz', label: `Luyện câu hỏi đề cương (${PART1_BANK.length} câu)`, icon: HelpCircle },
            { id: 'formulas', label: 'Công thức & Ma trận chuẩn', icon: Table2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {subTab === 'notes' && (
          <div className="flex items-center gap-2 px-2">
            <button
              type="button"
              onClick={() => expandAll(true)}
              className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
            >
              Mở tất cả
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => expandAll(false)}
              className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
            >
              Thu gọn
            </button>
          </div>
        )}
      </div>

      {/* SUBTAB 1: KEY STUDY NOTES */}
      {subTab === 'notes' && (
        <div className="space-y-6">
          {/* Theme filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setThemeFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                themeFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
              }`}
            >
              Tất cả 3 chủ đề
            </button>
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeFilter(t.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  themeFilter === t.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                }`}
              >
                {t.name} ({t.weightPercent}%)
              </button>
            ))}
          </div>

          {/* Topic sections */}
          <div className="space-y-6">
            {filteredTopics.map((topic) => {
              const style = THEME_CARD_STYLES[topic.accent] || THEME_CARD_STYLES.sky;
              return (
                <div
                  key={topic.id}
                  className={`rounded-2xl border ${style.border} bg-white shadow-xs overflow-hidden`}
                >
                  <div className={`${style.headerBg} px-5 py-4 border-b ${style.border}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-slate-900">{topic.themeTitle}</h2>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${style.badge}`}>
                        {topic.badge}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1.5">{topic.summary}</p>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {topic.units.map((unit) => {
                      const isOpen = !!openUnits[unit.id];
                      return (
                        <div key={unit.id}>
                          <button
                            type="button"
                            onClick={() => toggleUnit(unit.id)}
                            className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
                          >
                            <span className="font-bold text-slate-800 text-sm sm:text-base">{unit.title}</span>
                            {isOpen ? (
                              <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                            )}
                          </button>

                          {isOpen && (
                            <div className="px-5 pb-5 pt-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                              {unit.highlights.map((block, bIdx) => (
                                <div
                                  key={bIdx}
                                  className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-4"
                                >
                                  <h3 className={`text-sm font-bold mb-2.5 flex items-center gap-2 ${style.text}`}>
                                    <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                                    {block.heading}
                                  </h3>
                                  <ul className="space-y-2">
                                    {block.points.map((pt, pIdx) => (
                                      <li
                                        key={pIdx}
                                        className="text-xs sm:text-sm text-slate-700 leading-relaxed flex items-start gap-2"
                                      >
                                        <span className="text-sky-500 font-bold mt-0.5">•</span>
                                        <span>{pt}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: 3D FLASHCARDS */}
      {subTab === 'flashcards' && (
        <div className="max-w-3xl mx-auto space-y-5">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleFilterFlashcards('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  fcTheme === 'all' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({FLASHCARDS.length})
              </button>
              {THEMES.map((t) => {
                const cnt = FLASHCARDS.filter((f) => f.themeId === t.id).length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleFilterFlashcards(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      fcTheme === t.id ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t.shortName} ({cnt})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Xáo trộn
              </button>
              <button
                type="button"
                onClick={() => setKnownIds(new Set())}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Đặt lại
              </button>
            </div>
          </div>

          {/* Progress */}
          <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
            <div className="text-xs sm:text-sm font-semibold text-slate-700">
              Thẻ <span className="text-sky-600">{cardIndex + 1}</span> / {filteredDeck.length}
            </div>
            <div className="flex-1 max-w-xs h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${(knownIds.size / FLASHCARDS.length) * 100}%` }}
              />
            </div>
            <div className="text-xs font-semibold text-emerald-700">
              Đã thuộc: {knownIds.size}/{FLASHCARDS.length}
            </div>
          </div>

          {/* Flip Card */}
          {activeCard && (
            <div
              onClick={() => setIsFlipped((f) => !f)}
              className="perspective-1000 cursor-pointer select-none"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setIsFlipped((f) => !f);
                } else if (e.key === 'ArrowRight') {
                  goCard(1);
                } else if (e.key === 'ArrowLeft') {
                  goCard(-1);
                }
              }}
            >
              <div
                className={`relative w-full min-h-[290px] sm:min-h-[320px] transition-transform duration-500 transform-style-3d ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front */}
                <div className="absolute inset-0 backface-hidden rounded-2xl bg-white border-2 border-sky-200 shadow-md p-6 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                      {activeCard.unit}
                    </span>
                    <span className="text-xs font-medium text-slate-400">Mặt trước • Câu hỏi</span>
                  </div>
                  <div className="my-auto py-4 text-center">
                    <p className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                      {activeCard.front}
                    </p>
                  </div>
                  <div className="text-center text-xs font-medium text-sky-600">
                    Chạm vào thẻ để lật xem đáp án ↻
                  </div>
                </div>

                {/* Back */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-300 shadow-md p-6 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-600 text-white">
                      Đáp án trọng tâm
                    </span>
                    <span className="text-xs font-medium text-emerald-700">{activeCard.unit}</span>
                  </div>
                  <div className="my-auto py-4 text-center">
                    <p className="text-base sm:text-lg font-semibold text-slate-800 leading-relaxed">
                      {activeCard.back}
                    </p>
                  </div>
                  <div className="text-center text-xs font-medium text-emerald-700">
                    Chạm lại để quay về câu hỏi ↺
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation & Mastery buttons */}
          {activeCard && (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goCard(-1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Thẻ trước
              </button>

              <button
                type="button"
                onClick={() => handleToggleKnown(activeCard.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                  knownIds.has(activeCard.id)
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {knownIds.has(activeCard.id) ? 'Đã thuộc thẻ này' : 'Đánh dấu đã thuộc'}
              </button>

              <button
                type="button"
                onClick={() => goCard(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 text-white font-semibold text-sm hover:bg-sky-700 cursor-pointer"
              >
                Thẻ tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: QUICK TOPIC QUIZ FROM OFFICIAL BANK */}
      {subTab === 'quiz' && (
        <div className="space-y-5">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Luyện trắc nghiệm nhanh theo chuyên đề (Ngân hàng đề cương 2026–2027)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Chọn đáp án để xem ngay kết quả đúng/sai và lời giải ngắn gọn
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Đúng: {quizStats.correct}/{quizStats.answered} (Tổng {quizStats.total} câu)
                </span>
                {quizStats.answered > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuizAnswers({})}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Làm lại
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {quizUnits.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setQuizUnit(u.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    quizUnit === u.id
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {u.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredQuiz.map((q, idx) => {
              const chosen = quizAnswers[q.id];
              const isAnswered = chosen !== undefined;
              const isRight = chosen === q.correctIndex;
              const letters = ['A', 'B', 'C', 'D'];

              return (
                <article
                  key={q.id}
                  className={`rounded-2xl bg-white border p-5 shadow-xs space-y-3 ${
                    !isAnswered
                      ? 'border-slate-200'
                      : isRight
                      ? 'border-emerald-300'
                      : 'border-rose-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-lg bg-sky-600 text-white text-xs font-extrabold">
                        Câu {idx + 1}
                      </span>
                      <LevelBadge level={q.level} size="xs" />
                      <span className="text-xs font-medium text-slate-500">{q.unitName}</span>
                    </div>
                    {isAnswered && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          isRight ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isRight ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> Chính xác
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" /> Chưa đúng (Đáp án {letters[q.correctIndex]})
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-relaxed">
                    {q.question}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      let cls = 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/40';
                      if (isAnswered) {
                        if (oIdx === q.correctIndex) {
                          cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                        } else if (oIdx === chosen) {
                          cls = 'border-rose-400 bg-rose-50 text-rose-900';
                        } else {
                          cls = 'border-slate-200 bg-slate-50/50 text-slate-400';
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 transition-all cursor-pointer ${cls}`}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                              isAnswered && oIdx === q.correctIndex
                                ? 'bg-emerald-600 text-white'
                                : isAnswered && oIdx === chosen
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {letters[oIdx]}
                          </span>
                          <span className="pt-0.5 leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800">
                      <span className="font-bold text-sky-900">Giải thích: </span>
                      {q.explanation}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 4: FORMULAS & OFFICIAL MATRIX TABLE */}
      {subTab === 'formulas' && (
        <div className="space-y-8">
          {/* Formulas Grid */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Hệ thống công thức tính toán Địa lí 12 trọng tâm
                </h2>
                <p className="text-sm text-slate-500">
                  Trọng tâm cho 5 câu trả lời ngắn (Phần III — 1,5 điểm) và phân tích bảng số liệu Phần II
                </p>
              </div>
              <button
                type="button"
                onClick={onGoCalc}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
              >
                Thực hành ngay
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FORMULAS.map((f) => (
                <div
                  key={f.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-sky-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                        {f.category}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">{f.unit}</span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm mb-2.5">{f.title}</h3>
                    <div className="rounded-xl bg-sky-50/70 border border-sky-200/70 px-3 py-2.5 font-mono text-xs font-bold text-sky-950 whitespace-pre-line mb-3">
                      {f.formula}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed mb-3">{f.note}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3 text-xs text-emerald-950">
                    <span className="font-bold">Ví dụ: </span>
                    {f.example}
                  </div>
                </div>
              ))}
            </div>

            {/* Unit conversion bar */}
            <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4">
              <p className="text-sm font-bold text-amber-950 mb-2.5">Bảng quy đổi đơn vị thường gặp:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {UNIT_CONVERSIONS.map((u, idx) => (
                  <div key={idx} className="bg-white rounded-xl px-3 py-2 border border-amber-200/70 text-xs">
                    <span className="font-bold text-slate-800">{u.from}</span>
                    <span className="text-amber-800 font-semibold"> = {u.to}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Official Matrix Table */}
          <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-sky-50 to-emerald-50 border-b border-slate-200">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Ma trận đề kiểm tra cuối HK1 — Địa lí 12 (Không chuyên) • Năm học 2026–2027
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Tổng 36 lệnh hỏi • 10,0 điểm • Tỉ lệ mức độ: Biết ~40% | Hiểu ~30% | Vận dụng ~30%
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                    <th rowSpan={2} className="px-3 py-2 border-r border-slate-200 text-left">
                      Chủ đề / Nội dung kiến thức
                    </th>
                    <th colSpan={3} className="px-2 py-2 border-r border-slate-200 text-center bg-sky-50/70">
                      Phần I: Nhiều lựa chọn (4,5đ)
                    </th>
                    <th colSpan={3} className="px-2 py-2 border-r border-slate-200 text-center bg-emerald-50/70">
                      Phần II: Đúng – Sai (4,0đ)
                    </th>
                    <th colSpan={3} className="px-2 py-2 border-r border-slate-200 text-center bg-amber-50/70">
                      Phần III: Trả lời ngắn (1,5đ)
                    </th>
                    <th rowSpan={2} className="px-3 py-2 text-center font-bold">
                      Tỉ lệ %
                    </th>
                  </tr>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">Biết</th>
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">Hiểu</th>
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">VD</th>
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">Biết</th>
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">Hiểu</th>
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">VD</th>
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">Biết</th>
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">Hiểu</th>
                    <th className="px-2 py-1.5 text-center border-r border-slate-200">VD</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MATRIX_ROWS.map((row) => (
                    <tr key={row.unitId} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 border-r border-slate-200">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-sky-600 block">
                          {row.themeLabel}
                        </span>
                        <span className="font-medium text-slate-800">{row.unitName}</span>
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-100 font-semibold text-emerald-700">
                        {row.mc.biet || ''}
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-100 font-semibold text-sky-700">
                        {row.mc.hieu || ''}
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-200 font-semibold text-amber-700">
                        {row.mc.vd || ''}
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-100 font-semibold text-emerald-700">
                        {row.tf.biet || ''}
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-100 font-semibold text-sky-700">
                        {row.tf.hieu || ''}
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-200 font-semibold text-amber-700">
                        {row.tf.vd || ''}
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-100 font-semibold text-emerald-700">
                        {row.sa.biet || ''}
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-100 font-semibold text-sky-700">
                        {row.sa.hieu || ''}
                      </td>
                      <td className="px-2 py-2 text-center border-r border-slate-200 font-semibold text-amber-700">
                        {row.sa.vd || ''}
                      </td>
                      <td className="px-3 py-2 text-center font-bold text-slate-900">{row.percent}%</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-sky-50/80 border-t-2 border-slate-200 font-bold text-slate-900">
                    <td className="px-3 py-2.5 border-r border-slate-200">Tổng số lệnh hỏi (36 lệnh)</td>
                    <td className="px-2 py-2 text-center text-emerald-800">7</td>
                    <td className="px-2 py-2 text-center text-sky-800">4</td>
                    <td className="px-2 py-2 text-center border-r border-slate-200 text-amber-800">4</td>
                    <td className="px-2 py-2 text-center text-emerald-800">8</td>
                    <td className="px-2 py-2 text-center text-sky-800">4</td>
                    <td className="px-2 py-2 text-center border-r border-slate-200 text-amber-800">4</td>
                    <td className="px-2 py-2 text-center text-emerald-800">0</td>
                    <td className="px-2 py-2 text-center text-sky-800">3</td>
                    <td className="px-2 py-2 text-center border-r border-slate-200 text-amber-800">2</td>
                    <td className="px-3 py-2 text-center">100%</td>
                  </tr>
                  <tr className="bg-emerald-50/60 border-t border-slate-200 font-bold text-slate-800">
                    <td className="px-3 py-2 border-r border-slate-200">Tổng điểm theo phần (10,0đ)</td>
                    <td colSpan={3} className="px-2 py-2 text-center border-r border-slate-200 text-sky-800">
                      4,5 điểm (45%) — 0,3đ/câu
                    </td>
                    <td colSpan={3} className="px-2 py-2 text-center border-r border-slate-200 text-emerald-800">
                      4,0 điểm (40%) — 0,25đ/ý
                    </td>
                    <td colSpan={3} className="px-2 py-2 text-center border-r border-slate-200 text-amber-800">
                      1,5 điểm (15%) — 0,3đ/câu
                    </td>
                    <td className="px-3 py-2 text-center">10đ</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
