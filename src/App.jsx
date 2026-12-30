import React, { useState } from 'react';
import CalculationMode from './components/CalculationMode';
import ExamMode from './components/ExamMode';
import FormulaModal from './components/FormulaModal';
import Header from './components/Header';
import StudyMode from './components/StudyMode';

export default function App() {
  const [activeTab, setActiveTab] = useState('study'); // 'study' | 'exam' | 'calc'
  const [isFormulaModalOpen, setIsFormulaModalOpen] = useState(false);
  const [studyThemeFocus, setStudyThemeFocus] = useState('all');

  const handleReviewTheme = (themeId) => {
    setStudyThemeFocus(themeId);
    setActiveTab('study');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/70 via-slate-50 to-emerald-50/40">
      <Header
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenFormulas={() => setIsFormulaModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'study' && (
          <StudyMode
            initialTheme={studyThemeFocus}
            onStartExam={() => {
              setActiveTab('exam');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoCalc={() => {
              setActiveTab('calc');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'exam' && (
          <ExamMode
            onOpenFormulas={() => setIsFormulaModalOpen(true)}
            onReviewTheme={handleReviewTheme}
          />
        )}

        {activeTab === 'calc' && (
          <CalculationMode onOpenFormulas={() => setIsFormulaModalOpen(true)} />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 py-5 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="font-medium text-slate-600">
            Địa lí 12 (Không chuyên) • Ôn tập & Thi thử Học kì 1 (Năm học 2026–2027)
          </p>
          <p>Chuẩn Ma trận đề kiểm tra GDPT 2018 • 36 lệnh hỏi • Thang điểm 10</p>
        </div>
      </footer>

      <FormulaModal
        isOpen={isFormulaModalOpen}
        onClose={() => setIsFormulaModalOpen(false)}
      />
    </div>
  );
}
