import { PART3_BANK } from './bank/part3Bank.js';

export const CALC_CATEGORIES = [
  { id: 'all', label: 'Tất cả dạng bài' },
  { id: 'dan-so', label: 'Dân số & Đô thị' },
  { id: 'gdp', label: 'Cơ cấu / Tỷ trọng GDP' },
  { id: 'cong-nghiep', label: 'Sản lượng & Cơ cấu CN' },
  { id: 'dien-bq', label: 'Điện bình quân/người' },
  { id: 'mo-rong', label: '10 Công thức (Tg, XNK, GDP/người...)' },
];

const EXTRA_BANK_EXERCISES = [
  'bk-p3-ds-h1',
  'bk-p3-ds-h2',
  'bk-p3-ds-v1',
  'bk-p3-ds-v3',
  'bk-p3-kt-v1',
  'bk-p3-kt-v2',
  'bk-p3-kt-v3',
  'bk-p3-cn-a1',
  'bk-p3-cn-a2',
  'bk-p3-cn-a4',
  'bk-p3-cn-b1',
  'bk-p3-cn-b2',
].map((id) => {
  const src = PART3_BANK.find((item) => item.id === id);
  let category = 'cong-nghiep';
  if (src.unitId === 'dan-so') category = 'dan-so';
  else if (src.unitId === 'chuyen-dich-kt') category = 'gdp';
  else if (src.subSkill === 'cn-elec') category = 'dien-bq';

  return {
    id: `prac-${src.id}`,
    category,
    level: src.level,
    title: `[Đề cương 2026–2027] ${src.skillTag}`,
    question: src.question,
    table: src.table,
    answer: src.answer,
    displayAnswer: src.displayAnswer,
    tolerance: src.tolerance,
    unit: src.unit,
    roundingRule: src.roundingRule,
    formulaHint: src.formulaHint,
    solutionSteps: src.solutionSteps,
  };
});

