import assert from 'node:assert/strict';
import { MATRIX_ROWS } from '../src/data/matrixSpec.js';
import { EXAM_SETS } from '../src/data/examSets.js';
import { PART1_BANK } from '../src/data/bank/part1Bank.js';
import { PART2_BANK } from '../src/data/bank/part2Bank.js';
import { PART3_BANK } from '../src/data/bank/part3Bank.js';
import { CALC_EXERCISES } from '../src/data/calcPracticeData.js';
import { BANK_STATS, generateMatrixExam } from '../src/utils/examGenerator.js';
import { checkShortAnswer, evaluateExam, parseVietnameseNumber } from '../src/utils/scoring.js';

const LEVEL_MAP = { biet: 'biet', hieu: 'hieu', 'van-dung': 'vd' };

function verifySingleExam(exam) {
  assert.equal(exam.part1.length, 15, `${exam.id}: Phần I phải có đúng 15 câu`);
  assert.equal(exam.part2.length, 4, `${exam.id}: Phần II phải có đúng 4 câu`);
  assert.equal(exam.part3.length, 5, `${exam.id}: Phần III phải có đúng 5 câu`);

  // Check zero duplicate questions inside the exam
  const p1Texts = new Set(exam.part1.map((q) => q.question));
  assert.equal(p1Texts.size, 15, `${exam.id}: Phần I không được trùng câu hỏi`);
  const p2Contexts = new Set(exam.part2.map((q) => q.contextText));
  assert.equal(p2Contexts.size, 4, `${exam.id}: Phần II không được trùng ngữ liệu`);
  const p3Texts = new Set(exam.part3.map((q) => q.question));
  assert.equal(p3Texts.size, 5, `${exam.id}: Phần III không được trùng câu hỏi`);

  const tally = {};
  for (const row of MATRIX_ROWS) {
    tally[row.unitId] = {
      mc: { biet: 0, hieu: 0, vd: 0 },
      tf: { biet: 0, hieu: 0, vd: 0 },
      sa: { biet: 0, hieu: 0, vd: 0 },
    };
  }

  for (const q of exam.part1) {
    assert.ok(tally[q.unitId], `${exam.id}: Unknown unitId ${q.unitId}`);
    tally[q.unitId].mc[LEVEL_MAP[q.level]] += 1;
  }
  for (const q of exam.part2) {
    assert.equal(q.statements.length, 4, `${exam.id} ${q.id}: Phải có 4 ý a,b,c,d`);
    for (const st of q.statements) {
      tally[q.unitId].tf[LEVEL_MAP[st.level]] += 1;
    }
  }
  for (const q of exam.part3) {
    assert.ok(tally[q.unitId], `${exam.id}: Unknown unitId ${q.unitId}`);
    tally[q.unitId].sa[LEVEL_MAP[q.level]] += 1;
  }

  for (const row of MATRIX_ROWS) {
    const actual = tally[row.unitId];
    for (const part of ['mc', 'tf', 'sa']) {
      for (const lv of ['biet', 'hieu', 'vd']) {
        assert.equal(
          actual[part][lv],
          row[part][lv],
          `${exam.id} | ${row.unitId} | ${part}.${lv}: expected ${row[part][lv]}, got ${actual[part][lv]}`
        );
      }
    }
  }

  // Test perfect scoring = 10.0
  const perfectAns = { part1: {}, part2: {}, part3: {} };
  for (const q of exam.part1) perfectAns.part1[q.id] = q.correctIndex;
  for (const q of exam.part2) {
    perfectAns.part2[q.id] = {};
    for (const st of q.statements) perfectAns.part2[q.id][st.key] = st.isTrue;
  }
  for (const q of exam.part3) {
    perfectAns.part3[q.id] = q.number % 2 === 0 ? String(q.answer) : q.displayAnswer;
  }

  const res = evaluateExam(exam, perfectAns);
  assert.equal(res.totalScore, 10, `${exam.id}: Perfect score must be 10`);
  assert.equal(res.totalCorrect, 36, `${exam.id}: Perfect commands must be 36`);
  assert.equal(res.parts.part1.score, 4.5);
  assert.equal(res.parts.part2.score, 4.0);
  assert.equal(res.parts.part3.score, 1.5);

  const themePts = Object.fromEntries(res.themeBreakdown.map((t) => [t.id, t.possiblePoints]));
  assert.equal(themePts['tu-nhien'], 0.9);
  assert.equal(themePts['dan-cu'], 2.5);
  assert.equal(themePts['kinh-te'], 6.6);

  const levelCounts = Object.fromEntries(res.levelBreakdown.map((l) => [l.id, l.totalCommands]));
  assert.equal(levelCounts.biet, 15);
  assert.equal(levelCounts.hieu, 11);
  assert.equal(levelCounts['van-dung'], 10);
}

