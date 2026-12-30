import { test, expect } from "bun:test";
import { scale, rating, roast } from "./rating";
import { makeQuiz, score } from "./quiz";
test("score boundaries, weights, old reports and no time penalty", () => {
  expect([0, 7, 7.5, 16.5, 23.5, 27].map(scale)).toEqual([
    null,
    null,
    70,
    100,
    125,
    135,
  ]);
  expect(
    rating({ date: 1, seconds: 2, correct: [1, 1, 1, 1, 1, 1] }),
  ).toBeUndefined();
  const qs = makeQuiz();
  for (let b = 0; b <= 6; b++)
    for (let m = 0; m <= 6; m++)
      for (let h = 0; h <= 6; h++) {
        const review = qs.map((q) => ({
          ...q,
          pick:
            q.group < [b, m, h][q.level]
              ? q.key
              : q.options.find((x) => x !== q.key)!,
        }));
        const report = {
          date: 12345,
          seconds: 1,
          correct: score(
            qs,
            review.map((q) => q.pick),
          ),
          review,
        };
        expect(rating(report)?.points).toBe(b + 1.5 * m + 2 * h);
        expect(rating({ ...report, seconds: 600 })).toEqual(rating(report));
        expect(new Set([0, 1, 2].map((i) => roast(report, i))).size).toBe(3);
      }
});
