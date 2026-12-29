# 微光 · AFTERGLOW

> 在微光里，慢慢写。
> Writing in the afterglow.

**微光**是一个双语个人站，收集代码、想法与日常的碎片。
**Afterglow** is a bilingual personal site — a small collection of code, ideas, and everyday fragments.

- 中文：<https://sjcnku.github.io/>
- English: <https://sjcnku.github.io/en/>

## 站点功能 / Features

- **双语 / Bilingual** — 默认中文（`/` 与 `/zh/`），English at `/en/`；文章、标签、搜索与上下篇导航按语言分离，带 hreflang 标记。
- **日间 / 夜间 / Day & night** — 默认日间模式，导航栏一键切换并记住选择；日间飘花瓣，夜间是星尘连线。
- **可玩终端 / Playable terminal** — 首页终端可输入 `help`、`about`、`projects`、`theme`、`fortune` 等命令，还藏了几个彩蛋。
- **命令面板 / Command palette** — `Ctrl/⌘+K` 搜索文章或执行命令（切换主题/语言/特效、随机文章……）。
- **粒子与动效 / Particles & motion** — 日夜粒子背景、光标光晕、点击迸发、滚动进度条、3D 倾斜文章卡片；尊重 `prefers-reduced-motion`。
- **阅读套装 / Reading tools** — 文章页悬浮目录、阅读进度环、字号调节、专注模式、代码复制、图片灯箱、读完撒花与「继续阅读」推荐。
- **留言墙与评论 / Guestbook & comments** — 基于 giscus + GitHub Discussions：双语留言墙（`/zh/guestbook/`、`/guestbook/`，共用一面墙）与每篇文章的评论区、表情反应，主题跟随日夜切换。
- **分享海报与打字机 / Share poster & typewriter** — 每篇文章可生成带二维码的分享海报（Canvas 绘制，日夜配色，支持系统分享/下载/X/微博/Telegram）；首页副标题打字机轮播。
- **复古手账皮肤 / Retro scrapbook skin** — 千禧年个人主页 × 手账剪贴簿 × 旧窗口系统：`AFTERGLOW.EXE` 窗口外壳、地址栏时钟、拍立得站长卡（风铃雪飘）、MENU/SOUND 小窗、跑马灯、访客计数器、88×31 按钮、WebRing 与施工条；素材为自生成粉彩地平线插画与像素地平线小标（内嵌于 `assets/css/retro.css`）。双语、日夜、终端、命令面板、阅读工具、留言墙与海报功能保持不变，夜间为深绿复古配色。

## 结构 / Structure

```text
_config.yml            站点配置（标题、导航、社交链接、资源版本号）
_data/i18n.yml         双语界面文案
_includes/             导航、终端、命令面板、阅读工具、giscus 评论等组件
_layouts/              页面与文章布局
_posts/                文章（中英文各一份，中文版带 lang: zh）
assets/css/            dark-tech.css（日夜双主题）/ retro.css（复古手账皮肤）
assets/js/             theme-toggle.js / playground.js / reading.js / share-poster.js / typewriter.js
index.html             中文首页（默认语言）
en/, zh/               英文首页与中文镜像
guestbook.md, zh/guestbook.md  双语留言墙
```

## 本地运行 / Local development

需要 Ruby 与 Bundler：

```bash
bundle install
bundle exec jekyll serve
```

推送到 `master` 后，GitHub Pages 会自动构建并部署；仓库的 CI（Beautiful Jekyll CI）也会跑一遍 Jekyll 构建。修改 `assets/css` 或 `assets/js` 后，记得同步提升 `_config.yml` 里的 `assets-version`，避免访客拿到缓存的旧样式。

## 致谢 / Credits

本站基于 [Beautiful Jekyll](https://beautifuljekyll.com/) 模板（作者 Dean Attali）深度改造：双语结构、日夜主题、终端、阅读工具与留言墙均为本站自有实现。模板本身的文档见其官网。

Built on the [Beautiful Jekyll](https://beautifuljekyll.com/) theme by Dean Attali, heavily customized — bilingual structure, day/night themes, terminal, reading tools and guestbook are this site's own.