console.log('=== 1. XÁC THỰC ĐỀ THI MẪU CỐ ĐỊNH ===');
for (const exam of EXAM_SETS) {
  verifySingleExam(exam);
  console.log(`✔ ${exam.id}: 100% khớp ma trận (36 lệnh, 10,0 điểm)`);
}

console.log('\n=== 2. XÁC THỰC 100 ĐỀ NGẪU NHIÊN TỪ NGÂN HÀNG ĐỀ CƯƠNG ===');
console.log(
  `   Ngân hàng: ${BANK_STATS.part1Count} câu Phần I + ${BANK_STATS.part2QuestionCount} câu (${BANK_STATS.part2StatementCount} ý) Phần II + ${BANK_STATS.part3Count} câu Phần III = ${BANK_STATS.totalCommands} lệnh hỏi`
);
for (let i = 1; i <= 100; i += 1) {
  const gen = generateMatrixExam(`T${i}`);
  verifySingleExam(gen);
  // Ensure Part III has both cn-output and cn-elec
  const cnSubSkills = new Set(gen.part3.filter((q) => q.unitId === 'nganh-cn').map((q) => q.subSkill));
  assert.ok(cnSubSkills.has('cn-output') && cnSubSkills.has('cn-elec'), `${gen.id}: Missing cn subSkills`);
}
console.log('✔ Toàn bộ 100/100 đề sinh ngẫu nhiên đều đạt 100% chuẩn Ma trận GDPT 2018 & không trùng câu hỏi!');

console.log('\n=== 3. KIỂM TRA SỐ HỌC TẤT CẢ CÂU TÍNH TOÁN ===');
const round1 = (x) => Math.round(x * 10) / 10;
const round0 = (x) => Math.round(x);

