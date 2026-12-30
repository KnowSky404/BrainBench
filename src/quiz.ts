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
  title: string;
  options: string[];
  key: string;
  grid?: string[];
  memory?: string;
  limit?: number;
};
export type Report = { date: number; correct: number[]; seconds: number };
export function shuffle<T>(input: T[]) {
  const out = input.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function makeQuiz() {
  const qs: Question[] = [];
  function add(
    group: number,
    title: string,
    key: string,
    others: string[],
    extra: Partial<Question> = {},
  ) {
    qs.push({
      group,
      title,
      key,
      options: shuffle([key, ...others]),
      ...extra,
    });
  }
  const symbols = shuffle(["●", "▲", "◆", "■"]);
  for (const [order, missing] of [
    ["01212020", 1],
    ["01220112", 0],
    ["01012120", 2],
  ] as const) {
    const cells = [...order].map((n) => symbols[Number(n)]);
    const key = symbols[missing];
    add(
      0,
      "按规律补全右下角的图形",
      key,
      symbols.filter((s) => s !== key),
      { grid: [...cells, "?"] },
    );
  }
  const a = 2 + Math.floor(Math.random() * 7);
  for (const series of [
    Array.from({ length: 6 }, (_, i) => a + i * (i + 1)),
    Array.from({ length: 6 }, (_, i) => a * 2 ** i + 1),
    [a, a + 1, 2 * a + 1, 3 * a + 2, 5 * a + 3, 8 * a + 5],
  ]) {
    const k = series.pop()!;
    add(
      1,
      series.join("，") + "，？",
      String(k),
      [k + 1, k - 2, k + a].map(String),
    );
  }
  add(
    2,
    "所有蓝卡都有编号，部分有编号的卡是方形。哪项一定成立？",
    "有些方形卡有编号",
    ["所有方形卡都是蓝卡", "部分蓝卡是方形", "没有蓝卡是方形"],
  );
  add(
    2,
    "小林比小周先到，小周比小陈先到，小何比小林晚到。谁一定最先到？",
    "小林",
    ["小陈", "小何", "小周"],
  );
  add(
    2,
    "甲说「钥匙在左盒」，乙说「钥匙不在中盒」，丙说「钥匙不在左盒」。只有一句真话，钥匙在哪？",
    "中盒",
    ["左盒", "右盒", "无法确定"],
  );
  const arrows = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];
  for (const step of [2, -3, 5]) {
    const i = Math.floor(Math.random() * 8),
      key = arrows[(8 + i + step) % 8];
    add(
      3,
      arrows[i] +
        "  " +
        (step > 0 ? "顺" : "逆") +
        "时针旋转 " +
        Math.abs(step * 45) +
        "° 后指向哪里？",
      key,
      shuffle(arrows.filter((s) => s !== key)).slice(0, 3),
    );
  }
  for (const len of [5, 6, 7]) {
    const seq = shuffle([..."0123456789"]).slice(0, len);
    const key = seq.join("");
    add(
      4,
      "选出刚才出现的数字串",
      key,
      [0, 2, len - 2].map((i) => {
        const arr = seq.slice();
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
        return arr.join("");
      }),
      { memory: key },
    );
  }
  for (const n of [5, 7, 9]) {
    const seq = Array.from({ length: n }, () => Math.floor(Math.random() * 10));
    add(
      5,
      "找出完全一致的数字串",
      seq.join(""),
      [0, Math.floor(n / 2), n - 1].map((i) =>
        seq.map((v, j) => (i === j ? (v + 1) % 10 : v)).join(""),
      ),
      { limit: 10 },
    );
  }
  return qs;
}
export function score(qs: Question[], answers: string[]) {
  return names.map((_, group) =>
    qs.reduce(
      (sum, q, i) => sum + Number(q.group === group && q.key === answers[i]),
      0,
    ),
  );
}
