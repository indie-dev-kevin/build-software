# 点选改稿

给用户看效果时，让他在浏览器里直接点某一块提意见，当场出三版给他挑（2026-12-06 用户试用后：「好用……只在出效果的时候让我能够针对局部提意见」）。

**只在这时候用**：`jobs/new.md` 第 4 步，页面过了复核，交给用户看。挑摆法、挑样式、写页面、「交之前看一遍」和复核时都不用它。Impeccable 的其他命令、钩子和风格库也不用。

## 打开

1. 先另存一份页面，能退回去。别的会话正在改同一个项目时，复制一份来开。
2. 在稿件目录（有 `index.html`）或网站项目根目录启动：

   ```bash
   live="$HOME/.claude/skills/sheji/scripts/live.sh"
   sh "$live" live --allow-missing-context --dev-url --auto-config
   ```

   静态稿直接能用，在同一目录起 `python3 -m http.server 端口 --bind 127.0.0.1`。Next.js 先起开发服务器，`</body>` 单独占一行；报 `config_missing` 时，在它给的 `path` 写 `{"files":["app/layout.tsx"],"insertBefore":"</body>","commentSyntax":"jsx","cspChecked":true}` 再启动。
3. 发给用户：**网址单独一行，前后不加符号**（试用时网址粘了加粗符号，他点进了 404）。再说四句：点要改的那一块（点不中先按底部的 Pick）→ 写哪里不满意，按黄色箭头 → ←→ 换着看 → 满意按 Accept，都不要按 ✕。页面上有连正式接口的表单，提醒他别提交。

## 接意见

`sh "$live" live-poll` 放后台等，处理完一件再等下一件；能后台通知的工具就别占着会话。每个事件自带 `_instructions`，照着做；里面提到的 `craft-floor.md` 和 `live.md` 章节没装，按下面来。

| 事件 | 怎么办 |
|---|---|
| `generate` | 按给的行号**一次编辑**写完三版，再 `live-poll --reply <id> done --file <文件>`。三版都守项目 `DESIGN.md`，只用 `tokens.css` 的变量，各从不同处下手（主次、布局、疏密……），不是同一改法的三档。新类名别和现有样式重名 |
| `accept` | 样式并进正式样式表，删掉另外两版和标记，跑 `live-complete --id <id>`，到 `completed` 才算完。电脑和手机只改了一端的，补另一端。他的原话和选了哪版记进 `brief.md` |
| `discard` | 已自动还原，接着等 |
| `steer` | 整页意见，不当场改：记进 `brief.md` 的清单，回 `--reply <id> steer_done "已记下"`，按 `SKILL.md` 的「改反馈」一次改 |
| `exit`，或连续三次 `timeout` | 收尾 |

只改他点的那一块。会牵动别的屏（换主图、改结构、改文案口径），先说一声，记进清单。

## 收尾

`sh "$live" live-server stop`，再搜一遍页面里有没有残留的 `impeccable`，关掉自己起的服务器。改过的页面重截一张整页图，看和别的屏还搭不搭。

完整协议（写脚本时核对过的版本）：<https://github.com/pbakaus/impeccable/blob/900b47e87d306230cf36efdabb8324bc9a5eb68a/skill/reference/live.md>
