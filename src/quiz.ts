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
  ["000111222", "每一行都由同一种图形组成。"],
  ["012012012", "每一列从上到下都相同。"],
  ["010101010", "横向与纵向都由两种图形交替排列。"],
  ["012120201", "下一行把上一行最左的图形移到最右，其余左移。"],
  ["012201120", "每往下一行，上一行最右的图形移到最左。"],
  ["010121202", "前两行各自的首尾图形相同，第三行也应左右对称。"],
];
// Two example rows show which shape to keep. Vary its position in each pair.
function pairMatrix(v: number, symbols: string[]): Item {
  const [a, b, c, d] = symbols;
  const pairs = [
    [a + b, b + c],
    [d + c, b + d],
    [b + c, a + c],
  ];
  const rules = ["两格都有的", "只在左格出现的", "只在中格出现的"];
  const grid: string[] = [];
  for (const [left, middle] of pairs) {
    const common = [...left].find((x) => middle.includes(x))!;
    grid.push(
      left,
      middle,
      [common, left.replace(common, ""), middle.replace(common, "")][v],
    );
  }
  const key = grid.pop()!;
  return {
    title:
      "不看格内顺序。每行右格都按同一规则从左格和中格选图形：两格共有、仅左格有或仅中格有。根据前两行，第三行应选哪个？",
    grid: [...grid, "?"],
    key,
    others: symbols.filter((x) => x !== key),
    why:
      "前两行右格分别是 " +
      grid[2] +
      " 和 " +
      grid[5] +
      "，都保留了" +
      rules[v] +
      "图形。第三行左格是 " +
      grid[6] +
      "，中格是 " +
      grid[7] +
      "，应选 " +
      key +
      "。",
  };
}
function matrix(n: number): Item {
  const symbols = shuffle(["●", "▲", "◆", "■"]);
  if (n >= 6) return pairMatrix(n - 6, symbols);
  const [pattern, reason] = matrices[n];
  const key = symbols[+pattern[8]];
  const grid = [...pattern.slice(0, 8)].map((i) => symbols[+i]).concat("?");
  const hint = [
    "每行内部的图形保持一致。右下角应填哪个图形？",
    "每列内部的图形保持一致。右下角应填哪个图形？",
    "每行用两种图形交替排列。右下角应填哪个图形？",
    "每一行都把上一行的图形循环移动一格，方向不变。右下角应填哪个图形？",
    "每一行都把上一行的图形循环移动一格，方向不变。右下角应填哪个图形？",
    "各行都遵循相同的左右对称规则。右下角应填哪个图形？",
  ][n];
  return {
    title: hint,
    grid,
    key,
    others: symbols.filter((s) => s !== key),
    why: reason + " 所以应填 " + key + "。",
  };
}

