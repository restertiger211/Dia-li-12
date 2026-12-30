import { LEVELS, THEMES } from '../data/matrixSpec.js';

/**
 * Parse numeric input accepting both '.' and ',' as decimal separator.
 * Returns null if invalid or empty.
 */
export function parseVietnameseNumber(raw) {
  if (raw === null || raw === undefined) return null;
  let cleaned = String(raw).trim();
  if (!cleaned) return null;
  // Remove spaces and optional trailing unit symbols like %
  cleaned = cleaned.replace(/\s+/g, '').replace(/%$/, '');
  // If user enters something like "1.234,5" (thousand dot + decimal comma)
  if (cleaned.includes('.') && cleaned.includes(',')) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      cleaned = cleaned.replace(/,/g, '');
    }
  } else {
    cleaned = cleaned.replace(/,/g, '.');
  }
  if (!/^-?\d*(\.\d+)?$/.test(cleaned) || cleaned === '-' || cleaned === '.') {
    return null;
  }
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/**
 * Format number using Vietnamese comma decimal convention for display.
 */
export function formatViNumber(value, decimals = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return Number(value).toFixed(decimals).replace('.', ',');
}

/**
 * Check a student's short-answer response against the expected answer.
 * Returns { isCorrect, parsedValue, feedbackType, message }
 */
export function checkShortAnswer(rawInput, item) {
  const parsed = parseVietnameseNumber(rawInput);
  if (parsed === null) {
    return {
      isCorrect: false,
      parsedValue: null,
      feedbackType: 'invalid',
      message: 'Vui lòng nhập một giá trị số hợp lệ (có thể dùng dấu chấm "." hoặc dấu phẩy ",").',
    };
  }

  const expected = item.answer;
  const tolerance = item.tolerance ?? 0.05;
  const diff = Math.abs(parsed - expected);

  if (diff <= tolerance) {
    return {
      isCorrect: true,
      parsedValue: parsed,
      feedbackType: 'correct',
      message: `Chính xác! Đáp số chuẩn là ${item.displayAnswer}${item.unit ? ` ${item.unit}` : ''}.`,
    };
  }

  // Smart diagnostics for common student mistakes
  if (Math.abs(parsed * 1000 - expected) <= Math.max(tolerance * 1000, 5)) {
    return {
      isCorrect: false,
      parsedValue: parsed,
      feedbackType: 'unit_error',
      message: 'Gần đúng nhưng bạn có thể đã quên nhân 1 000 khi đổi đơn vị (ví dụ: tỉ kWh sang kWh chia cho triệu người)!',
    };
  }

  if (Math.abs(parsed / 1000 - expected) <= Math.max(tolerance, 0.5)) {
    return {
      isCorrect: false,
      parsedValue: parsed,
      feedbackType: 'unit_error',
      message: 'Kiểm tra lại bước đổi đơn vị (kết quả của bạn đang lớn gấp khoảng 1 000 lần đáp án chuẩn).',
    };
  }

  if (Math.abs(parsed - expected) <= Math.max(0.5, expected * 0.015)) {
    return {
      isCorrect: false,
      parsedValue: parsed,
      feedbackType: 'rounding',
      message: `Kết quả rất gần đáp án (${item.displayAnswer}). Hãy kiểm tra lại quy tắc làm tròn ${item.roundingRule || ''} hoặc phép tính trung gian.`,
    };
  }

  return {
    isCorrect: false,
    parsedValue: parsed,
    feedbackType: 'wrong',
    message: `Chưa chính xác. Đáp số đúng là ${item.displayAnswer}${item.unit ? ` ${item.unit}` : ''}. Xem lời giải từng bước bên dưới nhé!`,
  };
}

/**
 * Evaluate a full 36-command mock exam against the official matrix scoring:
 * - Part I: 15 MC * 0.3 = 4.5 pts
 * - Part II: 4 TF * 4 statements = 16 commands * 0.25 = 4.0 pts
 * - Part III: 5 SA * 0.3 = 1.5 pts
 * Total: 36 commands = 10.0 pts
 */
