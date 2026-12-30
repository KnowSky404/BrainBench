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
  "key" | "title" | "why" | "grid" | "memory" | "limit"
> & { others: string[] };

const matrices = [
  ["000111222", "每一行都由同一种图形组成。"],
  ["012012012", "每一列从上到下都相同。"],
  ["010101010", "横向与纵向都由两种图形交替排列。"],
  ["012120201", "下一行把上一行最左的图形移到最右，其余左移。"],
  ["012201120", "每往下一行，上一行最右的图形移到最左。"],
  ["010121202", "每行左右对称，中间的图形在下一行移到两侧。"],
  [
    "011202312",
    "前两行出现的三种图形依次是 0、1、2，第三行首格为 3。二进制 11 与 01 逐位比较，相同为 0，不同为 1，得到 10，即编号 2。",
  ],
  [
    "011123231",
    "把最先出现的四种图形依次记为 0、1、2、3。每行前两项相加后取除以 4 的余数，(2 + 3) ÷ 4 余 1。",
  ],
  ["000110233", "第三行两种新图形分别编号 2、3。2 − 3 = −1，加 4 得 3。"],
];
// 先按形状的第一次出现确定编号，再执行指定的行运算。
function matrix(n: number): Item {
  const symbols = shuffle(["●", "▲", "◆", "■"]);
  const [pattern, reason] = matrices[n];
  const key = symbols[+pattern[8]];
  const grid = [...pattern.slice(0, 8)].map((i) => symbols[+i]).concat("?");
  const hint = [
    "按规律补全右下角的图形",
    "观察相邻两行的变化，补全右下角",
    "按每行的运算补全右下角",
  ][Math.floor(n / 3)];
  const rule = [
    "每行前两格的编号按位异或。",
    "每行前两格编号相加后对 4 取余。",
    "每行用第一个编号减第二个，再对 4 取非负余数。",
  ][n - 6];
  return {
    title: rule
      ? "从左到右逐行看，新图形依出现顺序编号 0、1、2、3。" +
        rule +
        "右下角是哪一个？"
      : hint,
    grid,
    key,
    others: symbols.filter((s) => s !== key),
    why: reason + " 所以应填 " + key + "。",
  };
}

function numbers(n: number): Item {
  const a = 2 + Math.floor(Math.random() * 7);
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
  return {
    title: series.join("，") + "，？",
    key: String(key),
    others: [key - 2, key + 1, key + 3].map(String),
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
    "小林早于小周和小何，也通过小周早于小陈。",
  ],
  [
    "绿票都能入场。小张持有绿票。哪项一定成立？",
    "小张能入场",
    "只有绿票能入场",
    "小张已入场",
    "小张不能入场",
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
    "所有蓝卡都有编号，部分有编号的卡是方形。哪项一定成立？",
    "有些方形卡有编号",
    "所有方形卡都是蓝卡",
    "部分蓝卡是方形",
    "没有蓝卡是方形",
    "第二个条件说明方形卡和编号卡有交集，蓝卡是否在交集中未知。",
  ],
  [
    "如果发布成功，就会生成版本号。现在没有生成版本号。能推出什么？",
    "发布没有成功",
    "从未尝试发布",
    "代码有错误",
    "发布成功",
    "用逆否命题。缺少成功的必要条件，就能排除发布成功，原因仍未知。",
  ],
  [
    "甲、乙、丙、丁各占一个座位。甲在乙左边，丙紧挨乙的右边，丁坐最左端。第二个座位是谁？",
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
    "三个盒子分别装纯苹果、纯梨和混合水果。标签全错。从标着混合的盒里摸出苹果，标着纯梨的盒里装什么？",
    "混合水果",
    "纯苹果",
    "纯梨",
    "无法确定",
    "标混合的盒只能是纯苹果。标纯梨的盒既不能是纯梨，也不能再是纯苹果，只能是混合。",
  ],
];
function logic(n: number): Item {
  const [title, key, b, c, d, why] = logicBank[n];
  return { title, key, others: [b, c, d], why };
}
function space(n: number): Item {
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
  let i = Math.floor(Math.random() * 8);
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
    title: start + " 先后执行以下操作后指向哪里？" + steps.join("，"),
    key,
    others: shuffle(arrows.filter((s) => s !== key)).slice(0, 3),
    why:
      "每格相差 45°。" +
      (n >= 6 ? "左右镜像只交换左右，上下镜像只交换上下。" : "") +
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
  const chars = shuffle([..."0123456789"]).slice(0, len);
  const memory = chars.join("");
  const cues = ["保持原顺序", "倒序排列", "把首位移到末尾，其余顺次左移"];
  const seq = recall
    ? [chars, [...chars].reverse(), [...chars.slice(1), chars[0]]][variant]
    : chars;
  const key = seq.join("");
  const others = shuffle(Array.from({ length: len - 1 }, (_, i) => i))
    .slice(0, 3)
    .map((i) => {
      const arr = seq.slice();
      if (!recall && variant === 1) arr[i] = String((+arr[i] + 1) % 10);
      else {
        const j = !recall && variant === 2 ? len - 1 : i + 1;
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr.join("");
    });
  return recall
    ? {
        memory,
        title: "将刚才的数字串按要求处理，" + cues[variant],
        key,
        others,
        why:
          "原串为 " + memory + "。" + cues[variant] + "，结果是 " + key + "。",
      }
    : {
        limit: [12, 9, 6][level],
        title: "找出完全一致的数字串",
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
export function roast(r: Report) {
  const total = r.correct.reduce((a, b) => a + b, 0);
  const late = r.review?.filter((q) => !q.pick).length || 0;
  if (total === 18) return "全对。出题人已被踢出群聊，今晚由他写复盘。";
  if (late >= 2)
    return "超时 " + late + " 题。题目等到下班了，你的答案还在走审批。";
  if (total === 17) return "差一题满分。就这一题，够你在工位上解释一下午。";
  if (total <= 4)
    return (
      "四选一答对 " + total + " 题。下轮让猫踩键盘，给它一个竞争上岗的机会。"
    );
  const weak = r.correct.indexOf(Math.min(...r.correct));
  return [
    "图形题错了 " +
      (3 - r.correct[0]) +
      " 道。规律都排好队了，你愣是给它们调休了。",
    "数列在找下一项，你在找下一个背锅的。",
    "逻辑题的前提都给齐了，你还是坚持从结论开始编。",
    "方向感这么自由，导航看了都想申请换个司机。",
    "数字刚闪了四秒，你的大脑就点了永久删除。",
    "找个相同的数字串，你硬是做出了大家来找茬的效果。",
  ][weak];
}
