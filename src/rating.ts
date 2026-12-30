import type { Report } from "./quiz";
export const disclaimer = "仅供娱乐，未经常模校准，不能用于判断实际智商。";
export const below = "低于参考范围";
// The scale is a game rule. Apply the floor before rounding to avoid
// turning results below the display range into a numeric score.
export function scale(points: number) {
  const raw = 100 + ((points - 16.5) * 35) / 10.5;
  return raw < 70 ? null : 5 * Math.round(raw / 5);
}
export function rating(r: Report) {
  const items = r.review;
  if (
    items?.length !== 18 ||
    items.some((q, i) => q.group !== Math.floor(i / 3) || q.level !== i % 3)
  )
    return;
  const hits = [0, 0, 0];
  for (const q of items) if (q.pick === q.key) hits[q.level]++;
  const points = hits[0] + 1.5 * hits[1] + 2 * hits[2];
  const value = scale(points);
  return { hits, points, value, label: value === null ? below : String(value) };
}

const bands = [
  [
    "这一轮最有把握的操作，是点了开始测试。",
    "答题思路很保密，连正确答案都没能混进来。",
    "先别甩锅给网速，这套题在本机算分。",
    "建议再跑一次，这次让猫当主驾。",
  ],
  [
    "题目给了四个选项，你把它做成了扫雷。",
    "建议关闭省电模式，尤其是脖子以上那部分。",
    "这份成绩最大的用途，是让下一次进步特别明显。",
    "你负责大胆猜想，严谨求证今天请了假。",
  ],
  [
    "四个选项开会，你总能投到少数派那一桌。",
    "下次先别抢答，题干还没说完呢。",
    "脑子已经启动，桌面图标还没加载出来。",
    "你和答案之间，就差一次认真读题的距离。",
  ],
  [
    "差一点就能发群里了，再裁一刀试试。",
    "你这波操作有想法，答案显然有别的想法。",
    "这成绩适合发朋友圈，记得把出题人分组屏蔽。",
    "思路偶尔断线，好在自信支持离线运行。",
  ],
  [
    "跑分很稳，稳到年终总结只能写情绪稳定。",
    "你终于找到了最适合自己的对手。上一次的你。",
    "表现四平八稳，主打一个不给群聊提供素材。",
    "这个分数很适合配一句「随便做的」。",
  ],
  [
    "有几道题答得很漂亮，另外几道建议申请撤回。",
    "已经够你在茶水间吹了，别把人带到解析页。",
    "离封神还有几道题，离发截图只差一个按钮。",
    "实力在线，偶尔也会把正确答案当成干扰项。",
  ],
  [
    "可以发群里了。建议趁同事还没做，先置顶。",
    "这回可以说随便做的，记得把用时裁掉。",
    "这分数值得截图，尤其值得在下次翻车前截图。",
    "技术上赢了，接下来考验你能忍多久不炫耀。",
  ],
  [
    "分数已经够高了，给同事讲题时请关掉优越感。",
    "建议现在收手。再测一次，风险全在你这边。",
    "这成绩配得上单独发一条，别假装手滑。",
    "你可以开始谦虚了，现在终于有人会信。",
  ],
];
const weakLines = [
  [
    "图形明明排好了队，你非要给它们重新排班。",
    "矩阵就差一格，你愣是给它补了个剧情反转。",
    "图形都在找规律，你在给规律制造例外。",
  ],
  [
    "数列在找下一项，你在找下一个背锅的。",
    "你给数列续写的结局，数学老师看完想改教语文。",
    "数字各有规律，你的答案尤其独立。",
  ],
  [
    "前提都给齐了，你还是坚持从结论开始编。",
    "题目问一定成立，你选了听起来挺像。",
    "逻辑链条掉了一环，你拿自信焊上了。",
  ],
  [
    "这方向感，导航听完都想打车回家。",
    "箭头只转了半圈，你的思路已经绕城一周。",
    "下次有人问路，咱先帮忙打开地图。",
  ],
  [
    "数字刚闪了四秒，你就点了永久删除。",
    "记忆写入成功，可惜保存到了临时目录。",
    "这缓存清得真干净，连刚才那串数字都没放过。",
  ],
  [
    "两串数字摆在一起，你给它们办了个认亲大会。",
    "数字串只换了一位，你大方地给它免检了。",
    "眼睛说差不多，计分器说差得多。",
  ],
];
const perfect = [
  "全对。出题人已被踢出群聊，今晚由他写复盘。",
  "满分。恭喜你解锁了同事最讨厌的台词「这题很难吗？」",
  "十八题全对。今晚允许你在群里假装谦虚三分钟。",
  "没有错题，解析区今天白上班了。",
  "分数到顶了，接下来测测你能憋多久不发朋友圈。",
];
const almost = [
  "差一道满分。就这一道，够你在工位上解释一下午。",
  "十七题负责争气，剩下一题负责让你睡不着。",
  "恭喜，成功集齐十七个正确答案和一个心结。",
];
const delayed = [
  "题目等到下班了，你的答案还在走审批。",
  "倒计时都跑完了，你的答案还在等电梯。",
  "建议把答案从下周的迭代里提前捞出来。",
  "题目要你找相同，你和截止时间玩起了捉迷藏。",
];
export function roast(r: Report, offset = 0) {
  const total = r.correct.reduce((x, y) => x + y, 0);
  const late = r.review?.filter((q) => !q.pick).length || 0;
  const value = rating(r)?.value;
  const band = value == null ? 0 : Math.floor(value / 10) - 6;
  const weak = Math.min(...r.correct);
  const lines =
    total === 18
      ? perfect
      : [
          ...(late ? delayed.map((s) => "超时 " + late + " 题。" + s) : []),
          ...(total === 17 ? almost : []),
          ...(r.review ? bands[band] : ["这次的报告有点复古，建议再跑一轮。"]),
          ...weakLines.flatMap((a, i) =>
            r.correct[i] === weak && weak < 3 && r.correct.some((x) => x > weak)
              ? a
              : [],
          ),
        ];
  const start = late
    ? Math.floor(r.date / 1000) % delayed.length
    : Math.floor(r.date / 1000) % lines.length;
  return lines[(start + offset) % lines.length];
}
