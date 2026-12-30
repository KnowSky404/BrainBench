import { test, expect } from "bun:test";
import { generate, space, makeQuiz, signature } from "./quiz";
test("all compass moves by independent endpoint tables", () => {
  const arrows = "↑↗→↘↓↙←↖";
  // Clockwise steps for rotations. Reflections reverse the order of the starting directions.
  const destinations = [
    "23456701",
    "67012345",
    "45670123",
    "12345670",
    "23456701",
    "34567012",
    "32107654",
    "10765432",
    "32107654",
  ];
  for (let n = 0; n < 9; n++)
    for (let start = 0; start < 8; start++) {
      const q = space(n, start);
      const target = arrows[+destinations[n][start]];
      expect(q.key).toBe(target);
      expect(q.why.endsWith("得到 " + target + "。")).toBe(true);
      expect(q.title.startsWith("箭头 " + arrows[start])).toBe(true);
    }
});
test("derive answers from the visible logical constraints", () => {
  for (let i = 0; i < 180; i++) {
    const n = i % 9,
      q = generate(2, Math.floor(n / 3), n % 3);
    const p = q.title.match(/小./gu)!;
    const ordinal = Number(q.title.match(/第(\d)位/)?.[1]);
    const results = [
      p[0],
      p[0],
      p.slice(0, 4).find((x) => !p.slice(4).includes(x)),
      p[0],
      p[0],
      [p[4], p[2], p[1], p[0]][ordinal - 1],
      p[5],
      p[4],
      p[2],
    ];
    expect(new Set(p)).toEqual(new Set(q.options));
    expect(results[n]).toBe(q.key);
    expect(q.why).toContain(q.key);
  }
});
test("symmetric strings give identical distance sums and no column majority", () => {
  for (let i = 0; i < 180; i++) {
    const q = generate(
      4 + (i % 2),
      Math.floor(i / 6) % 3,
      Math.floor(i / 2) % 3,
    );
    const sums = q.options.map((x) =>
      q.options.reduce(
        (a, y) => a + [...x].filter((c, j) => c !== y[j]).length,
        0,
      ),
    );
    expect(new Set(sums).size).toBe(1);
    for (let j = 0; j < q.key.length; j++) {
      const col = q.options.map((x) => x[j]);
      expect(
        new Set(col.map((c) => col.filter((d) => d === c).length)).size,
      ).toBe(1);
    }
  }
});
test("avoid recent materials when alternatives exist", () => {
  let recent: ReturnType<typeof makeQuiz> = [];
  for (let i = 0; i < 20; i++) {
    const next = makeQuiz(
      recent.slice(0, 18).map((q) => q.id),
      recent,
    );
    const seen = new Set(recent.map(signature));
    expect(
      next
        .filter((q) => q.group === 1 || q.group === 2)
        .every((q) => !seen.has(signature(q))),
    ).toBe(true);
    recent = next.concat(recent).slice(0, 90);
  }
});
