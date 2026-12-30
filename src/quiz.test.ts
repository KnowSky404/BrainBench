import { test, expect } from "bun:test";
import { generate, makeQuiz, score } from "./quiz";
import { roast } from "./rating";
import app from "../worker";
test("all 54 templates have four distinct choices, one answer and an explanation", () => {
  for (let g = 0; g < 6; g++)
    for (let l = 0; l < 3; l++)
      for (let v = 0; v < 3; v++) {
        const q = generate(g, l, v);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options.includes(q.key)).toBe(true);
        expect(q.why.length).toBeGreaterThan(8);
        if (g === 0) {
          const s = q.grid!.slice(0, 11).concat(q.key);
          const unique = Array.from(new Set(s));
          const code = s.map((x) => unique.indexOf(x));
          if (l === 2)
            for (let i = 0; i < 12; i += 3) {
              const [left, mid, answer] = s.slice(i, i + 3);
              const candidates = Array.from(new Set(left + mid)).filter(
                (x) =>
                  [
                    left.includes(x) && mid.includes(x),
                    !mid.includes(x),
                    !left.includes(x),
                  ][v],
              );
              expect(candidates).toEqual([answer]);
            }
          else
            expect(code.join("")).toBe(
              [
                "000111222333",
                "012012012012",
                "010101010101",
                "012120201012",
                "012201120012",
                "010121232303",
              ][l * 3 + v],
            );
        }
        if (g === 1) {
          const a = q.series!;
          expect(a.length).toBe(6);
          const [p, q1, r, t, u, w] = a;
          const factor = (r - q1) / (q1 - p);
          const answer = [
            w + q1 - p,
            w * 2,
            w + q1 - p,
            w + (w - u) + (w - u - (u - t)),
            w * factor + (q1 - p * factor),
            u + w,
            u + r - p,
            w + (Math.sqrt(w - u) + 1) ** 2,
            w + (r - q1),
          ][l * 3 + v];
          expect(Number(q.key)).toBe(answer);
          expect(q.why.endsWith(" = " + answer + "。")).toBe(true);
          const sorted = q.options.map(Number).sort((a, b) => a - b);
          expect(sorted[1] - sorted[0]).not.toBe(sorted[2] - sorted[1]);
        }
        if (g === 4) {
          const m = q.memory!;
          expect(q.key).toBe(
            [m, [...m].reverse().join(""), m.slice(1) + m[0]][v],
          );
        }
        if (g === 5) expect(q.limit).toBe(12 - l * 3);
      }
});
test("balanced rounds avoid the last set, score timeouts and perfect runs", () => {
  let prev: string[] = [];
  for (let i = 0; i < 100; i++) {
    const q = makeQuiz(prev);
    expect(q.length).toBe(18);
    expect(
      q.every(
        (x, j) =>
          x.group === Math.floor(j / 3) &&
          x.level === j % 3 &&
          !prev.includes(x.id),
      ),
    ).toBe(true);
    prev = q.map((x) => x.id);
    expect(
      score(
        q,
        q.map((x) => x.key),
      ),
    ).toEqual([3, 3, 3, 3, 3, 3]);
    expect(
      score(
        q,
        q.map(() => ""),
      ),
    ).toEqual([0, 0, 0, 0, 0, 0]);
    const review = q.map((x) => ({ ...x, pick: x.limit ? "" : x.key }));
    const correct = score(
      q,
      review.map((x) => x.pick),
    );
    expect(correct).toEqual([3, 3, 3, 3, 3, 0]);
    expect(roast({ date: 0, seconds: 60, correct, review })).toContain(
      "超时 3 题",
    );
  }
});
test("Worker health", async () => {
  expect((await app.request("/api/health")).status).toBe(200);
});
