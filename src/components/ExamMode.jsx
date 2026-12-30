import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Flag,
  LayoutGrid,
  Play,
  RotateCcw,
  Send,
  Shuffle,
  Sparkles,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { EXAM_SETS } from '../data/examSets';
import { BANK_STATS, generateMatrixExam } from '../utils/examGenerator';
import { evaluateExam, formatViNumber } from '../utils/scoring';
import DataTable from './DataTable';
import { LevelBadge, ThemeBadge } from './LevelBadge';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function createEmptyAnswers() {
  return {
    part1: {}, // { [qId]: optionIndex }
    part2: {}, // { [qId]: { a: true|false, b: ..., c: ..., d: ... } }
    part3: {}, // { [qId]: string }
  };
}

function formatClock(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ExamMode({ onOpenFormulas, onReviewTheme }) {
  const [selectedExamId, setSelectedExamId] = useState(EXAM_SETS[0].id);
  const [generatedExam, setGeneratedExam] = useState(null);
  const [phase, setPhase] = useState('intro'); // 'intro' | 'taking' | 'result'
  const [useTimer, setUseTimer] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [answers, setAnswers] = useState(createEmptyAnswers);
  const [flags, setFlags] = useState(() => new Set());
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'wrong'

  const activeExam = useMemo(() => {
    if (generatedExam && selectedExamId === generatedExam.id) return generatedExam;
    return EXAM_SETS.find((e) => e.id === selectedExamId) || EXAM_SETS[0];
  }, [selectedExamId, generatedExam]);

  const handleSubmitExam = useCallback(() => {
    setShowConfirmModal(false);
    setShowMobileNav(false);
    setPhase('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'taking') return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      if (useTimer) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            handleSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, useTimer, handleSubmitExam]);

  const startExam = (examId = selectedExamId) => {
    const target =
      generatedExam && examId === generatedExam.id
        ? generatedExam
        : EXAM_SETS.find((e) => e.id === examId) || EXAM_SETS[0];
    setSelectedExamId(target.id);
    setAnswers(createEmptyAnswers());
    setFlags(new Set());
    setSecondsLeft(target.durationMinutes * 60);
    setElapsedSeconds(0);
    setReviewFilter('all');
    setPhase('taking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startRandomExam = () => {
    const fresh = generateMatrixExam();
    setGeneratedExam(fresh);
    setSelectedExamId(fresh.id);
    setAnswers(createEmptyAnswers());
    setFlags(new Set());
    setSecondsLeft(fresh.durationMinutes * 60);
    setElapsedSeconds(0);
    setReviewFilter('all');
    setPhase('taking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetCurrentExam = () => {
    startExam(activeExam.id);
  };

  const toggleFlag = (key) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const scrollToQuestion = (domId) => {
    setShowMobileNav(false);
    const el = document.getElementById(domId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Answered commands counter (out of 36)
  const answeredSummary = useMemo(() => {
    const p1 = activeExam.part1.filter((q) => answers.part1[q.id] !== undefined).length;
    let p2 = 0;
    activeExam.part2.forEach((q) => {
      const ans = answers.part2[q.id] || {};
      q.statements.forEach((s) => {
        if (ans[s.key] !== undefined) p2 += 1;
      });
    });
    const p3 = activeExam.part3.filter((q) => (answers.part3[q.id] || '').trim() !== '').length;
    return { p1, p2, p3, total: p1 + p2 + p3 };
  }, [activeExam, answers]);

  // Evaluation when submitted
  const evaluation = useMemo(() => {
    if (phase !== 'result') return null;
    return evaluateExam(activeExam, answers);
  }, [phase, activeExam, answers]);

  // =========================================================================
  // PHASE 1: INTRO / EXAM SELECTION SCREEN
  // =========================================================================
  if (phase === 'intro') {
    return (
      <div className="space-y-6">
        {/* Intro Banner */}
        <section className="rounded-2xl bg-gradient-to-br from-sky-700 via-sky-600 to-emerald-600 text-white p-6 sm:p-8 shadow-md">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-white/15 border border-white/25 mb-3">
              <FileCheck2 className="w-3.5 h-3.5" />
              Mô phỏng 100% Ma trận chuẩn GDPT 2018 • 36 lệnh hỏi • 10 điểm
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Phòng thi thử Địa lí 12 — Học kì 1 (2026–2027)
            </h1>
            <p className="mt-2 text-sm sm:text-base text-sky-50 leading-relaxed">
              Mỗi đề thi thử được biên soạn chính xác từng đơn vị kiến thức và mức độ nhận thức theo ma trận chuẩn.
              Sau khi nộp bài, hệ thống tự động chấm điểm, phân tích điểm mạnh/yếu theo 3 chủ đề & 3 mức độ và hiện
              lời giải chi tiết từng bước.
            </p>
          </div>
        </section>

        {/* Matrix Overview Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-sky-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-sky-700">Phần I</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                4,5 điểm (45%)
              </span>
            </div>
            <h2 className="font-extrabold text-slate-900 mt-1.5">15 câu Nhiều lựa chọn</h2>
            <p className="text-xs text-slate-600 mt-1">0,3 điểm / câu • 7 Biết, 4 Hiểu, 4 Vận dụng</p>
          </div>

          <div className="rounded-2xl bg-white border border-emerald-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-emerald-700">Phần II</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                4,0 điểm (40%)
              </span>
            </div>
            <h2 className="font-extrabold text-slate-900 mt-1.5">4 câu Đúng – Sai (16 ý)</h2>
            <p className="text-xs text-slate-600 mt-1">0,25 điểm / ý • 8 Biết, 4 Hiểu, 4 Vận dụng</p>
          </div>

          <div className="rounded-2xl bg-white border border-amber-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-amber-700">Phần III</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                1,5 điểm (15%)
              </span>
            </div>
            <h2 className="font-extrabold text-slate-900 mt-1.5">5 câu Trả lời ngắn</h2>
            <p className="text-xs text-slate-600 mt-1">0,3 điểm / câu • 3 Hiểu, 2 Vận dụng (Tính toán)</p>
          </div>
        </div>

        {/* Choose Exam Set */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Chọn bộ đề thi thử</h2>
              <p className="text-sm text-slate-500">Cả hai đề đều tuân thủ nghiêm ngặt ma trận 36 lệnh hỏi</p>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-700 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={useTimer}
                onChange={(e) => setUseTimer(e.target.checked)}
                className="w-4 h-4 accent-sky-600 rounded"
              />
              <Clock className="w-4 h-4 text-sky-600" />
              Bật đồng hồ đếm ngược 45 phút
            </label>
          </div>

          {/* Dynamic Random Matrix Exam Generator Card */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-sky-50 to-indigo-50 border-2 border-emerald-300/90 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                  <Shuffle className="w-3 h-3" />
                  MỚI • Sinh đề từ Ngân hàng Đề cương 2026–2027
                </span>
                <span className="text-xs font-semibold text-sky-800 bg-white/80 px-2.5 py-0.5 rounded-full border border-sky-200">
                  {BANK_STATS.totalCommands} lệnh hỏi chuẩn từ 11 chuyên đề
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                Tạo đề thi ngẫu nhiên chuẩn 100% Ma trận HK1
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                Hệ thống tự động bốc ngẫu nhiên đúng 15 câu Phần I, 4 câu (16 ý) Phần II có bảng số liệu thực tế và 5
                câu tính toán Phần III từ bộ đề cương của trường — không lặp câu hỏi và khớp tuyệt đối mọi ô trong ma
                trận!
              </p>
            </div>
            <button
              type="button"
              onClick={startRandomExam}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 text-white font-bold text-sm hover:from-emerald-700 hover:to-sky-700 shadow-sm transition-all cursor-pointer shrink-0"
            >
              <Shuffle className="w-4 h-4" />
              Sinh đề ngẫu nhiên ngay
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXAM_SETS.map((exam) => {
              const selected = exam.id === selectedExamId;
              return (
                <div
                  key={exam.id}
                  onClick={() => setSelectedExamId(exam.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedExamId(exam.id);
                  }}
                  className={`rounded-2xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                    selected
                      ? 'border-sky-500 bg-sky-50/40 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Chuẩn ma trận 100%
                      </span>
                      <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {exam.durationMinutes} phút
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">{exam.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{exam.subtitle}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/70">
                    <span className="text-xs font-medium text-slate-500">
                      {selected ? 'Đang chọn bộ đề này' : 'Nhấn để chọn'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startExam(exam.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs sm:text-sm font-bold hover:bg-sky-700 shadow-xs cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Bắt đầu thi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // Helper to render Question Navigator (shared by Desktop Sidebar & Mobile Drawer)
  const renderNavigatorContent = () => (
    <div className="space-y-4">
      {/* Part I */}
      <div>
        <p className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
          <span>Phần I: Nhiều lựa chọn</span>
          <span className="text-sky-700">{answeredSummary.p1}/15</span>
        </p>
        <div className="grid grid-cols-5 gap-1.5">
          {activeExam.part1.map((q) => {
            const isAnswered = answers.part1[q.id] !== undefined;
            const isFlagged = flags.has(q.id);
            const resultDetail = evaluation?.parts.part1.details.find((d) => d.id === q.id);

            let btnStyle = 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
            if (phase === 'result' && resultDetail) {
              btnStyle = resultDetail.isCorrect
                ? 'bg-emerald-500 text-white border-emerald-600'
                : 'bg-rose-500 text-white border-rose-600';
            } else if (isAnswered) {
              btnStyle = 'bg-sky-600 text-white border-sky-700';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => scrollToQuestion(q.id)}
                className={`relative h-9 rounded-lg border text-xs font-bold transition-all cursor-pointer ${btnStyle}`}
              >
                {q.number}
                {isFlagged && phase === 'taking' && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Part II */}
      <div>
        <p className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
          <span>Phần II: Đúng – Sai</span>
          <span className="text-emerald-700">{answeredSummary.p2}/16 ý</span>
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {activeExam.part2.map((q) => {
            const ans = answers.part2[q.id] || {};
            const done = q.statements.filter((s) => ans[s.key] !== undefined).length;
            const isFlagged = flags.has(q.id);
            const resDetail = evaluation?.parts.part2.details.find((d) => d.id === q.id);

            let btnStyle = 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
            if (phase === 'result' && resDetail) {
              btnStyle =
                resDetail.questionCorrectCount === 4
                  ? 'bg-emerald-500 text-white border-emerald-600'
                  : resDetail.questionCorrectCount >= 2
                  ? 'bg-amber-500 text-white border-amber-600'
                  : 'bg-rose-500 text-white border-rose-600';
            } else if (done === 4) {
              btnStyle = 'bg-emerald-600 text-white border-emerald-700';
            } else if (done > 0) {
              btnStyle = 'bg-emerald-50 text-emerald-800 border-emerald-300';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => scrollToQuestion(q.id)}
                className={`relative h-9 px-2 rounded-lg border text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${btnStyle}`}
              >
                <span>Câu {q.number}</span>
                <span className="text-[11px] opacity-90">
                  {phase === 'result' && resDetail ? `${resDetail.questionCorrectCount}/4` : `${done}/4`}
                </span>
                {isFlagged && phase === 'taking' && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Part III */}
      <div>
        <p className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
          <span>Phần III: Trả lời ngắn</span>
          <span className="text-amber-700">{answeredSummary.p3}/5</span>
        </p>
        <div className="grid grid-cols-5 gap-1.5">
          {activeExam.part3.map((q) => {
            const isAnswered = (answers.part3[q.id] || '').trim() !== '';
            const isFlagged = flags.has(q.id);
            const resDetail = evaluation?.parts.part3.details.find((d) => d.id === q.id);

            let btnStyle = 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
            if (phase === 'result' && resDetail) {
              btnStyle = resDetail.isCorrect
                ? 'bg-emerald-500 text-white border-emerald-600'
                : 'bg-rose-500 text-white border-rose-600';
            } else if (isAnswered) {
              btnStyle = 'bg-amber-500 text-white border-amber-600';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => scrollToQuestion(q.id)}
                className={`relative h-9 rounded-lg border text-xs font-bold transition-all cursor-pointer ${btnStyle}`}
              >
                {q.number}
                {isFlagged && phase === 'taking' && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-slate-500">
        {phase === 'taking' ? (
          <>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-sky-600" /> Đã làm
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-200" /> Chưa làm
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Đánh dấu
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Đúng
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Sai / Bỏ trống
            </span>
          </>
        )}
      </div>
    </div>
  );

  // =========================================================================
  // PHASE 2 (TAKING) & PHASE 3 (RESULT + REVIEW)
  // =========================================================================
  const isLowTime = useTimer && phase === 'taking' && secondsLeft <= 5 * 60;

  return (
    <div className="space-y-6">
      {/* Sticky Exam Action Bar */}
      <div className="sticky top-[64px] z-30 bg-white/95 backdrop-blur-md rounded-2xl border border-sky-200/80 shadow-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">{activeExam.title}</p>
            <p className="text-[11px] sm:text-xs text-slate-500">
              {phase === 'taking'
                ? `Đã hoàn thành ${answeredSummary.total}/36 lệnh hỏi`
                : `Kết quả: ${formatViNumber(evaluation.totalScore, 2)} / 10 điểm (${evaluation.totalCorrect}/36 lệnh đúng)`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Countdown / Elapsed */}
          {phase === 'taking' && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-sm font-extrabold border ${
                isLowTime
                  ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                  : 'bg-sky-50 text-sky-800 border-sky-200'
              }`}
            >
              <Clock className="w-4 h-4" />
              {useTimer ? formatClock(secondsLeft) : formatClock(elapsedSeconds)}
            </div>
          )}

          {/* Mobile Navigator toggle */}
          <button
            type="button"
            onClick={() => setShowMobileNav(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" />
            Bảng câu hỏi
          </button>

          <button
            type="button"
            onClick={onOpenFormulas}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Công thức
          </button>

          <button
            type="button"
            onClick={resetCurrentExam}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại đề
          </button>

          {phase === 'taking' ? (
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-sky-600 text-white hover:bg-sky-700 shadow-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Nộp bài
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-sky-600 text-white hover:bg-sky-700 shadow-xs cursor-pointer"
            >
              Chọn đề khác
            </button>
          )}
        </div>
      </div>

      {/* RESULT ANALYTICS DASHBOARD */}
      {phase === 'result' && evaluation && (
        <section className="space-y-5">
          {/* Score Hero Card */}
          <div className="rounded-2xl bg-gradient-to-br from-sky-600 via-sky-500 to-emerald-500 text-white p-6 shadow-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/15 backdrop-blur-xs border-2 border-white/40 flex flex-col items-center justify-center shrink-0">
                  <span className="text-3xl sm:text-4xl font-extrabold leading-none">
                    {formatViNumber(evaluation.totalScore, 2)}
                  </span>
                  <span className="text-xs font-semibold text-sky-100 mt-1">/ 10 điểm</span>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-sky-800 text-xs font-extrabold mb-2">
                    <Award className="w-3.5 h-3.5" />
                    Xếp loại: {evaluation.rank.label}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold">
                    Bạn làm đúng {evaluation.totalCorrect} / {evaluation.totalCommands} lệnh hỏi
                  </h2>
                  <p className="text-sm text-sky-50 mt-1 max-w-xl">{evaluation.rank.note}</p>
                  <p className="text-xs text-sky-100/90 mt-2">
                    Thời gian làm bài: <span className="font-bold">{formatClock(elapsedSeconds)}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={resetCurrentExam}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-sky-700 font-bold text-sm hover:bg-sky-50 shadow-xs cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Làm lại đề này
                </button>
                <button
                  type="button"
                  onClick={startRandomExam}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-400/25 text-white font-bold text-sm border border-white/40 hover:bg-emerald-400/35 cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  Sinh đề mới
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('intro')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-800/40 text-white font-semibold text-sm border border-white/30 hover:bg-sky-800/60 cursor-pointer"
                >
                  Đổi bộ đề khác
                </button>
              </div>
            </div>

            {/* 3 Part Mini Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/20">
              <div className="rounded-xl bg-white/15 px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-sky-100 font-medium">Phần I (Nhiều lựa chọn)</p>
                  <p className="text-lg font-extrabold">
                    {formatViNumber(evaluation.parts.part1.score, 2)} / 4,5đ
                  </p>
                </div>
                <span className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-lg">
                  {evaluation.parts.part1.correct}/15 câu
                </span>
              </div>
              <div className="rounded-xl bg-white/15 px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-sky-100 font-medium">Phần II (Đúng – Sai)</p>
                  <p className="text-lg font-extrabold">
                    {formatViNumber(evaluation.parts.part2.score, 2)} / 4,0đ
                  </p>
                </div>
                <span className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-lg">
                  {evaluation.parts.part2.correct}/16 ý
                </span>
              </div>
              <div className="rounded-xl bg-white/15 px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-sky-100 font-medium">Phần III (Trả lời ngắn)</p>
                  <p className="text-lg font-extrabold">
                    {formatViNumber(evaluation.parts.part3.score, 2)} / 1,5đ
                  </p>
                </div>
                <span className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-lg">
                  {evaluation.parts.part3.correct}/5 câu
                </span>
              </div>
            </div>
          </div>

          {/* Analytics Grid: 3 Themes + 3 Cognitive Levels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Theme Breakdown */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-sky-600" />
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    Đánh giá theo 3 Chủ đề kiến thức
                  </h3>
                  <p className="text-xs text-slate-500">Xác định nhanh mảng kiến thức cần ưu tiên ôn lại</p>
                </div>
              </div>

              <div className="space-y-4">
                {evaluation.themeBreakdown.map((t) => {
                  const barColor =
                    t.accuracy >= 80
                      ? 'bg-emerald-500'
                      : t.accuracy >= 50
                      ? 'bg-sky-500'
                      : 'bg-rose-500';
                  return (
                    <div key={t.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="font-bold text-slate-800">{t.name}</span>
                        <span className="font-bold text-slate-700 tabular-nums">
                          {t.correctCommands}/{t.totalCommands} lệnh ({t.accuracy}%) •{' '}
                          <span className="text-sky-700">
                            {formatViNumber(t.earnedPoints, 2)}/{formatViNumber(t.possiblePoints, 1)}đ
                          </span>
                        </span>
                      </div>
                      <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${t.accuracy}%` }}
                        />
                      </div>
                      {t.accuracy < 80 && (
                        <div className="flex items-center justify-between pt-0.5">
                          <span className="text-[11px] text-rose-600 font-medium">
                            Cần củng cố thêm chủ đề này
                          </span>
                          <button
                            type="button"
                            onClick={() => onReviewTheme(t.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline cursor-pointer"
                          >
                            <BookOpen className="w-3 h-3" />
                            Ôn lại ngay
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cognitive Level Breakdown */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    Đánh giá theo 3 Mức độ nhận thức
                  </h3>
                  <p className="text-xs text-slate-500">Biết (15 lệnh) • Hiểu (11 lệnh) • Vận dụng (10 lệnh)</p>
                </div>
              </div>

              <div className="space-y-4">
                {evaluation.levelBreakdown.map((lv) => {
                  const barColor =
                    lv.id === 'biet'
                      ? 'bg-emerald-500'
                      : lv.id === 'hieu'
                      ? 'bg-sky-500'
                      : 'bg-amber-500';
                  return (
                    <div key={lv.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                          <LevelBadge level={lv.id} />
                          <span className="text-xs text-slate-500">
                            (Tỉ trọng chuẩn ~{lv.targetPercent}%)
                          </span>
                        </div>
                        <span className="font-bold text-slate-700 tabular-nums">
                          {lv.correctCommands}/{lv.totalCommands} lệnh ({lv.accuracy}%) •{' '}
                          <span className="text-slate-900">
                            {formatViNumber(lv.earnedPoints, 2)}/{formatViNumber(lv.possiblePoints, 1)}đ
                          </span>
                        </span>
                      </div>
                      <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${lv.accuracy}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Filter toggle for detailed review below */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-sky-600" />
                  Chế độ xem lại lời giải bên dưới:
                </span>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setReviewFilter('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      reviewFilter === 'all' ? 'bg-white text-sky-700 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Tất cả câu
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewFilter('wrong')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      reviewFilter === 'wrong' ? 'bg-white text-rose-700 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Chỉ câu sai / bỏ trống
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MAIN EXAM BODY + DESKTOP STICKY NAVIGATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Exam Questions */}
        <div className="lg:col-span-9 space-y-8">
          {/* ===================== PART I ===================== */}
          <section className="space-y-4">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-5 py-3.5">
              <h2 className="text-base sm:text-lg font-extrabold text-sky-950">
                PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn (4,5 điểm)
              </h2>
              <p className="text-xs sm:text-sm text-sky-800 mt-0.5">
                Thí sinh trả lời từ câu 1 đến câu 15. Mỗi câu hỏi thí sinh chỉ chọn một phương án (0,3 điểm/câu).
              </p>
            </div>

            {activeExam.part1.map((q) => {
              const selected = answers.part1[q.id];
              const isFlagged = flags.has(q.id);
              const detail = evaluation?.parts.part1.details.find((d) => d.id === q.id);

              if (phase === 'result' && reviewFilter === 'wrong' && detail?.isCorrect) {
                return null;
              }

              return (
                <article
                  key={q.id}
                  id={q.id}
                  className={`rounded-2xl bg-white border p-5 shadow-xs space-y-3.5 transition-all ${
                    phase === 'result'
                      ? detail?.isCorrect
                        ? 'border-emerald-300'
                        : 'border-rose-300'
                      : isFlagged
                      ? 'border-amber-300 ring-1 ring-amber-200'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-extrabold">
                        Câu {q.number}
                      </span>
                      {phase === 'result' && (
                        <>
                          <LevelBadge level={q.level} size="xs" />
                          <ThemeBadge themeId={q.themeId} />
                          <span className="text-xs text-slate-500 font-medium">{q.unitName}</span>
                        </>
                      )}
                    </div>

                    {phase === 'taking' ? (
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          isFlagged
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {isFlagged ? 'Đã gắn cờ' : 'Xem lại'}
                      </button>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                          detail?.isCorrect
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {detail?.isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> +0,3đ
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> 0đ
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-relaxed">
                    {q.question}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oIdx) => {
                      const isChosen = selected === oIdx;
                      const isCorrectOpt = q.correctIndex === oIdx;

                      let optClass =
                        'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/40';
                      if (phase === 'taking') {
                        if (isChosen) {
                          optClass = 'border-sky-500 bg-sky-50 text-sky-950 ring-1 ring-sky-400';
                        }
                      } else {
                        if (isCorrectOpt) {
                          optClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                        } else if (isChosen && !isCorrectOpt) {
                          optClass = 'border-rose-400 bg-rose-50 text-rose-900';
                        } else {
                          optClass = 'border-slate-200 bg-slate-50/40 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={phase === 'result'}
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              part1: { ...prev.part1, [q.id]: oIdx },
                            }))
                          }
                          className={`text-left px-3.5 py-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 transition-all ${optClass} ${
                            phase === 'taking' ? 'cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                              phase === 'result' && isCorrectOpt
                                ? 'bg-emerald-600 text-white'
                                : phase === 'result' && isChosen && !isCorrectOpt
                                ? 'bg-rose-600 text-white'
                                : isChosen
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {OPTION_LETTERS[oIdx]}
                          </span>
                          <span className="leading-snug pt-0.5">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {phase === 'result' && (
                    <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 px-4 py-3 text-xs sm:text-sm text-slate-800">
                      <span className="font-bold text-sky-900">
                        Giải thích (Đáp án {OPTION_LETTERS[q.correctIndex]}):{' '}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </article>
              );
            })}
          </section>

          {/* ===================== PART II ===================== */}
          <section className="space-y-4">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-3.5">
              <h2 className="text-base sm:text-lg font-extrabold text-emerald-950">
                PHẦN II. Câu trắc nghiệm đúng sai (4,0 điểm)
              </h2>
              <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                Thí sinh trả lời từ câu 1 đến câu 4. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn Đúng hoặc Sai
                (0,25 điểm/ý đúng).
              </p>
            </div>

            {activeExam.part2.map((q) => {
              const ansMap = answers.part2[q.id] || {};
              const isFlagged = flags.has(q.id);
              const detail = evaluation?.parts.part2.details.find((d) => d.id === q.id);

              if (phase === 'result' && reviewFilter === 'wrong' && detail?.questionCorrectCount === 4) {
                return null;
              }

              return (
                <article
                  key={q.id}
                  id={q.id}
                  className={`rounded-2xl bg-white border p-5 shadow-xs space-y-4 ${
                    phase === 'result'
                      ? detail?.questionCorrectCount === 4
                        ? 'border-emerald-300'
                        : 'border-amber-300'
                      : isFlagged
                      ? 'border-amber-300 ring-1 ring-amber-200'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-extrabold">
                        Câu {q.number}
                      </span>
                      {phase === 'result' && (
                        <>
                          <ThemeBadge themeId={q.themeId} />
                          <span className="text-xs text-slate-500 font-medium">{q.unitName}</span>
                        </>
                      )}
                    </div>

                    {phase === 'taking' ? (
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          isFlagged
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {isFlagged ? 'Đã gắn cờ' : 'Xem lại'}
                      </button>
                    ) : (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Đúng {detail?.questionCorrectCount}/4 ý (+{formatViNumber(detail?.questionScore, 2)}đ)
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">{q.contextText}</p>
                  {q.table && <DataTable table={q.table} />}

                  {/* 4 Statements */}
                  <div className="space-y-3">
                    {q.statements.map((st) => {
                      const chosen = ansMap[st.key]; // true | false | undefined
                      const stRes = detail?.stmtResults.find((r) => r.key === st.key);

                      return (
                        <div
                          key={st.key}
                          className={`rounded-xl border p-3.5 space-y-2.5 ${
                            phase === 'result'
                              ? stRes?.isCorrect
                                ? 'border-emerald-200 bg-emerald-50/40'
                                : 'border-rose-200 bg-rose-50/40'
                              : 'border-slate-200 bg-slate-50/50'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-800">
                              <span className="font-extrabold text-emerald-700 uppercase shrink-0">
                                {st.key})
                              </span>
                              <div>
                                <p className="leading-relaxed">{st.text}</p>
                                {phase === 'result' && (
                                  <div className="mt-1 flex items-center gap-2 flex-wrap">
                                    <LevelBadge level={st.level} size="xs" />
                                    <span className="text-[11px] font-bold text-slate-600">
                                      Đáp án đúng:{' '}
                                      <span className={st.isTrue ? 'text-emerald-700' : 'text-rose-700'}>
                                        {st.isTrue ? 'Đúng' : 'Sai'}
                                      </span>
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                              {[
                                { val: true, label: 'Đúng' },
                                { val: false, label: 'Sai' },
                              ].map((btn) => {
                                const isActive = chosen === btn.val;
                                let cls =
                                  'border-slate-300 bg-white text-slate-700 hover:border-sky-400';
                                if (phase === 'taking') {
                                  if (isActive) {
                                    cls = btn.val
                                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                                      : 'border-rose-600 bg-rose-600 text-white shadow-xs';
                                  }
                                } else {
                                  if (st.isTrue === btn.val) {
                                    cls = 'border-emerald-600 bg-emerald-600 text-white';
                                  } else if (isActive && st.isTrue !== btn.val) {
                                    cls = 'border-rose-500 bg-rose-500 text-white';
                                  } else {
                                    cls = 'border-slate-200 bg-white/60 text-slate-400';
                                  }
                                }

                                return (
                                  <button
                                    key={btn.label}
                                    type="button"
                                    disabled={phase === 'result'}
                                    onClick={() =>
                                      setAnswers((prev) => ({
                                        ...prev,
                                        part2: {
                                          ...prev.part2,
                                          [q.id]: {
                                            ...(prev.part2[q.id] || {}),
                                            [st.key]: btn.val,
                                          },
                                        },
                                      }))
                                    }
                                    className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold transition-all min-w-[64px] ${cls} ${
                                      phase === 'taking' ? 'cursor-pointer' : 'cursor-default'
                                    }`}
                                  >
                                    {btn.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {phase === 'result' && (
                            <p className="text-xs text-slate-700 bg-white/80 rounded-lg px-3 py-2 border border-slate-200/70">
                              <span className="font-bold text-slate-900">Giải thích: </span>
                              {st.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </section>

          {/* ===================== PART III ===================== */}
          <section className="space-y-4">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3.5">
              <h2 className="text-base sm:text-lg font-extrabold text-amber-950">
                PHẦN III. Câu trắc nghiệm trả lời ngắn (1,5 điểm)
              </h2>
              <p className="text-xs sm:text-sm text-amber-900 mt-0.5">
                Thí sinh trả lời từ câu 1 đến câu 5 (0,3 điểm/câu). Nhập kết quả số (chấp nhận cả dấu chấm{' '}
                <code className="font-bold">.</code> và dấu phẩy <code className="font-bold">,</code>), làm tròn theo
                đúng yêu cầu đề bài.
              </p>
            </div>

            {activeExam.part3.map((q) => {
              const rawVal = answers.part3[q.id] || '';
              const isFlagged = flags.has(q.id);
              const detail = evaluation?.parts.part3.details.find((d) => d.id === q.id);

              if (phase === 'result' && reviewFilter === 'wrong' && detail?.isCorrect) {
                return null;
              }

              return (
                <article
                  key={q.id}
                  id={q.id}
                  className={`rounded-2xl bg-white border p-5 shadow-xs space-y-4 ${
                    phase === 'result'
                      ? detail?.isCorrect
                        ? 'border-emerald-300'
                        : 'border-rose-300'
                      : isFlagged
                      ? 'border-amber-300 ring-1 ring-amber-200'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-amber-500 text-white text-xs font-extrabold">
                        Câu {q.number}
                      </span>
                      <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                        {q.skillTag}
                      </span>
                      {phase === 'result' && (
                        <>
                          <LevelBadge level={q.level} size="xs" />
                          <ThemeBadge themeId={q.themeId} />
                        </>
                      )}
                    </div>

                    {phase === 'taking' ? (
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          isFlagged
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {isFlagged ? 'Đã gắn cờ' : 'Xem lại'}
                      </button>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                          detail?.isCorrect
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {detail?.isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> +0,3đ
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> 0đ
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed">
                    {q.question}
                  </p>
                  {q.table && <DataTable table={q.table} />}

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative w-full sm:w-72">
                      <input
                        type="text"
                        inputMode="decimal"
                        disabled={phase === 'result'}
                        value={rawVal}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            part3: { ...prev.part3, [q.id]: e.target.value },
                          }))
                        }
                        placeholder="Nhập đáp số (vd: 38,2)"
                        className={`w-full rounded-xl border px-4 py-2.5 pr-24 text-sm font-bold outline-none ${
                          phase === 'result'
                            ? detail?.isCorrect
                              ? 'border-emerald-400 bg-emerald-50/70 text-emerald-900'
                              : 'border-rose-400 bg-rose-50/70 text-rose-900'
                            : 'border-slate-300 bg-white text-slate-900 focus:border-sky-500 focus:ring-2 focus:ring-sky-200'
                        }`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        {q.unit}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
                      Làm tròn {q.roundingRule}
                    </span>
                  </div>

                  {phase === 'result' && (
                    <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wide text-sky-900">
                          Lời giải từng bước — Đáp án đúng: {q.displayAnswer} {q.unit}
                        </span>
                        {!detail?.isCorrect && detail?.message && (
                          <span className="text-xs font-semibold text-rose-700">{detail.message}</span>
                        )}
                      </div>
                      <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-slate-800">
                        {q.solutionSteps.map((step, sIdx) => (
                          <li key={sIdx} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </article>
              );
            })}
          </section>

          {/* Bottom Submit CTA when taking */}
          {phase === 'taking' && (
            <div className="rounded-2xl bg-white border border-sky-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
              <div>
                <p className="font-bold text-slate-900">
                  Đã hoàn thành {answeredSummary.total} / 36 lệnh hỏi
                </p>
                <p className="text-xs text-slate-500">
                  Hãy kiểm tra kĩ các câu gắn cờ và quy tắc làm tròn Phần III trước khi nộp bài nhé!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-600 text-white font-bold text-sm hover:bg-sky-700 shadow-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Nộp bài & Chấm điểm ngay
              </button>
            </div>
          )}
        </div>

        {/* Right: Sticky Desktop Question Navigator */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-[140px]">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                <LayoutGrid className="w-4 h-4 text-sky-600" />
                Bảng điều hướng
              </h3>
              <span className="text-xs font-bold text-sky-700">{answeredSummary.total}/36</span>
            </div>
            {renderNavigatorContent()}
          </div>
        </aside>
      </div>

      {/* Mobile Navigator Drawer */}
      {showMobileNav && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end lg:hidden"
          onClick={() => setShowMobileNav(false)}
        >
          <div
            className="w-80 max-w-[90vw] bg-white h-full p-5 overflow-y-auto shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-slate-900">Bảng điều hướng ({answeredSummary.total}/36)</h3>
              <button
                type="button"
                onClick={() => setShowMobileNav(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            {renderNavigatorContent()}
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Xác nhận nộp bài thi?</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Bạn đã trả lời <strong className="text-sky-700">{answeredSummary.total}/36</strong> lệnh hỏi.
                  {answeredSummary.total < 36 && (
                    <span className="block text-amber-700 font-semibold mt-1">
                      Còn {36 - answeredSummary.total} lệnh hỏi chưa có đáp án!
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                Kiểm tra lại
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                className="px-5 py-2 rounded-xl text-sm font-bold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