export function numbers(
  n: number,
  a = 2 + Math.floor(Math.random() * 7),
): Item {
  const series = [
    [a, a + 3, a + 6, a + 9, a + 12, a + 15],
    [a, 2 * a, 4 * a, 8 * a, 16 * a, 32 * a],
    [a + 20, a + 16, a + 12, a + 8, a + 4, a],
    [a, a + 2, a + 6, a + 12, a + 20, a + 30],
    [a, a * 2 + 1, a * 4 + 3, a * 8 + 7, a * 16 + 15, a * 32 + 31],
    [a, a + 1, 2 * a + 1, 3 * a + 2, 5 * a + 3, 8 * a + 5],
    [a, a + 10, a + 3, a + 15, a + 6, a + 20],
    [a, a + 1, a + 5, a + 14, a + 30, a + 55],
    [a, a * 2, a * 2 + 3, a * 4 + 6, a * 4 + 9, a * 8 + 18],
  ][n];
  const key = series.pop()!,
    last = series[4];
  const why = [
    "每次加 3",
    "每次乘 2",
    "每次减 4",
    "相邻差依次是 2、4、6、8，下一次加 10",
    "每项乘 2 再加 1",
    "从第三项开始，每一项等于前两项之和",
    "奇数位每次加 3，偶数位每次加 5。第六项是第四项加 5",
    "相邻差依次是 1、4、9、16，下一次加 5 的平方 25",
    "交替执行乘 2、加 3，下一步乘 2",
  ][n];
  const instruction = [
    "相邻两项的差保持不变。",
    "每一步都乘以同一个数。",
    "相邻两项的差保持不变。",
    "每次增加的量都比上一次多同一个数。",
    "每一步都先乘以固定的正整数，再加上固定的正整数，两数可以不同。",
    "从第三项起，每项等于紧邻它的前两项之和。",
    "奇数位和偶数位各自构成等差数列。",
    "依次加上从 1 开始的连续正整数的平方。",
    "交替执行乘法和加法，先乘后加，乘数与加数各自固定。",
  ][n];
  // Choose the rank independently from the option order, including for small answers.
  const rank = Math.floor(Math.random() * 4);
  const step = Math.max(1, Math.floor(Math.abs(key - last) / 3));
  const distractors = [0, 1, 2, 3]
    .filter((i) => i !== rank)
    .map((i) => String(key + (i - rank) * step));
  return {
    title: instruction + "下一项是多少？",
    series,
    key: String(key),
    others: distractors,
    why:
      why +
      "。" +
      (n === 6 ? series[3] : last) +
      [
        " + 3",
        " × 2",
        " − 4",
        " + 10",
        " × 2 + 1",
        " + " + series[3],
        " + 5",
        " + 25",
        " × 2",
      ][n] +
      " = " +
      key +
      "。",
  };
}
const logicBank = [
  [
    "小林比小周先到，小周比小陈先到，小何比小林晚到。谁最先到？",
    "小林",
    "小陈",
    "小何",
    "小周",
    "小林比小周早，小周又比小陈早，所以小林比小陈早。小何也晚于小林。",
  ],
  [
    "按规定，凡持绿票者均有入场资格。小张持有绿票。哪项一定成立？",
    "小张有入场资格",
    "只有持绿票者才有入场资格",
    "小张已入场",
    "小张没有入场资格",
    "绿票足以获得入场资格，无法推断是否已入场或其他票的效力。",
  ],
  [
    "三个盒子里仅一个有球。红盒和蓝盒都空着，第三个是白盒。球在哪？",
    "白盒",
    "蓝盒",
    "红盒",
    "无法判断",
    "逐一排除两个空盒，只剩白盒。",
  ],
  [
    "所有蓝卡都有编号，至少一张有编号的卡是方形。哪项一定成立？",
    "有些方形卡有编号",
    "所有方形卡都是蓝卡",
    "至少一张蓝卡是方形",
    "没有蓝卡是方形",
    "第二个条件说明方形卡和编号卡有交集，蓝卡是否在交集中未知。",
  ],
  [
    "每次发布只要成功，就一定在流程结束前生成版本号。本次流程已经结束，未生成版本号。哪项一定成立？",
    "发布没有成功",
    "本次因断网而失败",
    "代码有错误",
    "发布成功",
    "如果成功，流程结束前必有版本号。现在流程已结束却没有版本号，所以本次没有成功，具体原因无法确定。",
  ],
  [
    "从左到右一排恰好四个座位，甲、乙、丙、丁各坐一座。甲在乙左边，丙紧挨乙的右边，丁坐最左端。从左数第二位是谁？",
    "甲",
    "乙",
    "丙",
    "丁",
    "丁占第一位，剩下三人必须依次为甲、乙、丙。",
  ],
  [
    "钥匙在左、中、右三盒之一。甲说在左盒，乙说不在中盒，丙说不在左盒。只有一句真话，钥匙在哪？",
    "中盒",
    "左盒",
    "右盒",
    "无法确定",
    "甲和丙恰有一真，乙只能说假话，因此钥匙在中盒。",
  ],
  [
    "甲乙丙丁中恰选两人。选甲必选乙，乙和丙不能同选，丁不入选。谁入选？",
    "甲乙",
    "甲丙",
    "乙丙",
    "丙丁",
    "排除丁和乙丙组合，只剩甲乙、甲丙。甲丙违反选甲必选乙。",
  ],
  [
    "三个盒子分别装纯苹果、纯梨、苹果和梨的混合水果。三种标签各用一次，全部贴错。从标着混合的盒里摸出苹果，标着纯梨的盒里装什么？",
    "混合水果",
    "纯苹果",
    "纯梨",
    "无法确定",
    "标混合的盒不能装混合水果，又摸出了苹果，因此只能装纯苹果。标纯梨的盒既不能是纯梨，也不能再是纯苹果，只能是混合。",
  ],
];
function logic(n: number): Item {
  const [title, key, b, c, d, why] = logicBank[n];
  return { title, key, others: [b, c, d], why };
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
    variant = n % 3;
  const len = (recall ? 5 : 6) + level;
  const digits = shuffle([..."0123456789"]);
  const chars = digits.slice(0, len);
  const memory = chars.join("");
  const cues = [
    "保持原顺序",
    "把数字串倒过来读，原来的末位排在第一位",
    "把第一位移到最后，其余数字顺序不变",
  ];
  const seq = recall
    ? [chars, [...chars].reverse(), [...chars.slice(1), chars[0]]][variant]
    : chars;
  const key = seq.join("");
  const others = shuffle(
    Array.from(
      { length: !recall && variant === 1 ? len : len - 1 },
      (_, i) => i,
    ),
  )
    .slice(0, 3)
    .map((i) => {
      const arr = seq.slice();
      if (!recall && variant === 1) arr[i] = digits[len + (i % (10 - len))];
      else {
        const j = !recall && variant === 2 ? len - 1 : i + 1;
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr.join("");
    });
  return recall
    ? {
        memory,
        title: "回想刚才的数字串。" + cues[variant] + "。请选择对应的数字串。",
        key,
        others,
        why:
          "原串为 " + memory + "。" + cues[variant] + "，结果是 " + key + "。",
      }
    : {
        limit: [12, 9, 6][level],
        title: "哪一项与目标数字串逐位相同？",
        key,
        others,
        why:
          "目标为 " +
          key +
          "。其余选项都" +
          ["交换了相邻两位", "替换了一位数字", "交换了末位与另一位"][variant] +
          "，可从左往右分两位一组核对。",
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
export function makeQuiz(previous: string[] = []) {
  return names.flatMap((_, g) =>
    levels.map((_, l) =>
      generate(
        g,
        l,
        shuffle([0, 1, 2]).find(
          (v) => !previous.includes([g, l, v].join("-")),
        ) ?? 0,
      ),
    ),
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