export function evaluateExam(exam, answers) {
  let part1Score = 0;
  let part1Correct = 0;
  let part2Score = 0;
  let part2Correct = 0;
  let part3Score = 0;
  let part3Correct = 0;

  const byTheme = {};
  THEMES.forEach((t) => {
    byTheme[t.id] = {
      ...t,
      earnedPoints: 0,
      possiblePoints: 0,
      correctCommands: 0,
      totalCommands: 0,
    };
  });

  const byLevel = {};
  LEVELS.forEach((l) => {
    byLevel[l.id] = {
      ...l,
      earnedPoints: 0,
      possiblePoints: 0,
      correctCommands: 0,
      totalCommands: 0,
    };
  });

  // Part I
  const part1Details = exam.part1.map((q) => {
    const selected = answers.part1[q.id];
    const isCorrect = selected === q.correctIndex;
    const pts = isCorrect ? 0.3 : 0;

    part1Score += pts;
    if (isCorrect) part1Correct += 1;

    byTheme[q.themeId].totalCommands += 1;
    byTheme[q.themeId].possiblePoints += 0.3;
    byTheme[q.themeId].earnedPoints += pts;
    if (isCorrect) byTheme[q.themeId].correctCommands += 1;

    byLevel[q.level].totalCommands += 1;
    byLevel[q.level].possiblePoints += 0.3;
    byLevel[q.level].earnedPoints += pts;
    if (isCorrect) byLevel[q.level].correctCommands += 1;

    return { id: q.id, selected, isCorrect, pts };
  });

  // Part II
  const part2Details = exam.part2.map((q) => {
    const stmtResults = q.statements.map((st) => {
      const selected = answers.part2[q.id]?.[st.key]; // true | false | undefined
      const isCorrect = selected === st.isTrue;
      const pts = isCorrect ? 0.25 : 0;

      part2Score += pts;
      if (isCorrect) part2Correct += 1;

      byTheme[q.themeId].totalCommands += 1;
      byTheme[q.themeId].possiblePoints += 0.25;
      byTheme[q.themeId].earnedPoints += pts;
      if (isCorrect) byTheme[q.themeId].correctCommands += 1;

      byLevel[st.level].totalCommands += 1;
      byLevel[st.level].possiblePoints += 0.25;
      byLevel[st.level].earnedPoints += pts;
      if (isCorrect) byLevel[st.level].correctCommands += 1;

      return { key: st.key, selected, isCorrect, pts };
    });
    const questionCorrectCount = stmtResults.filter((s) => s.isCorrect).length;
    return {
      id: q.id,
      stmtResults,
      questionCorrectCount,
      questionScore: Number((questionCorrectCount * 0.25).toFixed(2)),
    };
  });

  // Part III
  const part3Details = exam.part3.map((q) => {
    const raw = answers.part3[q.id] ?? '';
    const check = raw.trim() ? checkShortAnswer(raw, q) : { isCorrect: false, parsedValue: null, feedbackType: 'empty', message: 'Chưa nhập đáp án.' };
    const pts = check.isCorrect ? 0.3 : 0;

    part3Score += pts;
    if (check.isCorrect) part3Correct += 1;

    byTheme[q.themeId].totalCommands += 1;
    byTheme[q.themeId].possiblePoints += 0.3;
    byTheme[q.themeId].earnedPoints += pts;
    if (check.isCorrect) byTheme[q.themeId].correctCommands += 1;

    byLevel[q.level].totalCommands += 1;
    byLevel[q.level].possiblePoints += 0.3;
    byLevel[q.level].earnedPoints += pts;
    if (check.isCorrect) byLevel[q.level].correctCommands += 1;

    return { id: q.id, raw, ...check, pts };
  });

  const round2 = (n) => Math.round(n * 100) / 100;
  const totalScore = round2(part1Score + part2Score + part3Score);
  const totalCorrect = part1Correct + part2Correct + part3Correct;

  const themeBreakdown = Object.values(byTheme).map((t) => ({
    ...t,
    earnedPoints: round2(t.earnedPoints),
    possiblePoints: round2(t.possiblePoints),
    accuracy: t.totalCommands > 0 ? Math.round((t.correctCommands / t.totalCommands) * 100) : 0,
  }));

  const levelBreakdown = Object.values(byLevel).map((l) => ({
    ...l,
    earnedPoints: round2(l.earnedPoints),
    possiblePoints: round2(l.possiblePoints),
    accuracy: l.totalCommands > 0 ? Math.round((l.correctCommands / l.totalCommands) * 100) : 0,
  }));

  // Rank label
  let rank = { label: 'Cần cố gắng', color: 'rose', note: 'Hãy xem lại các chuyên đề còn yếu và luyện lại bài tập tính toán nhé!' };
  if (totalScore >= 9.0) {
    rank = { label: 'Xuất sắc', color: 'emerald', note: 'Nền tảng kiến thức và kỹ năng tính toán Địa lí của bạn rất vững vàng!' };
  } else if (totalScore >= 8.0) {
    rank = { label: 'Giỏi', color: 'sky', note: 'Kết quả rất tốt! Chỉ cần rà soát thêm một vài câu vận dụng để đạt điểm tuyệt đối.' };
  } else if (totalScore >= 6.5) {
    rank = { label: 'Khá', color: 'indigo', note: 'Bạn đã nắm khá tốt kiến thức cơ bản, hãy củng cố thêm phần Đúng–Sai và tính toán ngắn.' };
  } else if (totalScore >= 5.0) {
    rank = { label: 'Đạt', color: 'amber', note: 'Cần ôn tập kĩ hơn kiến thức trọng tâm và luyện thêm dạng câu hỏi Hiểu – Vận dụng.' };
  }

  return {
    totalScore,
    totalCorrect,
    totalCommands: 36,
    parts: {
      part1: { score: round2(part1Score), max: 4.5, correct: part1Correct, total: 15, details: part1Details },
      part2: { score: round2(part2Score), max: 4.0, correct: part2Correct, total: 16, details: part2Details },
      part3: { score: round2(part3Score), max: 1.5, correct: part3Correct, total: 5, details: part3Details },
    },
    themeBreakdown,
    levelBreakdown,
    rank,
  };
}