export const BASE_CALC_EXERCISES = [
  // 1. Dân số & Đô thị (3 bài)
  {
    id: 'calc-1',
    category: 'dan-so',
    level: 'hieu',
    title: 'Tính số dân thành thị từ tổng dân số và tỉ lệ đô thị hóa',
    question:
      'Năm 2021, tổng số dân của Việt Nam đạt 98,5 triệu người, tỉ lệ dân thành thị chiếm 37,1%. Hãy tính số dân thành thị của nước ta năm 2021 (đơn vị: triệu người, làm tròn đến một chữ số thập phân).',
    answer: 36.5,
    displayAnswer: '36,5',
    tolerance: 0.05,
    unit: 'triệu người',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Dân số thành thị = Tổng số dân × (Tỉ lệ dân thành thị / 100)',
    solutionSteps: [
      'Công thức: Dân số thành thị = Tổng số dân × (Tỉ lệ dân thành thị / 100).',
      'Thay số: 98,5 × (37,1 / 100) = 36,5435 (triệu người).',
      'Làm tròn đến 1 chữ số thập phân: 36,5 triệu người.',
    ],
  },
  {
    id: 'calc-2',
    category: 'dan-so',
    level: 'van-dung',
    title: 'Tính tốc độ tăng trưởng dân số nông thôn giai đoạn 2010–2023',
    question:
      'Cho bảng số liệu dân số Việt Nam giai đoạn 2010–2023. Lấy năm 2010 = 100%, hãy tính tốc độ tăng trưởng dân số nông thôn của nước ta năm 2023 (đơn vị: %, làm tròn đến một chữ số thập phân).',
    table: {
      title: 'Số dân Việt Nam phân theo thành thị và nông thôn (2010–2023)',
      unit: 'Đơn vị: triệu người',
      headers: ['Năm', 'Tổng số dân', 'Dân thành thị'],
      rows: [
        ['2010', '87,1', '26,5'],
        ['2023', '100,3', '38,2'],
      ],
      source: 'Nguồn: Niên giám thống kê Việt Nam',
    },
    answer: 102.5,
    displayAnswer: '102,5',
    tolerance: 0.05,
    unit: '%',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Tính dân số nông thôn từng năm (= Tổng số dân − Dân thành thị), rồi tính (Nông thôn 2023 / Nông thôn 2010) × 100.',
    solutionSteps: [
      'Bước 1: Dân số nông thôn năm 2010 = 87,1 − 26,5 = 60,6 (triệu người).',
      'Bước 2: Dân số nông thôn năm 2023 = 100,3 − 38,2 = 62,1 (triệu người).',
      'Bước 3: Tốc độ tăng trưởng năm 2023 (2010 = 100%) = (62,1 / 60,6) × 100 = 102,4752...% ≈ 102,5%.',
    ],
  },
  {
    id: 'calc-3',
    category: 'dan-so',
    level: 'van-dung',
    title: 'So sánh tốc độ tăng trưởng dân số thành thị và tổng dân số',
    question:
      'Từ bảng số liệu dưới đây (lấy năm 2010 = 100%), hãy cho biết tốc độ tăng trưởng dân số thành thị năm 2022 cao hơn tốc độ tăng trưởng tổng số dân bao nhiêu phần trăm (%)? (làm tròn đến một chữ số thập phân).',
    table: {
      title: 'Tổng số dân và dân số thành thị Việt Nam (2010 & 2022)',
      unit: 'Đơn vị: triệu người',
      headers: ['Chỉ tiêu', '2010', '2022'],
      rows: [
        ['Tổng số dân', '87,1', '99,5'],
        ['Dân số thành thị', '26,5', '37,4'],
      ],
      source: 'Nguồn: Niên giám thống kê Việt Nam',
    },
    answer: 26.9,
    displayAnswer: '26,9',
    tolerance: 0.05,
    unit: '%',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Tính TĐTT dân thành thị = (37,4 / 26,5)×100 và TĐTT tổng dân số = (99,5 / 87,1)×100, sau đó lấy hiệu.',
    solutionSteps: [
      'Bước 1: Tốc độ tăng trưởng dân thành thị = (37,4 / 26,5) × 100 = 141,132...% (≈ 141,1%).',
      'Bước 2: Tốc độ tăng trưởng tổng số dân = (99,5 / 87,1) × 100 = 114,236...% (≈ 114,2%).',
      'Bước 3: Chênh lệch = 141,132% − 114,236% = 26,896% → làm tròn đến 1 chữ số thập phân là 26,9%.',
    ],
  },

  // 2. Cơ cấu / Tỷ trọng GDP (3 bài)
  {
    id: 'calc-4',
    category: 'gdp',
    level: 'hieu',
    title: 'Tính tỉ trọng khu vực Nông – lâm – thủy sản trong GDP',
    question:
      'Năm 2022, tổng GDP theo giá hiện hành của Việt Nam là 9 513,3 nghìn tỉ đồng, trong đó khu vực Nông nghiệp, lâm nghiệp và thủy sản đóng góp 1 130,2 nghìn tỉ đồng. Hãy tính tỉ trọng của khu vực này trong GDP năm 2022 (đơn vị: %, làm tròn đến một chữ số thập phân).',
    answer: 11.9,
    displayAnswer: '11,9',
    tolerance: 0.05,
    unit: '%',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Tỉ trọng (%) = (GDP Nông – lâm – thủy sản / Tổng GDP) × 100',
    solutionSteps: [
      'Công thức: Tỉ trọng = (Giá trị thành phần / Tổng GDP) × 100.',
      'Thay số: (1 130,2 / 9 513,3) × 100 = 11,8802... (%).',
      'Làm tròn đến 1 chữ số thập phân: 11,9%.',
    ],
  },
  {
    id: 'calc-5',
    category: 'gdp',
    level: 'van-dung',
    title: 'Tính mức giảm tỉ trọng Nông – lâm – thủy sản giai đoạn 2010–2023',
    question:
      'Cho bảng số liệu GDP theo giá hiện hành của Việt Nam năm 2010 và năm 2023. Tính xem tỉ trọng khu vực Nông nghiệp, lâm nghiệp và thủy sản năm 2023 giảm đi bao nhiêu phần trăm (%) so với năm 2010? (làm tròn đến một chữ số thập phân).',
    table: {
      title: 'GDP theo giá hiện hành của Việt Nam (2010 & 2023)',
      unit: 'Đơn vị: nghìn tỉ đồng',
      headers: ['Chỉ tiêu', '2010', '2023'],
      rows: [
        ['Tổng số GDP', '2 739,8', '10 221,8'],
        ['Nông nghiệp, lâm nghiệp và thủy sản', '421,2', '1 222,5'],
      ],
      source: 'Nguồn: Niên giám thống kê Việt Nam',
    },
    answer: 3.4,
    displayAnswer: '3,4',
    tolerance: 0.05,
    unit: '%',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Tính tỉ trọng năm 2010 và năm 2023, sau đó lấy Tỉ trọng 2010 − Tỉ trọng 2023.',
    solutionSteps: [
      'Bước 1: Tỉ trọng năm 2010 = (421,2 / 2 739,8) × 100 = 15,373...% (≈ 15,4%).',
      'Bước 2: Tỉ trọng năm 2023 = (1 222,5 / 10 221,8) × 100 = 11,959...% (≈ 12,0%).',
      'Bước 3: Mức giảm = 15,373% − 11,959% = 3,414% → làm tròn đến 1 chữ số thập phân là 3,4%.',
    ],
  },
  {
    id: 'calc-6',
    category: 'gdp',
    level: 'van-dung',
    title: 'Tính tỉ trọng khu vực kinh tế có vốn đầu tư nước ngoài (FDI) trong GDP',
    question:
      'Cho bảng cơ cấu GDP theo thành phần kinh tế năm 2022 (nghìn tỉ đồng, chưa tính thuế sản phẩm trừ trợ cấp). Biết tổng GDP năm 2022 là 9 513,3 nghìn tỉ đồng và thuế sản phẩm trừ trợ cấp là 809,4 nghìn tỉ đồng. Hãy tính tỉ trọng của khu vực có vốn đầu tư nước ngoài trong tổng GDP năm 2022 (đơn vị: %, làm tròn đến một chữ số thập phân).',
    table: {
      title: 'GDP theo thành phần kinh tế của Việt Nam năm 2022',
      unit: 'Đơn vị: nghìn tỉ đồng',
      headers: ['Thành phần kinh tế', 'Giá trị (nghìn tỉ đồng)'],
      rows: [
        ['Kinh tế Nhà nước', '2 015,9'],
        ['Kinh tế ngoài Nhà nước', '4 735,6'],
        ['Khu vực có vốn đầu tư nước ngoài (FDI)', '?'],
        ['Thuế sản phẩm trừ trợ cấp sản phẩm', '809,4'],
        ['Tổng số GDP', '9 513,3'],
      ],
      source: 'Nguồn: Niên giám thống kê Việt Nam',
    },
    answer: 20.5,
    displayAnswer: '20,5',
    tolerance: 0.05,
    unit: '%',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Tìm GDP khu vực FDI = Tổng GDP − (Nhà nước + Ngoài Nhà nước + Thuế SP), sau đó chia cho Tổng GDP × 100.',
    solutionSteps: [
      'Bước 1: Giá trị GDP khu vực FDI = 9 513,3 − (2 015,9 + 4 735,6 + 809,4) = 1 952,4 (nghìn tỉ đồng).',
      'Bước 2: Tỉ trọng khu vực FDI = (1 952,4 / 9 513,3) × 100 = 20,5228... (%).',
      'Bước 3: Làm tròn đến 1 chữ số thập phân: 20,5%.',
    ],
  },

  // 3. Sản lượng, tốc độ tăng trưởng & cơ cấu các ngành công nghiệp (3 bài)
  {
    id: 'calc-7',
    category: 'cong-nghiep',
    level: 'hieu',
    title: 'Tính tốc độ tăng trưởng sản lượng điện Việt Nam (2015–2023)',
    question:
      'Sản lượng điện sản xuất của Việt Nam năm 2015 đạt 157,9 tỉ kWh và tăng lên 280,6 tỉ kWh vào năm 2023. Lấy năm 2015 = 100%, hãy tính tốc độ tăng trưởng sản lượng điện nước ta năm 2023 (đơn vị: %, làm tròn đến một chữ số thập phân).',
    answer: 177.7,
    displayAnswer: '177,7',
    tolerance: 0.05,
    unit: '%',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Tốc độ tăng trưởng (%) = (Sản lượng năm 2023 / Sản lượng năm 2015) × 100',
    solutionSteps: [
      'Áp dụng công thức (lấy năm 2015 = 100%): (280,6 / 157,9) × 100.',
      'Tính toán: 177,7074... (%).',
      'Làm tròn đến 1 chữ số thập phân: 177,7%.',
    ],
  },
  {
    id: 'calc-8',
    category: 'cong-nghiep',
    level: 'hieu',
    title: 'Tính tỉ trọng công nghiệp chế biến, chế tạo trong cơ cấu giá trị sản xuất',
    question:
      'Cho bảng số liệu giá trị sản xuất công nghiệp (theo giá hiện hành) của Việt Nam năm 2022. Hãy tính tỉ trọng của ngành công nghiệp chế biến, chế tạo trong tổng giá trị sản xuất công nghiệp năm 2022 (đơn vị: %, làm tròn đến một chữ số thập phân).',
    table: {
      title: 'Giá trị sản xuất công nghiệp phân theo nhóm ngành năm 2022',
      unit: 'Đơn vị: nghìn tỉ đồng',
      headers: ['Nhóm ngành công nghiệp', 'Giá trị (nghìn tỉ đồng)'],
      rows: [
        ['Khai khoáng', '468,2'],
        ['Chế biến, chế tạo', '12 745,6'],
        ['Sản xuất và phân phối điện, khí đốt', '612,4'],
        ['Cung cấp nước, quản lí và xử lí rác thải, nước thải', '93,8'],
      ],
      source: 'Số liệu minh họa theo Niên giám thống kê',
    },
    answer: 91.6,
    displayAnswer: '91,6',
    tolerance: 0.05,
    unit: '%',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Cộng 4 nhóm ngành để tìm Tổng giá trị sản xuất công nghiệp, sau đó tính (Chế biến, chế tạo / Tổng) × 100.',
    solutionSteps: [
      'Bước 1: Tổng giá trị sản xuất công nghiệp = 468,2 + 12 745,6 + 612,4 + 93,8 = 13 920,0 (nghìn tỉ đồng).',
      'Bước 2: Tỉ trọng công nghiệp chế biến, chế tạo = (12 745,6 / 13 920,0) × 100 = 91,5632... (%).',
      'Bước 3: Làm tròn đến 1 chữ số thập phân: 91,6%.',
    ],
  },
  {
    id: 'calc-9',
    category: 'cong-nghiep',
    level: 'hieu',
    title: 'Tính giá trị sản lượng điện năng lượng tái tạo từ tổng và tỉ trọng',
    question:
      'Năm 2022, tổng sản lượng điện của Việt Nam là 268,4 tỉ kWh, trong đó năng lượng tái tạo (điện gió, điện mặt trời, sinh khối) chiếm tỉ trọng 13,5%. Hãy tính sản lượng điện từ năng lượng tái tạo của nước ta năm 2022 (đơn vị: tỉ kWh, làm tròn đến một chữ số thập phân).',
    answer: 36.2,
    displayAnswer: '36,2',
    tolerance: 0.05,
    unit: 'tỉ kWh',
    roundingRule: 'đến 1 chữ số thập phân',
    formulaHint: 'Sản lượng thành phần = Tổng sản lượng × (Tỉ trọng % / 100)',
    solutionSteps: [
      'Công thức: Sản lượng điện tái tạo = Tổng sản lượng điện × (Tỉ trọng / 100).',
      'Thay số: 268,4 × (13,5 / 100) = 36,234 (tỉ kWh).',
      'Làm tròn đến 1 chữ số thập phân: 36,2 tỉ kWh.',
    ],
  },

  // 4. Bình quân sản lượng điện theo đầu người (3 bài)
  {
    id: 'calc-10',
    category: 'dien-bq',
    level: 'hieu',
    title: 'Tính bình quân sản lượng điện theo đầu người năm 2015',
    question:
      'Năm 2015, tổng sản lượng điện sản xuất của Việt Nam đạt 157,9 tỉ kWh và tổng số dân là 92,2 triệu người. Hãy tính sản lượng điện bình quân theo đầu người của nước ta năm 2015 (đơn vị: kWh/người, làm tròn đến hàng đơn vị).',
    answer: 1713,
    displayAnswer: '1713',
    tolerance: 0.5,
    unit: 'kWh/người',
    roundingRule: 'đến hàng đơn vị',
    formulaHint: 'Điện bình quân (kWh/người) = (Sản lượng điện [tỉ kWh] × 1 000) / Số dân [triệu người]',
    solutionSteps: [
      'Đổi đơn vị: 157,9 tỉ kWh = 157 900 triệu kWh.',
      'Tính bình quân: 157 900 / 92,2 = 1 712,5813... (kWh/người).',
      'Làm tròn đến hàng đơn vị: 1 713 kWh/người.',
    ],
  },
  {
    id: 'calc-11',
    category: 'dien-bq',
    level: 'hieu',
    title: 'Tính bình quân sản lượng điện theo đầu người năm 2020',
    question:
      'Năm 2020, sản lượng điện của Việt Nam đạt 231,5 tỉ kWh, số dân cả nước là 97,6 triệu người. Hãy tính sản lượng điện bình quân theo đầu người của nước ta năm 2020 (đơn vị: kWh/người, làm tròn đến hàng đơn vị).',
    answer: 2372,
    displayAnswer: '2372',
    tolerance: 0.5,
    unit: 'kWh/người',
    roundingRule: 'đến hàng đơn vị',
    formulaHint: 'Điện bình quân (kWh/người) = (Sản lượng điện [tỉ kWh] × 1 000) / Số dân [triệu người]',
    solutionSteps: [
      'Đổi đơn vị: 231,5 tỉ kWh = 231 500 triệu kWh.',
      'Tính bình quân: 231 500 / 97,6 = 2 371,9262... (kWh/người).',
      'Làm tròn đến hàng đơn vị: 2 372 kWh/người.',
    ],
  },
  {
    id: 'calc-12',
    category: 'dien-bq',
    level: 'van-dung',
    title: 'Tính mức tăng sản lượng điện bình quân theo đầu người (2015–2023)',
    question:
      'Cho bảng số liệu sản lượng điện và dân số Việt Nam năm 2015 và năm 2023. Hãy tính xem sản lượng điện bình quân theo đầu người năm 2023 tăng thêm bao nhiêu kWh/người so với năm 2015? (làm tròn kết quả đến hàng đơn vị).',
    table: {
      title: 'Sản lượng điện và dân số Việt Nam năm 2015 và 2023',
      unit: 'Điện: tỉ kWh | Dân số: triệu người',
      headers: ['Chỉ tiêu', '2015', '2023'],
      rows: [
        ['Sản lượng điện (tỉ kWh)', '157,9', '280,6'],
        ['Tổng số dân (triệu người)', '92,2', '100,3'],
      ],
      source: 'Nguồn: Niên giám thống kê Việt Nam',
    },
    answer: 1085,
    displayAnswer: '1085',
    tolerance: 1,
    unit: 'kWh/người',
    roundingRule: 'đến hàng đơn vị',
    formulaHint: 'Tính điện bình quân từng năm theo công thức (tỉ kWh × 1 000) / triệu người, sau đó lấy năm 2023 trừ năm 2015.',
    solutionSteps: [
      'Bước 1: Điện bình quân năm 2015 = (157,9 × 1 000) / 92,2 = 1 712,58 (kWh/người).',
      'Bước 2: Điện bình quân năm 2023 = (280,6 × 1 000) / 100,3 = 2 797,61 (kWh/người).',
      'Bước 3: Mức tăng thêm = 2 797,61 − 1 712,58 = 1 085,03 → làm tròn đến hàng đơn vị là 1 085 kWh/người.',
    ],
  },
];

