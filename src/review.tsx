import { useState } from "react";
import { levels, names, type Report } from "./quiz";
export function Review({ items }: { items: Report["review"] }) {
  const [wrong, filter] = useState(false);
  if (!items) return <p className="my-5">早期版本仅保留分数，没有逐题记录。</p>;
  const missed = items.filter((q) => q.pick !== q.key).length;
  return (
    <section className="review">
      <h2>逐题解析</h2>
      <div className="levels">
        {levels.map((l, i) => (
          <span key={l}>
            {l} {items.filter((q) => q.level === i && q.pick === q.key).length}
            /6
          </span>
        ))}
      </div>
      <div className="flex gap-2 my-3">
        <button aria-pressed={!wrong} onClick={() => filter(false)}>
          全部 {items.length}
        </button>
        <button aria-pressed={wrong} onClick={() => filter(true)}>
          错题 {missed}
        </button>
      </div>
      {wrong && !missed && <p>全部答对，本轮没有错题。</p>}
      {items.map((q, i) => {
        const ok = q.pick === q.key;
        if (wrong && ok) return null;
        const diff =
          q.group >= 4 && q.pick && !ok
            ? [...q.key].flatMap((c, j) => (c === q.pick[j] ? [] : [j + 1]))
            : [];
        return (
          <details key={i}>
            <summary>
              <span>
                {String(i + 1).padStart(2, "0")}　{names[q.group]} ·{" "}
                {levels[q.level]}
              </span>
              <b className={ok ? "good" : "miss"}>
                {ok ? "正确" : q.pick ? "答错" : "超时"}
              </b>
            </summary>
            <p className="font-semibold">{q.title}</p>
            {Array.isArray(q.series) && <p>{q.series.join("，")}，？</p>}
            {q.grid && (
              <div className="matrix">
                {q.grid.map((s, j) => (
                  <span key={j}>{s}</span>
                ))}
              </div>
            )}
            {q.memory && <p>原始数字　{q.memory}</p>}
            {q.limit && (
              <p>
                目标数字　{q.key}（{q.limit} 秒）
              </p>
            )}
            <ol>
              {q.options.map((s, j) => (
                <li
                  key={s}
                  className={s === q.key ? "good" : s === q.pick ? "miss" : ""}
                >
                  {"ABCD"[j]}　{s}
                  {s === q.pick ? "　你的选择" : ""}
                  {s === q.key ? "　正确答案" : ""}
                </li>
              ))}
            </ol>
            {!q.pick && <p className="miss">超时未作答，本题不得分。</p>}
            {diff.length > 0 && (
              <p>你选的数字串与答案在第 {diff.join("、")} 位不同。</p>
            )}
            <p className="reason">{q.why}</p>
          </details>
        );
      })}
    </section>
  );
}
