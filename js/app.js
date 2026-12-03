import { buildWordChain } from "./word-chain.js";

const STORAGE_KEY = "schulte-lianxi:v1";
const SIZES = [3, 4, 5, 6, 7, 8, 9];
const QIAN_ZI_WEN =
  "天地玄黄宇宙洪荒日月盈昃辰宿列张寒来暑往秋收冬藏闰余成岁律吕调阳云腾致雨露结为霜金生丽水玉出昆冈剑号巨阙珠称夜光果珍李柰菜重芥姜海咸河淡鳞潜羽翔龙师火帝鸟官人皇始";

const COLOR_NAMES = [
  { id: "red", name: "红", bg: "#c44732", ink: "#fffdf8" },
  { id: "orange", name: "橙", bg: "#d97a24", ink: "#1e1a14" },
  { id: "yellow", name: "黄", bg: "#d7b329", ink: "#1e1a14" },
  { id: "green", name: "绿", bg: "#2a7a5b", ink: "#fffdf8" },
  { id: "cyan", name: "青", bg: "#1b8588", ink: "#fffdf8" },
  { id: "blue", name: "蓝", bg: "#2e5fc9", ink: "#fffdf8" },
  { id: "purple", name: "紫", bg: "#6d46b8", ink: "#fffdf8" },
];

const SHAPES = [
  { id: "circle", name: "圆" },
  { id: "square", name: "方" },
  { id: "triangle", name: "三角" },
  { id: "diamond", name: "菱" },
  { id: "star", name: "星" },
  { id: "hexagon", name: "六边" },
];

function shapeSvg(kind, fill) {
  const paths = {
    circle: '<circle cx="12" cy="12" r="9"/>',
    square: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
    triangle: '<polygon points="12,3 21,20 3,20"/>',
    diamond: '<polygon points="12,2 22,12 12,22 2,12"/>',
    star: '<polygon points="12,2 14.8,8.6 22,9.2 16.4,14 18.2,21.2 12,17.6 5.8,21.2 7.6,14 2,9.2 9.2,8.6"/>',
    hexagon: '<polygon points="12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7"/>',
  };
  const body = paths[kind];
  if (!body) return "";
  const fillAttr = fill ? ` fill="${escapeHtml(fill)}"` : ' fill="currentColor"';
  return `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"${fillAttr}>${body}</svg>`;
}


const VARIANTS = [
  {
    id: "classic",
    group: "基础",
    name: "经典数字",
    blurb: "从 1 依次点到最大数。可调 3×3 到 9×9，默认 5×5。",
  },
  {
    id: "reverse",
    group: "基础",
    name: "倒序数字",
    blurb: "从最大数点回 1，练习反向搜寻。",
  },
  {
    id: "letters",
    group: "文字",
    name: "字母格",
    blurb: "按拉丁字母顺序点选。超过 26 个格时按 A、B…Z、AA、AB 排列。",
  },
  {
    id: "letters-reverse",
    group: "文字",
    name: "字母倒序",
    blurb: "从最后一个字母点回 A。",
  },
  {
    id: "hanzi",
    group: "文字",
    name: "汉字格",
    blurb: "按《千字文》开头的固定字序点选，每个字只出现一次。",
  },
  {
    id: "word-chain",
    group: "文字",
    name: "词语接龙",
    blurb: "棋盘上是常用词语。按接龙顺序点选：当前词的最后一个字，必须是下一个词的第一个字。例如：开花 → 花朵 → 朵云。开局会在棋盘上标出第一个词，之后请自己用尾字去找下一个词，不会预先公布目标。",
  },
  {
    id: "roman",
    group: "文字",
    name: "罗马数字",
    blurb: "按 I、II、III… 的顺序点选。",
  },
  {
    id: "color-stroop",
    group: "干扰",
    name: "颜色干扰",
    blurb: "仍按数字顺序点选，格内色名与底色常常不一致，作为视觉干扰。请看数字。",
  },
  {
    id: "color-names",
    group: "干扰",
    name: "色名格",
    blurb: "按「红1、橙1、黄1…」的文字与序号点选，不靠底色判断，色觉差异也可练。",
  },
  {
    id: "shapes",
    group: "颜色形状",
    name: "形状格",
    blurb: "圆、方、三角、菱、星、六边，按形状种类再按序号点选。每格都有形状和文字，颜色只是外观。",
  },
  {
    id: "color-shapes",
    group: "颜色形状",
    name: "颜色形状组合",
    blurb: "红圆、红方、红三角…或先按形状再按颜色。同时用形状和文字标签，不只靠颜色区分。",
  },
  {
    id: "even",
    group: "筛选",
    name: "只点偶数",
    blurb: "格子里有全部数字，但只按 2、4、6… 的顺序点偶数。",
  },
  {
    id: "odd",
    group: "筛选",
    name: "只点奇数",
    blurb: "只按 1、3、5… 的顺序点奇数。",
  },
  {
    id: "dual",
    group: "筛选",
    name: "双序列",
    blurb: "甲、乙两套编号。默认交错点选（甲1、乙1、甲2…），也可用圆形与菱形区分，不只靠颜色。",
  },
  {
    id: "scatter",
    group: "空间",
    name: "散点舒尔特",
    blurb: "数字位置不规则，仍按 1、2、3… 点选。",
  },
  {
    id: "diamond-num",
    group: "空间",
    name: "棱形数字",
    blurb: "每个格子都是棱形，一块挨一块拼成棋盘。数字写在格子里，按 1、2、3… 点选。可选 3 到 9 阶（n 阶共 n² 格），也可搭配现有玩法。",
  },
  {
    id: "mirror",
    group: "空间",
    name: "镜面数字",
    blurb: "数字左右镜像显示，仍按 1、2、3… 点选。",
  },
];


const MODES = [
  {
    id: "standard",
    name: "计时练习",
    blurb: "按顺序点完一局，记录用时和点错次数。这是默认玩法。",
  },
  {
    id: "gaze",
    name: "中央注视",
    blurb: "棋盘正中有固定注视点。尽量盯着它，用余光去找目标。",
  },
  {
    id: "flash",
    name: "闪现记忆",
    blurb: "先看几秒（可调），然后内容被遮住，凭记忆按顺序点。点错会短暂揭开你点到的那一格。",
  },
  {
    id: "timed",
    name: "限时挑战",
    blurb: "在规定时间内尽量按顺序点完。时间到就结算；提前点完也算完成。",
  },
  {
    id: "climb",
    name: "累增闯关",
    blurb: "从较小的格子开始，点完一局自动加大一阶，一路累计总用时。",
  },
  {
    id: "missing",
    name: "找缺失",
    blurb: "棋盘里少了一项，从候选里把它找出来。",
  },
  {
    id: "sudden",
    name: "失误即止",
    blurb: "点错就立刻结束本局。看看一次能点对多远。",
  },
  {
    id: "reshuffle",
    name: "步步打乱",
    blurb: "每点对一项，剩下还没点的格子就会换位置，再去找下一项。",
  },
];

function modeById(id) {
  return MODES.find((item) => item.id === id) || MODES[0];
}

function cellDisplay(cell) {
  if (!cell) return "";
  return cell.sub ? `${cell.label}${cell.sub}` : String(cell.label || "");
}

function colName(n) {
  let s = "";
  while (n > 0) {
    n -= 1;
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26);
  }
  return s;
}

function toRoman(num) {
  const map = [
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let s = "";
  for (const [v, g] of map) {
    while (num >= v) {
      s += g;
      num -= v;
    }
  }
  return s;
}

function letterSequence(count) {
  return Array.from({ length: count }, (_, i) => colName(i + 1));
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function jitteredPositions(n) {
  const positions = [];
  const cell = 100 / n;
  const size = Math.min(cell * 0.64, 18);
  const maxJitter = Math.max(0.4, (cell - size) * 0.42);
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const x = c * cell + (cell - size) / 2 + (Math.random() * 2 - 1) * maxJitter;
      const y = r * cell + (cell - size) / 2 + (Math.random() * 2 - 1) * maxJitter;
      positions.push({
        x: Math.max(0.7, Math.min(100 - size - 0.7, x)),
        y: Math.max(0.7, Math.min(100 - size - 0.7, y)),
        w: size,
        h: size,
      });
    }
  }
  return shuffle(positions);
}

function diamondPositions(n) {
  const margin = 0.8;
  const D = (100 - margin * 2) / n;
  const pitch = D / 2;
  /* Grow each tile by a fraction of the board so subpixel seams close,
     without opening a visible gap. 0.35% of the board is about 1px on a phone. */
  const size = D + 0.35;
  const positions = [];
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const cx = margin + D / 2 + (i + j) * pitch;
      const cy = margin + D / 2 + (i - j + (n - 1)) * pitch;
      positions.push({
        x: cx - size / 2,
        y: cy - size / 2,
        w: size,
        h: size,
      });
    }
  }
  return positions;
}

function isDiamondVariant(id) {
  return id === "diamond-num";
}

function isWordChainVariant(id) {
  return id === "word-chain";
}

function nextHudLabel() {
  if (state.modeId === "missing") return "任务";
  if (isWordChainVariant(state.variantId)) return "接龙";
  return "下一项";
}

function nextHudValue() {
  if (state.modeId === "missing") return "找出缺失项";
  if (isWordChainVariant(state.variantId)) {
    return state.next === 0 ? "从高亮的词起头" : "用尾字接下一个词";
  }
  return currentTarget();
}

function nextStepPhrase() {
  if (isWordChainVariant(state.variantId)) {
    return state.next === 0 ? "请从棋盘上标出的词开始" : "请用刚才那个词的尾字去接下一个词";
  }
  return `下一项是 ${currentTarget()}`;
}

function formatSize(size, variantId) {
  const id = variantId || state.variantId;
  if (isDiamondVariant(id)) return `${size} 阶（${size * size} 格）`;
  return `${size}×${size}`;
}

function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms));
  const cs = Math.floor(total / 10) % 100;
  const s = Math.floor(total / 1000) % 60;
  const m = Math.floor(total / 60000);
  const pad = (n) => String(n).padStart(2, "0");
  if (m > 0) return `${m}:${pad(s)}.${pad(cs)}`;
  return `${s}.${pad(cs)} 秒`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function defaultOptions(variantId) {
  const options = { scatter: variantId === "scatter" };
  if (isDiamondVariant(variantId) || isWordChainVariant(variantId)) options.scatter = false;
  if (variantId === "dual") options.dualMode = "interleave";
  if (variantId === "color-shapes") options.comboMode = "color-then-shape";
  return options;
}