const FORMULA_SHEET_EXERCISES = [
  {
    id: 'ext-1',
    category: 'mo-rong',
    level: 'hieu',
    title: '[Công thức 1] Tính tỷ lệ gia tăng dân số tự nhiên (Tg)',
    question:
      'Năm 2022, Việt Nam có tỉ suất sinh là 15,2‰, tỉ suất tử thô là 6,1‰. Tỉ lệ gia tăng dân số tự nhiên của nước ta là bao nhiêu phần trăm? (làm tròn kết quả đến hai chữ số thập phân).',
    answer: 0.91,
    displayAnswer: '0,91',
    tolerance: 0.005,
    unit: '%',
    roundingRule: 'đến 2 chữ số thập phân',
    formulaHint: 'Tg (%) = (S − T) / 10 (nhớ chia 10 để đổi từ ‰ sang %)',
    solutionSteps: [
      'Công thức: Tg (%) = (Tỉ suất sinh S − Tỉ suất tử T) / 10.',
      'Thay số: (15,2 − 6,1) / 10 = 9,1 / 10 = 0,91 (%).',
      'Kết quả: 0,91%.',
    ],
  },
  {
    id: 'ext-2',
    category: 'mo-rong',
    level: 'hieu',
    title: '[Công thức 3] Tính mật độ dân số',
    question:
      'Nhật Bản có diện tích khoảng 378 nghìn km², dân số năm 2020 là 126,2 triệu người. Hãy cho biết mật độ dân số trung bình của Nhật Bản là bao nhiêu người/km²? (làm tròn kết quả đến hàng đơn vị).',
    answer: 334,
    displayAnswer: '334',
    tolerance: 0.5,
    unit: 'người/km²',
    roundingRule: 'đến hàng đơn vị',
    formulaHint: 'Mật độ dân số (người/km²) = (Dân số [triệu người] × 1 000) / Diện tích [nghìn km²]',
    solutionSteps: [
      'Đổi đơn vị: 126,2 triệu người = 126 200 nghìn người.',
      'Mật độ dân số = 126 200 / 378 = 333,8624... (người/km²).',
      'Làm tròn đến hàng đơn vị: 334 người/km².',
    ],
  },
  {
    id: 'ext-3',
    category: 'mo-rong',
    level: 'hieu',
    title: '[Công thức 4] Tính thu nhập GDP bình quân đầu người',
    question:
      'Năm 2020, quy mô GDP của Bra-xin đạt 1 448,6 tỉ USD, dân số là 212,5 triệu người. Hãy tính thu nhập bình quân đầu người (GDP/người) của Bra-xin năm 2020 (đơn vị: USD/người, làm tròn đến hàng đơn vị).',
    answer: 6817,
    displayAnswer: '6817',
    tolerance: 0.5,
    unit: 'USD/người',
    roundingRule: 'đến hàng đơn vị',
    formulaHint: 'GDP/người (USD/người) = (Tổng GDP [tỉ USD] × 1 000) / Dân số [triệu người]',
    solutionSteps: [
      'Đổi đơn vị: 1 448,6 tỉ USD = 1 448 600 triệu USD.',
      'GDP bình quân đầu người = 1 448 600 / 212,5 = 6 816,941... (USD/người).',
      'Làm tròn đến hàng đơn vị: 6 817 USD/người.',
    ],
  },
  {
    id: 'ext-4',
    category: 'mo-rong',
    level: 'hieu',
    title: '[Công thức 5] Tính bình quân sản lượng lương thực theo đầu người',
    question:
      'Năm 2022, Trung Quốc có tổng sản lượng lương thực là 686,5 triệu tấn và dân số là 1 431 triệu người. Hãy tính bình quân sản lượng lương thực theo đầu người của Trung Quốc năm 2022 (đơn vị: kg/người, làm tròn đến hàng đơn vị).',
    answer: 480,
    displayAnswer: '480',
    tolerance: 0.5,
    unit: 'kg/người',
    roundingRule: 'đến hàng đơn vị',
    formulaHint: 'Bình quân lương thực (kg/người) = (Sản lượng [triệu tấn] × 1 000) / Dân số [triệu người]',
    solutionSteps: [
      'Đổi đơn vị: 1 tấn = 1 000 kg → 686,5 triệu tấn = 686 500 triệu kg.',
      'Bình quân lương thực = 686 500 / 1 431 = 479,734... (kg/người).',
      'Làm tròn đến hàng đơn vị: 480 kg/người.',
    ],
  },
  {
    id: 'ext-5',
    category: 'mo-rong',
    level: 'van-dung',
    title: '[Công thức 8–9] Tính cán cân xuất nhập khẩu từ Tổng XNK và Xuất khẩu',
    question:
      'Năm 2020, Trung Quốc có tổng trị giá xuất, nhập khẩu là 5 080 tỉ USD, trong đó trị giá xuất khẩu đạt 2 723 tỉ USD. Hãy tính cán cân xuất nhập khẩu của Trung Quốc năm 2020 (đơn vị: tỉ USD, làm tròn đến hàng đơn vị).',
    answer: 366,
    displayAnswer: '366',
    tolerance: 0.5,
    unit: 'tỉ USD',
    roundingRule: 'đến hàng đơn vị',
    formulaHint: 'Trị giá NK = Tổng XNK − Trị giá XK; Cán cân XNK = Trị giá XK − Trị giá NK',
    solutionSteps: [
      'Bước 1: Trị giá nhập khẩu = 5 080 − 2 723 = 2 357 (tỉ USD).',
      'Bước 2: Cán cân xuất nhập khẩu = 2 723 − 2 357 = 366 (tỉ USD — Xuất siêu).',
    ],
  },
  {
    id: 'ext-6',
    category: 'mo-rong',
    level: 'van-dung',
    title: '[Công thức 10] Tính trị giá Xuất khẩu từ Tổng XNK và Cán cân XNK',
    question:
      'Năm 2020, tổng trị giá xuất khẩu, nhập khẩu hàng hóa và dịch vụ của Liên bang Nga đạt 685,6 tỉ USD, cán cân trị giá xuất nhập khẩu là +76,4 tỉ USD. Hãy cho biết trị giá xuất khẩu của Liên bang Nga năm 2020 là bao nhiêu tỉ USD? (làm tròn kết quả đến hàng đơn vị).',
    answer: 381,
    displayAnswer: '381',
    tolerance: 0.5,
    unit: 'tỉ USD',
    roundingRule: 'đến hàng đơn vị',
    formulaHint: 'Cán cân dương (+) → Trị giá XK = (Tổng trị giá XNK + Cán cân XNK) / 2',
    solutionSteps: [
      'Do cán cân dương (+76,4 tỉ USD), áp dụng công thức: Trị giá XK = (Tổng XNK + Cán cân XNK) / 2.',
      'Thay số: (685,6 + 76,4) / 2 = 762,0 / 2 = 381 (tỉ USD).',
    ],
  },
];

// Kết hợp 12 bài đề cương 2026-2027 + 6 bài 10 công thức mở rộng + 12 bài luyện tập chuẩn ma trận = 30 bài tập
export const CALC_EXERCISES = [...EXTRA_BANK_EXERCISES, ...FORMULA_SHEET_EXERCISES, ...BASE_CALC_EXERCISES];
