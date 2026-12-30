import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  BrainCircuit,
  History,
  Moon,
  Sun,
  Shapes,
  Binary,
  Workflow,
  Box,
  Layers,
  Zap,
  Clock3,
  Download,
  ChevronRight,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { Review } from "./review";
import {
  levels,
  makeQuiz,
  names,
  score,
  type Report,
  type Question,
} from "./quiz";
import { Badge, Trend, PracticeStats } from "./summary";
import { disclaimer, rating, roast } from "./rating";
import { Cube } from "./cube";
import { Button } from "./button";
import "./style.css";
const icons = [Shapes, Binary, Workflow, Box, Layers, Zap];
const info = [
  "观察图形变化，补全矩阵",
  "从数列中推断下一个数字",
  "根据已知条件推导结论",
  "判断物体旋转后的方向",
  "短暂记忆并辨认数字串",
  "限时匹配相同的数字串",
];
const storage = "bb-v1";
function read(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function save(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch {
    return false;
  }
}
function historyList(): Report[] {
  try {
    const data = JSON.parse(read(storage) || "[]");
    return Array.isArray(data)
      ? data.filter(
          (r) =>
            r?.correct?.length === 6 &&
            Array.isArray(r.correct) &&
            r.correct.every(
              (n: number) => Number.isInteger(n) && n >= 0 && n <= 3,
            ) &&
            Number.isFinite(r.date) &&
            Number.isFinite(r.seconds) &&
            (r.review === undefined ||
              (Array.isArray(r.review) &&
                r.review.length === 18 &&
                r.review.every(
                  (q: Question & { pick: string }) =>
                    q &&
                    Array.isArray(q.options) &&
                    q.options.every((x) => typeof x === "string") &&
                    [q.pick, q.key, q.why, q.title].every(
                      (x) => typeof x === "string",
                    ) &&
                    (!q.grid || Array.isArray(q.grid)),
                ))),
        )
      : [];
  } catch {
    return [];
  }
}
function total(r: Report) {
  return r.correct.reduce((a, b) => a + b, 0);
}
function card(r: Report, comment: string) {
  const c = document.createElement("canvas");
  c.width = 960;
  c.height = 1100;
  const ctx = c.getContext("2d")!;
  const result = rating(r);
  ctx.fillStyle = "#dcf8f0";
  ctx.fillRect(0, 0, 960, 1100);
  ctx.fillStyle = "#10303b";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText("BrainBench   /   认知练习报告", 60, 82);
  ctx.fillStyle = "#00695f";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText(result ? "娱乐 IQ 参考分" : "本轮答对题数", 60, 178);
  ctx.font =
    result?.value === null ? "bold 88px sans-serif" : "bold 128px sans-serif";
  ctx.fillText(result?.label ?? total(r) + " / 18", 60, 313);
  ctx.fillStyle = "#10303b";
  ctx.font = "28px sans-serif";
  ctx.fillText(result ? disclaimer : "旧版记录仅保留本次练习成绩。", 60, 380);
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.roundRect(48, 422, 864, 342, 24);
  ctx.fill();
  ctx.fillStyle = "#10303b";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText(
    "答对 " + total(r) + " / 18 题     ·     用时 " + r.seconds + " 秒",
    86,
    490,
  );
  ctx.font = "30px sans-serif";
  names.forEach((s, i) =>
    ctx.fillText(
      s + "     " + r.correct[i] + " / 3",
      86 + 420 * (i % 2),
      565 + 70 * Math.floor(i / 2),
    ),
  );
  ctx.font = "32px sans-serif";
  let line = "",
    y = 854;
  for (const ch of comment) {
    if (
      ctx.measureText(line + ch).width > 800 &&
      !"。，！、？」".includes(ch)
    ) {
      ctx.fillText(line, 60, y);
      line = "";
      y += 50;
    }
    line += ch;
  }
  ctx.fillText(line, 60, y);
  ctx.font = "26px sans-serif";
  ctx.fillStyle = "#00695f";
  ctx.fillText("brainbench.knowsky404.com", 60, 1040);
  const a = document.createElement("a");
  a.href = c.toDataURL();
  a.download = "BrainBench.png";
  a.click();
}
function Results({ r }: { r: Report }) {
  const [offset, change] = useState(0);
  const [fun, setFun] = useState(false);
  const points = (values: number[]) =>
    values
      .map((v, i) =>
        [
          130 + v * 32 * Math.sin((i * Math.PI) / 3),
          130 - v * 32 * Math.cos((i * Math.PI) / 3),
        ].join(","),
      )
      .join(" ");
  const low = r.correct.indexOf(Math.min(...r.correct));
  const comment = fun
    ? roast(r, offset)
    : total(r) === 18
      ? "六组题目全部答对，试试隔几天再练一次。"
      : "建议下次重点练习" + names[low] + "，" + info[low] + "。";
  return (
    <>
      <h1>测试报告</h1>
      <Badge report={r} />
      <h2>
        答对 {total(r)} / 18 题 · 用时 {r.seconds} 秒
      </h2>
      <div className="report">
        <svg viewBox="0 0 260 260" aria-hidden>
          {[1, 2, 3].map((v) => (
            <polygon
              key={v}
              fill="none"
              stroke="var(--line)"
              points={points(names.map(() => v))}
            />
          ))}
          <polygon
            points={points(r.correct)}
            fill="#0abfa840"
            stroke="#08a594"
            strokeWidth="3"
          />
          {names.map((_, i) => (
            <text
              key={i}
              x={130 + 114 * Math.sin((i * Math.PI) / 3)}
              y={135 - 114 * Math.cos((i * Math.PI) / 3)}
              fill="currentColor"
              textAnchor="middle"
            >
              {i + 1}
            </text>
          ))}
        </svg>
        <div>
          {names.map((s, i) => (
            <p key={s}>
              {i + 1}　{s}　{r.correct[i]} / 3
            </p>
          ))}
        </div>
      </div>
      <Button variant="outline" onClick={() => setFun(!fun)}>
        {fun ? "损友模式 · 切回专业" : "专业模式 · 切换损友"}
      </Button>
      {fun && (
        <Button variant="ghost" onClick={() => change(offset + 1)}>
          换一句
        </Button>
      )}
      <p aria-live="polite" className="my-5">
        {comment}
      </p>
      <Button onClick={() => card(r, comment)}>
        <Download size={19} />
        保存分享卡片
      </Button>
      <Review items={r.review} />
    </>
  );
}
function Task({ q, answer }: { q: Question; answer: (s: string) => void }) {
  const [phase, setPhase] = useState(q.memory || q.limit ? "ready" : "answer");
  const [left, setLeft] = useState(q.limit || 4);
  const done = useRef(false);
  const end = useRef(0);
  function submit(s: string) {
    if (done.current) return;
    done.current = true;
    answer(q.limit && Date.now() >= end.current ? "" : s);
  }
  useEffect(() => {
    if (phase === "ready" || (!q.limit && phase === "answer")) return;
    end.current = Date.now() + (q.limit || 4) * 1000;
    const t = setInterval(() => {
      const n = Math.ceil((end.current - Date.now()) / 1000);
      setLeft(Math.max(n, 0));
      if (n <= 0) {
        clearInterval(t);
        if (q.memory) setPhase("answer");
        else submit("");
      }
    }, 100);
    return () => clearInterval(t);
  }, [phase]);
  if (phase === "ready")
    return (
      <>
        <h2>{q.memory ? "记住即将出现的数字串" : "限时找到相同的数字串"}</h2>
        <p className="my-6">
          {q.memory
            ? "数字串将展示 4 秒。消失后，" +
              q.title.replace("回想刚才的数字串。", "")
            : "本题有 " + q.limit + " 秒作答时间，超时计为未答对。"}
        </p>
        <Button onClick={() => setPhase(q.memory ? "show" : "answer")}>
          准备好了
        </Button>
      </>
    );
  if (phase === "show")
    return (
      <>
        <h2>请记住 · {left} 秒</h2>
        <div className="digits">{q.memory}</div>
      </>
    );
  return (
    <>
      <h2>{q.title}</h2>
      {Array.isArray(q.series) && (
        <p className="sequence">{q.series.join("，")}，？</p>
      )}
      {q.limit && (
        <>
          <div className="digits">{q.key}</div>
          <p>剩余 {left} 秒</p>
        </>
      )}
      {q.grid && (
        <div className="matrix">
          {q.grid.map((s, i) => (
            <span key={i}>{s}</span>
          ))}
        </div>
      )}
      <div className={"answers " + (q.grid || q.group === 3 ? "symbols" : "")}>
        {q.options.map((s, i) => (
          <Button key={s} variant="outline" onClick={() => submit(s)}>
            <small>{"ABCD"[i]}</small>
            {s}
          </Button>
        ))}
      </div>
    </>
  );
}
function App() {
  const [dark, theme] = useState(
    (read("theme") ??
      (matchMedia("(prefers-color-scheme:dark)").matches
        ? "dark"
        : "light")) === "dark",
  );
  const [page, go] = useState("home"),
    [qs, setQs] = useState<Question[]>([]),
    [answers, setAnswers] = useState<string[]>([]),
    [records, setRecords] = useState(historyList),
    [result, setResult] = useState<Report>(),
    [error, setError] = useState(false);
  const start = useRef(0),
    idx = answers.length;
  const running = page === "quiz";
  function navigate(p: string) {
    if (!running || confirm("退出会丢失本次进度，确认退出？")) go(p);
  }
  function begin() {
    setAnswers([]);
    setQs(
      makeQuiz(
        records[0]?.review?.map((q) => q.id),
        records.slice(0, 5).flatMap((r) => r.review ?? []),
      ),
    );
    start.current = Date.now();
    go("quiz");
  }
  function answer(s: string) {
    const next = [...answers, s];
    if (next.length < qs.length) {
      setAnswers(next);
      return;
    }
    const r = {
      date: Date.now(),
      correct: score(qs, next),
      bank: 5,
      review: qs.map((q, i) => ({ ...q, pick: next[i] })),
      seconds: Math.round((Date.now() - start.current) / 1000),
    };
    const list = [r, ...records].slice(0, 20);
    setError(!save(storage, JSON.stringify(list)));
    setRecords(list);
    setResult(r);
    go("report");
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector("main")?.focus();
  }, [page, idx]);
  return (
    <div className={dark ? "dark app" : "app"}>
      <header>
        <nav>
          <button className="logo" onClick={() => navigate("home")}>
            <BrainCircuit />
            BrainBench
          </button>
          <Button variant="ghost" onClick={() => navigate("history")}>
            <History size={19} />
            测试历史
          </Button>
          <i />
          <Button
            variant="ghost"
            aria-label={dark ? "浅色模式" : "深色模式"}
            onClick={() => {
              theme(!dark);
              save("theme", dark ? "light" : "dark");
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
        </nav>
      </header>
      <motion.main
        tabIndex={-1}
        key={page}
        initial={{ y: 6 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {page === "home" ? (
          <>
            <section className="hero">
              <div className="relative z-10">
                <h1>认知能力测试</h1>
                <p>6 个维度，18 道随机题。由浅入深，答完逐题看解析。</p>
                <div className="flex items-center gap-5">
                  <Button onClick={begin}>
                    开始测试 <ArrowRight size={22} />
                  </Button>
                  <span className="flex items-center gap-2 text-sm">
                    <Clock3 size={16} />约 5 分钟
                  </span>
                </div>
              </div>
              <Cube />
            </section>
            <h2 className="divider">测试维度</h2>
            <div className="tiles">
              {names.map((name, i) => {
                const Icon = icons[i];
                return (
                  <article key={name}>
                    <div>
                      <Icon />
                    </div>
                    <div>
                      <h3>{name}</h3>
                      <p>{info[i]}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <section className="panel">
            {running ? (
              <>
                <div className="flex items-center justify-between">
                  <strong>
                    {names[qs[idx].group]} · {levels[qs[idx].level]}　{idx + 1}{" "}
                    / 18
                  </strong>
                  <Button variant="ghost" onClick={() => navigate("home")}>
                    退出测试
                  </Button>
                </div>
                <progress value={idx + 1} max={18} />
                <Task key={idx} q={qs[idx]} answer={answer} />
              </>
            ) : (
              <>
                {page === "report" && result ? (
                  <Results r={result} />
                ) : (
                  <>
                    <h1>测试历史</h1>
                    <p className="my-6">
                      {records.length
                        ? "仅在此浏览器保留最近 20 次成绩。"
                        : "暂无记录，完成测试后可在这里查看报告。"}
                    </p>
                    <Trend records={records} />
                    <PracticeStats records={records} />
                    {records.map((r) => (
                      <button
                        className="row"
                        key={r.date}
                        onClick={() => {
                          setResult(r);
                          go("report");
                        }}
                      >
                        {new Date(r.date).toLocaleString("zh-CN")}{" "}
                        <b>
                          {total(r)} / 18
                          {rating(r) && (
                            <small className="block">
                              娱乐分 · {rating(r)?.label}
                            </small>
                          )}
                        </b>
                        <ChevronRight />
                      </button>
                    ))}
                    {records.length > 0 && (
                      <Button
                        variant="ghost"
                        onClick={() => {
                          if (confirm("永久清空此浏览器的测试记录？")) {
                            setError(!save(storage, "[]"));
                            setRecords([]);
                          }
                        }}
                      >
                        清空记录
                      </Button>
                    )}
                  </>
                )}
                {error && (
                  <p role="alert">无法写入本地存储，变更仅在当前页面有效。</p>
                )}
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button variant="ghost" onClick={() => go("home")}>
                    返回首页
                  </Button>
                  <Button variant="outline" onClick={begin}>
                    {page === "report" ? "再测一次" : "开始测试"}
                  </Button>
                </div>
              </>
            )}
          </section>
        )}
      </motion.main>
      <footer>
        娱乐分仅反映本轮练习，不代表实际智商。成绩保存在本机。
        <a href="https://github.com/KnowSky404/BrainBench">源代码</a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);