function scoreKey(variantId, size, options, modeId = state.modeId) {
  const opt = options || {};
  const bits = Object.keys(opt)
    .sort()
    .filter((k) => k !== "scatter" || opt[k] || variantId === "scatter")
    .map((k) => `${k}=${opt[k]}`);
  const mode = modeId || "standard";
  const extra = [];
  if (mode === "flash") extra.push(`flash=${state.flashSeconds}`);
  if (mode === "timed") extra.push(`limit=${state.timedSeconds}`);
  if (mode === "climb") extra.push(`climb=${state.climbFrom}-${state.climbTo}`);
  const rest = [...bits, ...extra].filter(Boolean).join(",");
  return `${mode}|${variantId}:${size}:${rest}`;
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { theme: "light", sound: false, countdown: true, scores: {}, modeId: "standard", flashSeconds: 5, timedSeconds: 30, climbFrom: 3, climbTo: 9 };
    }
    const data = JSON.parse(raw);
    const modeId = MODES.some((m) => m.id === data.modeId) ? data.modeId : "standard";
    return {
      theme: data.theme === "dark" ? "dark" : "light",
      sound: Boolean(data.sound),
      countdown: data.countdown !== false,
      scores: data.scores && typeof data.scores === "object" ? data.scores : {},
      modeId,
      flashSeconds: [3, 5, 8, 10].includes(Number(data.flashSeconds)) ? Number(data.flashSeconds) : 5,
      timedSeconds: [15, 30, 45, 60].includes(Number(data.timedSeconds)) ? Number(data.timedSeconds) : 30,
      climbFrom: SIZES.includes(Number(data.climbFrom)) ? Number(data.climbFrom) : 3,
      climbTo: SIZES.includes(Number(data.climbTo)) ? Number(data.climbTo) : 9,
    };
  } catch {
    return { theme: "light", sound: false, countdown: true, scores: {}, modeId: "standard", flashSeconds: 5, timedSeconds: 30, climbFrom: 3, climbTo: 9 };
  }
}

function saveStore() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      theme: state.theme,
      sound: state.sound,
      countdown: state.countdown,
      scores: state.scores,
      modeId: state.modeId,
      flashSeconds: state.flashSeconds,
      timedSeconds: state.timedSeconds,
      climbFrom: state.climbFrom,
      climbTo: state.climbTo,
    }),
  );
}

function variantById(id) {
  return VARIANTS.find((item) => item.id === id);
}

function buildExercise(variantId, size, options) {
  const count = size * size;
  const scatter = !isDiamondVariant(variantId) && !isWordChainVariant(variantId) && (Boolean(options.scatter) || variantId === "scatter");
  let items = [];
  let hint = "";
  let preview = [];

  const fromLabels = (labels, extra) => {
    items = labels.map((label, index) => ({
      id: `c-${index}`,
      label: String(label),
      seqIndex: index,
      isTarget: true,
      ...(extra ? extra(label, index) : {}),
    }));
    preview = labels.slice();
  };

  if (variantId === "classic" || variantId === "scatter" || variantId === "diamond-num") {
    fromLabels(Array.from({ length: count }, (_, i) => i + 1));
    hint = variantId === "diamond-num"
      ? `每个格子都是棱形，彼此紧贴。从 1 依次点到 ${count}。`
      : `从 1 依次点到 ${count}。`;
  } else if (variantId === "reverse") {
    fromLabels(Array.from({ length: count }, (_, i) => count - i));
    hint = `从 ${count} 倒序点回 1。`;
  } else if (variantId === "letters") {
    const labels = letterSequence(count);
    fromLabels(labels);
    hint = `按字母顺序点选：${labels.slice(0, 4).join("、")}…${labels[count - 1]}。`;
  } else if (variantId === "letters-reverse") {
    const labels = letterSequence(count).reverse();
    fromLabels(labels);
    hint = `按倒序点选：${labels[0]} 到 A。`;
  } else if (variantId === "hanzi") {
    const labels = Array.from(QIAN_ZI_WEN).slice(0, count);
    fromLabels(labels);
    hint = "按《千字文》开头的字序点选，请看练习页上方的当前目标。";
  } else if (variantId === "word-chain") {
    const labels = buildWordChain(count);
    fromLabels(labels);
    hint = "按词语接龙点选：当前词的最后一个字，必须是下一个词的第一个字。例如：开花 → 花朵 → 朵云。开局请点棋盘上标出的第一个词，之后用刚点的词的尾字去找下一个词，上方不会公布目标词。";
  } else if (variantId === "roman") {
    const labels = Array.from({ length: count }, (_, i) => toRoman(i + 1));
    fromLabels(labels);
    hint = `按罗马数字顺序点选：${labels.slice(0, 4).join("、")}…${labels[count - 1]}。`;
  } else if (variantId === "mirror") {
    fromLabels(Array.from({ length: count }, (_, i) => i + 1), () => ({ mirror: true }));
    hint = "数字是左右镜像的，仍按 1、2、3… 的数值顺序点选。";
  } else if (variantId === "color-stroop") {
    items = Array.from({ length: count }, (_, i) => {
      const word = COLOR_NAMES[i % COLOR_NAMES.length];
      const paint = COLOR_NAMES[(i + 2 + (i % 3)) % COLOR_NAMES.length];
      return {
        id: `c-${i}`,
        label: String(i + 1),
        sub: word.name,
        seqIndex: i,
        isTarget: true,
        bg: paint.bg,
        ink: paint.ink,
      };
    });
    preview = items.map((item) => item.label);
    hint = "只按数字 1、2、3… 的顺序点选。格里的色名和底色是干扰，请看数字本身。";
  } else if (variantId === "color-names") {
    items = Array.from({ length: count }, (_, i) => {
      const color = COLOR_NAMES[i % COLOR_NAMES.length];
      const round = Math.floor(i / COLOR_NAMES.length) + 1;
      const paint = COLOR_NAMES[(i + 3) % COLOR_NAMES.length];
      return {
        id: `c-${color.id}-${round}`,
        label: color.name,
        sub: String(round),
        seqIndex: i,
        isTarget: true,
        bg: paint.bg,
        ink: paint.ink,
      };
    });
    preview = items.map((item) => `${item.label}${item.sub}`);
    hint = "按色名再按序号：红1、橙1、黄1、绿1、青1、蓝1、紫1、红2… 请看文字，不要看底色。";
  } else if (variantId === "even" || variantId === "odd") {
    const wantEven = variantId === "even";
    items = Array.from({ length: count }, (_, i) => {
      const n = i + 1;
      const isTarget = wantEven ? n % 2 === 0 : n % 2 === 1;
      return { id: `c-${n}`, label: String(n), seqIndex: n, isTarget };
    });
    preview = items.filter((item) => item.isTarget).map((item) => item.label);
    hint = wantEven
      ? `只点偶数，顺序为 ${preview.slice(0, 5).join("、")}…`
      : `只点奇数，顺序为 ${preview.slice(0, 5).join("、")}…`;
  } else if (variantId === "dual") {
    const jiaCount = Math.ceil(count / 2);
    const yiCount = Math.floor(count / 2);
    items = [];
    for (let i = 1; i <= jiaCount; i += 1) {
      items.push({
        id: `jia-${i}`,
        label: `甲${i}`,
        seqIndex: i,
        group: "jia",
        isTarget: true,
        shape: "circle",
        bg: "#f3d4c8",
        ink: "#6a2a16",
      });
    }
    for (let i = 1; i <= yiCount; i += 1) {
      items.push({
        id: `yi-${i}`,
        label: `乙${i}`,
        seqIndex: i,
        group: "yi",
        isTarget: true,
        shape: "diamond",
        bg: "#f3e7b8",
        ink: "#5a4710",
      });
    }
    const jia = items.filter((item) => item.group === "jia");
    const yi = items.filter((item) => item.group === "yi");
    if (options.dualMode === "sequential") {
      preview = [...jia, ...yi].map((item) => item.label);
      hint = `先按甲1到甲${jiaCount}，再按乙1到乙${yiCount}。甲是圆形，乙是菱形。`;
    } else {
      preview = [];
      for (let i = 1; i <= jiaCount; i += 1) {
        preview.push(`甲${i}`);
        if (i <= yiCount) preview.push(`乙${i}`);
      }
      hint = "交错点选：甲1、乙1、甲2、乙2… 甲是圆形，乙是菱形，不只靠颜色。";
    }
  } else if (variantId === "shapes") {
    for (let i = 0; i < count; i += 1) {
      const shape = SHAPES[i % SHAPES.length];
      const round = Math.floor(i / SHAPES.length) + 1;
      const color = COLOR_NAMES[i % COLOR_NAMES.length];
      items.push({
        id: `shape-${shape.id}-${round}`,
        label: shape.name,
        sub: String(round),
        seqIndex: i,
        isTarget: true,
        glyph: shape.id,
        glyphColor: color.bg,
      });
    }
    preview = items.map((item) => `${item.label}${item.sub}`);
    hint = "按形状再按序号点选：圆1、方1、三角1、菱1、星1、六边1、圆2… 请看形状和文字，颜色只是外观。";
  } else if (variantId === "color-shapes") {
    const colorFirst = options.comboMode !== "shape-then-color";
    const primary = colorFirst ? COLOR_NAMES : SHAPES;
    const secondary = colorFirst ? SHAPES : COLOR_NAMES;
    const cycle = primary.length * secondary.length;
    for (let i = 0; i < count; i += 1) {
      const round = Math.floor(i / cycle) + 1;
      const rest = i % cycle;
      const a = primary[Math.floor(rest / secondary.length)];
      const b = secondary[rest % secondary.length];
      const color = colorFirst ? a : b;
      const shape = colorFirst ? b : a;
      const base = colorFirst ? `${color.name}${shape.name}` : `${shape.name}${color.name}`;
      const needRound = count > cycle;
      items.push({
        id: `combo-${color.id}-${shape.id}-${round}`,
        label: base,
        sub: needRound ? String(round) : "",
        seqIndex: i,
        isTarget: true,
        glyph: shape.id,
        glyphColor: color.bg,
      });
    }
    preview = items.map((item) => (item.sub ? `${item.label}${item.sub}` : item.label));
    hint = colorFirst
      ? "按颜色再按形状：红圆、红方、红三角、红菱、红星、红六边、橙圆… 请同时看文字和形状，不要只看颜色。"
      : "按形状再按颜色：圆红、圆橙、圆黄… 然后换下一种形状。每格都有文字和对应形状。";
  } else {
    throw new Error(`未知变体：${variantId}`);
  }

  let sequenceIds;
  if (variantId === "dual") {
    const jiaCount = Math.ceil(count / 2);
    const yiCount = Math.floor(count / 2);
    if (options.dualMode === "sequential") {
      sequenceIds = [
        ...Array.from({ length: jiaCount }, (_, i) => `jia-${i + 1}`),
        ...Array.from({ length: yiCount }, (_, i) => `yi-${i + 1}`),
      ];
    } else {
      sequenceIds = [];
      for (let i = 1; i <= jiaCount; i += 1) {
        sequenceIds.push(`jia-${i}`);
        if (i <= yiCount) sequenceIds.push(`yi-${i}`);
      }
    }
  } else {
    sequenceIds = items
      .filter((item) => item.isTarget)
      .sort((a, b) => a.seqIndex - b.seqIndex)
      .map((item) => item.id);
  }

  const layout = variantId === "diamond-num" ? "diamond" : scatter ? "scatter" : "grid";
  const positions = layout === "diamond"
    ? shuffle(diamondPositions(size))
    : layout === "scatter"
      ? jitteredPositions(size)
      : null;
  const cells = shuffle(items).map((item, index) => ({
    ...item,
    done: false,
    pos: positions ? positions[index] : null,
  }));

  return {
    cells,
    sequenceIds,
    hint,
    preview,
    scatter,
    layout,
    targetCount: sequenceIds.length,
  };
}

