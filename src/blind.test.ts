import { test, expect, spyOn } from "bun:test";
import { makeQuiz, names } from "./quiz";
// Predict only from visible options. Seed the test, never the live generator.
test("10,000 rounds of option-only guessing", () => {
  let seed = 0x42a1b;
  const random = spyOn(Math, "random").mockImplementation(() => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  const stats = new Map<string, [number, number]>();
  const history = new Map<string, string>();
  function check(name: string, correct: boolean) {
    const r = stats.get(name) ?? [0, 0];
    r[0] += Number(correct);
    r[1]++;
    stats.set(name, r);
  }
  try {
    let prev: string[] = [];
    for (let round = 0; round < 10000; round++) {
      const qs = makeQuiz(prev);
      prev = qs.map((q) => q.id);
      for (const q of qs) {
        const o = q.options;
        const group = names[q.group];
        if (o.length !== 4 || new Set(o).size !== 4 || !o.includes(q.key))
          throw Error(q.id);
        for (let i = 0; i < 4; i++)
          check(group + " " + "ABCD"[i], o[i] === q.key);
        const pool = group + o.slice().sort().join("|");
        if (history.has(pool))
          check(group + " 历史匹配", history.get(pool) === q.key);
        history.set(pool, q.key);
        if (q.group === 1) {
          const sorted = o.map(Number).sort((a, b) => a - b);
          for (let i = 0; i < 4; i++)
            check("数值排名 " + (i + 1), sorted[i] === +q.key);
        }
        if (q.group >= 4) {
          const distances = o.map((x) =>
            o.reduce(
              (sum, y) => sum + [...x].filter((d, i) => d !== y[i]).length,
              0,
            ),
          );
          check(
            group + " 最小总差异",
            o[distances.indexOf(Math.min(...distances))] === q.key,
          );
          const vote = [...o[0]].map((_, j) => {
            const col = o.map((s) => s[j]).sort();
            return col.sort(
              (x, y) =>
                col.filter((c) => c === y).length -
                col.filter((c) => c === x).length,
            )[0];
          });
          const scores = o.map((x) => vote.filter((d, i) => d === x[i]).length);
          check(
            group + " 按位投票",
            o[scores.indexOf(Math.max(...scores))] === q.key,
          );
        }
      }
    }
  } finally {
    random.mockRestore();
  }
  for (const [k, [hit, count]] of stats) {
    if (count < 1000) continue;
    console.log(k, hit, count, ((100 * hit) / count).toFixed(2) + "%");
    expect(Math.abs(hit / count - 0.25), k).toBeLessThan(
      Math.max(0.015, 2.5 / Math.sqrt(count)),
    );
  }
}, 60000);
