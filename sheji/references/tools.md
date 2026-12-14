# 截图、拼图、录动画

先设 `s="$HOME/.claude/skills/sheji/scripts"`。要 Node 22+ 和本机的 Chrome 或 Edge。

```bash
# 做工检查：数字号、间距、字重、居中，加上对比度、停在透明、中英混杂这类显示问题。类型：showcase reading consumer tool admin；样张加 --board
node "$s/check.mjs" doc/design/pages/index.html --type showcase
node "$s/check.mjs" doc/design/pages/index.html --type showcase --size 390x844
# 一屏一屏截，出总图 stitch.png（默认 1728x950；手机写 390x844）
sh "$s/screens.sh" doc/design/directions/a.html doc/design/directions/shots/a
# 截参考站
node "$s/shoot.mjs" https://example.com --size 1440x900 --out doc/design/refs/example
# 几张图并排（两版对比、一家人检查、改前改后）
node "$s/shoot.mjs" --stitch 首页.png --label 首页 --stitch 文章.png --label 文章页 --columns 2 --out doc/design/pages/shots/family
# 录动画的帧序列
node "$s/shoot.mjs" doc/design/pages/index.html --size 1440x900 --frames 8 --entry --out doc/design/pages/shots/motion
# 走几步再截（保存后、报错后）
node "$s/shoot.mjs" doc/design/pages/edit.html --size 1440x900 --steps "保存: click .save; wait 300" --out doc/design/pages/shots/save
```

- `report.json` 里的 `issues` 是报错、横向溢出、图片没加载，`lint` 是小字、低对比之类的提示（做工检查已经带上了，单独截图时才需要自己看）。先确认图都截齐了，再处理。
- `shoot.mjs`、`chrome.mjs` 原样取自 oil-ui（MIT），更新时从上游整份换，不在里面改；`check.mjs` 调它取显示检查的结果。
- 逐屏截图里提示「内容停在透明状态」，多半是滚动动画，打开图看一眼是不是真没出来。
- 页面用到上层目录的素材时加 `--root <项目根>`。
- 参考截图只给设计用，不进 git：项目 `.gitignore` 加 `doc/design/refs/**/*.png`。
- 做工检查只看渲染出来的结果，线上网址也能查。字号是流动值（随屏宽变）时会算出小数，算作不同的字号：标题尽量用固定的几档，只在断点处换。
- 全部参数：`node "$s/shoot.mjs" --help`。