const root = document.getElementById("app");
const stored = loadStore();

const state = {
  view: "home",
  theme: stored.theme,
  sound: stored.sound,
  countdown: stored.countdown,
  scores: stored.scores,
  variantId: null,
  modeId: stored.modeId || "standard",
  flashSeconds: stored.flashSeconds || 5,
  timedSeconds: stored.timedSeconds || 30,
  climbFrom: stored.climbFrom || 3,
  climbTo: stored.climbTo || 9,
  size: 5,
  options: {},
  exercise: null,
  next: 0,
  errors: 0,
  startedAt: 0,
  elapsed: 0,
  phase: "idle",
  countdownValue: 3,
  liveMessage: "",
  lastResult: null,
  timerId: 0,
  countdownId: 0,
  peekTimer: 0,
  previewEndsAt: 0,
  climbTimer: 0,
  climb: null,
};

let audioCtx = null;

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", state.theme === "dark" ? "#16130f" : "#f3eee4");
}

function beep(kind) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new AudioContext();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = kind === "ok" ? 720 : kind === "done" ? 523.25 : 196;
    gain.gain.value = 0.04;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.09);
    osc.stop(audioCtx.currentTime + 0.1);
  } catch {
    // Ignore audio errors (autoplay or missing API).
  }
}

function bestForVariant(variantId) {
  const entries = Object.entries(state.scores).filter(([key]) => {
    const body = key.includes("|") ? key.split("|").slice(1).join("|") : key;
    return body.startsWith(`${variantId}:`);
  });
  if (!entries.length) return null;
  entries.sort(compareScoreRows);
  return { key: entries[0][0], ...entries[0][1] };
}

function compareScoreRows(a, b) {
  const ac = a[1].kind !== "progress";
  const bc = b[1].kind !== "progress";
  if (ac && !bc) return -1;
  if (!ac && bc) return 1;
  if (ac && bc) return (a[1].bestMs || 0) - (b[1].bestMs || 0);
  return (b[1].bestProgress || 0) - (a[1].bestProgress || 0);
}

function bestForMode(modeId) {
  const entries = Object.entries(state.scores).filter(([key]) => {
    if (key.includes("|")) return key.startsWith(`${modeId}|`);
    return modeId === "standard";
  });
  if (!entries.length) return null;
  entries.sort(compareScoreRows);
  return { key: entries[0][0], ...entries[0][1] };
}

function formatScoreChip(row) {
  if (!row) return "";
  if (row.bestProgress != null && row.kind === "progress") {
    return `<span class="best-chip">本机最好 ${escapeHtml(String(row.bestProgress))} 项</span>`;
  }
  if (row.bestMs != null) {
    return `<span class="best-chip">本机最好 ${escapeHtml(formatTime(row.bestMs))}</span>`;
  }
  return "";
}

function describeScoreKey(key) {
  let modeId = "standard";
  let restKey = key;
  if (key.includes("|")) {
    const parts = key.split("|");
    modeId = parts[0];
    restKey = parts.slice(1).join("|");
  }
  const [variantId, size, rest] = restKey.split(":");
  const variant = variantById(variantId);
  const mode = modeById(modeId);
  const extras = [];
  if (rest && rest.includes("scatter=true") && variantId !== "scatter") extras.push("散点");
  if (rest && rest.includes("dualMode=sequential")) extras.push("先甲后乙");
  if (rest && rest.includes("dualMode=interleave")) extras.push("交错");
  if (rest && rest.includes("comboMode=color-then-shape")) extras.push("先颜色后形状");
  if (rest && rest.includes("comboMode=shape-then-color")) extras.push("先形状后颜色");
  if (rest && rest.includes("flash=")) extras.push(`记忆${rest.match(/flash=(\d+)/)?.[1] || ""}秒`);
  if (rest && rest.includes("limit=")) extras.push(`${rest.match(/limit=(\d+)/)?.[1] || ""}秒`);
  if (rest && rest.includes("climb=")) extras.push(rest.match(/climb=([0-9-]+)/)?.[1]?.replace("-", "→") || "闯关");
  const tail = extras.length ? ` · ${extras.join("、")}` : "";
  return `${mode.name} · ${variant ? variant.name : variantId} · ${formatSize(size, variantId)}${tail}`;
}

function iconSun() {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
}

function iconMoon() {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M16 13a6 6 0 0 1-7.5-7.5 7 7 0 1 0 7.5 7.5Z"/></svg>`;
}

function iconVolume(on) {
  return on
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4Z"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10"/></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4Z"/><path d="M17 10l4 4M21 10l-4 4"/></svg>`;
}

function syncCtx() {
  return {
    app: "schulte",
    getLocal: () => ({ scores: state.scores }),
    applyMerged: (payload) => {
      if (payload && payload.scores && typeof payload.scores === "object") {
        state.scores = payload.scores;
        saveStore();
      }
    },
    onChange: () => {
      if (state.view !== "play") render();
    },
  };
}

function hookSyncUi() {
  if (typeof LianxiSync === "undefined") return;
  const mountEl = root.querySelector("[data-sync-mount]");
  if (mountEl) LianxiSync.mount(mountEl, syncCtx());
}


function renderSisterNav() {
  const sites = [
    { id: "schulte", name: "舒尔特练习室", href: "https://schulte-lianxi.pages.dev/" },
    { id: "sudoku", name: "数独练习室", href: "https://shudu-lianxi.pages.dev/" },
    { id: "guandan", name: "掼蛋学堂", href: "https://guandan-xuetang.pages.dev/" }
  ];
  const items = sites.map((site) => {
    if (site.id === "schulte") {
      return `<span class="sister-nav-item is-current" aria-current="page">${site.name}</span>`;
    }
    return `<a class="sister-nav-item" href="${site.href}" rel="noopener">${site.name}</a>`;
  }).join("");
  return `<nav class="sister-nav" aria-label="练习站"><span class="sister-nav-label">练习站</span><span class="sister-nav-items">${items}</span></nav>`;
}

