export const names = [
  "图形推理",
  "数字规律",
  "逻辑推理",
  "空间想象",
  "工作记忆",
  "处理速度",
];
export type Question = {
  group: number;
  level: number;
  id: string;
  why: string;
  title: string;
  options: string[];
  key: string;
  grid?: string[];
  series?: number[];
  memory?: string;
  limit?: number;
};
export type Report = {
  bank?: number;
  date: number;
  correct: number[];
  seconds: number;
  review?: (Question & { pick: string })[];
};
export function shuffle<T>(input: T[]) {
  const out = input.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export const levels = ["基础", "进阶", "挑战"];
type Item = Pick<
  Question,
  "key" | "title" | "why" | "grid" | "memory" | "limit" | "series"
> & { others: string[] };

const matrices = [
  ["000111222333", "每行只出现一种图形。"],
  ["012012012012", "各行相同，每列从上到下保持不变。"],
  ["010101010101", "每行都交替出现两种图形，首尾相同。"],
  ["012120201012", "每往下一行，最左边的图形移到最右，其余左移。"],
  ["012201120012", "每往下一行，最右边的图形移到最左，其余右移。"],
  ["010121232303", "每行左右对称，首尾相同；上一行中间的图形移到下一行两侧。"],
];
function matrix(n: number): Item {
  const symbols = shuffle([..."●▲◆■"]);
  if (n < 6) {
    const [pattern, why] = matrices[n];
    const grid = [...pattern].map((i) => symbols[+i]);
    const key = grid.pop()!;
    return {
      grid: grid.concat("?"),
      key,
      others: symbols.filter((s) => s !== key),
      title: [
        "比较各行内部的图形，补全右下角。",
        "从上往下观察各列，补全右下角。",
        "观察相邻图形的交替规律，补全右下角。",
        "每次循环移动一格，方向不变。右下角填什么？",
        "每次循环移动一格，方向不变。右下角填什么？",
        "观察每行两侧与中心的位置关系，补全右下角。",
      ][n],
      why: why + " 最后一行应为 " + grid.slice(-2).concat(key).join(" ") + "。",
    };
  }
  const v = n - 6;
  const grid: string[] = [];
  for (let row = 0; row < 4; row++) {
    const [both, left, right] = shuffle(symbols);
    grid.push(
      shuffle([left, both]).join(""),
      shuffle([right, both]).join(""),
      [both, left, right][v],
    );
  }
  const key = grid.pop()!;
  return {
    title:
      "忽略格内顺序。每行都按同一种规则选出右格图形（共有、仅左格有、仅中格有）。最后一行填什么？",
    grid: grid.concat("?"),
    key,
    others: symbols.filter((s) => s !== key),
    why:
      "前三行的右格都取" +
      ["两格共有", "仅左格有", "仅中格有"][v] +
      "的图形。最后一行比较 " +
      grid[9] +
      " 和 " +
      grid[10] +
      "，应选 " +
      key +
      "。",
  };
}
const int = (lo: number, hi: number) =>
  lo + Math.floor(Math.random() * (hi - lo + 1));

function numbers(n: number): Item {
  // Construct four equally plausible complete series before revealing one prefix.
  const d = int(2, 7),
    k = int(1, 4),
    b = int(2, 8);
  const clues = [
    "相邻两项的差固定。",
    "相邻两项的比值固定。",
    "相邻两项的差固定。",
    "相邻两项的差构成等差数列。",
    "每步先乘同一个正整数，再加同一个正整数。",
    "从第三项起，每项由前两项相加或相减得到，运算规则固定。",
    "奇数位和偶数位各有自己的等差规律。",
    "观察相邻差，它们是连续正整数的平方。",
    "乘法和加法交替进行，先乘后加，乘数和加数各自固定。",
  ];
  const explanations = [
    "每次加 " + d,
    "每次乘 2",
    "每次减 " + d,
    "相邻差从 " + d + " 开始，每次增加 " + k,
    "每次乘 2 再加 " + b,
    "从第三项起，将前两项相加",
    "奇数位每次加 " + d + "，偶数位每次加 " + (d + k),
    "相邻差依次为 " +
      Array.from({ length: 6 }, (_, i) => (i + k) ** 2).join("、"),
    "交替乘 2 和加 " + b,
  ];
  function build(seed: number) {
    const s = [n === 2 ? seed + d * 6 : seed];
    for (let i = 1; i <= 6; i++) {
      const p = s[i - 1],
        q = s[i - 2];
      s.push(
        [
          p + d,
          p * 2,
          p - d,
          p + d + (i - 1) * k,
          p * 2 + b,
          i === 1 ? p + b : p + q,
          i === 1 ? p + b + 10 : q + d + (i % 2 ? k : 0),
          p + (k + i - 1) ** 2,
          i % 2 ? p * 2 : p + b,
        ][n],
      );
    }
    return s;
  }
  const base = int(2, 20);
  const gaps = shuffle([1, 2, 3, 4, 5]);
  const seeds = [base];
  for (const gap of gaps.slice(0, 3)) seeds.push(seeds[seeds.length - 1] + gap);
  const [series, ...rest] = shuffle(seeds.map(build));
  const key = String(series.pop()!);
  const [prev, last] = series.slice(-2);
  const calc = [
    last + " + " + d,
    last + " × 2",
    last + " − " + d,
    last + " + " + (d + 5 * k),
    last + " × 2 + " + b,
    prev + " + " + last,
    prev + " + " + d,
    last + " + " + (k + 5) ** 2,
    last + " + " + b,
  ];
  return {
    series,
    key,
    others: rest.map((s) => String(s[6])),
    title: clues[n] + "下一项是多少？",
    why:
      explanations[n] +
      "。" +
      (n === 6 ? "第七项接在第五项之后，" : "") +
      calc[n] +
      " = " +
      key +
      "。",
  };
}
const people = [..."陈李王周张赵杨徐孙吴郑韩马朱方许林邓程唐"].map(
  (x) => "小" + x,
);
function logic(n: number): Item {
  const options = shuffle(people).slice(0, 4);
  const [a, b, c, d] = shuffle(options);
  const list = shuffle(options).join("、");
  const seat = int(0, 3);
  const rows = [
    [
      a +
        "比" +
        b +
        "先到，" +
        c +
        "比" +
        b +
        "晚到，" +
        d +
        "比" +
        a +
        "晚到。四人中谁最早到？",
      a,
      a + "早于" + b + "和" + d + "，也早于排在" + b + "之后的" + c + "。",
    ],
    [
      "四人中只有持绿票的那个人可以入场。" +
        a +
        "持绿票，" +
        b +
        "和" +
        c +
        "持红票，" +
        d +
        "持蓝票。谁有入场资格？",
      a,
      "只有" + a + "持绿票，符合唯一的入场条件。",
    ],
    [
      list +
        "中恰有一人拿到奖牌。" +
        shuffle([a, b, c]).join("、") +
        "都没有拿到。谁拿到了奖牌？",
      d,
      "排除三位未获奖者，只剩" + d + "。",
    ],
    [
      "四人中只有一人会游泳。所有救生员都会游泳。" +
        c +
        "是救生员，" +
        a +
        "、" +
        b +
        "和" +
        d +
        "都不是。谁会游泳？",
      c,
      c + "是救生员，必然会游泳。会游泳的只有一人，因此可以确定。",
    ],
    [
      "四人各交一份报告，恰有一份未通过。凡通过的报告都有编号。" +
        b +
        "的报告没有编号，" +
        shuffle([a, c, d]).join("、") +
        "的都有。谁的报告未通过？",
      b,
      "通过就有编号，没有编号就没有通过。唯一未通过的是" + b + "的报告。",
    ],
    [
      "从左到右四个座位各坐一人。" +
        c +
        "紧挨在" +
        b +
        "右边，" +
        a +
        "坐在" +
        b +
        "左边，" +
        d +
        "坐最左端。从左数第" +
        (seat + 1) +
        "位是谁？",
      [d, a, b, c][seat],
      "左端是" +
        d +
        "，其余三人按条件只能排成 " +
        [a, b, c].join("、") +
        "。所以第" +
        (seat + 1) +
        "位是" +
        [d, a, b, c][seat] +
        "。",
    ],
    [
      "钥匙在" +
        list +
        "中的一人手中。甲说在" +
        a +
        "手中，乙说不在" +
        b +
        "手中，丙说不在" +
        a +
        "手中。三句话只有一句真话。谁拿着钥匙？",
      b,
      "甲与丙恰有一句真话，所以乙说的是假话。钥匙在" + b + "手中。",
    ],
    [
      "从" +
        list +
        "中恰选两人。选" +
        a +
        "必选" +
        b +
        "，" +
        b +
        "和" +
        c +
        "不能同选，" +
        d +
        "不参加。除了" +
        b +
        "，另一位入选者是谁？",
      a,
      "排除" +
        d +
        "后，" +
        b +
        "不能与" +
        c +
        "同选，" +
        a +
        "又不能单独与" +
        c +
        "搭档，只剩" +
        a +
        "和" +
        b +
        "。",
    ],
    [
      "四人依次演讲，每人一次。" +
        a +
        "紧接在" +
        b +
        "之后，" +
        c +
        "和" +
        d +
        "都在" +
        b +
        "之后，" +
        d +
        "不是最后一位。谁最后演讲？",
      c,
      b +
        "在其他三人之前，" +
        a +
        "紧随其后。" +
        d +
        "不能排最后，因此最后是" +
        c +
        "。",
    ],
  ];
  const [title, key, why] = rows[n];
  return { title, key, why, others: options.filter((x) => x !== key) };
}
export function space(
  n: number,
  startIndex = Math.floor(Math.random() * 8),
): Item {
  const arrows = [..."↑↗→↘↓↙←↖"];
  const moves: (number | string)[][] = [
    [2],
    [-2],
    [4],
    [3, -2],
    [-3, 5],
    [5, -2],
    ["左右镜像", 3],
    [-3, "上下镜像", 2],
    [2, "左右镜像", -3],
  ];
  let i = startIndex;
  const start = arrows[i],
    trail = [start];
  const steps = moves[n].map((s) => {
    i =
      ((typeof s === "number" ? i + s : s === "左右镜像" ? -i : 4 - i) + 8) % 8;
    trail.push(arrows[i]);
    return typeof s === "string"
      ? s
      : (s > 0 ? "顺" : "逆") + "时针转 " + 45 * Math.abs(s) + "°";
  });
  const key = arrows[i];
  return {
    title:
      "箭头 " +
      start +
      " " +
      steps
        .map((s) =>
          s === "左右镜像"
            ? "沿竖直中线翻转（左右互换）"
            : s === "上下镜像"
              ? "沿水平中线翻转（上下互换）"
              : s,
        )
        .join("，再") +
      "。最终指向哪里？",
    key,
    others: shuffle(arrows.filter((s) => s !== key)).slice(0, 3),
    why:
      "八个方向中相邻方向相差 45°。" +
      (n >= 6 ? "镜像以页面为准，转动和翻转都作用于上一步的结果。" : "") +
      steps
        .map((s, j) => trail[j] + " " + s + " 得到 " + trail[j + 1])
        .join("，") +
      "。",
  };
}
function strings(n: number, recall: boolean): Item {
  const level = Math.floor(n / 3),
    variant = n % 3,
    len = (recall ? 5 : 6) + level;
  const digits = shuffle([..."0123456789"]).slice(0, len);
  const [a, b, c, d] = shuffle(digits.map((_, i) => i));
  // A square of two independent swaps, or an orbit under a four-position cycle.
  // No digit string is privileged; the target is sampled only after all four exist.
  const choices = Array.from({ length: 4 }, (_, mask) => {
    const x = digits.slice();
    if (variant === 1) {
      for (let j = 0; j < mask; j++)
        [x[a], x[b], x[c], x[d]] = [x[d], x[a], x[b], x[c]];
    } else {
      const [p, q, r, s] =
        variant === 0 ? [a, b, c, d].sort((i, j) => i - j) : [a, b, c, d];
      if (mask & 1) [x[p], x[q]] = [x[q], x[p]];
      if (mask & 2) [x[r], x[s]] = [x[s], x[r]];
    }
    return x.join("");
  });
  const [key, ...others] = shuffle(choices);
  const cue = [
    "保持原顺序",
    "把数字串倒过来读，原来的末位排在第一位",
    "把第一位移到最后，其余数字顺序不变",
  ][variant];
  const memory = [
    key,
    [...key].reverse().join(""),
    key.slice(-1) + key.slice(0, -1),
  ][variant];
  const check = [a, b, c, d]
    .sort((x, y) => x - y)
    .map((i) => i + 1)
    .join("、");
  return recall
    ? {
        memory,
        key,
        others,
        title: "回想刚才的数字串。" + cue + "。请选择对应的数字串。",
        why: "原串为 " + memory + "。" + cue + "，结果是 " + key + "。",
      }
    : {
        key,
        others,
        limit: [12, 9, 6][level],
        title: "哪一项与目标数字串逐位相同？",
        why:
          "目标为 " +
          key +
          "。各选项只在第 " +
          check +
          " 位有变化，逐位核对后，只有 " +
          key +
          " 完全一致。",
      };
}
const factories = [
  matrix,
  numbers,
  logic,
  space,
  (n: number) => strings(n, true),
  (n: number) => strings(n, false),
];
export function generate(
  group: number,
  level: number,
  variant: number,
): Question {
  const { others, ...item } = factories[group](level * 3 + variant);
  return {
    ...item,
    group,
    level,
    id: [group, level, variant].join("-"),
    options: shuffle([item.key, ...others]),
  };
}
export function signature(q: Question) {
  return JSON.stringify([
    q.title,
    q.grid,
    q.series,
    q.memory,
    q.limit ? q.key : null,
  ]);
}
export function makeQuiz(previous: string[] = [], recent: Question[] = []) {
  const seen = new Set(recent.map(signature));
  const peopleSets = new Set(
    recent
      .filter((q) => q.group === 2)
      .map((q) => q.options.slice().sort().join("|")),
  );
  return names.flatMap((_, g) =>
    levels.map((_, l) => {
      const v =
        shuffle([0, 1, 2]).find(
          (v) => !previous.includes([g, l, v].join("-")),
        ) ?? 0;
      for (let attempt = 0; ; attempt++) {
        const q = generate(g, l, v);
        const pool = q.options.slice().sort().join("|");
        if (
          attempt >= 24 ||
          (!seen.has(signature(q)) && (g !== 2 || !peopleSets.has(pool)))
        ) {
          if (g === 2) peopleSets.add(pool);
          return q;
        }
      }
    }),
  );
}
export function score(qs: Question[], answers: string[]) {
  return names.map((_, group) =>
    qs.reduce(
      (sum, q, i) => sum + Number(q.group === group && q.key === answers[i]),
      0,
    ),
  );
}