const mathChecks = [
  // Fixed Exams
  ['d1-p3-1', round1((100.3 * 38.1) / 100), 38.2],
  ['d1-p3-2', round1((38.2 / 31.1) * 100), 122.8],
  ['d1-p3-3', round1((3640.0 / 9513.3) * 100 - (1778.5 / 5191.3) * 100), 4.0],
  ['d1-p3-4', round1((95.6 / 268.4) * 100), 35.6],
  ['d1-p3-5', round0((268.4 * 1000) / 99.5), 2697],
  ['d2-p3-1', round1((99.5 * (100 - 37.6)) / 100), 62.1],
  ['d2-p3-2', round1((99.5 / 87.1) * 100), 114.2],
  ['d2-p3-3', round1((4348.4 / 10221.8) * 100), 42.5],
  ['d2-p3-4', round1((49.8 / 41.7) * 100), 119.4],
  ['d2-p3-5', round0((280.6 * 1000) / 100.3), 2798],
  // Part3 Bank (24 items)
  ['bk-p3-ds-h1', round1((101.3 * 61.5) / 100), 62.3],
  ['bk-p3-ds-h2', round1((101.471428 * (100 - 40.2)) / 100), 60.7],
  ['bk-p3-ds-h3', round1((38248.7 / 100309.2) * 100), 38.1],
  ['bk-p3-ds-h4', round1((38.5 / 100.3) * 100), 38.4],
  ['bk-p3-ds-h5', round1((100.3 * 61.9) / 100), 62.1],
  ['bk-p3-ds-v1', round1((101.3 * ((100 - 23.4) / 2)) / 100), 38.8],
  ['bk-p3-ds-v2', round1(39.0 / 0.385 - 39.0), 62.3],
  ['bk-p3-ds-v3', round1((39.0 / 30.9) * 100), 126.2],
  ['bk-p3-ds-v4', round1(((50766.9 - 46474.8) / 46474.8) * 100), 9.2],
  ['bk-p3-ds-v5', round1((101.3 * ((100 + 23.4) / 2)) / 100), 62.5],
  ['bk-p3-kt-v1', round0((11511.867 * (100 - (11.9 + 37.6 + 42.4))) / 100), 932],
  ['bk-p3-kt-v2', round1((2107018 / 5830725) * 100 - (1269335 / 3696826) * 100), 1.8],
  ['bk-p3-kt-v3', round0(((3794348 - 1222579) / 10221815) * 100), 25],
  ['bk-p3-kt-v4', round1((4876381.2 / 11511867.2) * 100), 42.4],
  ['bk-p3-kt-v5', round0((11511.9 * 42.4) / 100), 4881],
  ['bk-p3-cn-a1', round0((293126 / 157949) * 100), 186],
  ['bk-p3-cn-a2', round1((46655.1 / 47258.7) * 100), 98.7],
  ['bk-p3-cn-a3', round1((4481.2 / 13026.8) * 100), 34.4],
  ['bk-p3-cn-a4', round0((13026.8 * 59.1) / 100), 7699],
  ['bk-p3-cn-a5', round0((45.3 / 44.8) * 100), 101],
  ['bk-p3-cn-b1', round0((268253 * 1000) / 100309), 2674],
  ['bk-p3-cn-b2', round0((293.1 * 1000) / 101.3), 2893],
  ['bk-p3-cn-b3', round0((157.9 * 1000) / 92.2), 1713],
  ['bk-p3-cn-b4', round0((91.7 * 1000) / 87.1), 1053],
  // 10 Formula Sheet extra exercises
  ['ext-1', Math.round(((15.2 - 6.1) / 10) * 100) / 100, 0.91],
  ['ext-2', round0((126.2 * 1000) / 378), 334],
  ['ext-3', round0((1448.6 * 1000) / 212.5), 6817],
  ['ext-4', round0((686.5 * 1000) / 1431), 480],
  ['ext-5', round0(2723 - (5080 - 2723)), 366],
  ['ext-6', round0((685.6 + 76.4) / 2), 381],
];

for (const [id, computed, expected] of mathChecks) {
  assert.equal(computed, expected, `Math mismatch on ${id}: computed ${computed}, expected ${expected}`);
}

// Verify every PART3_BANK answer matches mathChecks
for (const item of PART3_BANK) {
  const row = mathChecks.find(([id]) => id === item.id);
  assert.ok(row, `Missing math check for ${item.id}`);
  assert.equal(item.answer, row[2], `Bank answer mismatch for ${item.id}`);
  assert.equal(checkShortAnswer(item.displayAnswer, item).isCorrect, true);
  assert.equal(checkShortAnswer(String(item.answer), item).isCorrect, true);
}

// Verify all PART1_BANK & PART2_BANK integrity
assert.ok(PART1_BANK.every((q) => q.options.length === 4 && q.correctIndex >= 0 && q.correctIndex <= 3));
assert.ok(PART2_BANK.every((q) => q.statements.length === 4));
assert.equal(parseVietnameseNumber('62,3'), 62.3);
assert.equal(parseVietnameseNumber('62.3'), 62.3);
assert.equal(CALC_EXERCISES.length, 30);
console.log(`✔ Tất cả ${mathChecks.length} câu tính toán + ${CALC_EXERCISES.length} bài luyện kỹ năng đều chính xác tuyệt đối!`);