function renderTopbar(actions = "", { showSync = false } = {}) {
  const syncBtn = showSync
    ? `<button class="btn btn-ghost" type="button" data-action="open-sync">同步</button>`
    : "";
  return `
    <header class="topbar">
      <a class="brand" href="#home" data-action="home">
        <img class="brand-mark" src="./assets/favicon.svg" alt="">
        <span class="brand-text">
          <strong>舒尔特练习室</strong>
          <span>多种方格变体 · 可同步成绩</span>
        </span>
      </a>
      <div class="top-actions">
        ${actions}
        ${syncBtn}
        <button class="icon-btn" type="button" data-action="toggle-sound" aria-pressed="${state.sound}" aria-label="${state.sound ? "关闭提示音" : "开启提示音"}" title="${state.sound ? "关闭提示音" : "开启提示音"}">${iconVolume(state.sound)}</button>
        <button class="icon-btn" type="button" data-action="toggle-theme" aria-pressed="${state.theme === "dark"}" aria-label="${state.theme === "dark" ? "切换为浅色" : "切换为深色"}" title="${state.theme === "dark" ? "切换为浅色" : "切换为深色"}">${state.theme === "dark" ? iconSun() : iconMoon()}</button>
      </div>
    </header>`;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      ${renderSisterNav()}
      <p>这是练习工具，用来熟悉舒尔特方格的各种变体。目前没有可靠证据表明练习舒尔特表能显著提高阅读速度，或治疗注意力方面的问题。请把它当作计时练习，而不是医疗或康复方案。</p>
      <p>成绩可以只留在这台设备上。若使用同步码，成绩会保存在服务端、凭同步码访问；丢失同步码就无法找回。不收集姓名、邮箱。</p>
    </footer>
    <div data-sync-mount></div>`;
}

function renderHome() {
  const modeCards = MODES.map((mode) => {
    const bestHtml = formatScoreChip(bestForMode(mode.id));
    return `
      <button class="variant-card mode-card" type="button" data-action="open-setup" data-kind="mode" data-mode="${mode.id}">
        <p class="eyebrow">玩法</p>
        <h3>${escapeHtml(mode.name)}</h3>
        <p>${escapeHtml(mode.blurb)}</p>
        ${bestHtml}
      </button>`;
  }).join("");

  const cards = VARIANTS.map((variant) => {
    const bestHtml = formatScoreChip(bestForVariant(variant.id));
    return `
      <button class="variant-card" type="button" data-action="open-setup" data-kind="variant" data-id="${variant.id}">
        <p class="eyebrow">${escapeHtml(variant.group)} · 变体</p>
        <h3>${escapeHtml(variant.name)}</h3>
        <p>${escapeHtml(variant.blurb)}</p>
        ${bestHtml}
      </button>`;
  }).join("");

  const scoreEntries = Object.entries(state.scores).sort((a, b) => a[1].updatedAt < b[1].updatedAt ? 1 : -1);
  const scoresHtml = scoreEntries.length
    ? `
      <div class="section-head">
        <h2>本机成绩</h2>
        <button class="btn btn-ghost" type="button" data-action="clear-scores">清空成绩</button>
      </div>
      <div class="scores">
        <table class="score-table">
          <thead>
            <tr><th>玩法与变体</th><th>最好成绩</th><th>当时点错</th><th>练习次数</th></tr>
          </thead>
          <tbody>
            ${scoreEntries
              .map(
                ([key, row]) => `
              <tr>
                <td>${escapeHtml(describeScoreKey(key))}</td>
                <td>${escapeHtml(row.kind === "progress" && row.bestProgress != null ? `${row.bestProgress} 项` : formatTime(row.bestMs))}</td>
                <td>${row.bestErrors}</td>
                <td>${row.plays}</td>
              </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>`
    : `<div class="scores"><p class="empty-scores">还没有留下成绩。选一种变体或玩法开始练习即可。</p></div>`;

  return `
    <div class="shell">
      ${renderTopbar("", { showSync: true })}
      ${renderSisterNav()}
      <main>
        <section class="hero">
          <p class="eyebrow">练习工具</p>
          <h1>先选变体或玩法，再组合练习。</h1>
          <p class="lede">变体决定格子里是数字、字母还是形状；玩法决定怎么练，例如计时、闪现记忆或累增闯关。两者可以搭配。成绩默认保存在本机，也可以用同步码在多台设备间共用。</p>
          <p class="disclaimer">本站不做疗效宣传：舒尔特练习不能被当成提高阅读速度或治疗注意力问题的方案。若你正在处理阅读跳行，更直接的办法通常是在真实文句里做行追踪，而不是只打格子。</p>
        </section>
        <section>
          <div class="section-head">
            <h2>玩法</h2>
            <p class="muted section-note">怎么练：计时、注视、记忆、闯关等。</p>
          </div>
          <div class="variant-grid">${modeCards}</div>
        </section>
        <section>
          <div class="section-head">
            <h2>变体</h2>
            <p class="muted section-note">格子长什么样：数字、字母、形状等。</p>
          </div>
          <div class="variant-grid">${cards}</div>
        </section>
        <section>${scoresHtml}</section>
      </main>
      ${renderFooter()}
    </div>`;
}

function setupPreview() {
  try {
    const variantId = state.variantId || "classic";
    const size = state.modeId === "climb" ? state.climbFrom : state.size;
    if (isWordChainVariant(variantId)) {
      const count = size * size;
      return {
        hint: "开局会在棋盘上标出第一个词；点完后请根据尾字自己寻找，不会公布下一个词。",
        text: "例如：开花 → 花朵 → 朵云（每局生成新链，不预先公布本局顺序）",
        count: state.modeId === "missing" ? 1 : count,
        total: count,
        missing: "",
      };
    }
    const built = prepareExercise(variantId, size, state.options, state.modeId);
    const head = (built.preview || []).slice(0, 12).join("、");
    const more = (built.preview || []).length > 12 ? "…" : "";
    return { hint: built.hint, text: `${head}${more}`, count: built.targetCount, total: built.cells.length, missing: built.missingLabel || "" };
  } catch (error) {
    return { hint: String(error.message || error), text: "", count: 0, total: 0 };
  }
}

function prepareExercise(variantId, size, options, modeId = state.modeId) {
  const ex = buildExercise(variantId, size, options);
  if (modeId === "missing") applyMissing(ex);
  return ex;
}

function applyMissing(ex) {
  const pool = ex.cells.filter((cell) => ex.sequenceIds.includes(cell.id));
  if (!pool.length) return ex;
  const missing = pool[Math.floor(Math.random() * pool.length)];
  ex.missingId = missing.id;
  ex.missingLabel = cellDisplay(missing);
  ex.missingCell = { ...missing };
  const idx = ex.cells.findIndex((cell) => cell.id === missing.id);
  if (idx >= 0) {
    ex.cells[idx] = {
      id: "__hole__",
      label: "",
      sub: "",
      hole: true,
      done: true,
      pos: missing.pos || null,
    };
  }
  ex.choices = ex.sequenceIds.map((id) => {
    const source = id === missing.id ? missing : ex.cells.find((cell) => cell.id === id);
    return { id, label: cellDisplay(source) };
  });
  ex.choices = shuffle(ex.choices);
  ex.targetCount = 1;
  ex.hint = "棋盘里少了一项，请从下方候选中选出缺少的那一项。空格是故意留白的。";
  return ex;
}

function reshuffleRemaining() {
  const ex = state.exercise;
  if (!ex) return;
  const indices = [];
  ex.cells.forEach((cell, index) => {
    if (!cell.done && !cell.hole) indices.push(index);
  });
  if (indices.length <= 1) return;
  if (ex.layout === "scatter" || ex.layout === "diamond" || ex.scatter) {
    const positions = shuffle(indices.map((index) => (ex.cells[index].pos ? { ...ex.cells[index].pos } : null)));
    indices.forEach((index, i) => {
      ex.cells[index].pos = positions[i];
    });
  } else {
    const moved = shuffle(indices.map((index) => ex.cells[index]));
    indices.forEach((index, i) => {
      ex.cells[index] = moved[i];
    });
  }
  const board = root.querySelector(".board");
  if (!board) return;
  board.innerHTML = `${ex.cells.map(renderCell).join("")}${state.modeId === "gaze" ? `<div class="gaze-mark" aria-hidden="true"><span></span></div>` : ""}`;
  if (state.modeId === "flash") board.classList.add("is-concealed");
  scheduleBoardDensity();
  layoutDiamondBoard();
  markNextTarget();
}

function renderSetup() {
  const variant = variantById(state.variantId) || variantById("classic");
  const mode = modeById(state.modeId);
  const preview = setupPreview();
  const isClimb = state.modeId === "climb";
  const sizeLabel = isDiamondVariant(state.variantId)
    ? (isClimb ? "起始阶数" : "菱形阶数")
    : (isClimb ? "起始大小" : "格子大小");
  const sizeValue = isClimb ? state.climbFrom : state.size;
  const sizeChips = SIZES.map(
    (size) => `
      <button class="chip${sizeValue === size ? " is-active" : ""}" type="button" data-action="set-size" data-size="${size}" aria-pressed="${sizeValue === size}">${formatSize(size)}</button>`,
  ).join("");
  const endChips = SIZES.filter((size) => size >= state.climbFrom).map(
    (size) => `
      <button class="chip${state.climbTo === size ? " is-active" : ""}" type="button" data-action="set-climb-to" data-size="${size}" aria-pressed="${state.climbTo === size}">${formatSize(size)}</button>`,
  ).join("");

  const modeChips = MODES.map(
    (item) => `
      <button class="chip${state.modeId === item.id ? " is-active" : ""}" type="button" data-action="set-mode" data-mode="${item.id}" aria-pressed="${state.modeId === item.id}">${escapeHtml(item.name)}</button>`,
  ).join("");

  const variantOptions = VARIANTS.map(
    (item) => `<option value="${item.id}"${item.id === variant.id ? " selected" : ""}>${escapeHtml(item.group)} · ${escapeHtml(item.name)}</option>`,
  ).join("");

  const extra = [];
  if (state.variantId === "dual") {
    extra.push(`
      <div class="field">
        <span class="field-label">点选顺序</span>
        <div class="chips">
          <button class="chip${state.options.dualMode === "interleave" ? " is-active" : ""}" type="button" data-action="set-dual" data-mode="interleave" aria-pressed="${state.options.dualMode === "interleave"}">交错：甲1、乙1、甲2…</button>
          <button class="chip${state.options.dualMode === "sequential" ? " is-active" : ""}" type="button" data-action="set-dual" data-mode="sequential" aria-pressed="${state.options.dualMode === "sequential"}">先甲后乙</button>
        </div>
      </div>`);
  }
  if (state.variantId === "color-shapes") {
    extra.push(`
      <div class="field">
        <span class="field-label">点选顺序</span>
        <div class="chips">
          <button class="chip${state.options.comboMode !== "shape-then-color" ? " is-active" : ""}" type="button" data-action="set-combo" data-mode="color-then-shape" aria-pressed="${state.options.comboMode !== "shape-then-color"}">先颜色后形状：红圆、红方…</button>
          <button class="chip${state.options.comboMode === "shape-then-color" ? " is-active" : ""}" type="button" data-action="set-combo" data-mode="shape-then-color" aria-pressed="${state.options.comboMode === "shape-then-color"}">先形状后颜色：圆红、圆橙…</button>
        </div>
      </div>`);
  }
  if (state.variantId !== "scatter" && !isDiamondVariant(state.variantId) && !isWordChainVariant(state.variantId)) {
    extra.push(`
      <label class="toggle-row">
        <span>用散点排列（位置不规则）</span>
        <input type="checkbox" data-action="toggle-scatter" ${state.options.scatter ? "checked" : ""}>
      </label>`);
  }

  const modeExtra = [];
  if (state.modeId === "flash") {
    modeExtra.push(`
      <div class="field">
        <span class="field-label">记忆时间</span>
        <div class="chips">
          ${[3, 5, 8, 10].map((n) => `<button class="chip${state.flashSeconds === n ? " is-active" : ""}" type="button" data-action="set-flash" data-value="${n}" aria-pressed="${state.flashSeconds === n}">${n} 秒</button>`).join("")}
        </div>
      </div>`);
  }
  if (state.modeId === "timed") {
    modeExtra.push(`
      <div class="field">
        <span class="field-label">限定时间</span>
        <div class="chips">
          ${[15, 30, 45, 60].map((n) => `<button class="chip${state.timedSeconds === n ? " is-active" : ""}" type="button" data-action="set-timed" data-value="${n}" aria-pressed="${state.timedSeconds === n}">${n} 秒</button>`).join("")}
        </div>
      </div>`);
  }
  if (isClimb) {
    modeExtra.push(`
      <div class="field">
        <span class="field-label">最终大小</span>
        <div class="chips">${endChips}</div>
      </div>`);
  }

  const key = scoreKey(variant.id, isClimb ? state.climbFrom : state.size, state.options, state.modeId);
  const best = state.scores[key];
  const showCountdown = state.modeId !== "flash";

  let ruleText = `共 ${preview.total} 个格子，需要点对 ${preview.count} 项。`;
  if (state.modeId === "missing") ruleText = `共 ${preview.total} 个格子，其中会少 1 项，请从候选中找出缺失的那一项。`;
  if (isClimb) ruleText = `从 ${state.climbFrom}×${state.climbFrom} 一路闯到 ${state.climbTo}×${state.climbTo}，累计总用时。`;
  if (state.modeId === "timed") ruleText = `${state.timedSeconds} 秒内尽量按顺序点完，共 ${preview.count} 项。`;
  if (state.modeId === "flash") ruleText = `先看 ${state.flashSeconds} 秒，遮住后再按顺序点完 ${preview.count} 项。`;
  if (state.modeId === "sudden") ruleText = `点错即结束。共 ${preview.count} 项，看能一次点对多少。`;
  if (state.modeId === "gaze") ruleText = `盯着中央注视点，用余光找目标。${ruleText}`;
  if (state.modeId === "reshuffle") ruleText = `每点对一项，剩余格子会换位。${ruleText}`;

  return `
    <div class="shell">
      ${renderTopbar(`<button class="btn btn-ghost" type="button" data-action="home">返回列表</button>`, { showSync: true })}
      ${renderSisterNav()}
      <main class="setup-grid">
        <section class="panel setup-copy">
          <p class="eyebrow">组合练习</p>
          <h2>${escapeHtml(mode.name)} · ${escapeHtml(variant.name)}</h2>
          <p>${escapeHtml(mode.blurb)}</p>
          <p class="hint">${escapeHtml(variant.blurb)}${preview.hint ? ` ${preview.hint}` : ""}</p>
          <div class="field">
            <span class="field-label">玩法</span>
            <div class="chips chips-scroll">${modeChips}</div>
          </div>
          <div class="field">
            <label class="field-label" for="variant-select">变体</label>
            <select id="variant-select" class="variant-select" data-action="set-variant">
              ${variantOptions}
            </select>
          </div>
          <div class="field">
            <span class="field-label">${sizeLabel}</span>
            <div class="chips">${sizeChips}</div>
          </div>
          ${modeExtra.join("")}
          ${extra.join("")}
          ${showCountdown ? `
          <label class="toggle-row">
            <span>开始前倒数 3 秒（倒数结束后出现格子并计时）</span>
            <input type="checkbox" data-action="toggle-countdown" ${state.countdown ? "checked" : ""}>
          </label>` : `<p class="hint">闪现记忆会先展示格子再遮住，不再单独倒数。</p>`}
          <div class="field">
            <button class="btn btn-primary" type="button" data-action="start">开始练习</button>
          </div>
        </section>
        <aside class="panel">
          <p class="eyebrow">本次规则</p>
          <p>${escapeHtml(ruleText)}</p>
          ${state.modeId === "missing" ? "" : `<p class="sequence-preview"><strong>顺序预览：</strong>${escapeHtml(preview.text || "—")}</p>`}
          <p class="muted">${best ? `该设置下本机最好成绩已记录。` : "该设置下还没有最好成绩。"}</p>
        </aside>
      </main>
      ${renderFooter()}
    </div>`;
}

function cellAbbr(cell) {
  if (!(cell.glyph || cell.shape)) return "";
  const colors = ["红", "橙", "黄", "绿", "青", "蓝", "紫"];
  const shapeAbbr = { 圆: "圆", 方: "方", 三角: "三", 菱: "菱", 星: "星", 六边: "六" };
  const label = String(cell.label || "");
  const color = colors.find((name) => label.includes(name));
  if (color && label.length > 1) return color;
  if (shapeAbbr[label]) return shapeAbbr[label];
  return "";
}

function currentTarget() {
  if (!state.exercise) return "";
  const id = state.exercise.sequenceIds[state.next];
  const cell = state.exercise.cells.find((item) => item.id === id);
  if (!cell) return "完成";
  return cell.sub ? `${cell.label}${cell.sub}` : cell.label;
}

function shouldHighlightNext() {
  if (!isWordChainVariant(state.variantId) || !state.exercise) return false;
  if (state.next !== 0) return false;
  if (state.modeId === "missing") return false;
  if (state.modeId === "flash" && state.phase === "playing") return false;
  return state.phase === "playing" || state.phase === "countdown" || state.phase === "preview";
}

function markNextTarget() {
  const board = root.querySelector(".board");
  if (!board || !state.exercise) return;
  board.querySelectorAll(".cell.is-next, .cell.is-start").forEach((el) => {
    el.classList.remove("is-next", "is-start");
    const badge = el.querySelector(".next-badge");
    if (badge) badge.remove();
  });
  if (!shouldHighlightNext()) return;
  const id = state.exercise.sequenceIds[state.next];
  if (!id) return;
  const el = board.querySelector(`[data-id="${CSS.escape(id)}"]`);
  if (!el || el.classList.contains("is-done")) return;
  el.classList.add("is-next");
  if (state.next === 0) {
    el.classList.add("is-start");
    if (state.size <= 7 && !el.querySelector(".next-badge")) {
      const badge = document.createElement("span");
      badge.className = "next-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = "先点";
      el.appendChild(badge);
    }
  }
}

function updateChainCue() {
  const existing = root.querySelector(".chain-cue");
  const show = isWordChainVariant(state.variantId) && state.modeId !== "missing" && state.next === 0;
  if (!show) {
    if (existing) existing.remove();
    return;
  }
  const text = "请从棋盘上标出的词开始，之后用尾字去接下一个词。";
  if (existing) {
    existing.textContent = text;
    return;
  }
  const hud = root.querySelector(".hud");
  if (!hud) return;
  const cue = document.createElement("p");
  cue.className = "chain-cue";
  cue.textContent = text;
  hud.insertAdjacentElement("afterend", cue);
}

function diamondFaceSvg() {
  return `<svg class="diamond-face" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><polygon points="50,0 100,50 50,100 0,50"/></svg>`;
}

function renderCell(cell) {
  const isDiamond = Boolean(state.exercise && state.exercise.layout === "diamond");
  const face = isDiamond ? diamondFaceSvg() : "";
  if (cell.hole) {
    const style = [];
    if (cell.pos) {
      style.push(`--x:${cell.pos.x}%`);
      style.push(`--y:${cell.pos.y}%`);
      style.push(`--w:${cell.pos.w}%`);
      style.push(`--h:${cell.pos.h}%`);
    }
    return `
    <button
      class="cell is-hole${isDiamond ? " is-rhomb" : ""}"
      type="button"
      data-id="__hole__"
      style="${style.join(";")}"
      aria-label="空格，这里少了一项"
      disabled
    >${face}</button>`;
  }
  const len = String(cell.label).length + (cell.sub ? String(cell.sub).length : 0);
  const classes = ["cell"];
  if (isDiamond) classes.push("is-rhomb");
  if (cell.done) classes.push("is-done");
  if (cell.mirror) classes.push("is-mirror");
  const highlightNext = shouldHighlightNext() && state.exercise && state.exercise.sequenceIds[state.next] === cell.id;
  if (highlightNext) {
    classes.push("is-next");
    if (state.next === 0) classes.push("is-start");
  }
  const startBadge = highlightNext && state.next === 0 && state.size <= 7
    ? `<span class="next-badge" aria-hidden="true">先点</span>`
    : "";
  const style = [];
  if (cell.bg) style.push(`background:${cell.bg}`);
  if (cell.ink) style.push(`color:${cell.ink}`);
  if (cell.pos) {
    style.push(`--x:${cell.pos.x}%`);
    style.push(`--y:${cell.pos.y}%`);
    style.push(`--w:${cell.pos.w}%`);
    style.push(`--h:${cell.pos.h}%`);
  }
  const glyphKind = cell.glyph || cell.shape;
  const shape = glyphKind
    ? shapeSvg(glyphKind, cell.glyphColor)
    : "";
  if (glyphKind) classes.push("has-glyph");
  const sub = cell.sub ? `<span class="sub">${escapeHtml(cell.sub)}</span>` : "";
  const abbr = cellAbbr(cell);
  const abbrHtml = abbr ? `<span class="abbr">${escapeHtml(abbr)}</span>` : "";
  const doneLabel = cell.done ? "，已点过" : "";
  return `
    <button
      class="${classes.join(" ")}"
      type="button"
      data-action="tap-cell"
      data-id="${escapeHtml(cell.id)}"
      data-len="${len}"
      style="${style.join(";")}"
      aria-label="${escapeHtml(cell.sub ? `${cell.label} ${cell.sub}` : cell.label)}${doneLabel}"
      ${cell.done ? "disabled" : ""}
    >
      ${face}${shape}<span class="label-text">${escapeHtml(cell.label)}</span>${abbrHtml}${sub}${startBadge}
    </button>`;
}

function renderPlay() {
  const variant = variantById(state.variantId);
  const mode = modeById(state.modeId);
  const ex = state.exercise;
  const overlay =
    state.phase === "countdown"
      ? `<div class="overlay" id="overlay"><strong>${state.countdownValue}</strong><span class="sr-only">倒计时 ${state.countdownValue}</span></div>`
      : "";
  const result = state.phase === "done" && state.lastResult ? renderResultOverlay() : "";
  const gaze = state.modeId === "gaze" ? `<div class="gaze-mark" aria-hidden="true"><span></span></div>` : "";
  const concealed = state.phase === "playing" && state.modeId === "flash" ? " is-concealed" : "";
  const boardExtra = `${ex.layout === "diamond" ? " is-diamond" : isWordChainVariant(state.variantId) ? " is-words" : ex.scatter ? " is-scatter" : ""}${concealed}`;
  const modeTag = state.modeId === "standard" ? "" : ` · ${mode.name}`;
  const climbTag = state.climb && state.climb.active ? ` · 第 ${state.size - state.climb.from + 1}/${state.climb.to - state.climb.from + 1} 关` : "";
  const timeLabel = state.modeId === "timed" ? "剩余" : state.modeId === "flash" && state.phase === "preview" ? "记忆" : state.climb && state.climb.active ? "累计" : "用时";
  const nextLabel = nextHudLabel();
  const nextValue = nextHudValue();
  const chainCue = isWordChainVariant(state.variantId) && state.modeId !== "missing" && state.next === 0
    ? `<p class="chain-cue">请从棋盘上标出的词开始，之后用尾字去接下一个词。</p>`
    : "";
  const errLabel = state.modeId === "sudden" ? "规则" : "点错";
  const errValue = state.modeId === "sudden" ? "点错即止" : String(state.errors);
  const hint = modePlayHint(mode, ex);
  const showChoices = state.modeId === "missing" && ex.choices && (state.phase === "playing" || state.phase === "done");
  const choices = showChoices ? renderMissingChoices(ex) : "";

  return `
    <div class="shell is-play">
      ${renderTopbar(`
        <button class="btn btn-ghost" type="button" data-action="leave-play">返回</button>
        <button class="btn" type="button" data-action="restart">重开</button>
      `)}
      <main class="play-layout">
        <div class="play-head">
          <div>
            <p class="eyebrow">${escapeHtml(variant.name)}${escapeHtml(modeTag)} · ${escapeHtml(formatSize(state.size))}${ex.scatter ? " · 散点" : ""}${escapeHtml(climbTag)}</p>
            <p class="hint">${escapeHtml(hint)}</p>
          </div>
        </div>
        <div class="hud" aria-live="polite">
          <div class="hud-item"><span class="label">${timeLabel}</span><span class="value" data-hud="time">${escapeHtml(hudTimeText())}</span></div>
          <div class="hud-item"><span class="label">${nextLabel}</span><span class="value next" data-hud="next">${escapeHtml(nextValue)}</span></div>
          <div class="hud-item"><span class="label">进度</span><span class="value" data-hud="progress">${escapeHtml(hudProgressText())}</span></div>
          <div class="hud-item"><span class="label">${errLabel}</span><span class="value" data-hud="errors">${escapeHtml(errValue)}</span></div>
        </div>
        ${chainCue}
        <div class="board-wrap${state.phase === "countdown" ? " is-counting" : ""}">
          <div class="board${boardExtra}" style="--n:${state.size}" data-n="${state.size}" role="group" aria-label="练习格">
            ${ex.cells.map(renderCell).join("")}
            ${gaze}
          </div>
          ${overlay}
          ${result}
        </div>
        ${choices}
        <p class="play-hint muted">${state.modeId === "missing" ? "从下方候选中选出缺失的一项。已点过的格子会换成浅绿色并打勾，不只靠颜色区分。" : "电脑可用方向键移动焦点，空格或回车点选。已点过的格子会换成浅绿色并打勾，不只靠颜色区分。"}</p>
        <div class="live" aria-live="assertive" data-live>${escapeHtml(state.liveMessage)}</div>
      </main>
    </div>`;
}

function modePlayHint(mode, ex) {
  if (state.modeId === "gaze") return "请尽量盯着中央的圆点，用余光寻找目标。" + (ex.hint || "");
  if (state.modeId === "flash" && state.phase === "preview") return `记住格子的位置。${state.flashSeconds} 秒后内容会被遮住。`;
  if (state.modeId === "flash") return "内容已遮住，凭记忆按顺序点。点错会短暂揭开你点到的那一格。";
  if (state.modeId === "timed") return `在 ${state.timedSeconds} 秒内尽量按顺序点完。` + (ex.hint || "");
  if (state.modeId === "climb") return `累增闯关：当前 ${formatSize(state.size)}，通关后自动加大。` + (ex.hint || "");
  if (state.modeId === "missing") return ex.hint || "棋盘里少了一项，请从候选中把它找出来。";
  if (state.modeId === "sudden") return "点错就会结束本局。请仔细点。" + (ex.hint || "");
  if (state.modeId === "reshuffle") return "每点对一项，剩下的格子会立刻换位置。" + (ex.hint || "");
  return ex.hint || "";
}

function hudTimeText() {
  if (state.modeId === "timed" && (state.phase === "playing" || state.phase === "done")) {
    const left = Math.max(0, (state.timedSeconds * 1000) - state.elapsed);
    return formatTime(left);
  }
  if (state.modeId === "flash" && state.phase === "preview") {
    const left = Math.max(0, state.previewEndsAt - performance.now());
    return formatTime(left);
  }
  if (state.climb && state.climb.active) {
    return formatTime((state.climb.totalMs || 0) + (state.phase === "playing" ? state.elapsed : 0));
  }
  return formatTime(state.elapsed);
}

function hudProgressText() {
  const ex = state.exercise;
  if (!ex) return "0 / 0";
  if (state.modeId === "missing") return state.phase === "done" && state.lastResult && state.lastResult.solved ? "已找到" : "未找到";
  return `${state.next} / ${ex.targetCount}`;
}

function renderMissingChoices(ex) {
  const buttons = (ex.choices || []).map((item) => {
    const label = item.label;
    return `<button class="chip choice-chip" type="button" data-action="pick-missing" data-id="${escapeHtml(item.id)}">${escapeHtml(label)}</button>`;
  }).join("");
  return `<div class="choice-panel"><p class="field-label">选出缺失的一项</p><div class="choice-grid">${buttons}</div></div>`;
}

function renderResultOverlay() {
  const result = state.lastResult;
  const title = result.title || "练习完成";
  const headline = result.headline || "用时";
  const main = result.main || formatTime(result.ms);
  const detail = result.detail || `点错 ${result.errors} 次。`;
  const bestLine = result.bestLine || "";
  return `
    <div class="overlay" id="overlay">
      <div class="result-card panel">
        <p class="eyebrow">${escapeHtml(title)}</p>
        <h2>${escapeHtml(headline)}</h2>
        <div class="result-time">${escapeHtml(main)}</div>
        <p>${escapeHtml(detail)}${escapeHtml(bestLine)}</p>
        <div class="result-actions">
          <button class="btn btn-primary" type="button" data-action="restart">再练一次</button>
          <button class="btn" type="button" data-action="open-setup" data-kind="stay" data-id="${state.variantId}" data-mode="${state.modeId}">调整设置</button>
          <button class="btn btn-ghost" type="button" data-action="home">返回首页</button>
        </div>
      </div>
    </div>`;
}

function layoutDiamondBoard() {
  const board = root.querySelector(".board.is-diamond");
  if (!board) return;
  const rect = board.getBoundingClientRect();
  const side = Math.min(rect.width, rect.height);
  if (side < 8) return;
  board.style.width = `${side}px`;
  board.style.height = `${side}px`;
  board.querySelectorAll(".cell").forEach((el) => {
    const x = parseFloat(el.style.getPropertyValue("--x"));
    const y = parseFloat(el.style.getPropertyValue("--y"));
    const w = parseFloat(el.style.getPropertyValue("--w"));
    const h = parseFloat(el.style.getPropertyValue("--h"));
    if (Number.isNaN(x) || Number.isNaN(w)) return;
    el.style.left = `${(x / 100) * side}px`;
    el.style.top = `${(y / 100) * side}px`;
    el.style.width = `${(w / 100) * side}px`;
    el.style.height = `${(h / 100) * side}px`;
    el.style.setProperty("--cell-side", `${(w / 100) * side}px`);
  });
}

let diamondBoardRO = null;
function watchDiamondBoard() {
  if (diamondBoardRO) {
    diamondBoardRO.disconnect();
    diamondBoardRO = null;
  }
  const board = root.querySelector(".board.is-diamond");
  if (!board) return;
  diamondBoardRO = new ResizeObserver(() => layoutDiamondBoard());
  diamondBoardRO.observe(board);
  if (board.parentElement) diamondBoardRO.observe(board.parentElement);
  layoutDiamondBoard();
}

function updateBoardDensity() {
  const board = root.querySelector(".board");
  if (!board) return;
  if (board.classList.contains("is-diamond")) {
    board.classList.remove("is-dense", "is-tight");
    layoutDiamondBoard();
    return;
  }
  const cell = board.querySelector(".cell");
  if (!cell) return;
  const width = cell.getBoundingClientRect().width;
  board.classList.toggle("is-dense", width > 0 && width < 64);
  board.classList.toggle("is-tight", width > 0 && width < 48);
}

let densityFrame = 0;
function scheduleBoardDensity() {
  if (densityFrame) cancelAnimationFrame(densityFrame);
  densityFrame = requestAnimationFrame(() => {
    densityFrame = 0;
    updateBoardDensity();
  });
}

function render() {
  applyTheme();
  if (state.view === "home") root.innerHTML = renderHome();
  else if (state.view === "setup") root.innerHTML = renderSetup();
  else root.innerHTML = renderPlay();
  if (state.view === "play") {
    scheduleBoardDensity();
    watchDiamondBoard();
    markNextTarget();
  }
  hookSyncUi();
}

function updateHud() {
  const time = root.querySelector('[data-hud="time"]');
  const next = root.querySelector('[data-hud="next"]');
  const progress = root.querySelector('[data-hud="progress"]');
  const errors = root.querySelector('[data-hud="errors"]');
  const live = root.querySelector("[data-live]");
  const hint = root.querySelector(".play-head .hint");
  if (time) time.textContent = hudTimeText();
  if (next) next.textContent = nextHudValue();
  if (progress) progress.textContent = hudProgressText();
  if (errors) errors.textContent = state.modeId === "sudden" ? "点错即止" : String(state.errors);
  if (live) live.textContent = state.liveMessage;
  if (hint && state.exercise) hint.textContent = modePlayHint(modeById(state.modeId), state.exercise);
  markNextTarget();
  updateChainCue();
}

function stopTimers() {
  if (state.timerId) cancelAnimationFrame(state.timerId);
  if (state.countdownId) clearInterval(state.countdownId);
  if (state.peekTimer) clearTimeout(state.peekTimer);
  if (state.climbTimer) clearTimeout(state.climbTimer);
  state.timerId = 0;
  state.countdownId = 0;
  state.peekTimer = 0;
  state.climbTimer = 0;
}

function tick() {
  if (state.phase === "preview") {
    const time = root.querySelector('[data-hud="time"]');
    if (time) time.textContent = hudTimeText();
    if (performance.now() >= state.previewEndsAt) {
      concealFlash();
      return;
    }
    state.timerId = requestAnimationFrame(tick);
    return;
  }
  if (state.phase !== "playing") return;
  state.elapsed = performance.now() - state.startedAt;
  const time = root.querySelector('[data-hud="time"]');
  if (time) time.textContent = hudTimeText();
  if (state.modeId === "timed" && state.elapsed >= state.timedSeconds * 1000) {
    state.elapsed = state.timedSeconds * 1000;
    finishExercise({ timeout: true });
    return;
  }
  state.timerId = requestAnimationFrame(tick);
}

function concealFlash() {
  stopTimers();
  const board = root.querySelector(".board");
  if (board) board.classList.add("is-concealed");
  beginPlaying();
  state.liveMessage = "已遮住，凭记忆按顺序点。点错会短暂揭开你点到的那一格。";
  updateHud();
}

function peekWrongCell(button) {
  if (state.modeId !== "flash" || !button) return;
  root.querySelectorAll(".cell.is-peek").forEach((el) => el.classList.remove("is-peek"));
  button.classList.add("is-peek");
  if (state.peekTimer) clearTimeout(state.peekTimer);
  state.peekTimer = setTimeout(() => {
    button.classList.remove("is-peek");
    state.peekTimer = 0;
  }, 700);
}

function beginPlaying() {
  state.phase = "playing";
  state.startedAt = performance.now();
  state.elapsed = 0;
  const wrap = root.querySelector(".board-wrap");
  if (wrap) wrap.classList.remove("is-counting");
  const overlay = root.querySelector("#overlay");
  if (overlay && !overlay.querySelector(".result-card")) overlay.remove();
  scheduleBoardDensity();
  tick();
  if (state.modeId === "missing") state.liveMessage = "请从下方候选中选出缺失的一项。";
  else if (state.modeId === "flash") state.liveMessage = state.liveMessage || `开始，${nextStepPhrase()}`;
  else state.liveMessage = `开始，${nextStepPhrase()}`;
  updateHud();
}

function startExercise() {
  stopTimers();
  if (!state.variantId) state.variantId = "classic";
  if (state.modeId === "climb") {
    if (state.climbTo < state.climbFrom) state.climbTo = state.climbFrom;
    state.size = state.climbFrom;
    state.climb = { active: true, from: state.climbFrom, to: state.climbTo, totalMs: 0, stages: [] };
  } else {
    state.climb = null;
  }
  state.exercise = prepareExercise(state.variantId, state.size, state.options, state.modeId);
  state.next = 0;
  state.errors = 0;
  state.elapsed = 0;
  state.startedAt = 0;
  state.lastResult = null;
  state.liveMessage = "";
  state.view = "play";
  const useCountdown = state.countdown && state.modeId !== "flash";
  if (state.modeId === "flash") {
    state.phase = "preview";
    state.previewEndsAt = performance.now() + state.flashSeconds * 1000;
    render();
    state.liveMessage = `先看 ${state.flashSeconds} 秒，记住格子的位置。`;
    updateHud();
    tick();
  } else if (useCountdown) {
    state.phase = "countdown";
    state.countdownValue = 3;
    render();
    state.countdownId = setInterval(() => {
      state.countdownValue -= 1;
      if (state.countdownValue <= 0) {
        stopTimers();
        beginPlaying();
      } else {
        const overlay = root.querySelector("#overlay strong");
        if (overlay) overlay.textContent = String(state.countdownValue);
        state.liveMessage = `倒计时 ${state.countdownValue}`;
        updateHud();
      }
    }, 1000);
  } else {
    state.phase = "playing";
    render();
    beginPlaying();
  }
}

function isScoreBetter(prev, cand) {
  if (!prev) return true;
  const prevComplete = prev.kind !== "progress";
  const candComplete = cand.kind !== "progress";
  if (candComplete && !prevComplete) return true;
  if (!candComplete && prevComplete) return false;
  if (candComplete) {
    if (cand.ms < prev.bestMs) return true;
    if (cand.ms === prev.bestMs && cand.errors < (prev.bestErrors || 0)) return true;
    return false;
  }
  if ((cand.progress || 0) > (prev.bestProgress || 0)) return true;
  if (cand.progress === prev.bestProgress && cand.ms < (prev.bestMs || Infinity)) return true;
  return false;
}

function recordScore({ ms, errors, progress, complete }) {
  const size = state.modeId === "climb" && state.climb ? state.climb.from : state.size;
  const key = scoreKey(state.variantId, size, state.options, state.modeId);
  const prev = state.scores[key];
  const cand = {
    kind: complete ? "time" : "progress",
    ms,
    errors,
    progress: progress ?? state.next,
  };
  const isBest = isScoreBetter(prev, cand);
  const next = {
    kind: isBest ? cand.kind : prev.kind,
    bestMs: isBest ? cand.ms : prev.bestMs,
    bestErrors: isBest ? cand.errors : prev.bestErrors,
    bestProgress: isBest ? cand.progress : prev.bestProgress,
    plays: (prev?.plays || 0) + 1,
    updatedAt: new Date().toISOString(),
    lastMs: ms,
    lastErrors: errors,
    lastProgress: cand.progress,
  };
  if (!isBest && prev && prev.bestProgress == null && cand.kind === "progress") {
    next.bestProgress = cand.progress;
  }
  state.scores[key] = next;
  saveStore();
  if (typeof LianxiSync !== "undefined") {
    const ctx = syncCtx();
    LianxiSync.scheduleSync("schulte", ctx.getLocal, ctx.applyMerged);
  }
  return { isBest, bestMs: next.bestMs, bestProgress: next.bestProgress, kind: next.kind };
}

function bestLineText(saved, complete) {
  if (saved.isBest) return "这是该设置下的本机最好成绩。";
  if (saved.kind === "progress" && saved.bestProgress != null && !complete) {
    return `本机最好是 ${saved.bestProgress} 项。`;
  }
  if (saved.bestMs != null && saved.kind !== "progress") {
    return `本机最好用时 ${formatTime(saved.bestMs)}。`;
  }
  if (saved.bestProgress != null) return `本机最好是 ${saved.bestProgress} 项。`;
  return "";
}

function advanceClimb() {
  const stageMs = state.elapsed;
  state.climb.totalMs += stageMs;
  state.climb.stages.push({ size: state.size, ms: stageMs, errors: state.errors });
  if (state.size >= state.climb.to) {
    state.elapsed = state.climb.totalMs;
    finishExercise({ climbDone: true });
    return;
  }
  state.size += 1;
  state.exercise = prepareExercise(state.variantId, state.size, state.options, state.modeId);
  state.next = 0;
  state.phase = "between";
  state.startedAt = 0;
  state.elapsed = 0;
  render();
  state.liveMessage = `过关！下一关 ${formatSize(state.size)}`;
  updateHud();
  state.climbTimer = setTimeout(() => {
    if (state.phase !== "between") return;
    beginPlaying();
  }, 700);
}

function finishExercise(opts = {}) {
  if (state.phase === "done") return;
  if (state.phase === "playing" && state.startedAt && !opts.climbDone && !opts.timeout) {
    state.elapsed = performance.now() - state.startedAt;
  }
  if (!opts.timeout && !opts.sudden && !opts.climbDone && state.modeId === "climb" && state.climb?.active) {
    stopTimers();
    advanceClimb();
    return;
  }
  stopTimers();
  if (state.modeId === "timed" && opts.timeout) {
    state.elapsed = state.timedSeconds * 1000;
  }
  if (opts.climbDone && state.climb) state.elapsed = state.climb.totalMs;
  state.phase = "done";
  const timedComplete = state.modeId === "timed" && state.next >= (state.exercise?.targetCount || 0);
  const suddenComplete = state.modeId === "sudden" && !opts.sudden;
  const isComplete = (
    (state.modeId === "timed" && timedComplete) ||
    (state.modeId === "sudden" && suddenComplete) ||
    (state.modeId === "missing" && opts.solved) ||
    (state.modeId === "climb" && opts.climbDone) ||
    (["standard", "gaze", "flash", "reshuffle"].includes(state.modeId) && !opts.timeout && !opts.sudden)
  );
  const saved = recordScore({
    ms: state.elapsed,
    errors: state.errors,
    progress: state.modeId === "missing" ? (opts.solved ? 1 : 0) : state.next,
    complete: isComplete,
  });
  const result = buildResult(opts, saved, isComplete);
  state.lastResult = result;
  state.liveMessage = result.live || `完成，用时 ${formatTime(state.elapsed)}`;
  beep(isComplete || opts.solved ? "done" : "bad");
  const wrap = root.querySelector(".board-wrap");
  if (wrap && !wrap.querySelector(".result-card")) {
    wrap.insertAdjacentHTML("beforeend", renderResultOverlay());
  }
  const board = root.querySelector(".board");
  if (board && state.modeId === "flash") board.classList.remove("is-concealed");
  updateHud();
}

function buildResult(opts, saved, isComplete) {
  const errors = state.errors;
  const bestLine = bestLineText(saved, isComplete);
  if (opts.timeout) {
    const total = state.exercise?.targetCount || 0;
    if (isComplete) {
      return { title: "刚好点完", headline: "用时", main: formatTime(state.elapsed), detail: `在限定时间结束时点完，点错 ${errors} 次。`, bestLine, ms: state.elapsed, errors, ...saved, live: `时间到，刚好点完，点错 ${errors} 次` };
    }
    return { title: "时间到", headline: "完成进度", main: `${state.next} / ${total}`, detail: `未在时间内点完，点错 ${errors} 次。`, bestLine, ms: state.elapsed, errors, ...saved, live: `时间到，完成 ${state.next} / ${total}` };
  }
  if (opts.sudden) {
    const target = currentTarget();
    const detail = isWordChainVariant(state.variantId)
      ? "在接龙的下一步点错，本局结束。"
      : `在目标「${target || "下一项"}」处点错，本局结束。`;
    return { title: "本局结束", headline: "点对了", main: `${state.next} 项`, detail, bestLine, ms: state.elapsed, errors, ...saved, live: `点错即止，点对 ${state.next} 项` };
  }
  if (opts.climbDone) {
    return { title: "闯关完成", headline: "累计用时", main: formatTime(state.elapsed), detail: `从 ${formatSize(state.climb.from)} 闯到 ${formatSize(state.climb.to)}，点错 ${errors} 次。`, bestLine, ms: state.elapsed, errors, ...saved, live: `闯关完成，累计 ${formatTime(state.elapsed)}` };
  }
  if (state.modeId === "missing") {
    const label = state.exercise?.missingLabel || "";
    return { title: "找对了", headline: "用时", main: formatTime(state.elapsed), detail: `缺失项是「${label}」。误选 ${errors} 次。`, bestLine, ms: state.elapsed, errors, solved: true, ...saved, live: `找对了，缺失项是 ${label}` };
  }
  if (state.modeId === "timed") {
    return { title: "限时完成", headline: "用时", main: formatTime(state.elapsed), detail: `在限定时间内点完，点错 ${errors} 次。`, bestLine, ms: state.elapsed, errors, ...saved, live: `完成，用时 ${formatTime(state.elapsed)}` };
  }
  return { title: "练习完成", headline: "用时", main: formatTime(state.elapsed), detail: `点错 ${errors} 次。`, bestLine, ms: state.elapsed, errors, ...saved, live: `完成，用时 ${formatTime(state.elapsed)}，点错 ${errors} 次` };
}

function tapCell(id) {
  if (state.phase !== "playing" || !state.exercise) return;
  if (state.modeId === "missing") {
    state.liveMessage = "请从下方候选中选出缺失的一项。";
    updateHud();
    return;
  }
  const cell = state.exercise.cells.find((item) => item.id === id);
  if (!cell || cell.done || cell.hole) return;
  const expected = state.exercise.sequenceIds[state.next];
  const button = root.querySelector(`[data-id="${CSS.escape(id)}"]`);
  if (cell.id !== expected) {
    state.errors += 1;
    state.liveMessage = isWordChainVariant(state.variantId)
      ? (state.next === 0 ? "点错了，请点棋盘上标出的那个词。" : "点错了，请根据上一个词的尾字再找。")
      : `点错了，请点 ${currentTarget()}`;
    beep("bad");
    if (button) {
      button.classList.add("is-wrong");
      setTimeout(() => button.classList.remove("is-wrong"), 380);
      peekWrongCell(button);
    }
    if (state.modeId === "sudden") {
      finishExercise({ sudden: true });
      return;
    }
    updateHud();
    return;
  }
  cell.done = true;
  state.next += 1;
  beep("ok");
  if (button) {
    button.classList.add("is-done");
    button.setAttribute("disabled", "disabled");
    button.setAttribute("aria-label", `${cell.sub ? `${cell.label} ${cell.sub}` : cell.label}，已点过`);
  }
  if (state.next >= state.exercise.targetCount) {
    finishExercise({ complete: true });
  } else {
    if (state.modeId === "reshuffle") reshuffleRemaining();
    state.liveMessage = `正确，${nextStepPhrase()}`;
    updateHud();
  }
}

function pickMissing(id) {
  if (state.phase !== "playing" || state.modeId !== "missing" || !state.exercise) return;
  const chip = root.querySelector(`[data-action="pick-missing"][data-id="${CSS.escape(id)}"]`);
  if (id === state.exercise.missingId) {
    state.next = 1;
    if (chip) chip.classList.add("is-active");
    finishExercise({ solved: true, complete: true });
    return;
  }
  state.errors += 1;
  beep("bad");
  state.liveMessage = "不对，再选一次。";
  if (chip) {
    chip.classList.add("is-wrong");
    setTimeout(() => chip.classList.remove("is-wrong"), 380);
  }
  updateHud();
}

function moveFocus(dx, dy) {
  const buttons = [...root.querySelectorAll(".cell:not(:disabled)")];
  if (!buttons.length) return;
  const active = document.activeElement;
  const current = buttons.includes(active) ? active : buttons[0];
  const rects = buttons.map((btn) => {
    const r = btn.getBoundingClientRect();
    return { btn, x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  const here = current.getBoundingClientRect();
  const cx = here.left + here.width / 2;
  const cy = here.top + here.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const item of rects) {
    if (item.btn === current) continue;
    const vx = item.x - cx;
    const vy = item.y - cy;
    if (dx && vx * dx <= 4) continue;
    if (dy && vy * dy <= 4) continue;
    if (dx && Math.abs(vy) > Math.abs(vx) * 1.8) continue;
    if (dy && Math.abs(vx) > Math.abs(vy) * 1.8) continue;
    const dist = Math.hypot(vx, vy);
    if (dist < bestScore) {
      bestScore = dist;
      best = item.btn;
    }
  }
  (best || current).focus();
}

function confirmLeavePlay() {
  const midClimb = Boolean(state.climb && state.climb.active && (state.climb.totalMs > 0 || state.size > state.climb.from));
  const midPlay = state.phase === "playing" || state.phase === "preview" || state.phase === "between";
  if (midPlay && (state.next > 0 || state.elapsed > 1500 || state.phase === "preview" || midClimb)) {
    if (!window.confirm("练习还在进行，确定要离开吗？当前这次不会记入成绩。")) return false;
  }
  stopTimers();
  return true;
}

function openSetupFrom(target) {
  const kind = target.dataset.kind || "";
  const modeId = target.dataset.mode;
  const variantId = target.dataset.id;
  if (kind === "mode") {
    state.modeId = modeById(modeId).id;
    if (!variantById(state.variantId)) state.variantId = "classic";
    state.options = defaultOptions(state.variantId);
    saveStore();
  } else if (kind === "variant") {
    if (!variantById(variantId)) return false;
    state.variantId = variantId;
    state.options = defaultOptions(variantId);
    if (!modeById(state.modeId)) state.modeId = "standard";
  } else if (kind === "stay") {
    if (modeId) state.modeId = modeById(modeId).id;
    if (variantId && variantById(variantId)) state.variantId = variantId;
  } else if (variantId && variantById(variantId)) {
    state.variantId = variantId;
    state.options = defaultOptions(variantId);
  } else if (modeId) {
    state.modeId = modeById(modeId).id;
    if (!variantById(state.variantId)) state.variantId = "classic";
    state.options = defaultOptions(state.variantId);
    saveStore();
  } else if (!variantById(state.variantId)) {
    return false;
  }
  if (!variantById(state.variantId)) state.variantId = "classic";
  state.view = "setup";
  state.phase = "idle";
  stopTimers();
  render();
  return true;
}

function onAction(action, target, event) {
  if (action === "home") {
    if (state.view === "play" && !confirmLeavePlay()) return;
    state.view = "home";
    state.phase = "idle";
    render();
  } else if (action === "open-setup") {
    if (state.view === "play" && state.phase !== "done" && !confirmLeavePlay()) return;
    openSetupFrom(target);
  } else if (action === "set-size") {
    const size = Number(target.dataset.size);
    if (state.modeId === "climb") {
      state.climbFrom = size;
      if (state.climbTo < state.climbFrom) state.climbTo = state.climbFrom;
      saveStore();
    } else {
      state.size = size;
    }
    render();
  } else if (action === "set-climb-to") {
    state.climbTo = Number(target.dataset.size);
    if (state.climbTo < state.climbFrom) state.climbTo = state.climbFrom;
    saveStore();
    render();
  } else if (action === "set-mode") {
    state.modeId = modeById(target.dataset.mode).id;
    saveStore();
    render();
  } else if (action === "set-variant") {
    const id = target.value || target.dataset.id;
    if (!variantById(id)) return;
    state.variantId = id;
    state.options = defaultOptions(id);
    render();
  } else if (action === "set-flash") {
    state.flashSeconds = Number(target.dataset.value);
    saveStore();
    render();
  } else if (action === "set-timed") {
    state.timedSeconds = Number(target.dataset.value);
    saveStore();
    render();
  } else if (action === "set-dual") {
    state.options = { ...state.options, dualMode: target.dataset.mode };
    render();
  } else if (action === "set-combo") {
    state.options = { ...state.options, comboMode: target.dataset.mode };
    render();
  } else if (action === "toggle-scatter") {
    state.options = { ...state.options, scatter: target.checked };
    render();
  } else if (action === "toggle-countdown") {
    state.countdown = target.checked;
    saveStore();
  } else if (action === "toggle-theme") {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveStore();
    applyTheme();
    const btn = root.querySelector('[data-action="toggle-theme"]');
    if (btn) {
      btn.setAttribute("aria-pressed", String(state.theme === "dark"));
      btn.setAttribute("aria-label", state.theme === "dark" ? "切换为浅色" : "切换为深色");
      btn.innerHTML = state.theme === "dark" ? iconSun() : iconMoon();
    }
  } else if (action === "toggle-sound") {
    state.sound = !state.sound;
    saveStore();
    if (state.sound) beep("ok");
    const btn = root.querySelector('[data-action="toggle-sound"]');
    if (btn) {
      btn.setAttribute("aria-pressed", String(state.sound));
      btn.setAttribute("aria-label", state.sound ? "关闭提示音" : "开启提示音");
      btn.innerHTML = iconVolume(state.sound);
    }
  } else if (action === "start" || action === "restart") {
    startExercise();
  } else if (action === "leave-play") {
    if (!confirmLeavePlay()) return;
    state.view = "setup";
    state.phase = "idle";
    render();
  } else if (action === "tap-cell") {
    event.preventDefault();
    tapCell(target.dataset.id);
  } else if (action === "pick-missing") {
    event.preventDefault();
    pickMissing(target.dataset.id);
  } else if (action === "clear-scores") {
    if (!window.confirm("确定清空这台设备上保存的全部最好成绩吗？若已绑定同步，下次同步时云端更好的成绩还会合回来。")) return;
    state.scores = {};
    saveStore();
    render();
  } else if (action === "open-sync") {
    if (typeof LianxiSync !== "undefined") LianxiSync.openPanel();
    const mountEl = root.querySelector("[data-sync-mount]");
    if (mountEl && typeof mountEl.scrollIntoView === "function") {
      mountEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
}

root.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target || !root.contains(target)) return;
  if (target.matches("input[type=checkbox]")) return;
  if (target.tagName === "SELECT") return;
  if (target.tagName === "A") event.preventDefault();
  onAction(target.dataset.action, target, event);
});

root.addEventListener("change", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  onAction(target.dataset.action, target, event);
});

document.addEventListener("keydown", (event) => {
  if (state.view !== "play" || state.phase === "done") {
    return;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    onAction("leave-play", document.body, event);
    return;
  }
  if (state.phase !== "playing") return;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    const map = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    moveFocus(...map[event.key]);
  }
});

window.addEventListener("resize", scheduleBoardDensity);

window.addEventListener("hashchange", () => {
  if (location.hash === "#home") {
    onAction("home", document.body, new Event("hashchange"));
    history.replaceState(null, "", location.pathname + location.search);
  }
});

applyTheme();
render();
if (typeof LianxiSync !== "undefined") {
  LianxiSync.boot(syncCtx());
}
