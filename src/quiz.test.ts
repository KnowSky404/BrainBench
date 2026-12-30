import { test, expect } from "bun:test";
import { makeQuiz, score } from "./quiz";
import app from "../worker";
test("Each round has six groups of three, four unique options and a valid key", () => {
  for (let i = 0; i < 100; i++) {
    const q = makeQuiz();
    expect(q.length).toBe(18);
    expect(
      q.every(
        (x) =>
          x.options.length === 4 &&
          new Set(x.options).size === 4 &&
          x.options.includes(x.key),
      ),
    ).toBe(true);
    expect(
      score(
        q,
        q.map((x) => x.key),
      ),
    ).toEqual([3, 3, 3, 3, 3, 3]);
    expect(score(q, [])).toEqual([0, 0, 0, 0, 0, 0]);
    expect(q.filter((x) => x.memory === x.key)).toHaveLength(3);
    expect(q.filter((x) => x.limit === 10)).toHaveLength(3);
  }
});
test("matrix completions and numeric rules", () => {
  const q = makeQuiz();
  expect(q[0].key).toBe(q[0].grid![1]);
  expect(q[1].key).toBe(q[1].grid![0]);
  expect(q[2].key).toBe(q[2].grid![4]);
  const a = Number(q[3].title.split("，")[0]);
  expect(q.slice(3, 6).map((x) => Number(x.key))).toEqual([
    a + 30,
    a * 32 + 1,
    a * 8 + 5,
  ]);
});
test("Worker health", async () => {
  expect((await app.request("/api/health")).status).toBe(200);
});
