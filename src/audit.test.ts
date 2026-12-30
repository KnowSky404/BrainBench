import { test, expect, spyOn } from "bun:test";
import { generate, numbers, space } from "./quiz";

test("all numeric seeds and their worked equations", () => {
  for (let a = 2; a <= 8; a++)
    for (let n = 0; n < 9; n++) {
      const q = numbers(n, a),
        s = q.series!;
      const expected = [
        a + 15,
        a * 32,
        a,
        a + 30,
        a * 32 + 31,
        a * 8 + 5,
        a + 20,
        a + 55,
        a * 8 + 18,
      ][n];
      expect(q.key).toBe(String(expected));
      expect(q.why.endsWith(" = " + expected + "。")).toBe(true);
      expect(new Set([q.key, ...q.others]).size).toBe(4);
      expect(s.length).toBe(5);
    }
});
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
test("logic answers and uniqueness of constrained puzzles", () => {
  const keys = Array.from(
    { length: 9 },
    (_, n) => generate(2, Math.floor(n / 3), n % 3).key,
  );
  expect(keys).toEqual([
    "小林",
    "小张有入场资格",
    "白盒",
    "有些方形卡有编号",
    "发布没有成功",
    "甲",
    "中盒",
    "甲乙",
    "混合水果",
  ]);
  const perm = (s: string): string[] =>
    s.length
      ? [...s].flatMap((c) => perm(s.replace(c, "")).map((t) => c + t))
      : [""];
  const order = perm("甲乙丙丁");
  expect(
    order.filter(
      (s) =>
        s[0] === "丁" &&
        s.includes("乙丙") &&
        s.indexOf("甲") < s.indexOf("乙"),
    ),
  ).toEqual(["丁甲乙丙"]);
  expect(
    ["左", "中", "右"].filter(
      (x) => [x === "左", x !== "中", x !== "左"].filter(Boolean).length === 1,
    ),
  ).toEqual(["中"]);
  expect(
    ["甲乙", "甲丙", "甲丁", "乙丙", "乙丁", "丙丁"].filter(
      (s) =>
        !s.includes("丁") &&
        s !== "乙丙" &&
        (!s.includes("甲") || s.includes("乙")),
    ),
  ).toEqual(["甲乙"]);
  expect(
    perm("苹梨混").filter(
      (s) => s[0] !== "苹" && s[1] !== "梨" && s[2] !== "混" && s[2] !== "梨",
    ),
  ).toEqual(["梨混苹"]);
});
test("matching options follow the explained edit, including leading zeroes", () => {
  for (let l = 0; l < 3; l++)
    for (let v = 0; v < 3; v++) {
      const q = generate(5, l, v);
      for (const s of q.options.filter((x) => x !== q.key)) {
        const diff = [...s].flatMap((c, j) => (c === q.key[j] ? [] : [j]));
        expect(s.length).toBe(6 + l);
        expect(new Set(s).size).toBe(s.length);
        expect(diff.length).toBe(v === 1 ? 1 : 2);
        if (v !== 1) {
          const [i, j] = diff;
          expect(j).toBe(v === 0 ? i + 1 : s.length - 1);
          expect(s[i] + s[j]).toBe(q.key[j] + q.key[i]);
        }
      }
    }
});

test("numeric answer can have any rank, without ties", () => {
  const random = spyOn(Math, "random");
  try {
    for (let rank = 0; rank < 4; rank++) {
      random.mockReturnValue((rank + 0.5) / 4);
      for (let n = 0; n < 9; n++) {
        const q = numbers(n, 2);
        expect(q.others.filter((x) => +x < +q.key).length).toBe(rank);
        expect(new Set([q.key, ...q.others]).size).toBe(4);
      }
    }
  } finally {
    random.mockRestore();
  }
});
