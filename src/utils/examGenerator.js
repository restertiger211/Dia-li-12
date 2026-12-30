import { PART1_BANK } from '../data/bank/part1Bank.js';
import { PART2_BANK } from '../data/bank/part2Bank.js';
import { PART3_BANK } from '../data/bank/part3Bank.js';

function shuffleCopy(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom(pool, count) {
  if (pool.length < count) {
    throw new Error(`Không đủ câu hỏi trong ngân hàng: cần ${count}, hiện có ${pool.length}`);
  }
  return shuffleCopy(pool).slice(0, count);
}

export const BANK_STATS = {
  part1Count: PART1_BANK.length,
  part2QuestionCount: PART2_BANK.length,
  part2StatementCount: PART2_BANK.length * 4,
  part3Count: PART3_BANK.length,
  totalCommands: PART1_BANK.length + PART2_BANK.length * 4 + PART3_BANK.length,
};

/**
 * Sinh một bộ đề thi thử hoàn chỉnh từ ngân hàng 11 tài liệu đề cương,
 * đảm bảo tuân thủ TUYỆT ĐỐI 100% mọi ô của Ma trận chuẩn HK1 (2026-2027):
 * - Phần I: 15 câu (7 Biết, 4 Hiểu, 4 VD) đúng phân bổ 9 đơn vị kiến thức
 * - Phần II: 4 câu x 4 ý = 16 ý (8 Biết, 4 Hiểu, 4 VD) đúng phân bổ 3 đơn vị kiến thức
 * - Phần III: 5 câu (3 Hiểu, 2 VD) đúng phân bổ & đủ 4 kỹ năng tính toán bắt buộc
 */
export function generateMatrixExam(customCode) {
  const code = customCode || String(Math.floor(1000 + Math.random() * 9000));

  // PART I exact matrix slots (15 questions)
  const p1Slots = [
    { unitId: 'dia-li-tu-nhien', level: 'biet', count: 3 },
    { unitId: 'dan-so', level: 'van-dung', count: 1 },
    { unitId: 'do-thi-hoa', level: 'biet', count: 1 },
    { unitId: 'do-thi-hoa', level: 'hieu', count: 1 },
    { unitId: 'chuyen-dich-kt', level: 'hieu', count: 1 },
    { unitId: 'nong-nghiep', level: 'hieu', count: 1 },
    { unitId: 'lam-thuy-san', level: 'van-dung', count: 1 },
    { unitId: 'to-chuc-nn', level: 'hieu', count: 1 },
    { unitId: 'to-chuc-nn', level: 'van-dung', count: 1 },
    { unitId: 'chuyen-dich-cn', level: 'biet', count: 1 },
    { unitId: 'chuyen-dich-cn', level: 'van-dung', count: 1 },
    { unitId: 'nganh-cn', level: 'biet', count: 2 },
  ];

  const pickedPart1 = [];
  for (const slot of p1Slots) {
    const pool = PART1_BANK.filter((q) => q.unitId === slot.unitId && q.level === slot.level);
    pickedPart1.push(...pickRandom(pool, slot.count));
  }

  const part1 = pickedPart1.map((q, idx) => ({
    ...q,
    id: `gen-${code}-p1-${idx + 1}`,
    number: idx + 1,
  }));

  // PART II exact matrix slots (4 questions = 16 statements)
  const p2Slots = [
    { unitId: 'lao-dong', count: 1 },
    { unitId: 'nong-nghiep', count: 2 },
    { unitId: 'lam-thuy-san', count: 1 },
  ];

  const pickedPart2 = [];
  for (const slot of p2Slots) {
    const pool = PART2_BANK.filter((q) => q.unitId === slot.unitId);
    pickedPart2.push(...pickRandom(pool, slot.count));
  }

  const part2 = pickedPart2.map((q, idx) => ({
    ...q,
    id: `gen-${code}-p2-${idx + 1}`,
    number: idx + 1,
  }));

  // PART III exact matrix slots (5 questions: ensures all 4 mandatory calculation skills!)
  const p3Pick1 = pickRandom(
    PART3_BANK.filter((q) => q.unitId === 'dan-so' && q.level === 'hieu'),
    1
  );
  const p3Pick2 = pickRandom(
    PART3_BANK.filter((q) => q.unitId === 'dan-so' && q.level === 'van-dung'),
    1
  );
  const p3Pick3 = pickRandom(
    PART3_BANK.filter((q) => q.unitId === 'chuyen-dich-kt' && q.level === 'van-dung'),
    1
  );
  const p3Pick4 = pickRandom(
    PART3_BANK.filter((q) => q.unitId === 'nganh-cn' && q.level === 'hieu' && q.subSkill === 'cn-output'),
    1
  );
  const p3Pick5 = pickRandom(
    PART3_BANK.filter((q) => q.unitId === 'nganh-cn' && q.level === 'hieu' && q.subSkill === 'cn-elec'),
    1
  );

  const part3 = [...p3Pick1, ...p3Pick2, ...p3Pick3, ...p3Pick4, ...p3Pick5].map((q, idx) => ({
    ...q,
    id: `gen-${code}-p3-${idx + 1}`,
    number: idx + 1,
  }));

  return {
    id: `gen-${code}`,
    isGenerated: true,
    code,
    title: `Đề thi ngẫu nhiên #${code} — Ngân hàng Đề cương HK1 (2026–2027)`,
    subtitle: 'Sinh tự động chuẩn 100% Ma trận GDPT 2018 • 36 lệnh hỏi • 45 phút • Thang điểm 10',
    durationMinutes: 45,
    part1,
    part2,
    part3,
  };
}
