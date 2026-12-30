# BrainBench

A lightweight, privacy-first cognitive benchmarking platform built on Cloudflare Workers.

[在线练习](https://brainbench.knowsky404.com) · [AGPL-3.0](LICENSE)

每轮 18 道四选一题，覆盖图形推理、数字规律、逻辑推理、空间想象、工作记忆和处理速度。每题答对得 1 分，答错或超时得 0 分，各组满分 3 分。记忆题展示 4 秒，匹配题按难度分别限时 12、9、6 秒。总时长包含阅读和准备时间，不参与评分。

题型和部分题目会重复，设备与熟悉程度会影响结果。此练习未经标准化，没有 IQ 换算和人口百分位，不适合招聘、绩效或诊断。损友模式只改变文案。

浏览器负责出题、评分和生成 PNG，保留最近 20 次报告（含题目、选择和解析，旧版记录仅显示分数），可从测试历史清空。应用不上传答题内容或成绩。静态文件和健康检查通过 Cloudflare 分发。

## 本地开发

使用 Bun 1.5.0。React、TypeScript、Vite、Tailwind CSS、基于 Radix Slot 与 CVA 的 shadcn 风格按钮、Motion 和 Hono。

```sh
bun install --frozen-lockfile
bun run dev
bun test
bun run build
bunx wrangler dev
```

Vite 用于界面开发。构建后使用 Wrangler 联调静态资源和 GET /api/health。题库与计分位于 src/quiz.ts。

## 发布

部署到自己的账户前请修改 wrangler.jsonc 中的名称及域名，并更新分享卡片地址。本机登录 Wrangler 后运行 bun run deploy。GitHub Actions 在推送和 PR 时检查，只有手动运行 main 工作流才会部署。该路径需预先设置 CLOUDFLARE_ACCOUNT_ID 和 CLOUDFLARE_API_TOKEN 仓库密钥，并授权目标 Worker 与域名。不要提交凭据。

## 0.1.0-alpha.2 题库与复盘

六个维度各有基础、进阶和挑战三个档位，每档有三个候选模板，共 54 个模板。每轮在各维度内由浅到深各抽一题，选项独立打乱。浏览器若保有上一轮新版报告，将避开上一轮的 18 个模板。动态参数会改变题面，但模板总数不等于经过验证的独立试题数。难度按操作步骤、记忆长度及时间限制设计，未经人群校准。

完成后可切换全部题目与错题，展开查看原题、选项、作答、参考答案和解题过程。超时计入错题。损友模式根据得分、薄弱维度及超时次数修改评语，分享图只带汇总和当前评语。
