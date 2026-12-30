import { rating, disclaimer } from "./rating";
import type { Report } from "./quiz";
export function Badge({ report }: { report: Report }) {
  const result = rating(report);
  if (!result)
    return <p className="my-4">缺少逐题难度记录，仅显示原始成绩。</p>;
  return (
    <div className="rating">
      <strong>娱乐 IQ 参考分</strong>
      <div className={result.value === null ? "low" : "number"}>
        {result.label}
      </div>
      <p>{disclaimer}</p>
      <details>
        <summary>查看计分方式 · 加权 {result.points} / 27</summary>
        <p>
          基础 {result.hits[0]} × 1 ＋ 进阶 {result.hits[1]} × 1.5 ＋ 挑战{" "}
          {result.hits[2]} × 2 ＝ {result.points} 分。
        </p>
        <p>
          加权 16.5 分对应娱乐分 100，满分 27 对应 135。按直线换算，低于 70
          仅提示低于参考范围，其余取最接近的 5 分。总用时不加减分，超时题得 0
          分。
        </p>
      </details>
    </div>
  );
}
export function Trend({ records }: { records: Report[] }) {
  const entries = records
    .flatMap((r) => {
      const x = rating(r);
      return x ? [{ ...x, date: r.date }] : [];
    })
    .reverse();
  if (!entries.length) return null;
  if (entries.length === 1)
    return <p className="mb-4">再完成一次测试即可查看娱乐分趋势。</p>;
  const x = (i: number) => 36 + (302 * i) / (entries.length - 1);
  const y = (v: number) => 16 + (135 - v) * 1.6;
  const line = entries
    .map((e, i) =>
      e.value === null
        ? ""
        : (i && entries[i - 1].value !== null ? "L" : "M") +
          x(i) +
          " " +
          y(e.value),
    )
    .join(" ");
  return (
    <div className="trend">
      <h2>娱乐 IQ 参考分趋势</h2>
      <p>最近 {entries.length} 次可回算记录 · 从左到右由早到晚</p>
      <svg
        viewBox="0 0 360 160"
        role="img"
        aria-label={entries.map((e) => e.label).join("，")}
      >
        {[135, 100, 70].map((v) => (
          <g key={v}>
            <text x="2" y={y(v) + 4}>
              {v}
            </text>
            <path stroke="var(--line)" d={"M32 " + y(v) + "H350"} />
          </g>
        ))}
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
        {entries.map((e, i) => (
          <g key={e.date}>
            <title>
              {new Date(e.date).toLocaleString("zh-CN")} · {e.label}
            </title>
            {e.value === null ? (
              <text x={x(i)} y={145} textAnchor="middle">
                ↓
              </text>
            ) : (
              <circle cx={x(i)} cy={y(e.value)} r="4" fill="var(--accent)" />
            )}
          </g>
        ))}
      </svg>
      <p>
        {entries.some((e) => e.value === null) ? "↓ 表示低于参考范围。" : ""}
        题目与熟悉程度会影响分数，曲线仅反映练习表现。
      </p>
    </div>
  );
}
