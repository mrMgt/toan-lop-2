/**
 * curriculum.js — Ngân hàng câu hỏi & Trình sinh toán động Lớp 2 (GDPT 2018)
 * Gồm 8 chủ đề trọng tâm, 4 mức độ (easy / medium / hard / expert),
 * 5 kiểu tương tác (choice, input, compare, order, truefalse),
 * minh họa SVG trực quan, gợi ý từng bước và giải thích chi tiết.
 */
(function (global) {
  'use strict';

  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const DIFF_LABELS = {
    easy: '🌱 Cơ bản',
    medium: '🚀 Nâng cao',
    hard: '👑 Siêu sao',
    expert: '🧠 Thiên tài'
  };
  const DIFFICULTY_ORDER = Object.keys(DIFF_LABELS);

  function getTowerDifficulty(startDifficulty, floorNumber) {
    const startIndex = Math.max(0, DIFFICULTY_ORDER.indexOf(startDifficulty));
    const floor = Math.max(1, Number(floorNumber) || 1);
    const ramp = Math.floor((floor - 1) / 2);
    return DIFFICULTY_ORDER[Math.min(startIndex + ramp, DIFFICULTY_ORDER.length - 1)];
  }

  const TOPICS = [
    {
      id: 'add-sub-100',
      name: 'Cộng, Trừ Phạm Vi 100',
      icon: '➕',
      color: '#dbeafe',
      desc: 'Tính nhẩm, đặt tính có nhớ, tìm x, điền chữ số ẩn và so sánh.'
    },
    {
      id: 'numbers-1000',
      name: 'Số Phạm Vi 1000',
      icon: '🔢',
      color: '#ede9fe',
      desc: 'Cấu tạo số, lập số từ thẻ, sắp xếp và quy luật dãy số.'
    },
    {
      id: 'add-sub-1000',
      name: 'Cộng, Trừ Phạm Vi 1000',
      icon: '🧮',
      color: '#d1fae5',
      desc: 'Cộng trừ 3 chữ số có nhớ, tính nhanh, tìm x và biểu thức.'
    },
    {
      id: 'mul-div-2-5',
      name: 'Bảng Nhân & Chia',
      icon: '✖️',
      color: '#ffedd5',
      desc: 'Bảng nhân chia 2–5, biểu thức hỗn hợp và mở rộng tư duy.'
    },
    {
      id: 'word-problems',
      name: 'Toán Đố Thông Minh',
      icon: '📖',
      color: '#fce7f3',
      desc: 'Toán 2 bước, xếp hàng, tính tuổi, trồng cây và logic.'
    },
    {
      id: 'time-calendar',
      name: 'Xem Đồng Hồ & Lịch',
      icon: '🕒',
      color: '#fef9c3',
      desc: 'Đọc giờ từng 5 phút, đổi giờ 24h, lịch tháng và khoảng thời gian.'
    },
    {
      id: 'geometry-measure',
      name: 'Hình Học & Đo Lường',
      icon: '📐',
      color: '#dcfce7',
      desc: 'Đếm hình lồng nhau, hình khối 3D, chu vi và đổi đơn vị đo.'
    },
    {
      id: 'money-stats',
      name: 'Tiền Việt & Biểu Đồ',
      icon: '💰',
      color: '#fee2e2',
      desc: 'Đi siêu thị tính tiền, biểu đồ tranh có tỉ lệ và bảng số liệu.'
    }
  ];

  const BADGES = [
    { id: 'first-step', emoji: '🌟', name: 'Khởi Đầu Tỏa Sáng', desc: 'Trả lời đúng câu hỏi đầu tiên' },
    { id: 'daily-hero', emoji: '🎯', name: 'Học Sinh Chăm Chỉ', desc: 'Hoàn thành Nhiệm Vụ Hôm Nay (10 câu đúng)' },
    { id: 'combo-master', emoji: '🔥', name: 'Siêu Combo x5', desc: 'Đạt chuỗi 5 câu trả lời đúng liên tiếp' },
    { id: 'monster-slayer', emoji: '🐉', name: 'Dũng Sĩ Diệt Quái', desc: 'Chiến thắng trong Đấu Trường Quái Vật' },
    { id: 'battle-champion', emoji: '⚔️', name: 'Chinh Phục 8 Ải', desc: 'Đánh bại Đại Boss Ải 8 ở Đấu Trường' },
    { id: 'speed-flash', emoji: '⚡', name: 'Tia Chớp Nhẩm Nhanh', desc: 'Đạt từ 80 điểm trở lên ở Thử Thách 60 Giây' },
    { id: 'tower-conqueror', emoji: '🗼', name: 'Vua Đỉnh Tháp', desc: 'Vượt qua tất cả 10 tầng Leo Tháp Trí Tuệ' },
    { id: 'genius-solver', emoji: '🧠', name: 'Bộ Óc Thiên Tài', desc: 'Trả lời đúng 15 câu ở mức Thiên Tài' },
    { id: 'star-collector', emoji: '💎', name: 'Kho Báu Ngôi Sao', desc: 'Tích lũy được tổng cộng 200 ngôi sao' },
    { id: 'all-rounder', emoji: '🗺️', name: 'Nhà Thám Hiểm 8 Vùng', desc: 'Luyện tập qua cả 8 chủ đề Toán lớp 2' },
    { id: 'shop-collector', emoji: '🛍️', name: 'Nhà Sưu Tầm Nhí', desc: 'Mở khóa vật phẩm đầu tiên trong Cửa Hàng' },
    { id: 'math-crown', emoji: '👑', name: 'Vua Toán Học Nhí', desc: 'Đạt Cấp độ 5 trong Vương Quốc Toán 2' },
    { id: 'micro-hero', emoji: '🌱', name: 'Bước Nhỏ Mỗi Ngày', desc: 'Hoàn thành một Buổi Học Nhỏ 5 phút' },
    { id: 'steady-3', emoji: '📆', name: 'Kiên Trì 3 Ngày', desc: 'Học ít nhất 3 ngày trong 7 ngày gần nhất' },
    { id: 'bounce-back', emoji: '💪', name: 'Sai Rồi Thử Lại', desc: 'Làm đúng ngay sau một câu sai, 5 lần' },
    { id: 'brave-heart', emoji: '🦸', name: 'Dũng Cảm Thử Thách', desc: 'Trả lời đúng 5 câu khó hơn mức đang chọn' }
  ];

  const MONSTERS = [
    { stage: 1, name: 'Quái Vật Nhí Nhố', avatar: '👾', hp: 100, land: 'Rừng Phép Cộng', diff: 'easy' },
    { stage: 2, name: 'Yêu Tinh Mê Cung', avatar: '👹', hp: 120, land: 'Hang Động Số Học', diff: 'easy' },
    { stage: 3, name: 'Rồng Lửa Bảng Nhân', avatar: '🐲', hp: 140, land: 'Đỉnh Núi Phép Nhân', diff: 'medium' },
    { stage: 4, name: 'Phù Thủy Thời Gian', avatar: '🧙', hp: 160, land: 'Tháp Đồng Hồ Cổ', diff: 'medium' },
    { stage: 5, name: 'Hiệp Sĩ Hình Học', avatar: '🛡️', hp: 180, land: 'Thành Trì Góc Vuông', diff: 'hard' },
    { stage: 6, name: 'Thủy Quái Biểu Đồ', avatar: '🐙', hp: 200, land: 'Vịnh Ngân Lượng', diff: 'hard' },
    { stage: 7, name: 'Phượng Hoàng Lửa', avatar: '🦅', hp: 220, land: 'Thung Lũng Tư Duy', diff: 'expert' },
    { stage: 8, name: 'Đại Boss Siêu Toán', avatar: '🤖', hp: 250, land: 'Lâu Đài Tri Thức', diff: 'expert' }
  ];

  const SHOP_HEROES = [
    { id: '🦁', name: 'Sư Tử Dũng Cảm', price: 0 },
    { id: '🦉', name: 'Cú Mèo Thông Thái', price: 0 },
    { id: '🐰', name: 'Thỏ Nhanh Nhẹn', price: 0 },
    { id: '🐲', name: 'Rồng Nhỏ Siêu Phàm', price: 0 },
    { id: '🦊', name: 'Cáo Tinh Anh', price: 40 },
    { id: '🐼', name: 'Gấu Trúc Thông Minh', price: 60 },
    { id: '🦄', name: 'Kỳ Lân Phép Thuật', price: 90 },
    { id: '🦖', name: 'Khủng Long Toán Học', price: 120 },
    { id: '🚀', name: 'Phi Hành Gia Nhí', price: 150 },
    { id: '👑', name: 'Sư Tử Hoàng Gia', price: 220 }
  ];

  const SHOP_THEMES = [
    { id: 'sunny', name: 'Bầu Trời Mùa Xuân', icon: '☀️', price: 0 },
    { id: 'forest', name: 'Rừng Xanh Cổ Tích', icon: '🌿', price: 50 },
    { id: 'ocean', name: 'Đại Dương Mát Lành', icon: '🌊', price: 80 },
    { id: 'space', name: 'Vũ Trụ Sao Băng', icon: '🌌', price: 120 }
  ];

  const HERO_NAMES = SHOP_HEROES.reduce((acc, h) => {
    acc[h.id] = h.name;
    return acc;
  }, {});

  /* -------------------- HELPERS MINH HỌA & SINH ĐÁP ÁN -------------------- */

  function buildNumericChoices(correct, spreadList) {
    const set = new Set([correct]);
    const candidates = shuffle(spreadList || [-10, -2, -1, 1, 2, 10, -5, 5, 3, -3, 11, -11, 20, -20]);
    for (const delta of candidates) {
      if (set.size >= 4) break;
      const val = correct + delta;
      if (val >= 0 && !set.has(val)) {
        set.add(val);
      }
    }
    let fallback = 1;
    while (set.size < 4) {
      if (!set.has(correct + fallback)) set.add(correct + fallback);
      else if (correct - fallback >= 0 && !set.has(correct - fallback)) set.add(correct - fallback);
      fallback++;
    }
    return shuffle(Array.from(set).map(String));
  }

  function buildVndChoices(correct) {
    const set = new Set([correct]);
    const deltas = shuffle([-10000, -5000, -2000, -1000, 1000, 2000, 3000, 5000, 10000, 15000]);
    for (const d of deltas) {
      if (set.size >= 4) break;
      const val = correct + d;
      if (val > 0 && !set.has(val)) set.add(val);
    }
    let step = 1000;
    while (set.size < 4) {
      if (!set.has(correct + step)) set.add(correct + step);
      step += 1000;
    }
    return shuffle(Array.from(set).map(formatVnd));
  }

  function renderVerticalMath(topNum, op, bottomNum, resultStr = '?') {
    return `
      <div class="vertical-math" aria-label="Phép tính đặt dọc ${topNum} ${op} ${bottomNum}">
        <span></span><span>${topNum}</span>
        <span class="vertical-op">${op}</span><span>${bottomNum}</span>
        <div class="vertical-line"></div>
        <span></span><span class="vertical-q">${resultStr}</span>
      </div>
    `;
  }

  function renderMaskedVerticalMath(topStr, op, bottomStr, resultStr) {
    const highlight = (s) =>
      String(s).replace(/\?/g, '<span class="masked-digit">?</span>');
    return `
      <div class="vertical-math" aria-label="Phép tính tìm chữ số ẩn">
        <span></span><span>${highlight(topStr)}</span>
        <span class="vertical-op">${op}</span><span>${highlight(bottomStr)}</span>
        <div class="vertical-line"></div>
        <span></span><span>${highlight(resultStr)}</span>
      </div>
    `;
  }

  function renderTenBlocksHint(n) {
    if (n <= 0 || n > 100) return '';
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    let html = '<div class="hint-blocks">';
    for (let i = 0; i < tens; i++) {
      html += '<span class="block-ten">10</span>';
    }
    for (let i = 0; i < ones; i++) {
      html += '<span class="block-one">1</span>';
    }
    html += '</div>';
    return html;
  }

  function renderClockSvg(hour, minute) {
    const hAngle = ((hour % 12) + minute / 60) * 30;
    const mAngle = minute * 6;
    let marks = '';
    for (let i = 0; i < 60; i++) {
      const rad = (i * 6 - 90) * (Math.PI / 180);
      const isMajor = i % 5 === 0;
      const r1 = isMajor ? 80 : 84;
      const r2 = 88;
      const x1 = 100 + Math.cos(rad) * r1;
      const y1 = 100 + Math.sin(rad) * r1;
      const x2 = 100 + Math.cos(rad) * r2;
      const y2 = 100 + Math.sin(rad) * r2;
      marks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${isMajor ? '#475569' : '#cbd5e1'}" stroke-width="${isMajor ? 2.5 : 1.2}" />`;
    }
    for (let i = 1; i <= 12; i++) {
      const rad = (i * 30 - 90) * (Math.PI / 180);
      const tx = 100 + Math.cos(rad) * 66;
      const ty = 100 + Math.sin(rad) * 66 + 5;
      marks += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="#1e293b">${i}</text>`;
    }
    return `
      <svg width="200" height="200" viewBox="0 0 200 200" aria-label="Đồng hồ chỉ ${hour} giờ ${minute} phút">
        <circle cx="100" cy="100" r="93" fill="#ffffff" stroke="#3b82f6" stroke-width="6" />
        <circle cx="100" cy="100" r="88" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5" />
        ${marks}
        <g transform="rotate(${hAngle}, 100, 100)">
          <line x1="100" y1="105" x2="100" y2="54" stroke="#1e293b" stroke-width="6" stroke-linecap="round" />
        </g>
        <g transform="rotate(${mAngle}, 100, 100)">
          <line x1="100" y1="107" x2="100" y2="32" stroke="#ef4444" stroke-width="4" stroke-linecap="round" />
        </g>
        <circle cx="100" cy="100" r="6" fill="#2563eb" />
      </svg>
      <small style="color:#64748b;font-weight:700;">Kim ngắn (đen): chỉ giờ • Kim dài (đỏ): chỉ phút</small>
    `;
  }

  function renderCalendarTable(monthNum, startCol, totalDays, highlightDay) {
    // startCol: 0 = Thứ 2 .. 6 = Chủ Nhật
    const headers = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    let cells = [];
    for (let i = 0; i < startCol; i++) cells.push('');
    for (let d = 1; d <= totalDays; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push('');

    let rowsHtml = '';
    for (let r = 0; r < cells.length; r += 7) {
      rowsHtml += '<tr>';
      for (let c = 0; c < 7; c++) {
        const val = cells[r + c];
        const isHi = val && val === highlightDay;
        const isSun = c === 6;
        rowsHtml += `<td class="${isHi ? 'cal-hi' : ''} ${isSun ? 'cal-sun' : ''}">${val || ''}</td>`;
      }
      rowsHtml += '</tr>';
    }
    return `
      <div class="mini-calendar">
        <div class="cal-title">📅 Lịch Tháng ${monthNum}</div>
        <table class="cal-table" aria-label="Lịch tháng ${monthNum}">
          <thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderPolylineSvg(a, b, c) {
    return `
      <svg width="280" height="130" viewBox="0 0 280 130" aria-label="Đường gấp khúc 3 đoạn">
        <polyline points="25,95 100,30 185,90 255,35" fill="none" stroke="#2563eb" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="25" cy="95" r="5" fill="#dc2626"/>
        <circle cx="100" cy="30" r="5" fill="#dc2626"/>
        <circle cx="185" cy="90" r="5" fill="#dc2626"/>
        <circle cx="255" cy="35" r="5" fill="#dc2626"/>
        <text x="45" y="52" font-size="14" font-weight="800" fill="#0f172a">${a} cm</text>
        <text x="140" y="50" font-size="14" font-weight="800" fill="#0f172a">${b} cm</text>
        <text x="220" y="82" font-size="14" font-weight="800" fill="#0f172a">${c} cm</text>
      </svg>
    `;
  }

  function renderTriangleSvg(a, b, c) {
    return `
      <svg width="220" height="150" viewBox="0 0 220 150" aria-label="Hình tam giác">
        <polygon points="110,20 35,125 185,125" fill="#dcfce7" stroke="#16a34a" stroke-width="4" stroke-linejoin="round"/>
        <text x="45" y="70" font-size="14" font-weight="800" fill="#14532d">${a} cm</text>
        <text x="150" y="70" font-size="14" font-weight="800" fill="#14532d">${b} cm</text>
        <text x="95" y="143" font-size="14" font-weight="800" fill="#14532d">${c} cm</text>
      </svg>
    `;
  }

  function renderQuadSvg(a, b, c, d) {
    return `
      <svg width="240" height="150" viewBox="0 0 240 150" aria-label="Hình tứ giác">
        <polygon points="55,25 185,30 205,120 35,115" fill="#e0f2fe" stroke="#0284c7" stroke-width="4" stroke-linejoin="round"/>
        <text x="108" y="20" font-size="14" font-weight="800" fill="#0c4a6e">${a} cm</text>
        <text x="200" y="80" font-size="14" font-weight="800" fill="#0c4a6e">${b} cm</text>
        <text x="108" y="138" font-size="14" font-weight="800" fill="#0c4a6e">${c} cm</text>
        <text x="4" y="75" font-size="14" font-weight="800" fill="#0c4a6e">${d} cm</text>
      </svg>
    `;
  }

  function formatVnd(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  }

  const BILL_STYLES = {
    1000: 'background:#fef3c7;color:#92400e;',
    2000: 'background:#e2e8f0;color:#1e293b;',
    5000: 'background:#dbeafe;color:#1e40af;',
    10000: 'background:#fef08a;color:#854d0e;',
    20000: 'background:#cffafe;color:#155e75;',
    50000: 'background:#fce7f3;color:#9d174d;',
    100000: 'background:#dcfce7;color:#166534;'
  };

  function renderNumberLineSvg(start, step1, step2, isAdd = true, showAnswer = false) {
    const mid = isAdd ? start + step1 : start - step1;
    const end = isAdd ? mid + step2 : mid - step2;
    const op = isAdd ? '+' : '-';
    const pts = isAdd ? [start, mid, end] : [end, mid, start];
    const xPos = isAdd ? [45, 160, 275] : [275, 160, 45];
    const midLabel = isAdd ? `${op}${step1}` : `${op}${step1}`;
    const endLabel = isAdd ? `${op}${step2}` : `${op}${step2}`;
    return `
      <svg width="320" height="115" viewBox="0 0 320 115" aria-label="Tia số nhảy cóc">
        <line x1="20" y1="82" x2="300" y2="82" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>
        <polygon points="300,82 290,76 290,88" fill="#334155"/>
        <path d="M ${xPos[0]},76 Q ${(xPos[0] + xPos[1]) / 2},24 ${xPos[1]},74" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="5,4"/>
        <path d="M ${xPos[1]},76 Q ${(xPos[1] + xPos[2]) / 2},24 ${xPos[2]},74" fill="none" stroke="#ec4899" stroke-width="3" stroke-dasharray="5,4"/>
        <text x="${(xPos[0] + xPos[1]) / 2}" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="#1d4ed8">${midLabel}</text>
        <text x="${(xPos[1] + xPos[2]) / 2}" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="#be185d">${endLabel}</text>
        <circle cx="${xPos[0]}" cy="82" r="5" fill="#0f172a"/>
        <circle cx="${xPos[1]}" cy="82" r="5" fill="#2563eb"/>
        <circle cx="${xPos[2]}" cy="82" r="6" fill="#dc2626"/>
        <text x="${xPos[0]}" y="104" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">${start}</text>
        <text x="${xPos[1]}" y="104" text-anchor="middle" font-size="14" font-weight="800" fill="#1d4ed8">${mid}</text>
        <text x="${xPos[2]}" y="104" text-anchor="middle" font-size="15" font-weight="900" fill="#dc2626">${showAnswer ? end : '?'}</text>
        <text x="160" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">🐸 Chú ếch nhảy trên tia số (${pts[0]} → ${pts[2]})</text>
      </svg>
    `;
  }

  function renderNumberPyramidSvg(vals, missingKey) {
    // vals: { top, midL, midR, botL, botM, botR }
    const cell = (key, x, y, fill) => {
      const isMissing = key === missingKey;
      const text = isMissing ? '?' : vals[key];
      return `
        <rect x="${x}" y="${y}" width="66" height="36" rx="8" fill="${isMissing ? '#fef3c7' : fill}" stroke="${isMissing ? '#d97706' : '#3b82f6'}" stroke-width="${isMissing ? 3 : 2}"/>
        <text x="${x + 33}" y="${y + 23}" text-anchor="middle" font-size="15" font-weight="900" fill="${isMissing ? '#b45309' : '#0f172a'}">${text}</text>
      `;
    };
    return `
      <svg width="260" height="145" viewBox="0 0 260 145" aria-label="Tháp số 3 tầng">
        ${cell('top', 97, 10, '#dbeafe')}
        ${cell('midL', 62, 52, '#e0f2fe')}
        ${cell('midR', 132, 52, '#e0f2fe')}
        ${cell('botL', 27, 94, '#f1f5f9')}
        ${cell('botM', 97, 94, '#f1f5f9')}
        ${cell('botR', 167, 94, '#f1f5f9')}
        <text x="130" y="141" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">Quy luật: Ô trên = Tổng 2 ô liền dưới</text>
      </svg>
    `;
  }

  function renderMachineSvg(inputStr, op1, op2, outputStr) {
    return `
      <div class="math-machine" aria-label="Cỗ máy biến đổi số">
        <span class="machine-node ${inputStr === '?' ? 'mystery' : ''}">${inputStr}</span>
        <span class="machine-arrow">→</span>
        <span class="machine-gear">${op1}</span>
        <span class="machine-arrow">→</span>
        <span class="machine-gear">${op2}</span>
        <span class="machine-arrow">→</span>
        <span class="machine-node ${outputStr === '?' ? 'mystery' : ''}">${outputStr}</span>
      </div>
    `;
  }

  function renderBalanceScaleSvg(leftLabel, rightLabel) {
    return `
      <svg width="280" height="135" viewBox="0 0 280 135" aria-label="Cân thăng bằng">
        <polygon points="122,122 158,122 140,86" fill="#64748b"/>
        <line x1="50" y1="62" x2="230" y2="62" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
        <circle cx="140" cy="62" r="6" fill="#f59e0b"/>
        <line x1="65" y1="62" x2="65" y2="88" stroke="#94a3b8" stroke-width="2.5"/>
        <line x1="215" y1="62" x2="215" y2="88" stroke="#94a3b8" stroke-width="2.5"/>
        <rect x="12" y="16" width="106" height="40" rx="10" fill="#eff6ff" stroke="#3b82f6" stroke-width="2.5"/>
        <text x="65" y="41" text-anchor="middle" font-size="14" font-weight="800" fill="#1e3a8a">${leftLabel}</text>
        <rect x="162" y="16" width="106" height="40" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
        <text x="215" y="41" text-anchor="middle" font-size="14" font-weight="800" fill="#92400e">${rightLabel}</text>
        <path d="M25,88 Q65,102 105,88 Z" fill="#cbd5e1"/>
        <path d="M175,88 Q215,102 255,88 Z" fill="#cbd5e1"/>
        <text x="140" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">Hai đĩa cân đang thăng bằng (=)</text>
      </svg>
    `;
  }

  function renderRulerSvg(startCm, endCm, maxCm = 14) {
    const padX = 18;
    const stepPx = 20;
    const width = padX * 2 + maxCm * stepPx;
    let ticks = '';
    for (let i = 0; i <= maxCm; i++) {
      const x = padX + i * stepPx;
      ticks += `<line x1="${x}" y1="62" x2="${x}" y2="78" stroke="#1e293b" stroke-width="2"/>`;
      ticks += `<text x="${x}" y="94" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${i}</text>`;
      if (i < maxCm) {
        ticks += `<line x1="${x + stepPx / 2}" y1="62" x2="${x + stepPx / 2}" y2="71" stroke="#64748b" stroke-width="1.2"/>`;
      }
    }
    const objX1 = padX + startCm * stepPx;
    const objX2 = padX + endCm * stepPx;
    return `
      <svg width="${width}" height="106" viewBox="0 0 ${width} 106" style="max-width:100%;height:auto;" aria-label="Thước kẻ đo độ dài">
        <rect x="${objX1}" y="22" width="${objX2 - objX1 - 12}" height="20" rx="3" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
        <polygon points="${objX2 - 12},22 ${objX2},32 ${objX2 - 12},42" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
        <line x1="${objX1}" y1="42" x2="${objX1}" y2="62" stroke="#dc2626" stroke-width="2" stroke-dasharray="3,3"/>
        <line x1="${objX2}" y1="32" x2="${objX2}" y2="62" stroke="#dc2626" stroke-width="2" stroke-dasharray="3,3"/>
        <rect x="8" y="62" width="${width - 16}" height="38" rx="6" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/>
        ${ticks}
        <text x="${width - 16}" y="76" text-anchor="end" font-size="10" font-weight="800" fill="#92400e">cm</text>
      </svg>
    `;
  }

  function renderLineSegmentsSvg(labels) {
    const startX = 35;
    const gap = labels.length === 3 ? 105 : 72;
    const endX = startX + (labels.length - 1) * gap;
    const width = endX + 35;
    const dots = labels
      .map((lbl, idx) => {
        const cx = startX + idx * gap;
        return `
          <circle cx="${cx}" cy="46" r="6" fill="#dc2626"/>
          <text x="${cx}" y="28" text-anchor="middle" font-size="15" font-weight="900" fill="#1e3a8a">${lbl}</text>
        `;
      })
      .join('');
    return `
      <svg width="${width}" height="74" viewBox="0 0 ${width} 74" aria-label="Các điểm trên đoạn thẳng">
        <line x1="${startX}" y1="46" x2="${endX}" y2="46" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>
        ${dots}
      </svg>
    `;
  }

  /* -------------------- 1. CỘNG TRỪ PHẠM VI 100 -------------------- */

  function genAddSub100(diff, forceChoice) {
    if (diff === 'easy') {
      const templates = [
        () => {
          const a = randInt(11, 59);
          const b = randInt(10, 99 - a);
          const ans = a + b;
          const useInput = !forceChoice && Math.random() < 0.45;
          return {
            prompt: `Tính kết quả phép cộng: ${a} + ${b} = ?`,
            visualHtml: renderVerticalMath(a, '+', b),
            type: useInput ? 'input' : 'choice',
            choices: useInput ? [] : buildNumericChoices(ans),
            answer: String(ans),
            explain: `${a} + ${b} = ${ans}. Cộng hàng đơn vị trước rồi cộng hàng chục nhé!`,
            hintHtml: `Bước 1: Cộng hàng đơn vị: ${a % 10} + ${b % 10}.<br>Bước 2: Cộng hàng chục: ${Math.floor(a / 10)} + ${Math.floor(b / 10)}.` + renderTenBlocksHint(a)
          };
        },
        () => {
          const a = randInt(35, 98);
          const b = randInt(11, a - 5);
          const ans = a - b;
          const useInput = !forceChoice && Math.random() < 0.45;
          return {
            prompt: `Tính kết quả phép trừ: ${a} - ${b} = ?`,
            visualHtml: renderVerticalMath(a, '-', b),
            type: useInput ? 'input' : 'choice',
            choices: useInput ? [] : buildNumericChoices(ans),
            answer: String(ans),
            explain: `${a} - ${b} = ${ans}.`,
            hintHtml: `Đặt tính thẳng cột hàng đơn vị và hàng chục, trừ từ phải sang trái.`
          };
        },
        () => {
          // Cộng qua 10 nhẩm nhanh (8 + 5, 9 + 7...)
          const a = randInt(6, 9);
          const b = randInt(11 - a, 9);
          const ans = a + b;
          return {
            prompt: `Tính nhẩm qua 10:  ${a} + ${b} = ?`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.4 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-2, -1, 1, 2, 3, -3]),
            answer: String(ans),
            explain: `Tách ${b} = ${10 - a} + ${b - (10 - a)}. Ta có ${a} + ${10 - a} = 10, thêm ${b - (10 - a)} được ${ans}.`,
            hintHtml: `Mẹo tách số cho tròn 10: ${a} cần thêm <strong>${10 - a}</strong> để thành 10!`
          };
        },
        () => {
          // Chú ếch nhảy trên tia số
          const start = randInt(12, 38);
          const step1 = pick([10, 20]);
          const step2 = randInt(3, 9);
          const ans = start + step1 + step2;
          return {
            prompt: `Quan sát chú ếch nhảy trên tia số và tìm số ở vị trí dấu ?`,
            visualHtml: renderNumberLineSvg(start, step1, step2, true),
            type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-10, 10, -1, 1, -2, 2]),
            answer: String(ans),
            explain: `Từ ${start} nhảy thêm ${step1} được ${start + step1}, nhảy tiếp ${step2} được ${ans}.`,
            hintHtml: `Lấy số ở giữa (${start + step1}) cộng thêm ${step2}!`
          };
        },
        () => {
          // Đúng / Sai nhẩm qua 10
          const a = randInt(7, 9), b = randInt(4, 9);
          const real = a + b;
          const isTrue = Math.random() < 0.5;
          const shown = isTrue ? real : real + pick([-2, -1, 1, 2]);
          return {
            prompt: `Kiểm tra phép tính nhẩm: ${a} + ${b} = ${shown}. ĐÚNG hay SAI?`,
            visualHtml: '',
            type: 'truefalse',
            choices: ['Đúng', 'Sai'],
            answer: isTrue ? 'Đúng' : 'Sai',
            explain: `${a} + ${b} = ${real}, nên ghi ${shown} là ${isTrue ? 'Đúng' : 'Sai'}.`,
            hintHtml: `Thử tách ${b} để cộng cho tròn 10 với ${a} nhé!`
          };
        }
      ];
      return pick(templates)();
    }

    if (diff === 'medium') {
      const templates = [
        () => {
          const u1 = randInt(4, 9);
          const u2 = randInt(10 - u1, 9);
          const t1 = randInt(1, 5);
          const t2 = randInt(1, 8 - t1);
          const a = t1 * 10 + u1;
          const b = t2 * 10 + u2;
          const ans = a + b;
          return {
            prompt: `Đặt tính rồi tính (phép cộng có nhớ): ${a} + ${b} = ?`,
            visualHtml: renderVerticalMath(a, '+', b),
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-10, 10, -1, 1, -2, 2, 11, -9]),
            answer: String(ans),
            explain: `${u1} + ${u2} = ${u1 + u2} (viết ${(u1 + u2) % 10} nhớ 1). ${t1} + ${t2} + 1 = ${t1 + t2 + 1}. Vậy ${a} + ${b} = ${ans}.`,
            hintHtml: `Hàng đơn vị: ${u1} + ${u2} = ${u1 + u2}, viết ${(u1 + u2) % 10} <strong>nhớ 1</strong> sang hàng chục!`
          };
        },
        () => {
          const u1 = randInt(0, 6);
          const u2 = randInt(u1 + 1, 9);
          const t2 = randInt(1, 5);
          const t1 = randInt(t2 + 2, 9);
          const a = t1 * 10 + u1;
          const b = t2 * 10 + u2;
          const ans = a - b;
          return {
            prompt: `Thực hiện phép trừ có nhớ: ${a} - ${b} = ?`,
            visualHtml: renderVerticalMath(a, '-', b),
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-10, 10, -1, 1, 9, -9]),
            answer: String(ans),
            explain: `${u1} không trừ được ${u2}, lấy ${10 + u1} - ${u2} = ${10 + u1 - u2}, viết ${10 + u1 - u2} nhớ 1. ${t1} - ${t2} - 1 = ${t1 - t2 - 1}. Kết quả là ${ans}.`,
            hintHtml: `Vì ${u1} &lt; ${u2}, ta mượn 1 chục thành ${10 + u1} - ${u2} = ${10 + u1 - u2}, rồi trả 1 vào hàng chục của số trừ.`
          };
        },
        () => {
          // Điền dấu <, =, >
          const a = randInt(25, 58);
          const b = randInt(12, 39);
          const left = a + b;
          const delta = pick([0, -3, -1, 1, 4, -5]);
          const right = left + delta;
          const ans = left > right ? '>' : left < right ? '<' : '=';
          return {
            prompt: `Điền dấu thích hợp (<, =, >) vào ô trống:`,
            visualHtml: `<div class="compare-expr"><span>${a} + ${b}</span> <span class="compare-blank">?</span> <span>${right}</span></div>`,
            type: 'compare',
            choices: ['<', '=', '>'],
            answer: ans,
            explain: `Vế trái: ${a} + ${b} = ${left}. So sánh ${left} và ${right} ta được dấu "${ans}".`,
            hintHtml: `Tính kết quả của ${a} + ${b} trước, rồi so sánh với ${right}!`
          };
        },
        () => {
          // Tháp số 3 tầng
          const botL = randInt(8, 22), botM = randInt(7, 20), botR = randInt(8, 22);
          const midL = botL + botM, midR = botM + botR, top = midL + midR;
          const missing = pick(['top', 'midR', 'botL']);
          const ans = { top, midR, botL }[missing];
          return {
            prompt: `Giải Tháp Số bí ẩn! Tìm số thích hợp thay cho dấu ?`,
            visualHtml: renderNumberPyramidSvg({ top, midL, midR, botL, botM, botR }, missing),
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-10, 10, -2, 2, -1, 1]),
            answer: String(ans),
            explain: missing === 'top'
              ? `Ô đỉnh bằng tổng 2 ô tầng giữa: ${midL} + ${midR} = ${top}.`
              : missing === 'midR'
                ? `Ô giữa bên phải bằng tổng 2 ô dưới nó: ${botM} + ${botR} = ${midR}.`
                : `Vì ${botL} + ${botM} = ${midL} nên ô cần tìm là ${midL} - ${botM} = ${botL}.`,
            hintHtml: `Mỗi ô ở tầng trên bằng tổng 2 ô đỡ ngay bên dưới nó!`
          };
        },
        () => {
          // Bắt lỗi Robot quên nhớ 1
          const u1 = randInt(5, 9), u2 = randInt(10 - u1, 9);
          const t1 = randInt(2, 5), t2 = randInt(1, 8 - t1);
          const a = t1 * 10 + u1, b = t2 * 10 + u2;
          const real = a + b;
          const forgotCarry = (t1 + t2) * 10 + ((u1 + u2) % 10);
          return {
            prompt: `Bạn Robot đặt tính bên dưới. Theo bé, bạn Robot làm ĐÚNG hay SAI?`,
            visualHtml: renderVerticalMath(a, '+', b, forgotCarry),
            type: 'truefalse',
            choices: ['Đúng', 'Sai'],
            answer: 'Sai',
            explain: `Bạn Robot làm SAI vì ${u1} + ${u2} = ${u1 + u2} (phải nhớ 1 sang hàng chục), kết quả đúng là ${real}.`,
            hintHtml: `Kiểm tra xem ${u1} + ${u2} có lớn hơn hoặc bằng 10 không — Robot có quên "nhớ 1" không nhé!`
          };
        }
      ];
      return pick(templates)();
    }

    if (diff === 'hard') {
      const templates = [
        () => {
          const x = randInt(15, 58);
          const b = randInt(14, 95 - x);
          const sum = x + b;
          return {
            prompt: `Tìm số thích hợp điền vào ô trống:  ? + ${b} = ${sum}`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(x),
            answer: String(x),
            explain: `Muốn tìm số hạng chưa biết, ta lấy tổng trừ đi số hạng kia: ${sum} - ${b} = ${x}.`,
            hintHtml: `Số cần tìm = Tổng (${sum}) - Số đã biết (${b}).`
          };
        },
        () => {
          // Tìm số bị trừ hoặc số trừ: ? - b = c hoặc a - ? = c
          const isFindMinuend = Math.random() < 0.5;
          const b = randInt(15, 38);
          const c = randInt(18, 55);
          const a = b + c;
          if (isFindMinuend) {
            return {
              prompt: `Tìm số bị trừ:  ? - ${b} = ${c}`,
              visualHtml: '',
              type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
              choices: buildNumericChoices(a),
              answer: String(a),
              explain: `Muốn tìm số bị trừ, ta lấy hiệu cộng với số trừ: ${c} + ${b} = ${a}.`,
              hintHtml: `Số đứng trước dấu trừ là số lớn nhất → lấy ${c} + ${b}.`
            };
          }
          return {
            prompt: `Tìm số trừ:  ${a} - ? = ${c}`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(b),
            answer: String(b),
            explain: `Muốn tìm số trừ, ta lấy số bị trừ trừ đi hiệu: ${a} - ${c} = ${b}.`,
            hintHtml: `Số cần tìm = ${a} - ${c}.`
          };
        },
        () => {
          const a = randInt(25, 55);
          const b = randInt(15, 35);
          const c = randInt(10, a + b - 8);
          const ans = a + b - c;
          return {
            prompt: `Tính giá trị biểu thức: ${a} + ${b} - ${c} = ?`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.55 ? 'input' : 'choice',
            choices: buildNumericChoices(ans),
            answer: String(ans),
            explain: `Tính từ trái sang phải: ${a} + ${b} = ${a + b}, sau đó ${a + b} - ${c} = ${ans}.`,
            hintHtml: `Làm từng bước từ trái sang phải:<br>1) ${a} + ${b} = ${a + b}<br>2) Trừ đi ${c}.`
          };
        },
        () => {
          // Đúng / Sai
          const a = randInt(28, 65);
          const b = randInt(16, 32);
          const real = a + b;
          const isTrue = Math.random() < 0.5;
          const shown = isTrue ? real : real + pick([-10, 10, -1, 1]);
          return {
            prompt: `Phép tính sau ĐÚNG hay SAI?  ${a} + ${b} = ${shown}`,
            visualHtml: renderVerticalMath(a, '+', b, shown),
            type: 'truefalse',
            choices: ['Đúng', 'Sai'],
            answer: isTrue ? 'Đúng' : 'Sai',
            explain: `Kết quả đúng là ${a} + ${b} = ${real}. Vậy phép tính ghi ${shown} là ${isTrue ? 'Đúng' : 'Sai'}.`,
            hintHtml: `Hãy thử đặt tính cộng hàng đơn vị (${a % 10} + ${b % 10}) xem có nhớ không nhé!`
          };
        },
        () => {
          // Cỗ máy biến đổi số 2 bước
          const start = randInt(18, 45);
          const add = randInt(12, 28);
          const sub = randInt(8, 19);
          const findInput = Math.random() < 0.45;
          const out = start + add - sub;
          const ans = findInput ? start : out;
          return {
            prompt: findInput
              ? `Cỗ máy số cho ra kết quả ${out}. Hỏi số ban đầu đưa vào máy (?) là bao nhiêu?`
              : `Đưa số ${start} vào cỗ máy biến đổi. Hỏi kết quả đi ra (?) là bao nhiêu?`,
            visualHtml: renderMachineSvg(findInput ? '?' : start, `+ ${add}`, `- ${sub}`, findInput ? out : '?'),
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-10, 10, -2, 2, -5, 5]),
            answer: String(ans),
            explain: findInput
              ? `Đi ngược từ cuối về đầu: ${out} + ${sub} = ${out + sub}, rồi ${out + sub} - ${add} = ${start}.`
              : `Tính từ trái sang phải: ${start} + ${add} = ${start + add}, rồi ${start + add} - ${sub} = ${out}.`,
            hintHtml: findInput
              ? `Mẹo đi ngược: đổi dấu "- ${sub}" thành "+ ${sub}", rồi "+ ${add}" thành "- ${add}"!`
              : `Thực hiện lần lượt từ trái sang phải qua từng bánh răng!`
          };
        }
      ];
      return pick(templates)();
    }

    // EXPERT: Thiên tài
    const templates = [
      () => {
        // Tìm chữ số ẩn trong phép cộng có nhớ
        const u1 = randInt(4, 9);
        const u2 = randInt(10 - u1, 9);
        const t1 = randInt(2, 5);
        const t2 = randInt(1, 8 - t1);
        const a = t1 * 10 + u1;
        const b = t2 * 10 + u2;
        const sum = a + b;
        return {
          prompt: `Tìm chữ số thích hợp thay cho dấu ? trong phép tính đặt dọc sau:`,
          visualHtml: renderMaskedVerticalMath(`${t1}?`, '+', `${t2}${u2}`, `${sum}`),
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(u1, [-2, -1, 1, 2, 3, -3]).filter((x) => Number(x) >= 0 && Number(x) <= 9).length >= 4
            ? shuffle(Array.from(new Set([u1, (u1 + 1) % 10, (u1 + 2) % 10, (u1 + 8) % 10])).map(String))
            : shuffle(['1', '3', '5', '7'].includes(String(u1)) ? ['1', '3', '5', '7'] : [String(u1), '1', '3', '5']),
          answer: String(u1),
          explain: `Xét hàng đơn vị: ? + ${u2} có tận cùng là ${sum % 10}. Vì ${u1} + ${u2} = ${u1 + u2} (nhớ 1 sang hàng chục thì ${t1} + ${t2} + 1 = ${Math.floor(sum / 10)}), nên ? = ${u1}.`,
          hintHtml: `Nhìn hàng đơn vị: Mấy cộng với ${u2} thì được số tận cùng là ${sum % 10}?`
        };
      },
      () => {
        // Tính nhanh ghép tròn chục: a + b + c với a + c = 50/60/70/80/90/100
        const tens = pick([40, 50, 60, 70, 80]);
        const u = randInt(2, 8);
        const t1 = randInt(1, tens / 10 - 1);
        const a = t1 * 10 + u;
        const c = tens - a;
        const b = randInt(13, 39);
        const ans = a + b + c;
        return {
          prompt: `Tính nhanh bằng cách thuận tiện:  ${a} + ${b} + ${c} = ?`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-10, 10, -2, 2, -5, 5]),
          answer: String(ans),
          explain: `Nhóm (${a} + ${c}) = ${tens} tròn chục, sau đó ${tens} + ${b} = ${ans}.`,
          hintHtml: `Mẹo hay: Hãy cộng <strong>${a} + ${c}</strong> trước để ra số tròn chục!`
        };
      },
      () => {
        // So sánh 2 biểu thức 2 bên
        const a1 = randInt(25, 55), b1 = randInt(14, 35);
        const left = a1 + b1;
        const c2 = randInt(60, 95);
        const delta = pick([0, -2, 2, -5, 5]);
        const d2 = c2 - (left + delta);
        const right = c2 - d2;
        const ans = left > right ? '>' : left < right ? '<' : '=';
        return {
          prompt: `Điền dấu (<, =, >) thích hợp giữa hai biểu thức:`,
          visualHtml: `<div class="compare-expr"><span>${a1} + ${b1}</span> <span class="compare-blank">?</span> <span>${c2} - ${d2}</span></div>`,
          type: 'compare',
          choices: ['<', '=', '>'],
          answer: ans,
          explain: `Vế trái = ${a1} + ${b1} = ${left}. Vế phải = ${c2} - ${d2} = ${right}. Vậy điền dấu "${ans}".`,
          hintHtml: `Tính từng vế riêng biệt rồi so sánh 2 kết quả nhé!`
        };
      },
      () => {
        // Cân hình biểu tượng (Cân thăng bằng SVG)
        const item = pick([
          { icon: '🍎', name: 'quả táo' },
          { icon: '🍊', name: 'quả cam' },
          { icon: '🎁', name: 'hộp quà' }
        ]);
        const val = randInt(4, 14);
        const weight = randInt(3, 12);
        const total = val * 2 + weight;
        return {
          prompt: `Cân đang thăng bằng! Biết 2 ${item.name} giống nhau. Hỏi 1 ${item.name} nặng bao nhiêu ki-lô-gam?`,
          visualHtml: renderBalanceScaleSvg(`${item.icon}${item.icon} + ${weight} kg`, `${total} kg`),
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(val, [-2, -1, 1, 2, 3, -3]),
          answer: String(val),
          unit: 'kg',
          explain: `2 ${item.name} nặng: ${total} - ${weight} = ${val * 2} kg. Vậy 1 ${item.name} nặng: ${val * 2} : 2 = ${val} kg.`,
          hintHtml: `Bước 1: Bỏ quả cân ${weight} kg ở hai bên → lấy ${total} - ${weight}.<br>Bước 2: Chia đôi cho 2 ${item.name}!`
        };
      }
    ];
    return pick(templates)();
  }

  /* -------------------- 2. SỐ PHẠM VI 1000 -------------------- */

  function genNumbers1000(diff, forceChoice) {
    if (diff === 'easy') {
      const h = randInt(1, 9);
      const t = randInt(1, 9);
      const o = randInt(1, 9);
      const num = h * 100 + t * 10 + o;
      if (Math.random() < 0.55) {
        const numSet = new Set([String(num), `${h}${o}${t}`, `${t}${h}${o}`, `${h}0${o}`]);
        let delta = 1;
        while (numSet.size < 4) {
          numSet.add(String(num + delta));
          delta++;
        }
        return {
          prompt: `Số gồm ${h} trăm, ${t} chục và ${o} đơn vị được viết là số nào?`,
          visualHtml: `<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <span style="background:#dbeafe;color:#1d4ed8;padding:8px 14px;border-radius:12px;font-weight:900;">${h} trăm</span>
            <span style="background:#fef3c7;color:#b45309;padding:8px 14px;border-radius:12px;font-weight:900;">${t} chục</span>
            <span style="background:#dcfce7;color:#15803d;padding:8px 14px;border-radius:12px;font-weight:900;">${o} đơn vị</span>
          </div>`,
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: shuffle(Array.from(numSet)),
          answer: String(num),
          explain: `${h} trăm, ${t} chục, ${o} đơn vị viết ghép theo thứ tự là ${num}.`,
          hintHtml: `Chữ số hàng trăm đứng đầu (${h}), tiếp theo là hàng chục (${t}), cuối cùng là hàng đơn vị (${o}).`
        };
      }
      const isPrev = Math.random() < 0.5;
      const ans = isPrev ? num - 1 : num + 1;
      return {
        prompt: `Số ${isPrev ? 'liền trước' : 'liền sau'} của số ${num} là số nào?`,
        visualHtml: '',
        type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
        choices: buildNumericChoices(ans, [-1, 1, -2, 2, -10, 10]),
        answer: String(ans),
        explain: `Số ${isPrev ? 'liền trước' : 'liền sau'} của ${num} là ${num} ${isPrev ? '- 1' : '+ 1'} = ${ans}.`,
        hintHtml: `Muốn tìm số ${isPrev ? 'liền trước ta bớt đi 1' : 'liền sau ta thêm 1'} đơn vị.`
      };
    }

    if (diff === 'medium') {
      const templates = [
        () => {
          const nums = new Set();
          while (nums.size < 4) nums.add(randInt(120, 980));
          const arr = Array.from(nums);
          const findMax = Math.random() < 0.5;
          const ans = findMax ? Math.max(...arr) : Math.min(...arr);
          return {
            prompt: `Trong các số dưới đây, số nào ${findMax ? 'LỚN NHẤT' : 'BÉ NHẤT'}?`,
            visualHtml: `<div style="font-size:1.5rem;font-weight:900;letter-spacing:2px;color:#1e3a8a;">${arr.join('  •  ')}</div>`,
            type: 'choice',
            choices: arr.map(String),
            answer: String(ans),
            explain: `So sánh chữ số hàng trăm trước, nếu bằng nhau thì so sánh tiếp hàng chục và hàng đơn vị. Số ${findMax ? 'lớn nhất' : 'bé nhất'} là ${ans}.`,
            hintHtml: `Bé hãy nhìn chữ số đầu tiên (hàng trăm) của từng số để so sánh nhé!`
          };
        },
        () => {
          // Phân tích số thành tổng: 458 = 400 + ? + 8
          const h = randInt(2, 9), t = randInt(1, 9), o = randInt(1, 9);
          const num = h * 100 + t * 10 + o;
          const ans = t * 10;
          return {
            prompt: `Điền số thích hợp vào chỗ trống:  ${num} = ${h * 100} + ? + ${o}`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-10, 10, -t * 9, 100]),
            answer: String(ans),
            explain: `${num} gồm ${h} trăm (${h * 100}), ${t} chục (${t * 10}) và ${o} đơn vị. Vậy số cần điền là ${ans}.`,
            hintHtml: `Chữ số ${t} đứng ở hàng chục có giá trị là bao nhiêu?`
          };
        },
        () => {
          // Tia số 100 - 1000
          const start = randInt(2, 7) * 100;
          const step = pick([20, 50]);
          const ans = start + step * 2;
          return {
            prompt: `Quan sát tia số cách đều nhau và tìm số thích hợp ở vị trí dấu ?`,
            visualHtml: renderNumberLineSvg(start, step, step, true),
            type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-step, step, -10, 10]),
            answer: String(ans),
            explain: `Mỗi vạch nhảy thêm ${step}: ${start} → ${start + step} → ${ans}.`,
            hintHtml: `Cộng thêm ${step} vào số ở giữa (${start + step})!`
          };
        },
        () => {
          // So sánh 2 số có 3 chữ số (cùng hàng trăm để rèn chú ý!)
          const h = randInt(2, 8);
          const a = h * 100 + randInt(10, 95);
          const b = Math.random() < 0.2 ? a : h * 100 + randInt(10, 95);
          const ans = a > b ? '>' : a < b ? '<' : '=';
          return {
            prompt: `Điền dấu so sánh (<, =, >):`,
            visualHtml: `<div class="compare-expr"><span>${a}</span> <span class="compare-blank">?</span> <span>${b}</span></div>`,
            type: 'compare',
            choices: ['<', '=', '>'],
            answer: ans,
            explain: `Cả hai số đều có ${h} trăm. So sánh hàng chục và đơn vị: ${a} ${ans} ${b}.`,
            hintHtml: `Hàng trăm bằng nhau (${h}), hãy so sánh chữ số hàng chục tiếp theo!`
          };
        },
        () => {
          // Đúng / Sai đọc - viết số 3 chữ số
          const h = randInt(2, 9), o = randInt(1, 9);
          const num = h * 100 + o;
          const isTrue = Math.random() < 0.5;
          const shown = isTrue ? String(num) : `${h}${o}0`;
          return {
            prompt: `Bạn Cú viết: "${h} trăm và ${o} đơn vị là số ${shown}". ĐÚNG hay SAI?`,
            visualHtml: '',
            type: 'truefalse',
            choices: ['Đúng', 'Sai'],
            answer: isTrue ? 'Đúng' : 'Sai',
            explain: `${h} trăm, 0 chục, ${o} đơn vị viết đúng là ${num}. Vậy viết ${shown} là ${isTrue ? 'Đúng' : 'Sai'}.`,
            hintHtml: `Không có hàng chục tức là chữ số hàng chục bằng <strong>0</strong> (nằm ở giữa)!`
          };
        }
      ];
      return pick(templates)();
    }

    if (diff === 'hard') {
      const templates = [
        () => {
          const start = randInt(120, 500);
          const step = pick([10, 20, 25, 50, 100]);
          const isDesc = Math.random() < 0.35;
          const s = isDesc ? start + step * 5 : start;
          const seq = isDesc
            ? [s, s - step, s - 2 * step, s - 3 * step]
            : [s, s + step, s + 2 * step, s + 3 * step];
          const ans = isDesc ? s - 4 * step : s + 4 * step;
          return {
            prompt: `Tìm số tiếp theo trong dãy số quy luật sau:`,
            visualHtml: `<div style="font-size:1.45rem;font-weight:900;color:#4338ca;">${seq.join(', ')}, <span style="color:#dc2626;">?</span></div>`,
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-step, step, -10, 10, 5, -5]),
            answer: String(ans),
            explain: `Quy luật: mỗi số đứng sau ${isDesc ? 'giảm đi' : 'tăng thêm'} ${step} đơn vị. Vậy ${seq[3]} ${isDesc ? '-' : '+'} ${step} = ${ans}.`,
            hintHtml: `Tìm hiệu giữa hai số đầu tiên (${seq[0]} và ${seq[1]}) để biết quy luật tăng hay giảm!`
          };
        },
        () => {
          // Sắp xếp 4 số (tương tác order!)
          if (!forceChoice) {
            const set = new Set();
            const baseH = randInt(2, 7);
            while (set.size < 4) {
              set.add((baseH + randInt(0, 2)) * 100 + randInt(11, 98));
            }
            const arr = Array.from(set);
            const asc = Math.random() < 0.6;
            const sorted = arr.slice().sort((x, y) => (asc ? x - y : y - x));
            return {
              prompt: `Hãy chạm lần lượt vào các số để sắp xếp theo thứ tự ${asc ? 'TỪ BÉ ĐẾN LỚN' : 'TỪ LỚN ĐẾN BÉ'}:`,
              visualHtml: '',
              type: 'order',
              orderDir: asc ? 'asc' : 'desc',
              choices: shuffle(arr.map(String)),
              answer: sorted.join(','),
              explain: `Thứ tự đúng ${asc ? 'từ bé đến lớn' : 'từ lớn đến bé'} là: ${sorted.join(' → ')}.`,
              hintHtml: `So sánh chữ số hàng trăm trước, rồi đến hàng chục và đơn vị nhé!`
            };
          }
          // Fallback nếu speedMode
          const a = randInt(200, 700), step = 50;
          const ans = a + step * 3;
          return {
            prompt: `Điền số còn thiếu: ${a}, ${a + step}, ${a + step * 2}, ?`,
            visualHtml: '',
            type: 'choice',
            choices: buildNumericChoices(ans, [-50, 50, -10, 10]),
            answer: String(ans),
            explain: `Mỗi số tăng thêm ${step}: ${a + step * 2} + ${step} = ${ans}.`,
            hintHtml: `Cộng thêm ${step} vào số đứng trước.`
          };
        }
      ];
      return pick(templates)();
    }

    // EXPERT: Thiên tài
    const templates = [
      () => {
        // Lập số lớn nhất / bé nhất có 3 chữ số khác nhau từ 3 thẻ số (có số 0!)
        const d1 = randInt(1, 5);
        const d2 = randInt(d1 + 1, 9);
        const cards = shuffle([0, d1, d2]);
        const findMin = Math.random() < 0.55;
        const ans = findMin ? d1 * 100 + 0 * 10 + d2 : d2 * 100 + d1 * 10 + 0;
        return {
          prompt: `Từ 3 thẻ số [${cards.join('] [')}], hãy ghép thành số có 3 chữ số ${findMin ? 'BÉ NHẤT' : 'LỚN NHẤT'} (mỗi thẻ dùng 1 lần):`,
          visualHtml: `<div class="digit-cards">${cards.map((c) => `<span class="digit-card">${c}</span>`).join('')}</div>`,
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: shuffle(Array.from(new Set([
            String(ans),
            `${d1}${d2}0`,
            `${d2}0${d1}`,
            `${d1}0${d2}`,
            `${d2}${d1}0`
          ])).slice(0, 4)),
          answer: String(ans),
          explain: findMin
            ? `Chữ số hàng trăm không thể là 0, nên chọn ${d1} làm hàng trăm, 0 làm hàng chục, ${d2} làm hàng đơn vị → ${ans}.`
            : `Để lớn nhất, xếp các chữ số giảm dần từ trái sang phải → ${ans}.`,
          hintHtml: findMin
            ? `Cẩn thận bẫy số 0! Số có 3 chữ số thì chữ số đầu tiên (hàng trăm) KHÔNG được bằng 0.`
            : `Muốn số lớn nhất, đặt chữ số lớn nhất ở hàng trăm!`
        };
      },
      () => {
        // Dãy số quy luật tăng dần (+2, +4, +6, +8... hoặc Fibonacci)
        if (Math.random() < 0.5) {
          const start = randInt(10, 35);
          const step0 = pick([2, 3, 5]);
          const seq = [start];
          for (let i = 0; i < 4; i++) {
            seq.push(seq[seq.length - 1] + step0 * (i + 1));
          }
          const nextStep = step0 * 5;
          const ans = seq[4] + nextStep;
          return {
            prompt: `Thử thách quy luật dãy số tăng dần! Tìm số tiếp theo:`,
            visualHtml: `<div style="font-size:1.4rem;font-weight:900;color:#4338ca;">${seq.join(', ')}, <span style="color:#dc2626;">?</span></div>`,
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-step0, step0, -5, 5, 10, -10]),
            answer: String(ans),
            explain: `Khoảng cách tăng dần: +${step0}, +${step0 * 2}, +${step0 * 3}, +${step0 * 4}, tiếp theo là +${nextStep}. Vậy ${seq[4]} + ${nextStep} = ${ans}.`,
            hintHtml: `Tính hiệu giữa từng cặp số liên tiếp: ${seq[1] - seq[0]}, ${seq[2] - seq[1]}, ${seq[3] - seq[2]}... bạn thấy quy luật chưa?`
          };
        }
        // Fibonacci đơn giản
        const a = randInt(2, 7);
        const b = randInt(a + 1, 12);
        const s3 = a + b;
        const s4 = b + s3;
        const s5 = s3 + s4;
        const ans = s4 + s5;
        return {
          prompt: `Khám phá quy luật đặc biệt và tìm số tiếp theo:`,
          visualHtml: `<div style="font-size:1.45rem;font-weight:900;color:#4338ca;">${a}, ${b}, ${s3}, ${s4}, ${s5}, <span style="color:#dc2626;">?</span></div>`,
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-5, 5, -2, 2, 10, -10]),
          answer: String(ans),
          explain: `Mỗi số (từ số thứ 3) bằng tổng hai số liền trước nó: ${a}+${b}=${s3}, ${b}+${s3}=${s4}, ${s3}+${s4}=${s5}. Vậy ${s4} + ${s5} = ${ans}.`,
          hintHtml: `Thử cộng 2 số đứng cạnh nhau xem có ra số tiếp theo không nhé (${a} + ${b} = ?)!`
        };
      },
      () => {
        // Có bao nhiêu số có chữ số hàng đơn vị là X từ 10 đến 99 (hoặc số tròn chục từ 100 đến 500)
        const d = randInt(1, 9);
        const start = randInt(1, 3) * 10;
        const end = start + randInt(4, 6) * 10;
        const ans = (end - start) / 10;
        return {
          prompt: `Từ ${start} đến ${end} có bao nhiêu số có chữ số hàng đơn vị là ${d}?`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-1, 1, 2, -2]),
          answer: String(ans),
          explain: `Các số đó là: ${Array.from({ length: ans }, (_, i) => start + i * 10 + d).join(', ')}. Có tất cả ${ans} số.`,
          hintHtml: `Hãy liệt kê các số tận cùng bằng ${d} trong khoảng từ ${start} đến ${end} rồi đếm nhé!`
        };
      }
    ];
    return pick(templates)();
  }

  /* -------------------- 3. CỘNG TRỪ PHẠM VI 1000 -------------------- */

  function genAddSub1000(diff, forceChoice) {
    if (diff === 'easy') {
      if (Math.random() < 0.35) {
        const botL = randInt(1, 3) * 100, botM = randInt(1, 3) * 100, botR = randInt(1, 3) * 100;
        const midL = botL + botM, midR = botM + botR, top = midL + midR;
        return {
          prompt: `Giải Tháp Số tròn trăm! Tìm số ở đỉnh tháp (?):`,
          visualHtml: renderNumberPyramidSvg({ top, midL, midR, botL, botM, botR }, 'top'),
          type: !forceChoice && Math.random() < 0.4 ? 'input' : 'choice',
          choices: buildNumericChoices(top, [-100, 100, -200, 200]),
          answer: String(top),
          explain: `Ô đỉnh bằng tổng hai ô tầng giữa: ${midL} + ${midR} = ${top}.`,
          hintHtml: `Cộng ${midL / 100} trăm + ${midR / 100} trăm rồi viết thêm 2 số 0!`
        };
      }
      const a = randInt(1, 6) * 100;
      const b = randInt(1, 9 - a / 100) * 100;
      const isAdd = Math.random() < 0.55;
      const top = isAdd ? a : Math.max(a, b) + 200;
      const bot = isAdd ? b : Math.min(a, b);
      const ans = isAdd ? top + bot : top - bot;
      return {
        prompt: `Tính nhẩm nhanh: ${top} ${isAdd ? '+' : '-'} ${bot} = ?`,
        visualHtml: renderVerticalMath(top, isAdd ? '+' : '-', bot),
        type: !forceChoice && Math.random() < 0.4 ? 'input' : 'choice',
        choices: buildNumericChoices(ans, [-100, 100, -200, 200, -10, 10]),
        answer: String(ans),
        explain: `${top / 100} trăm ${isAdd ? 'cộng' : 'trừ'} ${bot / 100} trăm bằng ${ans / 100} trăm, tức là ${ans}.`,
        hintHtml: `Mẹo hay: Chỉ cần tính ${top / 100} ${isAdd ? '+' : '-'} ${bot / 100} rồi viết thêm 2 chữ số 0 ở sau!`
      };
    }

    if (diff === 'medium') {
      const isAdd = Math.random() < 0.55;
      if (isAdd) {
        const h1 = randInt(1, 5), t1 = randInt(1, 5), o1 = randInt(1, 5);
        const h2 = randInt(1, 9 - h1), t2 = randInt(1, 9 - t1), o2 = randInt(1, 9 - o1);
        const a = h1 * 100 + t1 * 10 + o1;
        const b = h2 * 100 + t2 * 10 + o2;
        const ans = a + b;
        return {
          prompt: `Tính phép cộng: ${a} + ${b} = ?`,
          visualHtml: renderVerticalMath(a, '+', b),
          type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-100, 100, -10, 10, -1, 1]),
          answer: String(ans),
          explain: `Cộng lần lượt từng hàng từ phải sang trái: ${a} + ${b} = ${ans}.`,
          hintHtml: `Cộng đơn vị (${o1}+${o2}), rồi cộng chục (${t1}+${t2}), cuối cùng cộng trăm (${h1}+${h2}).`
        };
      }
      const h2 = randInt(1, 4), t2 = randInt(1, 5), o2 = randInt(1, 5);
      const h1 = randInt(h2 + 1, 9), t1 = randInt(t2, 9), o1 = randInt(o2, 9);
      const a = h1 * 100 + t1 * 10 + o1;
      const b = h2 * 100 + t2 * 10 + o2;
      const ans = a - b;
      return {
        prompt: `Tính phép trừ: ${a} - ${b} = ?`,
        visualHtml: renderVerticalMath(a, '-', b),
        type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
        choices: buildNumericChoices(ans, [-100, 100, -10, 10, -1, 1]),
        answer: String(ans),
        explain: `Trừ thẳng cột từng hàng: ${a} - ${b} = ${ans}.`,
        hintHtml: `Trừ từ phải sang trái: đơn vị (${o1}-${o2}), chục (${t1}-${t2}), trăm (${h1}-${h2}).`
      };
    }

    if (diff === 'hard') {
      const templates = [
        () => {
          const a = randInt(145, 589);
          const b = randInt(125, 999 - a);
          const ans = a + b;
          return {
            prompt: `Thử thách phép cộng phạm vi 1000: ${a} + ${b} = ?`,
            visualHtml: renderVerticalMath(a, '+', b),
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-100, 100, -10, 10, -1, 1]),
            answer: String(ans),
            explain: `Đặt tính thẳng cột và nhớ khi tổng một hàng lớn hơn hoặc bằng 10: ${a} + ${b} = ${ans}.`,
            hintHtml: `Bé hãy mở Bảng Nháp để đặt tính dọc cẩn thận từng hàng nhé!`
          };
        },
        () => {
          const a = randInt(420, 960);
          const b = randInt(135, a - 50);
          const ans = a - b;
          return {
            prompt: `Thử thách phép trừ phạm vi 1000: ${a} - ${b} = ?`,
            visualHtml: renderVerticalMath(a, '-', b),
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-100, 100, -10, 10, -1, 1]),
            answer: String(ans),
            explain: `${a} - ${b} = ${ans}.`,
            hintHtml: `Mở Bảng Nháp để đặt tính dọc và chú ý khi mượn ở hàng liền trước nhé!`
          };
        },
        () => {
          // Tìm x trong phạm vi 1000
          const x = randInt(120, 480);
          const b = randInt(110, 880 - x);
          const sum = x + b;
          return {
            prompt: `Tìm số thích hợp:  ? + ${b} = ${sum}`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(x, [-100, 100, -10, 10]),
            answer: String(x),
            explain: `Số cần tìm là: ${sum} - ${b} = ${x}.`,
            hintHtml: `Lấy tổng (${sum}) trừ đi số đã biết (${b}).`
          };
        },
        () => {
          // Tháp số phạm vi 1000
          const botL = randInt(110, 240), botM = randInt(105, 220), botR = randInt(110, 240);
          const midL = botL + botM, midR = botM + botR, top = midL + midR;
          return {
            prompt: `Giải Tháp Số phạm vi 1000! Tìm số ở ô dấu ?`,
            visualHtml: renderNumberPyramidSvg({ top, midL, midR, botL, botM, botR }, 'midL'),
            type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
            choices: buildNumericChoices(midL, [-100, 100, -10, 10, -2, 2]),
            answer: String(midL),
            explain: `Ô giữa bên trái bằng tổng 2 ô bên dưới: ${botL} + ${botM} = ${midL}.`,
            hintHtml: `Cộng ${botL} + ${botM} (hoặc lấy ${top} - ${midR}).`
          };
        }
      ];
      return pick(templates)();
    }

    // EXPERT: Thiên tài
    const templates = [
      () => {
        // Tính thuận tiện 3 số tròn trăm/chục: 240 + 185 + 60
        const h1 = randInt(1, 4) * 100;
        const rem = randInt(15, 85);
        const a = h1 + rem;
        const c = 100 - rem + pick([0, 100]);
        const b = randInt(115, 350);
        const ans = a + b + c;
        return {
          prompt: `Tính nhanh giá trị biểu thức:  ${a} + ${b} + ${c} = ?`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-100, 100, -10, 10]),
          answer: String(ans),
          explain: `Nhóm (${a} + ${c}) = ${a + c} tròn trăm, rồi cộng thêm ${b} được ${ans}.`,
          hintHtml: `Nhìn chữ số tận cùng: ${a} và ${c} cộng lại sẽ thành số tròn trăm (${a + c})!`
        };
      },
      () => {
        // Tìm x 2 bước: ? + b = c - d
        const c = randInt(520, 900);
        const d = randInt(110, 260);
        const rhs = c - d;
        const b = randInt(105, rhs - 80);
        const x = rhs - b;
        return {
          prompt: `Tìm số thích hợp điền vào ô trống:  ? + ${b} = ${c} - ${d}`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(x, [-100, 100, -10, 10]),
          answer: String(x),
          explain: `Bước 1: Tính vế phải ${c} - ${d} = ${rhs}. Bước 2: Tìm ? = ${rhs} - ${b} = ${x}.`,
          hintHtml: `Tính kết quả của ${c} - ${d} trước, rồi trừ đi ${b}!`
        };
      },
      () => {
        // So sánh 2 biểu thức phạm vi 1000
        const a1 = randInt(210, 490), b1 = randInt(110, 350);
        const left = a1 + b1;
        const c2 = randInt(700, 980);
        const delta = pick([0, -20, 20, -10, 10, -50, 50]);
        const d2 = c2 - (left + delta);
        const right = c2 - d2;
        const ans = left > right ? '>' : left < right ? '<' : '=';
        return {
          prompt: `Điền dấu so sánh (<, =, >) thích hợp:`,
          visualHtml: `<div class="compare-expr"><span>${a1} + ${b1}</span> <span class="compare-blank">?</span> <span>${c2} - ${d2}</span></div>`,
          type: 'compare',
          choices: ['<', '=', '>'],
          answer: ans,
          explain: `Vế trái = ${left}, vế phải = ${right}. So sánh ta được dấu "${ans}".`,
          hintHtml: `Đặt tính nháp cho từng vế rồi so sánh hai kết quả!`
        };
      }
    ];
    return pick(templates)();
  }

  /* -------------------- 4. BẢNG NHÂN & CHIA -------------------- */

  function genMulDiv(diff, forceChoice) {
    if (diff === 'easy') {
      const roll = Math.random();
      if (roll < 0.32) {
        // Phép chia bảng 2 hoặc 5 trực quan bằng đĩa quà
        const table = pick([2, 5]);
        const q = randInt(2, 6);
        const total = table * q;
        const emoji = pick(['🍬', '🍪', '🍓', '⭐']);
        const plates = Array.from({ length: table }, () =>
          `<span style="background:#fff;border:2px solid #86efac;padding:6px 10px;border-radius:12px;">🍽️ ${emoji.repeat(q)}</span>`
        ).join(' ');
        return {
          prompt: `Chia đều ${total} chiếc vào ${table} đĩa. Mỗi đĩa có mấy chiếc? (${total} : ${table} = ?)`,
          visualHtml: `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">${plates}</div>`,
          type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
          choices: buildNumericChoices(q, [-1, 1, -2, 2]),
          answer: String(q),
          explain: `Chia đều ${total} vào ${table} đĩa, mỗi đĩa được ${q} chiếc (${total} : ${table} = ${q}).`,
          hintHtml: `Đếm số hình trên 1 chiếc đĩa hoặc nhẩm ${table} × ? = ${total}!`
        };
      }
      if (roll < 0.58) {
        // Chuyển tổng các số hạng bằng nhau thành phép nhân
        const val = pick([2, 3, 4, 5]);
        const count = randInt(3, 6);
        const sumExpr = Array.from({ length: count }, () => val).join(' + ');
        const ans = `${val} × ${count}`;
        const wrongs = shuffle(Array.from(new Set([
          `${val} × ${count + 1}`,
          `${val} × ${count - 1}`,
          `${val + 1} × ${count}`,
          `${count} + ${val}`
        ]))).slice(0, 3);
        return {
          prompt: `Viết tổng sau thành phép nhân tương ứng:  ${sumExpr}`,
          visualHtml: '',
          type: 'choice',
          choices: shuffle([ans, ...wrongs]),
          answer: ans,
          explain: `Số ${val} được lấy ${count} lần, ta viết thành phép nhân ${val} × ${count}.`,
          hintHtml: `Đếm xem số <strong>${val}</strong> xuất hiện mấy lần nhé!`
        };
      }
      const table = pick([2, 5]);
      const mult = randInt(2, 9);
      const ans = table * mult;
      const emoji = pick(['🍎', '⭐', '🌸', '🍬']);
      const groups = Array.from({ length: Math.min(mult, 6) }, () =>
        `<span style="background:#fff;border:2px solid #fdba74;padding:6px 10px;border-radius:12px;">${emoji.repeat(table)}</span>`
      ).join(' ');
      const visual = mult <= 6
        ? `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">${groups}</div>`
        : '';
      return {
        prompt: `Tính phép nhân trong bảng ${table}:  ${table} × ${mult} = ?`,
        visualHtml: visual,
        type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
        choices: buildNumericChoices(ans, [-table, table, -2, 2, -5, 5]),
        answer: String(ans),
        explain: `${table} được lấy ${mult} lần: ${table} × ${mult} = ${ans}.`,
        hintHtml: `Đếm cách ${table} đúng ${mult} lần nhé: ${Array.from({ length: mult }, (_, i) => table * (i + 1)).join(', ')}.`
      };
    }

    if (diff === 'medium') {
      if (Math.random() < 0.28) {
        // Cỗ máy nhân/chia
        const table = pick([2, 3, 4, 5]);
        const q = randInt(3, 8);
        const add = randInt(3, 12);
        const ans = table * q + add;
        return {
          prompt: `Đưa số ${q} qua Cỗ Máy Toán Học. Kết quả đi ra (?) là bao nhiêu?`,
          visualHtml: renderMachineSvg(q, `× ${table}`, `+ ${add}`, '?'),
          type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-table, table, -2, 2, -5, 5]),
          answer: String(ans),
          explain: `${q} × ${table} = ${table * q}, rồi ${table * q} + ${add} = ${ans}.`,
          hintHtml: `Bước 1: Lấy ${q} × ${table}. Bước 2: Cộng thêm ${add}.`
        };
      }
      const isDiv = Math.random() < 0.5;
      const table = pick([2, 3, 4, 5]);
      const q = randInt(2, 9);
      const product = table * q;
      if (isDiv) {
        return {
          prompt: `Tính phép chia:  ${product} : ${table} = ?`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
          choices: buildNumericChoices(q, [-1, 1, -2, 2, 3, -3]),
          answer: String(q),
          explain: `Vì ${table} × ${q} = ${product}, nên ${product} : ${table} = ${q}.`,
          hintHtml: `Hãy nhẩm bảng nhân ${table}: ${table} nhân mấy thì bằng ${product}?`
        };
      }
      return {
        prompt: `Tính kết quả:  ${table} × ${q} = ?`,
        visualHtml: '',
        type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
        choices: buildNumericChoices(product, [-table, table, -1, 1, 2, -2]),
        answer: String(product),
        explain: `Theo bảng nhân ${table}: ${table} × ${q} = ${product}.`,
        hintHtml: `Nhẩm từ phép quen thuộc: ${table} × ${q - 1} = ${table * (q - 1)}, rồi cộng thêm ${table}.`
      };
    }

    if (diff === 'hard') {
      const templates = [
        () => {
          const table = pick([3, 4, 5]);
          const q = randInt(3, 9);
          const prod = table * q;
          const isAdd = Math.random() < 0.6;
          const extra = isAdd ? randInt(5, 25) : randInt(3, prod - 4);
          const ans = isAdd ? prod + extra : prod - extra;
          return {
            prompt: `Tính giá trị biểu thức:  ${table} × ${q} ${isAdd ? '+' : '-'} ${extra} = ?`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-table, table, -5, 5, -10, 10]),
            answer: String(ans),
            explain: `Nhân trước, ${isAdd ? 'cộng' : 'trừ'} sau: ${table} × ${q} = ${prod}, rồi ${prod} ${isAdd ? '+' : '-'} ${extra} = ${ans}.`,
            hintHtml: `Quy tắc vàng: <strong>Nhân chia trước, cộng trừ sau!</strong> Tính ${table} × ${q} trước nhé.`
          };
        },
        () => {
          const table = pick([2, 3, 4, 5]);
          const q = randInt(3, 9);
          const prod = table * q;
          return {
            prompt: `Tìm số bị chia:  ? : ${table} = ${q}`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(prod, [-table, table, -2, 2]),
            answer: String(prod),
            explain: `Muốn tìm số bị chia, ta lấy thương nhân với số chia: ${q} × ${table} = ${prod}.`,
            hintHtml: `Số cần tìm = ${q} × ${table}.`
          };
        },
        () => {
          // Tìm thừa số hoặc số chia
          const table = pick([2, 3, 4, 5]);
          const q = randInt(3, 9);
          const prod = table * q;
          if (Math.random() < 0.5) {
            return {
              prompt: `Tìm thừa số chưa biết:  ${table} × ? = ${prod}`,
              visualHtml: '',
              type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
              choices: buildNumericChoices(q, [-1, 1, -2, 2]),
              answer: String(q),
              explain: `Muốn tìm thừa số chưa biết, ta lấy tích chia cho thừa số kia: ${prod} : ${table} = ${q}.`,
              hintHtml: `Nhẩm xem ${table} nhân mấy được ${prod} nhé!`
            };
          }
          return {
            prompt: `Tìm số chia:  ${prod} : ? = ${q}`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(table, [-1, 1, 2, -2]),
            answer: String(table),
            explain: `Muốn tìm số chia, ta lấy số bị chia chia cho thương: ${prod} : ${q} = ${table}.`,
            hintHtml: `Mấy nhân với ${q} thì bằng ${prod}?`
          };
        },
        () => {
          // Bắt lỗi thứ tự thực hiện phép tính của Robot
          const a = randInt(3, 8);
          const b = pick([2, 3, 4, 5]);
          const c = randInt(3, 7);
          const wrongAns = (a + b) * c;
          const rightAns = a + b * c;
          return {
            prompt: `Bạn Robot tính: "${a} + ${b} × ${c} = ${wrongAns}". Theo bé bạn Robot làm ĐÚNG hay SAI?`,
            visualHtml: `<div class="compare-expr"><span>${a} + ${b} × ${c} = ${wrongAns}</span></div>`,
            type: 'truefalse',
            choices: ['Đúng', 'Sai'],
            answer: 'Sai',
            explain: `Bạn Robot SAI vì đã cộng trước khi nhân! Quy tắc đúng: nhân trước ${b} × ${c} = ${b * c}, rồi cộng ${a} được ${rightAns}.`,
            hintHtml: `Nhớ quy tắc: <strong>Nhân chia trước, cộng trừ sau</strong> nhé!`
          };
        }
      ];
      return pick(templates)();
    }

    // EXPERT: Thiên tài
    const templates = [
      () => {
        // So sánh tích và thương / 2 biểu thức nhân chia
        const t1 = pick([3, 4, 5]), q1 = randInt(4, 9);
        const t2 = pick([2, 3, 4, 5]), q2 = randInt(4, 9);
        const left = t1 * q1;
        const right = t2 * q2;
        const ans = left > right ? '>' : left < right ? '<' : '=';
        return {
          prompt: `So sánh hai phép tính sau:`,
          visualHtml: `<div class="compare-expr"><span>${t1} × ${q1}</span> <span class="compare-blank">?</span> <span>${t2} × ${q2}</span></div>`,
          type: 'compare',
          choices: ['<', '=', '>'],
          answer: ans,
          explain: `${t1} × ${q1} = ${left}; ${t2} × ${q2} = ${right}. Vậy điền dấu "${ans}".`,
          hintHtml: `Tính kết quả từng vế rồi so sánh nhé!`
        };
      },
      () => {
        // Biểu thức hai phép nhân: a × b + c × d
        const a = pick([2, 3, 4, 5]), b = randInt(3, 8);
        const c = pick([2, 3, 4, 5]), d = randInt(3, 8);
        const ans = a * b + c * d;
        return {
          prompt: `Tính giá trị biểu thức:  ${a} × ${b} + ${c} × ${d} = ?`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-4, 4, -5, 5, -10, 10]),
          answer: String(ans),
          explain: `Tính 2 phép nhân trước: ${a} × ${b} = ${a * b} và ${c} × ${d} = ${c * d}. Sau đó cộng lại: ${a * b} + ${c * d} = ${ans}.`,
          hintHtml: `Tính riêng ${a} × ${b} và ${c} × ${d} rồi mới cộng hai kết quả lại!`
        };
      },
      () => {
        // Thử thách mở rộng: 3 số nhân hoặc phép nhân bảng 6, 7, 8 (tư duy cộng dồn)
        const table = pick([6, 7, 8]);
        const mult = randInt(3, 7);
        const ans = table * mult;
        return {
          prompt: `Thử thách nâng cao (bảng ${table}):  ${table} × ${mult} = ?`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-table, table, -2, 2, -4, 4]),
          answer: String(ans),
          explain: `${table} × ${mult} chính là ${mult} lần số ${table} cộng lại (hoặc ${mult} × ${table}): kết quả bằng ${ans}.`,
          hintHtml: `Mẹo cực hay: ${table} × ${mult} cũng bằng <strong>${mult} × ${table}</strong> (ví dụ đổi chỗ 2 thừa số để dùng bảng nhân đã học!).`
        };
      },
      () => {
        // Tìm x nâng cao: a × ? + b = c
        const a = pick([2, 3, 4, 5]);
        const x = randInt(3, 9);
        const b = randInt(4, 18);
        const c = a * x + b;
        return {
          prompt: `Tìm số thích hợp điền vào ô trống:  ${a} × ? + ${b} = ${c}`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(x, [-1, 1, -2, 2]),
          answer: String(x),
          explain: `Bước 1: Coi (${a} × ?) là một số chưa biết, ta có ${a} × ? = ${c} - ${b} = ${a * x}. Bước 2: ? = ${a * x} : ${a} = ${x}.`,
          hintHtml: `Lấy ${c} trừ đi ${b} trước để biết ${a} × ? bằng bao nhiêu!`
        };
      }
    ];
    return pick(templates)();
  }

  /* -------------------- 5. TOÁN ĐỐ THÔNG MINH -------------------- */

  function formatWordQuestion(q, forceChoice, preferInputRate = 0.45) {
    const isInput = !forceChoice && Math.random() < preferInputRate;
    return {
      prompt: q.prompt,
      visualHtml: q.visualHtml || '',
      type: isInput ? 'input' : 'choice',
      choices: isInput ? [] : buildNumericChoices(q.ans, q.spread).map((v) => (q.unit ? `${v} ${q.unit}` : v)),
      answer: isInput ? String(q.ans) : (q.unit ? `${q.ans} ${q.unit}` : String(q.ans)),
      unit: q.unit || '',
      explain: q.explain,
      hintHtml: q.hintHtml
    };
  }

  function genWordProblems(diff, forceChoice) {
    if (diff === 'easy') {
      const templates = [
        () => {
          const a = randInt(12, 35);
          const more = randInt(6, 18);
          const ans = a + more;
          return {
            prompt: `Lan có ${a} nhãn vở. Minh có nhiều hơn Lan ${more} nhãn vở. Hỏi Minh có bao nhiêu nhãn vở?`,
            unit: 'nhãn vở',
            ans,
            explain: `Minh có số nhãn vở là: ${a} + ${more} = ${ans} (nhãn vở).`,
            hintHtml: `Từ khóa là <strong>"nhiều hơn"</strong> → ta làm phép <strong>Cộng (+)</strong>: ${a} + ${more}.`
          };
        },
        () => {
          const a = randInt(24, 52);
          const less = randInt(7, 16);
          const ans = a - less;
          return {
            prompt: `Bác Tư thu hoạch được ${a} quả cam, bác biếu hàng xóm ${less} quả. Hỏi bác Tư còn lại bao nhiêu quả cam?`,
            unit: 'quả cam',
            ans,
            explain: `Số cam còn lại là: ${a} - ${less} = ${ans} (quả cam).`,
            hintHtml: `Từ khóa <strong>"biếu đi / còn lại"</strong> → ta làm phép <strong>Trừ (-)</strong>: ${a} - ${less}.`
          };
        },
        () => {
          const a = randInt(22, 46);
          const less = randInt(5, 14);
          const ans = a - less;
          return {
            prompt: `Đoạn dây đỏ dài ${a} cm. Đoạn dây xanh ngắn hơn đoạn dây đỏ ${less} cm. Hỏi đoạn dây xanh dài bao nhiêu xăng-ti-mét?`,
            unit: 'cm',
            ans,
            explain: `Độ dài đoạn dây xanh là: ${a} - ${less} = ${ans} (cm).`,
            hintHtml: `Từ khóa <strong>"ngắn hơn"</strong> → ta làm phép <strong>Trừ (-)</strong>: ${a} - ${less}.`
          };
        }
      ];
      return formatWordQuestion(pick(templates)(), forceChoice, 0.4);
    }

    if (diff === 'medium') {
      const templates = [
        () => {
          const perBox = pick([2, 3, 4, 5]);
          const boxes = randInt(3, 8);
          const ans = perBox * boxes;
          return {
            prompt: `Mỗi hộp có ${perBox} chiếc bánh. Hỏi ${boxes} hộp như thế có tất cả bao nhiêu chiếc bánh?`,
            unit: 'chiếc bánh',
            ans,
            spread: [-perBox, perBox, -2, 2],
            explain: `${boxes} hộp có tất cả: ${perBox} × ${boxes} = ${ans} (chiếc bánh).`,
            hintHtml: `Mỗi hộp đều có ${perBox} chiếc và có ${boxes} hộp → Phép nhân ${perBox} × ${boxes}.`
          };
        },
        () => {
          const groups = pick([2, 3, 4, 5]);
          const each = randInt(3, 9);
          const total = groups * each;
          return {
            prompt: `Cô giáo chia đều ${total} quyển vở cho ${groups} bạn học sinh giỏi. Hỏi mỗi bạn được nhận mấy quyển vở?`,
            unit: 'quyển vở',
            ans: each,
            spread: [-1, 1, -2, 2],
            explain: `Mỗi bạn được số quyển vở là: ${total} : ${groups} = ${each} (quyển vở).`,
            hintHtml: `Từ khóa <strong>"chia đều"</strong> → Phép chia ${total} : ${groups}.`
          };
        },
        () => {
          const legs = 4;
          const cows = randInt(3, 8);
          const ans = legs * cows;
          return {
            prompt: `Mỗi con bò có 4 cái chân. Hỏi ${cows} con bò có tất cả bao nhiêu cái chân?`,
            unit: 'cái chân',
            ans,
            spread: [-4, 4, -2, 2],
            explain: `Số chân của ${cows} con bò là: 4 × ${cows} = ${ans} (cái chân).`,
            hintHtml: `Mỗi con có 4 chân, ta lấy 4 × ${cows}.`
          };
        }
      ];
      return formatWordQuestion(pick(templates)(), forceChoice, 0.45);
    }

    if (diff === 'hard') {
      const templates = [
        () => {
          const a = randInt(15, 32);
          const more = randInt(6, 14);
          const b = a + more;
          const ans = a + b;
          return {
            prompt: `Thùng thứ nhất đựng ${a} lít dầu, thùng thứ hai đựng nhiều hơn thùng thứ nhất ${more} lít dầu. Hỏi cả hai thùng đựng bao nhiêu lít dầu?`,
            unit: 'lít dầu',
            ans,
            spread: [-more, -10, 10, 5, -5],
            explain: `Bước 1: Thùng thứ hai đựng ${a} + ${more} = ${b} (lít). Bước 2: Cả hai thùng đựng ${a} + ${b} = ${ans} (lít).`,
            hintHtml: `Bài toán 2 bước:<br>1) Tìm số lít ở thùng thứ hai (${a} + ${more}).<br>2) Cộng cả hai thùng lại!`
          };
        },
        () => {
          const a = randInt(22, 45);
          const less = randInt(6, 14);
          const b = a - less;
          const ans = a + b;
          return {
            prompt: `Bao gạo tẻ nặng ${a} kg. Bao gạo nếp nhẹ hơn bao gạo tẻ ${less} kg. Hỏi cả hai bao gạo nặng tất cả bao nhiêu ki-lô-gam?`,
            unit: 'kg',
            ans,
            spread: [-less, less, -10, 10],
            explain: `Bước 1: Bao gạo nếp nặng ${a} - ${less} = ${b} (kg). Bước 2: Cả hai bao nặng ${a} + ${b} = ${ans} (kg).`,
            hintHtml: `Bước 1: Tìm cân nặng bao gạo nếp (${a} - ${less}).<br>Bước 2: Cộng cả 2 bao lại!`
          };
        },
        () => {
          const perPack = pick([3, 4, 5]);
          const packs = randInt(4, 7);
          const eaten = randInt(4, 10);
          const ans = perPack * packs - eaten;
          return {
            prompt: `Mẹ mua ${packs} túi cam, mỗi túi có ${perPack} quả. Gia đình đã ăn hết ${eaten} quả. Hỏi mẹ còn lại bao nhiêu quả cam?`,
            unit: 'quả cam',
            ans,
            spread: [-eaten, eaten, -3, 3, 5],
            explain: `Bước 1: Tổng số cam mẹ mua là ${perPack} × ${packs} = ${perPack * packs} (quả). Bước 2: Còn lại ${perPack * packs} - ${eaten} = ${ans} (quả).`,
            hintHtml: `Tính tổng số cam trong ${packs} túi trước (${perPack} × ${packs}), rồi trừ đi ${eaten}!`
          };
        },
        () => {
          const total = randInt(35, 60);
          const give = randInt(8, 16);
          const buy = randInt(5, 15);
          const ans = total - give + buy;
          return {
            prompt: `An có ${total} viên bi. An cho Bình ${give} viên, sau đó bố mua thêm cho An ${buy} viên nữa. Hỏi bây giờ An có bao nhiêu viên bi?`,
            unit: 'viên bi',
            ans,
            spread: [-5, 5, -10, 10, -2, 2],
            explain: `Sau khi cho Bình, An còn ${total} - ${give} = ${total - give} (viên). Sau khi thêm ${buy} viên, An có ${total - give} + ${buy} = ${ans} (viên).`,
            hintHtml: `Thực hiện lần lượt: ${total} - ${give} + ${buy}.`
          };
        },
        () => {
          // Chia đều vào đĩa rồi thêm vào 1 đĩa
          const plates = pick([2, 3, 4, 5]);
          const each = randInt(3, 7);
          const extra = randInt(2, 6);
          const total = plates * each;
          return {
            prompt: `Mẹ chia đều ${total} chiếc bánh vào ${plates} đĩa. Sau đó mẹ đặt thêm ${extra} chiếc bánh vào một đĩa. Hỏi đĩa đó có bao nhiêu chiếc bánh?`,
            unit: 'chiếc bánh',
            ans: each + extra,
            spread: [-2, 2, -1, 1, 3],
            explain: `Bước 1: Mỗi đĩa lúc đầu có ${total} : ${plates} = ${each} (chiếc). Bước 2: Sau khi đặt thêm có ${each} + ${extra} = ${each + extra} (chiếc).`,
            hintHtml: `Tìm số bánh trên mỗi đĩa trước (${total} : ${plates}), rồi cộng thêm ${extra}!`
          };
        }
      ];
      return formatWordQuestion(pick(templates)(), forceChoice, 0.5);
    }

    // EXPERT: Thiên tài (Toán tư duy lớp 2)
    const templates = [
      () => {
        // Bài toán xếp hàng
        const total = randInt(14, 26);
        const fromLeft = randInt(4, total - 3);
        const fromRight = total - fromLeft + 1;
        return {
          prompt: `Các bạn học sinh xếp thành một hàng ngang gồm ${total} bạn. Bạn Nam đứng ở vị trí thứ ${fromLeft} tính từ bên trái sang. Hỏi bạn Nam đứng thứ mấy tính từ bên phải sang?`,
          unit: '',
          ans: fromRight,
          spread: [-2, -1, 1, 2],
          explain: `Số bạn đứng bên phải Nam là: ${total} - ${fromLeft} = ${total - fromLeft} (bạn). Vậy tính từ bên phải sang, Nam đứng thứ ${total - fromLeft} + 1 = ${fromRight}.`,
          hintHtml: `Cẩn thận bị nhầm! Sau khi lấy ${total} - ${fromLeft} (số bạn bên phải Nam), nhớ <strong>cộng thêm 1</strong> để tính cả bạn Nam nhé!`
        };
      },
      () => {
        // Bài toán tính tuổi
        const young = randInt(6, 9);
        const diffAge = randInt(3, 7);
        const years = randInt(2, 5);
        const old = young + diffAge;
        const ans = young + old + years * 2;
        return {
          prompt: `Năm nay em ${young} tuổi, anh hơn em ${diffAge} tuổi. Hỏi ${years} năm nữa tổng số tuổi của hai anh em là bao nhiêu tuổi?`,
          unit: 'tuổi',
          ans,
          spread: [-years, years, -2, 2, -4, 4],
          explain: `Tuổi anh năm nay: ${young} + ${diffAge} = ${old} (tuổi). Tổng tuổi năm nay: ${young} + ${old} = ${young + old}. Sau ${years} năm, MỖI người tăng thêm ${years} tuổi → tổng tăng thêm ${years} × 2 = ${years * 2} tuổi. Vậy tổng là ${ans} tuổi.`,
          hintHtml: `Chú ý: Sau ${years} năm nữa, <strong>cả anh và em</strong> đều tăng thêm ${years} tuổi nhé!`
        };
      },
      () => {
        // Bài toán trồng cây / khoảng cách
        const trees = randInt(5, 8);
        const dist = pick([3, 4, 5]);
        const ans = (trees - 1) * dist;
        return {
          prompt: `Người ta trồng ${trees} cái cây thẳng hàng dọc theo lối đi. Khoảng cách giữa 2 cây liên tiếp đều là ${dist} m. Hỏi khoảng cách từ cây đầu tiên đến cây cuối cùng dài bao nhiêu mét?`,
          unit: 'm',
          ans,
          spread: [-dist, dist, -2, 2],
          explain: `${trees} cái cây tạo thành ${trees} - 1 = ${trees - 1} khoảng cách. Độ dài từ cây đầu đến cây cuối là: ${dist} × ${trees - 1} = ${ans} (m).`,
          hintHtml: `Thử vẽ ${trees} chấm tròn trên Bảng Nháp và đếm xem giữa chúng có mấy khoảng trống nhé (${trees} - 1 khoảng)!`
        };
      },
      () => {
        // Bài toán chở thuyền / chia nhóm dư
        const cap = pick([4, 5]);
        const boats = randInt(3, 5);
        const extra = randInt(1, cap - 1);
        const kids = (boats - 1) * cap + extra;
        return {
          prompt: `Có ${kids} bạn nhỏ đi qua sông bằng thuyền. Mỗi chiếc thuyền chở được tối đa ${cap} bạn. Hỏi cần ít nhất bao nhiêu chiếc thuyền để chở hết tất cả các bạn?`,
          unit: 'chiếc thuyền',
          ans: boats,
          spread: [-1, 1, 2, -2],
          explain: `${boats - 1} thuyền chở được ${cap} × ${boats - 1} = ${(boats - 1) * cap} bạn, còn dư ${extra} bạn nên cần thêm 1 thuyền nữa. Tổng cộng cần ${boats} chiếc thuyền.`,
          hintHtml: `Tính xem ${boats - 1} thuyền chở được bao nhiêu bạn. Những bạn còn dư vẫn cần thêm 1 thuyền nữa nhé!`
        };
      },
      () => {
        // Cân nặng suy luận (2 lần)
        const cat = randInt(3, 6);
        const dog = cat + randInt(4, 8);
        const ans = cat + dog;
        return {
          prompt: `Con mèo nặng ${cat} kg. Con chó nặng hơn con mèo ${dog - cat} kg. Hỏi nếu đặt cả hai con lên cân thì cân chỉ bao nhiêu ki-lô-gam?`,
          unit: 'kg',
          ans,
          spread: [-3, 3, -5, 5],
          explain: `Con chó nặng ${cat} + ${dog - cat} = ${dog} kg. Cả hai con nặng ${cat} + ${dog} = ${ans} kg.`,
          hintHtml: `Tìm cân nặng của con chó trước, sau đó cộng cân nặng cả hai con lại!`
        };
      }
    ];
    return formatWordQuestion(pick(templates)(), forceChoice, 0.5);
  }

  /* -------------------- 6. XEM ĐỒNG HỒ & LỊCH -------------------- */

  function genTimeCalendar(diff, forceChoice) {
    const daysOfWeek = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];

    if (diff === 'easy') {
      const hour = randInt(1, 12);
      const minute = pick([0, 30]);
      const label = minute === 0 ? `${hour} giờ đúng` : `${hour} giờ 30 phút`;
      if (!forceChoice && Math.random() < 0.4) {
        const initHour = (hour % 12) + 1;
        return {
          prompt: `Hãy xoay kim đồng hồ để chỉ đúng: ${label}`,
          visualHtml: '',
          type: 'clock-set',
          initialTime: `${initHour}:00`,
          stepMinutes: 30,
          answer: `${hour}:${String(minute).padStart(2, '0')}`,
          explain: `Kim ngắn chỉ ${minute === 0 ? `đúng số ${hour}` : `giữa số ${hour} và ${(hour % 12) + 1}`}, kim dài chỉ số ${minute === 0 ? '12' : '6'} là ${label}.`,
          hintHtml: `Dùng nút giờ và nút phút bên dưới đồng hồ! Lưu ý: 30 phút là kim dài chỉ số 6.`
        };
      }
      const wrongs = [
        `${(hour % 12) + 1} giờ ${minute === 0 ? 'đúng' : '30 phút'}`,
        `${hour} giờ ${minute === 0 ? '30 phút' : '15 phút'}`,
        `${hour === 1 ? 12 : hour - 1} giờ ${minute === 0 ? 'đúng' : '30 phút'}`
      ];
      return {
        prompt: `Quan sát đồng hồ và cho biết đồng hồ đang chỉ mấy giờ?`,
        visualHtml: renderClockSvg(hour, minute),
        type: 'choice',
        choices: shuffle([label, ...wrongs]),
        answer: label,
        explain: `Kim ngắn chỉ vào ${minute === 0 ? `số ${hour}` : `giữa số ${hour} và ${(hour % 12) + 1}`}, kim dài chỉ số ${minute === 0 ? '12' : '6'} → ${label}.`,
        hintHtml: `Khi kim dài chỉ số 12 là giờ đúng (:00); khi kim dài chỉ số 6 là giờ rưỡi (:30).`
      };
    }

    if (diff === 'medium') {
      if (!forceChoice && Math.random() < 0.35) {
        const hour = randInt(1, 12);
        const minute = pick([15, 30, 45]);
        const label = `${hour} giờ ${minute} phút`;
        const initHour = (hour % 12) + 1;
        return {
          prompt: `Chỉnh đồng hồ tương tác chỉ đúng: ${label}`,
          visualHtml: '',
          type: 'clock-set',
          initialTime: `${initHour}:00`,
          stepMinutes: 15,
          answer: `${hour}:${String(minute).padStart(2, '0')}`,
          explain: `Kim ngắn qua số ${hour} một chút, kim dài chỉ số ${minute / 5} (${minute} phút) → ${label}.`,
          hintHtml: `Số 3 là 15 phút, số 6 là 30 phút, số 9 là 45 phút.`
        };
      }
      if (Math.random() < 0.6) {
        const hour = randInt(1, 11);
        const minute = pick([15, 30, 45]);
        const label = `${hour} giờ ${minute} phút`;
        const altMin = minute === 15 ? 45 : minute === 30 ? 15 : 30;
        const nextHour = (hour % 12) + 1;
        const wrongs = [
          `${hour} giờ ${altMin} phút`,
          `${nextHour} giờ ${minute} phút`,
          `${hour} giờ ${minute === 45 ? 15 : 45} phút`
        ];
        // Đảm bảo 4 đáp án khác nhau hoàn toàn
        const uniqueSet = new Set([label, ...wrongs]);
        let bump = 2;
        while (uniqueSet.size < 4) {
          uniqueSet.add(`${((hour + bump - 1) % 12) + 1} giờ ${minute} phút`);
          bump++;
        }
        return {
          prompt: `Đồng hồ bên dưới đang chỉ mấy giờ mấy phút?`,
          visualHtml: renderClockSvg(hour, minute),
          type: 'choice',
          choices: shuffle(Array.from(uniqueSet)),
          answer: label,
          explain: `Mỗi khoảng số tương ứng 5 phút. Kim dài chỉ số ${minute / 5} tức là ${minute} phút → ${label}.`,
          hintHtml: `Số 3 là 15 phút, số 6 là 30 phút, số 9 là 45 phút. Hãy xem kim ngắn và kim dài nhé!`
        };
      }
      const idx = randInt(0, 6);
      const offset = randInt(2, 5);
      const ans = daysOfWeek[(idx + offset) % 7];
      const wrongs = shuffle(daysOfWeek.filter((d) => d !== ans)).slice(0, 3);
      return {
        prompt: `Hôm nay là ${daysOfWeek[idx]}. Hỏi ${offset} ngày nữa là thứ mấy?`,
        visualHtml: '',
        type: 'choice',
        choices: shuffle([ans, ...wrongs]),
        answer: ans,
        explain: `Đếm thêm ${offset} ngày sau ${daysOfWeek[idx]} ta được ${ans}.`,
        hintHtml: `Hãy xòe ngón tay đếm tiếp từ ${daysOfWeek[idx]} thêm ${offset} ngày nhé!`
      };
    }

    if (diff === 'hard') {
      const templates = [
        () => {
          const dayNum = randInt(4, 21); // đảm bảo dayNum + 7 <= 28
          const weekday = pick(['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu']);
          const ans = dayNum + 7;
          return {
            prompt: `Hôm nay là ${weekday} ngày ${dayNum}. Hỏi ${weekday} tuần sau là ngày bao nhiêu?`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-1, 1, 7, -7, 2]).map((v) => `Ngày ${v}`),
            answer: !forceChoice ? String(ans) : `Ngày ${ans}`,
            rawAnswer: String(ans),
            unit: '',
            explain: `Một tuần lễ có 7 ngày. ${weekday} tuần sau là ngày ${dayNum} + 7 = ${ans}.`,
            hintHtml: `Một tuần có <strong>7 ngày</strong> → cộng thêm 7 vào ngày hôm nay!`
          };
        },
        () => {
          const startH = randInt(7, 10);
          const dur = randInt(2, 4);
          const endH = startH + dur;
          const isInput = !forceChoice && Math.random() < 0.45;
          return {
            prompt: `Bé bắt đầu học lúc ${startH} giờ sáng và học trong ${dur} giờ. Hỏi bé học xong lúc mấy giờ?`,
            visualHtml: renderClockSvg(startH, 0),
            type: isInput ? 'input' : 'choice',
            choices: isInput ? [] : buildNumericChoices(endH, [-1, 1, 2, -2]).map((v) => `${v} giờ`),
            answer: isInput ? String(endH) : `${endH} giờ`,
            unit: isInput ? 'giờ' : '',
            explain: `Lấy giờ bắt đầu cộng khoảng thời gian: ${startH} + ${dur} = ${endH} giờ.`,
            hintHtml: `Đếm thêm ${dur} tiếng từ ${startH} giờ trên mặt đồng hồ nhé!`
          };
        },
        () => {
          // Chuyển đổi giờ 24h sang buổi chiều / tối
          const pmHour = randInt(1, 9);
          const h24 = pmHour + 12;
          const period = pmHour <= 5 ? 'chiều' : 'tối';
          const label = `${pmHour} giờ ${period}`;
          const wrongs = shuffle([
            `${pmHour + 1} giờ ${period}`,
            `${pmHour === 1 ? 12 : pmHour - 1} giờ ${period}`,
            `${pmHour + 2} giờ ${period}`
          ]);
          return {
            prompt: `Đồng hồ điện tử hiển thị ${h24}:00. Đó là mấy giờ ${period}?`,
            visualHtml: `<div class="digital-clock">${h24}:00</div>`,
            type: 'choice',
            choices: shuffle([label, ...wrongs]),
            answer: label,
            explain: `Để đổi giờ chiều/tối sang hệ 12 giờ, ta lấy ${h24} - 12 = ${pmHour}. Vậy ${h24}:00 là ${label}.`,
            hintHtml: `Mẹo hay: Lấy số giờ trên đồng hồ điện tử trừ đi <strong>12</strong>!`
          };
        },
        () => {
          // Chỉnh đồng hồ từng 5 phút hoặc sắp xếp mốc giờ trong ngày
          if (!forceChoice && Math.random() < 0.55) {
            const slots = [
              { label: '7 giờ sáng', val: 7 * 60 },
              { label: '11 giờ 30 phút trưa', val: 11 * 60 + 30 },
              { label: '14 giờ chiều', val: 14 * 60 },
              { label: '20 giờ tối', val: 20 * 60 }
            ];
            const asc = Math.random() < 0.65;
            const sorted = slots.slice().sort((a, b) => (asc ? a.val - b.val : b.val - a.val)).map((s) => s.label);
            return {
              prompt: `Chạm lần lượt để sắp xếp các thời điểm trong ngày ${asc ? 'TỪ SỚM ĐẾN MUỘN' : 'TỪ MUỘN ĐẾN SỚM'}:`,
              visualHtml: '',
              type: 'order',
              orderDir: asc ? 'asc' : 'desc',
              choices: shuffle(slots.map((s) => s.label)),
              answer: sorted.join(','),
              explain: `Thứ tự đúng là: ${sorted.join(' → ')}.`,
              hintHtml: `Đổi tất cả sang hệ 24 giờ (14 giờ chiều = 14:00, 20 giờ tối = 20:00) rồi so sánh!`
            };
          }
          const h = randInt(2, 10);
          const m = pick([10, 20, 25, 35, 40, 50]);
          const label = `${h} giờ ${m} phút`;
          const wrongs = [`${h} giờ ${(m + 10) % 60 || 5} phút`, `${(h % 12) + 1} giờ ${m} phút`, `${h} giờ ${m - 5} phút`];
          return {
            prompt: `Quan sát đồng hồ và cho biết đồng hồ chỉ mấy giờ?`,
            visualHtml: renderClockSvg(h, m),
            type: 'choice',
            choices: shuffle([label, ...wrongs]),
            answer: label,
            explain: `Kim dài chỉ số ${m / 5} ứng với 5 × ${m / 5} = ${m} phút → ${label}.`,
            hintHtml: `Đếm cách 5 phút cho mỗi số trên mặt đồng hồ!`
          };
        }
      ];
      // Đảm bảo format chuẩn cho template 1 nếu type là input vs choice
      const q = pick(templates)();
      if (q.rawAnswer && q.type === 'choice') {
        q.answer = `Ngày ${q.rawAnswer}`;
      }
      return q;
    }

    // EXPERT: Thiên tài
    const templates = [
      () => {
        // Đọc đồng hồ chính xác từng 5 phút (tránh 0, 15, 30, 45)
        const hour = randInt(1, 12);
        const minute = pick([5, 10, 20, 25, 35, 40, 50, 55]);
        const label = `${hour} giờ ${minute} phút`;
        const wrongsSet = new Set([
          `${hour} giờ ${(minute + 5) % 60 || 5} phút`,
          `${hour} giờ ${minute - 5 || 55} phút`,
          `${(hour % 12) + 1} giờ ${minute} phút`
        ]);
        let k = 10;
        while (wrongsSet.size < 3) {
          wrongsSet.add(`${hour} giờ ${(minute + k) % 60 || 10} phút`);
          k += 5;
        }
        return {
          prompt: `Thử thách xem đồng hồ chính xác đến từng 5 phút! Đồng hồ chỉ mấy giờ?`,
          visualHtml: renderClockSvg(hour, minute),
          type: 'choice',
          choices: shuffle([label, ...Array.from(wrongsSet).slice(0, 3)]),
          answer: label,
          explain: `Kim dài chỉ số ${minute / 5} → lấy 5 × ${minute / 5} = ${minute} phút. Đồng hồ chỉ ${label}.`,
          hintHtml: `Đếm cách 5 phút từ số 12 theo chiều kim đồng hồ: số 1 là 5 phút, số 2 là 10 phút...`
        };
      },
      () => {
        // Lịch tháng thực tế SVG/HTML
        const month = pick([3, 4, 5, 8, 9, 10]);
        const totalDays = [4, 9].includes(month) ? 30 : 31;
        const startCol = randInt(0, 6); // 0=T2..6=CN
        const targetDay = randInt(10, 25);
        const weekdayIdx = (startCol + targetDay - 1) % 7;
        const ans = daysOfWeek[weekdayIdx];
        const wrongs = shuffle(daysOfWeek.filter((d) => d !== ans)).slice(0, 3);
        return {
          prompt: `Quan sát tờ lịch tháng ${month} bên dưới và cho biết ngày ${targetDay} là thứ mấy?`,
          visualHtml: renderCalendarTable(month, startCol, totalDays, targetDay),
          type: 'choice',
          choices: shuffle([ans, ...wrongs]),
          answer: ans,
          explain: `Gióng thẳng cột từ ô số ${targetDay} lên hàng tiêu đề ta thấy đó là ${ans}.`,
          hintHtml: `Tìm số ${targetDay} trên tờ lịch rồi nhìn lên chữ cái đầu cột (T2 là Thứ Hai, CN là Chủ Nhật)!`
        };
      },
      () => {
        // Khoảng thời gian vượt qua mốc giờ (vd 7 giờ 45 đến 8 giờ 20)
        const h1 = randInt(7, 10);
        const m1 = pick([40, 45, 50]);
        const addMin = pick([25, 30, 35, 40]);
        const totalMin = m1 + addMin;
        const h2 = h1 + 1;
        const m2 = totalMin - 60;
        const isInput = !forceChoice && Math.random() < 0.5;
        return {
          prompt: `Tiết học bắt đầu lúc ${h1} giờ ${m1} phút và kết thúc lúc ${h2} giờ ${m2} phút. Hỏi tiết học kéo dài bao nhiêu phút?`,
          visualHtml: '',
          type: isInput ? 'input' : 'choice',
          choices: isInput ? [] : buildNumericChoices(addMin, [-5, 5, -10, 10, 15]).map((v) => `${v} phút`),
          answer: isInput ? String(addMin) : `${addMin} phút`,
          unit: isInput ? 'phút' : '',
          explain: `Từ ${h1} giờ ${m1} phút đến ${h2} giờ đúng là ${60 - m1} phút. Từ ${h2} giờ đến ${h2} giờ ${m2} phút thêm ${m2} phút. Tổng cộng: ${60 - m1} + ${m2} = ${addMin} phút.`,
          hintHtml: `Tính số phút còn thiếu để tròn ${h2} giờ (60 - ${m1}), rồi cộng thêm ${m2} phút nữa!`
        };
      },
      () => {
        // Chỉnh đồng hồ sau khoảng thời gian trôi qua
        const h1 = randInt(1, 9);
        const m1 = pick([15, 20, 30, 40]);
        const addMin = pick([25, 30, 35]);
        const total = m1 + addMin;
        const h2 = ((h1 - 1 + Math.floor(total / 60)) % 12) + 1;
        const m2 = total % 60;
        const targetLabel = `${h2} giờ ${m2 === 0 ? 'đúng' : `${m2} phút`}`;
        if (!forceChoice) {
          return {
            prompt: `Bây giờ là ${h1} giờ ${m1} phút. Hãy chỉnh đồng hồ đến thời điểm SAU ${addMin} phút nữa!`,
            visualHtml: '',
            type: 'clock-set',
            initialTime: `${h1}:${String(m1).padStart(2, '0')}`,
            stepMinutes: 5,
            answer: `${h2}:${String(m2).padStart(2, '0')}`,
            explain: `${h1} giờ ${m1} phút + ${addMin} phút = ${targetLabel}.`,
            hintHtml: `Đồng hồ đang ở sẵn ${h1} giờ ${m1} phút, bé bấm thêm đúng ${addMin} phút nhé!`
          };
        }
        const wrongs = [`${h2} giờ ${(m2 + 10) % 60 || 5} phút`, `${(h2 % 12) + 1} giờ ${m2 || 5} phút`, `${h1} giờ ${(m1 + 15) % 60} phút`];
        return {
          prompt: `Bây giờ là ${h1} giờ ${m1} phút. Sau ${addMin} phút nữa là mấy giờ?`,
          visualHtml: renderClockSvg(h1, m1),
          type: 'choice',
          choices: shuffle([targetLabel, ...wrongs]),
          answer: targetLabel,
          explain: `${h1} giờ ${m1} phút cộng thêm ${addMin} phút là ${targetLabel}.`,
          hintHtml: `Cộng số phút: ${m1} + ${addMin} = ${total} phút (60 phút = 1 giờ).`
        };
      }
    ];
    return pick(templates)();
  }

  /* -------------------- 7. HÌNH HỌC & ĐO LƯỜNG -------------------- */

  function genGeometryMeasure(diff, forceChoice) {
    if (diff === 'easy') {
      const roll = Math.random();
      if (roll < 0.3) {
        const len = randInt(4, 11);
        return {
          prompt: `Quan sát thước kẻ và cho biết chiếc bút chì dài bao nhiêu xăng-ti-mét?`,
          visualHtml: renderRulerSvg(0, len, 13),
          type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
          choices: buildNumericChoices(len, [-1, 1, -2, 2]),
          answer: String(len),
          unit: 'cm',
          explain: `Đầu bút chì ở vạch 0, mũi bút chì ở vạch ${len}. Vậy bút chì dài ${len} cm.`,
          hintHtml: `Nhìn xem đầu nhọn của bút chì chạm vào vạch số mấy trên thước nhé!`
        };
      }
      if (roll < 0.65) {
        const dm = randInt(2, 9);
        const ans = dm * 10;
        return {
          prompt: `Đổi đơn vị đo độ dài:  ${dm} dm = ? cm`,
          visualHtml: '',
          type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-10, 10, 90, -5]),
          answer: String(ans),
          unit: 'cm',
          explain: `1 dm = 10 cm, vậy ${dm} dm = ${ans} cm.`,
          hintHtml: `Ghi nhớ: <strong>1 dm = 10 cm</strong>. Vậy chỉ cần nhân ${dm} với 10!`
        };
      }
      const shapes = [
        {
          name: 'Hình tam giác',
          svg: '<svg width="150" height="120" viewBox="0 0 150 120"><polygon points="75,15 20,105 130,105" fill="#fde047" stroke="#ca8a04" stroke-width="4"/></svg>',
          why: 'có 3 cạnh và 3 đỉnh'
        },
        {
          name: 'Hình tứ giác',
          svg: '<svg width="160" height="120" viewBox="0 0 160 120"><polygon points="35,20 130,30 140,100 20,95" fill="#bfdbfe" stroke="#2563eb" stroke-width="4"/></svg>',
          why: 'có 4 cạnh và 4 đỉnh'
        },
        {
          name: 'Hình tròn',
          svg: '<svg width="130" height="120" viewBox="0 0 130 120"><circle cx="65" cy="60" r="45" fill="#fbcfe8" stroke="#db2777" stroke-width="4"/></svg>',
          why: 'không có góc nhọn, đường bao cong khép kín'
        },
        {
          name: 'Hình vuông',
          svg: '<svg width="130" height="120" viewBox="0 0 130 120"><rect x="25" y="20" width="80" height="80" fill="#bbf7d0" stroke="#16a34a" stroke-width="4"/></svg>',
          why: 'có 4 góc vuông và 4 cạnh bằng nhau'
        }
      ];
      const chosen = pick(shapes);
      return {
        prompt: `Hình bên dưới là hình gì?`,
        visualHtml: chosen.svg,
        type: 'choice',
        choices: shuffle(shapes.map((s) => s.name)),
        answer: chosen.name,
        explain: `Đây là ${chosen.name} vì ${chosen.why}.`,
        hintHtml: `Hãy đếm số cạnh và quan sát các góc của hình nhé!`
      };
    }

    if (diff === 'medium') {
      const templates = [
        () => {
          // Thước kẻ đặt lệch vạch 0!
          const start = randInt(2, 5);
          const len = randInt(4, 8);
          const end = start + len;
          return {
            prompt: `Cẩn thận kẻo nhầm! Chiếc bút chì đặt từ vạch ${start} cm đến vạch ${end} cm. Bút chì dài bao nhiêu cm?`,
            visualHtml: renderRulerSvg(start, end, 14),
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(len, [start, -1, 1, -2, 2]),
            answer: String(len),
            unit: 'cm',
            explain: `Vì đầu bút không đặt ở vạch 0 nên ta lấy vạch cuối trừ vạch đầu: ${end} - ${start} = ${len} (cm).`,
            hintHtml: `Không phải ${end} cm đâu! Lấy số ở đầu nhọn (${end}) <strong>trừ đi</strong> số ở đuôi bút (${start}).`
          };
        },
        () => {
          // Đếm đoạn thẳng trên 3 điểm thẳng hàng
          return {
            prompt: `Trên hình vẽ có 3 điểm A, B, C thẳng hàng. Có tất cả bao nhiêu ĐOẠN THẲNG?`,
            visualHtml: renderLineSegmentsSvg(['A', 'B', 'C']),
            type: 'choice',
            choices: ['1', '2', '3', '4'],
            answer: '3',
            explain: `Có 3 đoạn thẳng là: AB, BC và đoạn dài AC.`,
            hintHtml: `Đừng quên đoạn thẳng dài nối từ A đến C nhé!`
          };
        },
        () => {
          const a = randInt(4, 12), b = randInt(4, 12), c = randInt(4, 12);
          const ans = a + b + c;
          return {
            prompt: `Tính độ dài đường gấp khúc gồm 3 đoạn thẳng như hình vẽ:`,
            visualHtml: renderPolylineSvg(a, b, c),
            type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-2, 2, -5, 5, 10, -1]),
            answer: String(ans),
            unit: 'cm',
            explain: `Độ dài đường gấp khúc bằng tổng độ dài các đoạn thẳng: ${a} + ${b} + ${c} = ${ans} cm.`,
            hintHtml: `Cộng cả 3 đoạn thẳng lại với nhau: ${a} + ${b} + ${c}.`
          };
        },
        () => {
          const a = randInt(5, 15), b = randInt(5, 15), c = randInt(5, 15);
          const ans = a + b + c;
          return {
            prompt: `Tính chu vi hình tam giác có độ dài 3 cạnh là ${a} cm, ${b} cm và ${c} cm:`,
            visualHtml: renderTriangleSvg(a, b, c),
            type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-2, 2, -4, 4, 10]),
            answer: String(ans),
            unit: 'cm',
            explain: `Chu vi hình tam giác là tổng độ dài 3 cạnh: ${a} + ${b} + ${c} = ${ans} cm.`,
            hintHtml: `Chu vi = cộng độ dài tất cả các cạnh bao quanh hình!`
          };
        },
        () => {
          // Hình khối 3D lớp 2 GDPT 2018
          const solids = [
            {
              name: 'Khối lập phương',
              svg: '<svg width="150" height="130" viewBox="0 0 150 130"><polygon points="35,45 95,45 95,105 35,105" fill="#93c5fd" stroke="#1d4ed8" stroke-width="3"/><polygon points="35,45 60,22 120,22 95,45" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="3"/><polygon points="95,45 120,22 120,82 95,105" fill="#60a5fa" stroke="#1d4ed8" stroke-width="3"/></svg>',
              why: 'có 6 mặt đều là hình vuông bằng nhau (như viên xúc xắc)'
            },
            {
              name: 'Khối hộp chữ nhật',
              svg: '<svg width="170" height="130" viewBox="0 0 170 130"><polygon points="20,50 115,50 115,105 20,105" fill="#fde68a" stroke="#b45309" stroke-width="3"/><polygon points="20,50 48,25 143,25 115,50" fill="#fef3c7" stroke="#b45309" stroke-width="3"/><polygon points="115,50 143,25 143,80 115,105" fill="#fcd34d" stroke="#b45309" stroke-width="3"/></svg>',
              why: 'có 6 mặt là hình chữ nhật (như hộp bánh, viên gạch)'
            },
            {
              name: 'Khối trụ',
              svg: '<svg width="140" height="130" viewBox="0 0 140 130"><path d="M35,35 L35,98 A35,14 0 0,0 105,98 L105,35 Z" fill="#a7f3d0" stroke="#047857" stroke-width="3"/><ellipse cx="70" cy="35" rx="35" ry="14" fill="#d1fae5" stroke="#047857" stroke-width="3"/></svg>',
              why: 'có 2 mặt đáy là hình tròn và thân tròn lăn được (như lon sữa)'
            },
            {
              name: 'Khối cầu',
              svg: '<svg width="130" height="130" viewBox="0 0 130 130"><defs><radialGradient id="gBall" cx="35%" cy="35%"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#db2777"/></radialGradient></defs><circle cx="65" cy="65" r="46" fill="url(#gBall)" stroke="#9d174d" stroke-width="3"/></svg>',
              why: 'tròn trịa mọi phía và lăn được về mọi hướng (như quả bóng)'
            }
          ];
          const chosen = pick(solids);
          return {
            prompt: `Quan sát hình khối bên dưới. Đây là hình khối gì?`,
            visualHtml: chosen.svg,
            type: 'choice',
            choices: shuffle(solids.map((s) => s.name)),
            answer: chosen.name,
            explain: `Đây là ${chosen.name} vì ${chosen.why}.`,
            hintHtml: `Hãy liên tưởng đến đồ vật quen thuộc: xúc xắc, hộp bút, lon sữa hay quả bóng!`
          };
        }
      ];
      return pick(templates)();
    }

    if (diff === 'hard') {
      const templates = [
        () => {
          const a = randInt(6, 15), b = randInt(6, 15), c = randInt(6, 15), d = randInt(6, 15);
          const ans = a + b + c + d;
          return {
            prompt: `Tính chu vi hình tứ giác có 4 cạnh như hình vẽ:`,
            visualHtml: renderQuadSvg(a, b, c, d),
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-3, 3, -5, 5, 10, -10]),
            answer: String(ans),
            unit: 'cm',
            explain: `Chu vi hình tứ giác bằng tổng 4 cạnh: ${a} + ${b} + ${c} + ${d} = ${ans} cm.`,
            hintHtml: `Cộng cả 4 cạnh lại: (${a} + ${b}) + (${c} + ${d}).`
          };
        },
        () => {
          const m = randInt(1, 5);
          const cm = randInt(10, 85);
          const ans = m * 100 + cm;
          return {
            prompt: `Đổi sang đơn vị xăng-ti-mét:  ${m} m ${cm} cm = ? cm`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-100, 100, -10, 10]),
            answer: String(ans),
            unit: 'cm',
            explain: `Vì 1 m = 100 cm nên ${m} m = ${m * 100} cm. Cộng thêm ${cm} cm ta được ${ans} cm.`,
            hintHtml: `Ghi nhớ: <strong>1 m = 100 cm</strong>. Đổi ${m} m ra cm rồi cộng thêm ${cm} cm.`
          };
        },
        () => {
          // Đo dung tích lít / kg
          const can1 = randInt(12, 28);
          const can2 = randInt(8, 19);
          const ans = can1 + can2;
          return {
            prompt: `Can thứ nhất đựng ${can1} lít nước, can thứ hai đựng ${can2} lít nước. Đổ cả hai can vào một thùng lớn thì có bao nhiêu lít nước?`,
            visualHtml: '',
            type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
            choices: buildNumericChoices(ans, [-5, 5, -10, 10, -2, 2]),
            answer: String(ans),
            unit: 'lít',
            explain: `Tổng số lít nước là: ${can1} + ${can2} = ${ans} (lít).`,
            hintHtml: `Cộng số lít ở cả hai can lại: ${can1} + ${can2}.`
          };
        },
        () => {
          if (!forceChoice) {
            const items = [
              { label: '95 cm', cm: 95 },
              { label: '1 m 5 cm', cm: 105 },
              { label: '12 dm', cm: 120 },
              { label: '1 m 35 cm', cm: 135 }
            ];
            const asc = Math.random() < 0.65;
            const sorted = items.slice().sort((a, b) => (asc ? a.cm - b.cm : b.cm - a.cm)).map((i) => i.label);
            return {
              prompt: `Chạm lần lượt để sắp xếp các độ dài ${asc ? 'TỪ NGẮN ĐẾN DÀI' : 'TỪ DÀI ĐẾN NGẮN'}:`,
              visualHtml: '',
              type: 'order',
              orderDir: asc ? 'asc' : 'desc',
              choices: shuffle(items.map((i) => i.label)),
              answer: sorted.join(','),
              explain: `Đổi ra cm: 95 cm; 1 m 5 cm = 105 cm; 12 dm = 120 cm; 1 m 35 cm = 135 cm. Thứ tự: ${sorted.join(' → ')}.`,
              hintHtml: `Đổi tất cả các độ dài ra cùng đơn vị <strong>cm</strong> trước khi xếp (1 dm = 10 cm, 1 m = 100 cm)!`
            };
          }
          const dm = randInt(11, 18);
          return {
            prompt: `Đổi đơn vị đo: ${dm} dm = ? cm`,
            visualHtml: '',
            type: 'choice',
            choices: buildNumericChoices(dm * 10, [-10, 10, -20, 20]),
            answer: String(dm * 10),
            explain: `1 dm = 10 cm → ${dm} dm = ${dm * 10} cm.`,
            hintHtml: `Nhân ${dm} với 10.`
          };
        }
      ];
      return pick(templates)();
    }

    // EXPERT: Thiên tài (Đếm hình lồng nhau, so sánh đơn vị, bài toán ngược chu vi)
    const templates = [
      () => {
        const variants = [
          {
            prompt: `Đếm thật kỹ! Trong hình vẽ bên dưới có tất cả bao nhiêu HÌNH TAM GIÁC?`,
            svg: `<svg width="210" height="145" viewBox="0 0 210 145">
              <polygon points="105,15 25,130 185,130" fill="#fef9c3" stroke="#ca8a04" stroke-width="3.5" stroke-linejoin="round"/>
              <line x1="105" y1="15" x2="105" y2="130" stroke="#ca8a04" stroke-width="3"/>
            </svg>`,
            ans: 3,
            choices: ['2', '3', '4', '5'],
            explain: `Có 2 hình tam giác nhỏ (trái, phải) và 1 hình tam giác lớn ghép từ 2 hình nhỏ → Tổng cộng 3 hình tam giác.`,
            hintHtml: `Đừng quên đếm cả hình tam giác LỚN bao bên ngoài nhé! (Hình nhỏ + Hình ghép)`
          },
          {
            prompt: `Thử thách mắt tinh! Hình bên dưới có tất cả bao nhiêu HÌNH TAM GIÁC?`,
            svg: `<svg width="220" height="150" viewBox="0 0 220 150">
              <polygon points="110,15 20,132 200,132" fill="#e0f2fe" stroke="#0284c7" stroke-width="3.5" stroke-linejoin="round"/>
              <line x1="110" y1="15" x2="80" y2="132" stroke="#0284c7" stroke-width="3"/>
              <line x1="110" y1="15" x2="140" y2="132" stroke="#0284c7" stroke-width="3"/>
            </svg>`,
            ans: 6,
            choices: ['3', '4', '5', '6'],
            explain: `Có 3 tam giác đơn (1, 2, 3), 2 tam giác ghép đôi (1+2, 2+3) và 1 tam giác lớn (1+2+3). Tổng = 3 + 2 + 1 = 6 hình tam giác.`,
            hintHtml: `Đếm theo nhóm: tam giác đơn (3 hình) + tam giác ghép 2 mảnh (2 hình) + tam giác to nhất (1 hình).`
          },
          {
            prompt: `Có tất cả bao nhiêu HÌNH TỨ GIÁC (tính cả hình vuông và hình chữ nhật) trong hình bên dưới?`,
            svg: `<svg width="240" height="110" viewBox="0 0 240 110">
              <rect x="30" y="25" width="60" height="60" fill="#dcfce7" stroke="#16a34a" stroke-width="3.5"/>
              <rect x="90" y="25" width="60" height="60" fill="#bbf7d0" stroke="#16a34a" stroke-width="3.5"/>
              <rect x="150" y="25" width="60" height="60" fill="#dcfce7" stroke="#16a34a" stroke-width="3.5"/>
            </svg>`,
            ans: 6,
            choices: ['3', '4', '5', '6'],
            explain: `Có 3 hình vuông đơn (1, 2, 3), 2 hình chữ nhật ghép đôi (1+2, 2+3) và 1 hình chữ nhật dài nhất (1+2+3). Tổng = 3 + 2 + 1 = 6 hình tứ giác.`,
            hintHtml: `Gồm: 3 hình vuông nhỏ + 2 hình chữ nhật ghép 2 ô + 1 hình chữ nhật dài gồm cả 3 ô!`
          }
        ];
        const v = pick(variants);
        return {
          prompt: v.prompt,
          visualHtml: v.svg,
          type: 'choice',
          choices: v.choices,
          answer: String(v.ans),
          explain: v.explain,
          hintHtml: v.hintHtml
        };
      },
      () => {
        // So sánh đơn vị hỗn hợp: 2 m 5 cm [?] 250 cm
        const m = randInt(1, 5);
        const cm = randInt(3, 9);
        const leftVal = m * 100 + cm; // vd 205 cm
        const trapVal = m * 100 + cm * 10; // vd 250 cm (bẫy hay gặp!)
        const rightVal = Math.random() < 0.7 ? trapVal : leftVal;
        const ans = leftVal > rightVal ? '>' : leftVal < rightVal ? '<' : '=';
        return {
          prompt: `So sánh độ dài hai bên (cẩn thận kẻo bị đánh lừa!):`,
          visualHtml: `<div class="compare-expr"><span>${m} m ${cm} cm</span> <span class="compare-blank">?</span> <span>${rightVal} cm</span></div>`,
          type: 'compare',
          choices: ['<', '=', '>'],
          answer: ans,
          explain: `Đổi ${m} m ${cm} cm = ${m * 100} cm + ${cm} cm = ${leftVal} cm. So sánh ${leftVal} cm và ${rightVal} cm ta điền "${ans}".`,
          hintHtml: `Nhớ đổi <strong>${m} m = ${m * 100} cm</strong> rồi mới cộng thêm ${cm} cm nhé (không phải ${m}${cm}0 cm đâu!).`
        };
      },
      () => {
        // Đếm đoạn thẳng nâng cao (4 điểm A-B-C-D thẳng hàng)
        return {
          prompt: `Thử thách đếm nhanh! Trên hình có 4 điểm A, B, C, D thẳng hàng. Có tất cả bao nhiêu ĐOẠN THẲNG?`,
          visualHtml: renderLineSegmentsSvg(['A', 'B', 'C', 'D']),
          type: 'choice',
          choices: ['3', '4', '5', '6'],
          answer: '6',
          explain: `Có 3 đoạn đơn (AB, BC, CD), 2 đoạn ghép đôi (AC, BD) và 1 đoạn dài (AD). Tổng = 3 + 2 + 1 = 6 đoạn thẳng.`,
          hintHtml: `Đếm theo nhóm: 3 đoạn ngắn + 2 đoạn vừa + 1 đoạn dài nhất!`
        };
      },
      () => {
        // Bài toán ngược chu vi tam giác
        const a = randInt(6, 12);
        const b = randInt(7, 14);
        const c = randInt(5, 11);
        const peri = a + b + c;
        return {
          prompt: `Một hình tam giác có chu vi là ${peri} cm. Biết hai cạnh dài ${a} cm và ${b} cm. Hỏi cạnh còn lại dài bao nhiêu xăng-ti-mét?`,
          visualHtml: renderTriangleSvg(a, b, '?'),
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(c, [-2, -1, 1, 2, 3]),
          answer: String(c),
          unit: 'cm',
          explain: `Tổng 2 cạnh đã biết là ${a} + ${b} = ${a + b} cm. Cạnh còn lại dài: ${peri} - ${a + b} = ${c} cm.`,
          hintHtml: `Chu vi là tổng cả 3 cạnh → Lấy chu vi (${peri}) trừ đi tổng 2 cạnh đã biết (${a} + ${b})!`
        };
      }
    ];
    return pick(templates)();
  }

  /* -------------------- 8. TIỀN VIỆT & BIỂU ĐỒ -------------------- */

  function genMoneyStats(diff, forceChoice) {
    if (diff === 'easy') {
      if (!forceChoice && Math.random() < 0.45) {
        const goods = [
          { icon: '✏️', name: 'chiếc bút chì', price: pick([6000, 7000, 8000, 9000]) },
          { icon: '📓', name: 'quyển vở ô ly', price: pick([11000, 12000, 13000, 15000]) },
          { icon: '🍦', name: 'que kem mát lạnh', price: pick([10000, 12000, 14000]) }
        ];
        const g = pick(goods);
        return {
          prompt: `Siêu thị nhí! Bé hãy chọn các tờ tiền để trả vừa đủ ${formatVnd(g.price)} mua một ${g.name}:`,
          visualHtml: `<div class="shop-tag-card"><span class="shop-tag-emoji">${g.icon}</span><div><strong>${g.name}</strong><div class="shop-tag-price">Giá: ${formatVnd(g.price)}</div></div></div>`,
          type: 'money-pay',
          targetAmount: g.price,
          billChoices: [1000, 2000, 5000, 10000],
          answer: String(g.price),
          explain: `Bé chọn các tờ tiền có tổng đúng bằng ${formatVnd(g.price)} là vừa đủ nhé!`,
          hintHtml: `Bấm vào các tờ tiền mệnh giá lớn trước (10.000đ, 5.000đ), rồi thêm các tờ nhỏ cho đủ ${formatVnd(g.price)}!`
        };
      }
      const pool = [1000, 2000, 5000, 10000];
      const b1 = pick(pool);
      const b2 = pick(pool);
      const b3 = pick([1000, 2000, 5000]);
      const bills = [b1, b2, b3];
      const sum = b1 + b2 + b3;
      const visual = `<div class="money-row">${bills.map((b) => `<div class="money-bill" style="${BILL_STYLES[b]}">💵 ${formatVnd(b)}</div>`).join('')}</div>`;
      return {
        prompt: `Bé hãy đếm xem có tất cả bao nhiêu tiền trong hình dưới đây?`,
        visualHtml: visual,
        type: 'choice',
        choices: buildVndChoices(sum),
        answer: formatVnd(sum),
        explain: `Tổng số tiền là: ${formatVnd(b1)} + ${formatVnd(b2)} + ${formatVnd(b3)} = ${formatVnd(sum)}.`,
        hintHtml: `Cộng các số nghìn lại trước (${b1 / 1000} + ${b2 / 1000} + ${b3 / 1000}) rồi thêm chữ "nghìn đồng"!`
      };
    }

    if (diff === 'medium') {
      if (!forceChoice && Math.random() < 0.35) {
        const price = pick([16000, 18000, 23000, 27000, 32000]);
        const item = pick([
          { icon: '🎨', name: 'hộp sáp màu' },
          { icon: '🧸', name: 'chú gấu bông nhỏ' },
          { icon: '📚', name: 'cuốn truyện tranh' }
        ]);
        return {
          prompt: `Siêu thị nhí! Chọn các tờ tiền trả đúng ${formatVnd(price)} để mua ${item.name}:`,
          visualHtml: `<div class="shop-tag-card"><span class="shop-tag-emoji">${item.icon}</span><div><strong>${item.name}</strong><div class="shop-tag-price">Giá: ${formatVnd(price)}</div></div></div>`,
          type: 'money-pay',
          targetAmount: price,
          billChoices: [1000, 2000, 5000, 10000, 20000],
          answer: String(price),
          explain: `Tổng giá trị các tờ tiền đã chọn phải đúng bằng ${formatVnd(price)}.`,
          hintHtml: `Thử tách ${price / 1000} nghìn thành 20 + ... hoặc 10 + 5 + ... rồi chọn tờ tiền tương ứng!`
        };
      }
      const items = [
        { label: 'Quả Táo', icon: '🍎', count: randInt(3, 8) },
        { label: 'Quả Cam', icon: '🍊', count: randInt(3, 8) },
        { label: 'Quả Chuối', icon: '🍌', count: randInt(3, 8) }
      ];
      if (items[0].count === items[1].count) items[1].count += 1;
      if (items[1].count === items[2].count) items[2].count = items[2].count > 3 ? items[2].count - 1 : items[2].count + 2;
      const table = `
        <table class="pictograph-table" aria-label="Biểu đồ tranh các loại quả">
          ${items.map((it) => `<tr><th>${it.label}</th><td class="pictograph-icons">${it.icon.repeat(it.count)}</td></tr>`).join('')}
        </table>
      `;
      if (Math.random() < 0.55) {
        const total = items.reduce((s, it) => s + it.count, 0);
        return {
          prompt: `Quan sát biểu đồ tranh và cho biết có TẤT CẢ bao nhiêu quả của cả 3 loại?`,
          visualHtml: table,
          type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
          choices: buildNumericChoices(total, [-2, 2, -1, 1, 3, -3]),
          answer: String(total),
          unit: 'quả',
          explain: `Đếm từng hàng: ${items[0].count} + ${items[1].count} + ${items[2].count} = ${total} (quả).`,
          hintHtml: `Đếm số hình ở mỗi hàng rồi cộng 3 số đó lại nhé!`
        };
      }
      const maxItem = items.reduce((a, b) => (a.count >= b.count ? a : b));
      const minItem = items.reduce((a, b) => (a.count <= b.count ? a : b));
      const diffCount = maxItem.count - minItem.count;
      return {
        prompt: `Loại quả nhiều nhất hơn loại quả ít nhất bao nhiêu quả?`,
        visualHtml: table,
        type: !forceChoice && Math.random() < 0.45 ? 'input' : 'choice',
        choices: buildNumericChoices(diffCount, [-1, 1, 2, -2, 3]),
        answer: String(diffCount),
        unit: 'quả',
        explain: `Nhiều nhất là ${maxItem.label} (${maxItem.count} quả), ít nhất là ${minItem.label} (${minItem.count} quả). Chênh lệch: ${maxItem.count} - ${minItem.count} = ${diffCount} quả.`,
        hintHtml: `Tìm hàng nhiều nhất và hàng ít nhất rồi lấy số lớn trừ số bé!`
      };
    }

    if (diff === 'hard') {
      if (!forceChoice && Math.random() < 0.4) {
        const p1 = pick([12000, 15000, 18000]);
        const p2 = pick([7000, 9000, 11000]);
        const total = p1 + p2;
        return {
          prompt: `Bé mua 1 hộp sữa (${formatVnd(p1)}) và 1 cái bánh (${formatVnd(p2)}). Hãy chọn các tờ tiền để trả vừa đủ tổng tiền!`,
          visualHtml: `<div class="money-row"><div class="money-bill" style="background:#f8fafc;color:#0f172a;">🥛 Sữa: ${formatVnd(p1)}</div><div class="money-bill" style="background:#f8fafc;color:#0f172a;">🥐 Bánh: ${formatVnd(p2)}</div></div>`,
          type: 'money-pay',
          targetAmount: total,
          billChoices: [1000, 2000, 5000, 10000, 20000],
          answer: String(total),
          explain: `Tổng tiền 2 món là ${formatVnd(p1)} + ${formatVnd(p2)} = ${formatVnd(total)}.`,
          hintHtml: `Bước 1: Cộng giá hai món lại (${p1 / 1000} + ${p2 / 1000} nghìn).<br>Bước 2: Chọn các tờ tiền cho đủ tổng đó!`
        };
      }
      const paid = pick([20000, 50000]);
      const price = paid === 20000 ? pick([8000, 12000, 14000, 15000]) : pick([25000, 32000, 35000, 42000]);
      const change = paid - price;
      const item = pick(['hộp bút màu', 'quyển truyện tranh', 'chiếc ô tô đồ chơi']);
      const visual = `<div class="money-row"><div class="money-bill" style="${BILL_STYLES[paid]}">💵 Tờ ${formatVnd(paid)}</div></div>`;
      return {
        prompt: `Bé dùng tờ ${formatVnd(paid)} để mua một ${item} giá ${formatVnd(price)}. Hỏi cô bán hàng phải trả lại bé bao nhiêu tiền thừa?`,
        visualHtml: visual,
        type: 'choice',
        choices: buildVndChoices(change),
        answer: formatVnd(change),
        explain: `Số tiền thừa là: ${formatVnd(paid)} - ${formatVnd(price)} = ${formatVnd(change)}.`,
        hintHtml: `Tính ${paid / 1000} nghìn trừ đi ${price / 1000} nghìn rồi nhân thêm 1.000đ!`
      };
    }

    // EXPERT: Thiên tài (Biểu đồ tranh có tỉ lệ & Siêu thị mua nhiều món)
    const templates = [
      () => {
        // Biểu đồ tranh có quy ước 1 biểu tượng = 2 hoặc 5 học sinh
        const scale = pick([2, 5]);
        const c1 = randInt(2, 5);
        const c2 = randInt(2, 5);
        const c3 = randInt(2, 5);
        const rows = [
          { label: 'Bóng đá', icon: '⚽', n: c1 },
          { label: 'Bơi lội', icon: '🏊', n: c2 },
          { label: 'Cờ vua', icon: '♟️', n: c3 }
        ];
        const target = pick(rows);
        const ans = target.n * scale;
        const table = `
          <div style="text-align:center;width:100%;">
            <div style="font-weight:800;color:#b45309;margin-bottom:8px;">📌 Quy ước: Mỗi biểu tượng ứng với <strong>${scale} học sinh</strong></div>
            <table class="pictograph-table" style="margin:0 auto;">
              ${rows.map((r) => `<tr><th>${r.label}</th><td class="pictograph-icons">${r.icon.repeat(r.n)}</td></tr>`).join('')}
            </table>
          </div>
        `;
        return {
          prompt: `Quan sát biểu đồ (chú ý quy ước!) và cho biết có bao nhiêu bạn thích môn ${target.label}?`,
          visualHtml: table,
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(ans, [-scale, scale, -2, 2, -1, 1]),
          answer: String(ans),
          unit: 'bạn',
          explain: `Hàng ${target.label} có ${target.n} biểu tượng, mỗi biểu tượng là ${scale} bạn → ${scale} × ${target.n} = ${ans} bạn.`,
          hintHtml: `Đừng đếm mỗi hình là 1 nhé! Đếm số hình ở hàng ${target.label} rồi <strong>nhân với ${scale}</strong>!`
        };
      },
      () => {
        // Đi siêu thị mua 2 món với tờ 50.000đ hoặc 100.000đ
        const paid = pick([50000, 100000]);
        const p1 = paid === 50000 ? pick([12000, 15000, 18000]) : pick([25000, 32000, 35000]);
        const p2 = paid === 50000 ? pick([8000, 10000, 14000]) : pick([15000, 18000, 22000]);
        const change = paid - (p1 + p2);
        const visual = `
          <div class="money-row">
            <div class="money-bill" style="${BILL_STYLES[paid]}">💵 Trả: ${formatVnd(paid)}</div>
            <div class="money-bill" style="background:#f8fafc;color:#0f172a;">📓 Vở: ${formatVnd(p1)}</div>
            <div class="money-bill" style="background:#f8fafc;color:#0f172a;">🖍️ Bút: ${formatVnd(p2)}</div>
          </div>
        `;
        return {
          prompt: `Bé mua 1 quyển vở giá ${formatVnd(p1)} và 1 hộp bút giá ${formatVnd(p2)}. Bé đưa cô bán hàng ${formatVnd(paid)}. Hỏi bé được trả lại bao nhiêu tiền?`,
          visualHtml: visual,
          type: 'choice',
          choices: buildVndChoices(change),
          answer: formatVnd(change),
          explain: `Tổng tiền 2 món: ${formatVnd(p1)} + ${formatVnd(p2)} = ${formatVnd(p1 + p2)}. Tiền thừa: ${formatVnd(paid)} - ${formatVnd(p1 + p2)} = ${formatVnd(change)}.`,
          hintHtml: `Bước 1: Cộng giá 2 món đồ lại. Bước 2: Lấy ${formatVnd(paid)} trừ đi tổng đó!`
        };
      },
      () => {
        // Có X tiền, mua được tối đa mấy quyển vở giá Y?
        const price = pick([4000, 5000]);
        const qty = randInt(3, 6);
        const budget = price * qty + pick([0, 2000, 3000]);
        return {
          prompt: `Một quyển vở giá ${formatVnd(price)}. Với ${formatVnd(budget)}, bé mua được NHIỀU NHẤT bao nhiêu quyển vở như thế?`,
          visualHtml: `<div class="money-row"><div class="money-bill" style="background:#fef08a;color:#854d0e;">💰 Bé có: ${formatVnd(budget)}</div></div>`,
          type: !forceChoice && Math.random() < 0.5 ? 'input' : 'choice',
          choices: buildNumericChoices(qty, [-1, 1, 2, -2]),
          answer: String(qty),
          unit: 'quyển',
          explain: `${qty} quyển có giá ${formatVnd(price * qty)} (≤ ${formatVnd(budget)}). Nếu mua ${qty + 1} quyển sẽ cần ${formatVnd(price * (qty + 1))}, không đủ tiền. Vậy mua được nhiều nhất ${qty} quyển.`,
          hintHtml: `Nhẩm bảng nhân ${price / 1000}: ${price / 1000} nghìn × mấy thì gần bằng (không vượt quá) ${budget / 1000} nghìn?`
        };
      }
    ];
    return pick(templates)();
  }

  /* -------------------- ĐỀ TOÁN BỐI CẢNH VIỆT NAM (đổi vật phẩm & số mỗi lần) -------------------- */

  const VN_FRUITS = ['quả xoài', 'quả cam', 'quả chuối', 'quả ổi', 'quả mận', 'quả na', 'quả bưởi', 'quả dưa hấu'];
  const VN_SELLERS = ['Bà Hai', 'Cô Ba', 'Chú Tư', 'Bác Năm', 'Dì Sáu', 'Ông Bảy'];
  const VN_KIDS = ['Lan', 'Minh', 'Hoa', 'Nam', 'Mai', 'Tuấn', 'An', 'Linh', 'Bảo', 'Chi'];
  const VN_TREATS = ['cái kẹo', 'cái bánh', 'viên bi', 'cái bút chì', 'bông hoa', 'tờ giấy màu'];
  const VN_PLACES = ['chợ quê', 'siêu thị', 'vườn nhà', 'sân trường', 'hội chợ sách'];

  function genVietContext(diff, forceChoice) {
    const templates = {
      easy: [
        () => {
          const fruit = pick(VN_FRUITS);
          const seller = pick(VN_SELLERS);
          const a = randInt(12, 40);
          const b = randInt(11, 38);
          return {
            prompt: `${seller} bán ở ${pick(VN_PLACES)} được ${a} ${fruit} buổi sáng và ${b} ${fruit} buổi chiều. Cả ngày ${seller} bán được bao nhiêu ${fruit}?`,
            unit: fruit,
            ans: a + b,
            explain: `Cả ngày bán được: ${a} + ${b} = ${a + b} (${fruit}).`,
            hintHtml: `Gộp số buổi sáng và buổi chiều lại → phép <strong>Cộng (+)</strong>: ${a} + ${b}.`
          };
        },
        () => {
          const kid = pick(VN_KIDS);
          const treat = pick(VN_TREATS);
          const a = randInt(30, 60);
          const b = randInt(8, 25);
          return {
            prompt: `${kid} có ${a} ${treat}. ${kid} tặng bạn ${b} ${treat}. Hỏi ${kid} còn lại bao nhiêu ${treat}?`,
            unit: treat,
            ans: a - b,
            explain: `Số ${treat} còn lại: ${a} - ${b} = ${a - b} (${treat}).`,
            hintHtml: `Từ khóa <strong>"tặng đi / còn lại"</strong> → phép <strong>Trừ (-)</strong>: ${a} - ${b}.`
          };
        }
      ],
      medium: [
        () => {
          const k = pick([2, 3, 4, 5]);
          const n = randInt(3, 9);
          return {
            prompt: `Mỗi bàn học có ${k} bạn ngồi. Lớp 2A có ${n} bàn như vậy. Hỏi lớp 2A có bao nhiêu bạn ngồi?`,
            unit: 'bạn',
            ans: k * n,
            explain: `${n} bàn, mỗi bàn ${k} bạn: ${k} × ${n} = ${k * n} (bạn).`,
            hintHtml: `Mỗi nhóm có ${k} bạn, có ${n} nhóm → phép <strong>Nhân (×)</strong>: ${k} × ${n}.`
          };
        },
        () => {
          const k = pick([2, 3, 4, 5]);
          const each = randInt(3, 9);
          const kid = pick(VN_KIDS);
          const treat = pick(VN_TREATS);
          return {
            prompt: `Cô giáo chia đều ${k * each} ${treat} cho ${k} bạn. Mỗi bạn nhận được bao nhiêu ${treat}?`,
            unit: treat,
            ans: each,
            explain: `Mỗi bạn nhận: ${k * each} : ${k} = ${each} (${treat}).`,
            hintHtml: `Chia đều ${k * each} cho ${k} bạn → phép <strong>Chia (:)</strong>. Nhớ bảng nhân ${k} nhé! (${kid} cũng nhớ bảng nhân ${k} đó).`
          };
        }
      ],
      hard: [
        () => {
          const a = randInt(60, 99);
          const b = randInt(10, 28);
          const c = randInt(10, 28);
          return {
            prompt: `Mẹ có ${a} nghìn đồng đi chợ. Mẹ mua rau hết ${b} nghìn đồng, mua cá hết ${c} nghìn đồng. Hỏi mẹ còn lại bao nhiêu nghìn đồng?`,
            unit: 'nghìn đồng',
            ans: a - b - c,
            explain: `Mẹ đã tiêu: ${b} + ${c} = ${b + c} (nghìn đồng). Mẹ còn lại: ${a} - ${b + c} = ${a - b - c} (nghìn đồng).`,
            hintHtml: `Bước 1: Tính tổng tiền đã tiêu ${b} + ${c}.<br>Bước 2: Lấy ${a} trừ đi số tiền đã tiêu.`
          };
        },
        () => {
          const kid = pick(VN_KIDS);
          const per = pick([2, 3, 4, 5]);
          const days = randInt(3, 8);
          const extra = randInt(4, 15);
          return {
            prompt: `${kid} đọc mỗi ngày ${per} trang truyện. Sau ${days} ngày ${kid} đọc thêm ${extra} trang nữa. Hỏi ${kid} đã đọc tất cả bao nhiêu trang?`,
            unit: 'trang',
            ans: per * days + extra,
            explain: `${days} ngày đọc: ${per} × ${days} = ${per * days} (trang). Tất cả: ${per * days} + ${extra} = ${per * days + extra} (trang).`,
            hintHtml: `Bước 1: Tính số trang đọc trong ${days} ngày: ${per} × ${days}.<br>Bước 2: Cộng thêm ${extra} trang.`
          };
        }
      ],
      expert: [
        () => {
          const boxes = randInt(5, 9);
          const per = pick([3, 4, 5]);
          const given = randInt(2, boxes - 2);
          return {
            prompt: `Cửa hàng có ${boxes} hộp bút chì, mỗi hộp ${per} chiếc. Cô bán đi ${given} hộp. Hỏi cửa hàng còn lại bao nhiêu chiếc bút chì?`,
            unit: 'chiếc',
            ans: (boxes - given) * per,
            explain: `Còn lại ${boxes} - ${given} = ${boxes - given} (hộp). Số bút: ${boxes - given} × ${per} = ${(boxes - given) * per} (chiếc).`,
            hintHtml: `Bước 1: Tính số hộp còn lại ${boxes} - ${given}.<br>Bước 2: Nhân với ${per} chiếc mỗi hộp.`
          };
        },
        () => {
          const k = pick([2, 3, 4, 5]);
          const each = randInt(4, 9);
          const kid = pick(VN_KIDS);
          const more = randInt(5, 20);
          return {
            prompt: `${kid} chia đều ${k * each} viên bi vào ${k} túi. Sau đó ${kid} bỏ thêm ${more} viên bi vào một túi. Hỏi túi đó có bao nhiêu viên bi?`,
            unit: 'viên bi',
            ans: each + more,
            explain: `Mỗi túi lúc đầu: ${k * each} : ${k} = ${each} (viên). Túi được bỏ thêm: ${each} + ${more} = ${each + more} (viên bi).`,
            hintHtml: `Bước 1: Chia đều ${k * each} cho ${k} túi.<br>Bước 2: Cộng thêm ${more} viên vào một túi.`
          };
        }
      ]
    };
    const pool = templates[diff] || templates.easy;
    return formatWordQuestion(pick(pool)(), forceChoice, 0.45);
  }

  function genWordProblemsMixed(diff, forceChoice) {
    if (Math.random() < 0.4) return genVietContext(diff, forceChoice);
    return genWordProblems(diff, forceChoice);
  }

  const GENERATORS = {
    'add-sub-100': genAddSub100,
    'numbers-1000': genNumbers1000,
    'add-sub-1000': genAddSub1000,
    'mul-div-2-5': genMulDiv,
    'word-problems': genWordProblemsMixed,
    'time-calendar': genTimeCalendar,
    'geometry-measure': genGeometryMeasure,
    'money-stats': genMoneyStats
  };

  function generateQuestion(topicId, difficulty = 'easy', options = {}) {
    const topic = TOPICS.find((t) => t.id === topicId) || TOPICS[0];
    const gen = GENERATORS[topic.id] || genAddSub100;
    const recentSet = options.avoidPrompts;

    let q = null;
    for (let attempt = 0; attempt < 12; attempt++) {
      q = gen(difficulty, Boolean(options.forceChoice));
      if (!recentSet || !recentSet.has(q.prompt)) break;
    }

    const normalizedAnswer = q.type === 'input' && q.rawAnswer ? q.rawAnswer : q.answer;

    return {
      id: `${topic.id}-${difficulty}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      topicId: topic.id,
      topicName: topic.name,
      difficulty,
      diffLabel: DIFF_LABELS[difficulty] || DIFF_LABELS.easy,
      prompt: q.prompt,
      visualHtml: q.visualHtml || '',
      type: q.type,
      orderDir: q.orderDir || '',
      initialTime: q.initialTime || '',
      stepMinutes: q.stepMinutes || 0,
      targetAmount: q.targetAmount || 0,
      billChoices: q.billChoices || [],
      choices: q.choices || [],
      answer: normalizedAnswer,
      unit: q.unit || '',
      explain: q.explain,
      hintHtml: q.hintHtml
    };
  }

  function generateMixedQuestion(difficulty = 'easy', options = {}) {
    const pool = options.speedMode
      ? ['add-sub-100', 'numbers-1000', 'add-sub-1000', 'mul-div-2-5', 'geometry-measure']
      : TOPICS.map((t) => t.id);
    const topicId = pick(pool);
    return generateQuestion(topicId, difficulty, options);
  }

  function generateTreasureQuestions(difficulty = 'medium') {
    const pickUntil = (topicId, diff, predicate) => {
      for (let i = 0; i < 40; i++) {
        const q = generateQuestion(topicId, diff);
        if (predicate(q)) return q;
      }
      return generateQuestion(topicId, diff);
    };
    const q1 = Math.random() < 0.5
      ? pickUntil('time-calendar', difficulty, (q) => q.type === 'clock-set')
      : pickUntil('geometry-measure', difficulty === 'easy' ? 'medium' : difficulty, (q) => q.visualHtml.includes('Thước kẻ') || q.type === 'order');
    const q2 = pickUntil('add-sub-100', difficulty === 'easy' ? 'medium' : difficulty, (q) =>
      q.visualHtml.includes('Tháp số') || q.visualHtml.includes('Cỗ máy') || q.visualHtml.includes('Cân thăng bằng')
    );
    const q3 = pickUntil('money-stats', difficulty, (q) => q.type === 'money-pay');
    return [q1, q2, q3];
  }

  global.MathCurriculum = {
    TOPICS,
    BADGES,
    MONSTERS,
    SHOP_HEROES,
    SHOP_THEMES,
    HERO_NAMES,
    DIFF_LABELS,
    renderClockSvg,
    formatVnd,
    BILL_STYLES,
    getTowerDifficulty,
    generateQuestion,
    generateMixedQuestion,
    generateTreasureQuestions
  };
})(window);
