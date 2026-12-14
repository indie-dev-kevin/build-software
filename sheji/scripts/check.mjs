#!/usr/bin/env node
// 做工检查：数一数页面上实际用了几种字号、间距、颜色，对照 spec.md 的硬规则。不合格退出码 1。
//   node check.mjs <页面文件或网址> --type <showcase|reading|consumer|tool|admin> [--size 1728x950] [--max-weight 600] [--skip 项名,项名] [--board] [--json]
//   --board：查风格样张时用，样张要把每一档字号都摆出来，所以不查字号种数。
// 只查能数出来的东西，查不了好不好看。
// 显示检查（对比度、停在透明、框太多等）借 shoot.mjs 的 lint；shoot.mjs 和 chrome.mjs 原样取自 oil-ui（MIT），只从上游整份更新，不在里面改。
import { resolve, join, dirname } from "node:path";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { createChrome } from "./chrome.mjs";

const TYPES = {
  showcase: { name: "展示页", maxSizes: 7, minBody: 16, maxTitle: 64, titleHard: false },
  reading: { name: "阅读页", maxSizes: 6, minBody: 16, maxTitle: 48, titleHard: true },
  consumer: { name: "C 端产品", maxSizes: 6, minBody: 14, maxTitle: 40, titleHard: true },
  tool: { name: "工具", maxSizes: 5, minBody: 13, maxTitle: 32, titleHard: true },
  admin: { name: "管理后台", maxSizes: 5, minBody: 13, maxTitle: 32, titleHard: true },
};
const argv = process.argv.slice(2);
const opt = { size: "1728x950", "max-weight": "600", skip: "" };
let target;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--json") opt.json = true;
  else if (a === "--board") opt.board = true;
  else if (a.startsWith("--")) opt[a.slice(2)] = argv[++i];
  else target = a;
}
const type = TYPES[opt.type];
if (!target || !type || !/^\d+x\d+$/.test(opt.size)) {
  console.error("用法：node check.mjs <页面文件或网址> --type <showcase|reading|consumer|tool|admin> [--size 1728x950] [--max-weight 600] [--skip 项名,项名] [--board] [--json]");
  process.exit(2);
}
const url = /^https?:\/\//.test(target) ? target : existsSync(target) ? pathToFileURL(resolve(target)).href : null;
if (!url) { console.error(`找不到文件：${target}`); process.exit(2); }
const [width, height] = opt.size.split("x").map(Number);

function measure() {
  const SCALE = new Set([2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160]);
  const RADII = new Set([2, 4, 6, 8, 12, 16, 20, 24]);
  const cjk = /[㐀-鿿]/;
  const add = (map, key, n = 1) => map.set(key, (map.get(key) || 0) + n);
  const shown = (el) => (el.checkVisibility ? el.checkVisibility({ checkVisibilityCSS: true }) : true);
  const sizes = new Map(), colors = new Map(), heavy = [], tiny = [];
  let chars = 0, centered = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const text = node.nodeValue.trim(), el = node.parentElement;
    if (!text || !el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(el.tagName) || !shown(el)) continue;
    const cs = getComputedStyle(el), size = Math.round(parseFloat(cs.fontSize) * 2) / 2;
    chars += text.length; add(sizes, size, text.length); add(colors, cs.color, text.length);
    if (cs.textAlign === "center" || cs.textAlign === "-webkit-center") centered += text.length;
    if (cjk.test(text) && +cs.fontWeight > window.__maxWeight && heavy.length < 4) heavy.push(`${text.slice(0, 12)}（${cs.fontWeight}）`);
    if (size < 12 && tiny.length < 4) tiny.push(`${text.slice(0, 12)}（${size}px）`);
  }
  const spacing = new Map(), radii = new Map(), tight = [], wide = [];
  let cards = 0, nested = 0;
  const isCard = (el, cs) => {
    const r = el.getBoundingClientRect();
    return r.width >= 160 && r.height >= 80 && parseFloat(cs.borderTopLeftRadius) >= 4 && parseFloat(cs.paddingTop) >= 8 &&
      (cs.boxShadow !== "none" || parseFloat(cs.borderTopWidth) > 0) && el.innerText && el.innerText.trim().length > 0;
  };
  const cardSet = new Set();
  for (const el of document.body.querySelectorAll("*")) {
    if (!shown(el) || el.closest("svg")) continue;
    const cs = getComputedStyle(el);
    for (const p of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "rowGap", "columnGap", "marginTop", "marginBottom"]) {
      const v = parseFloat(cs[p]);
      if (v > 0 && v <= 160 && Number.isInteger(v)) add(spacing, v);
    }
    const rad = parseFloat(cs.borderTopLeftRadius);
    if (rad > 0 && !cs.borderTopLeftRadius.includes("%")) add(radii, rad >= 99 ? "全圆" : rad);
    if (isCard(el, cs)) { cards++; cardSet.add(el); if ([...cardSet].some((c) => c !== el && c.contains(el))) nested++; }
    if (/^(P|LI|DD|BLOCKQUOTE)$/.test(el.tagName) && shown(el)) {
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join("").trim();
      if (own.length >= 40 && cjk.test(own)) {
        const fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) / fs, em = el.getBoundingClientRect().width / fs;
        if (!(lh >= 1.5) && tight.length < 3) tight.push(`${own.slice(0, 12)}（行高 ${Number.isFinite(lh) ? lh.toFixed(2) : "没设"}）`);
        if (em > 45 && wide.length < 3) wide.push(`${own.slice(0, 12)}（一行约 ${Math.round(em)} 字）`);
      }
    }
  }
  const sorted = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]);
  const spacingAll = sorted(spacing), spacingTotal = spacingAll.reduce((s, [, n]) => s + n, 0);
  return {
    chars, centered: chars ? centered / chars : 0,
    sizes: sorted(sizes).map(([size, n]) => ({ size, share: n / chars })),
    colors: sorted(colors).filter(([, n]) => n / chars >= 0.01).length,
    heavy, tiny, tight, wide, cards, nested,
    spacingKinds: spacingAll.filter(([v]) => SCALE.has(v)).length,
    offScale: spacingAll.filter(([v]) => !SCALE.has(v)).map(([v, n]) => ({ v, n })),
    offShare: spacingTotal ? spacingAll.filter(([v]) => !SCALE.has(v)).reduce((s, [, n]) => s + n, 0) / spacingTotal : 0,
    offRadii: [...radii.keys()].filter((r) => r !== "全圆" && !RADII.has(r)),
    overflow: document.documentElement.scrollWidth - innerWidth,
  };
}

const chrome = createChrome({ prefix: "sheji-check-", label: "check" });
let ws, m;
try {
  ws = new WebSocket(await chrome.launch());
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error("连不上浏览器")); });
  let id = 0; const waits = new Map(), events = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && waits.has(msg.id)) { const [ok, no] = waits.get(msg.id); waits.delete(msg.id); msg.error ? no(new Error(msg.error.message)) : ok(msg.result); }
    else if (msg.method) events.forEach((f) => f(msg));
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waits.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 }, sessionId);
  await send("Page.enable", {}, sessionId);
  const loaded = new Promise((ok) => { events.push((msg) => msg.method === "Page.loadEventFired" && ok()); setTimeout(ok, 20000); });
  const nav = await send("Page.navigate", { url }, sessionId);
  if (nav.errorText) throw new Error(`打不开页面：${nav.errorText}`);
  await loaded; await new Promise((ok) => setTimeout(ok, 1200));
  const res = await send("Runtime.evaluate", { expression: `window.__maxWeight=${+opt["max-weight"]};(${measure})()`, returnByValue: true }, sessionId);
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || "页面里的检查脚本出错");
  m = res.result.value;
} catch (error) { console.error(`check：${error.message}`); await chrome.stop(ws).catch(() => {}); process.exit(2); }
await chrome.stop(ws);

// 显示检查：小字和行高用上面自己的规则，这里不重复。
let lint = null;
const shotDir = mkdtempSync(join(tmpdir(), "sheji-check-lint-"));
try {
  spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), "shoot.mjs"), url, "--size", opt.size, "--out", shotDir], { stdio: "ignore", timeout: 180000 });
  lint = JSON.parse(readFileSync(join(shotDir, "report.json"), "utf8")).flatMap((r) => r.lint || []);
} catch { lint = null; } finally { rmSync(shotDir, { recursive: true, force: true }); }
const LINT_HARD = {
  contrastLow: ["对比度", "文字对比度都达标"],
  stuck: ["停在透明", "首屏没有停在透明的内容"],
  inputZoom: ["输入框字号", "手机上输入框字号不小于 16px"],
  dialogActions: ["弹窗按钮", "弹窗的按钮不用滚动就够得着"],
  bilingualLeakage: ["中英混杂", "中文页没有混进英文整句"],
};
const LINT_SOFT = { boxedGroups: "框太多", filledCardWall: "白卡铺满", aiStatusSlop: "状态胶囊", chunkySliders: "滑条太粗", heavyDisplayNum: "粗大数字", heavyWeightOveruse: "字重过重", mobileChromeBloat: "手机导航臃肿", decoIconCircles: "彩底图标圈", lintError: "显示检查出错" };
const lintText = (hit) => `${hit.label}：${hit.examples.slice(0, 3).join("；")}`;

const out = [];
const rule = (key, ok, pass, fail, hard = true) => out.push({ key, ok, hard, text: ok ? pass : fail });
const list = m.sizes.map((s) => s.size).sort((a, b) => b - a), body = m.sizes[0]?.size || 0, top = list[0] || 0;
const middle = top < body * 2.5 || list.some((s) => s > body * 1.15 && s < top * 0.75);
rule("字号种数", list.length >= 3 && list.length <= type.maxSizes, `字号 ${list.length} 种：${list.join("、")}`, `字号 ${list.length} 种（${list.join("、")}），${type.name}要 3–${type.maxSizes} 种`);
rule("中间档", middle, "正文和最大标题之间有中间档", `最大 ${top}px、正文 ${body}px，中间没有过渡的字号，看着只有「巨大标题 + 小字」`);
rule("正文字号", body >= type.minBody, `用得最多的字号 ${body}px`, `用得最多的字号是 ${body}px，${type.name}正文不小于 ${type.minBody}px`, /showcase|reading/.test(opt.type));
rule("最大字号", top <= type.maxTitle, `最大 ${top}px`, `最大字号 ${top}px，${type.name}一般不超过 ${type.maxTitle}px`, type.titleHard);
rule("小字", !m.tiny.length, "没有小于 12px 的字", `有小于 12px 的字：${m.tiny.join("；")}`);
rule("字重", !m.heavy.length, `中文字重都不超过 ${opt["max-weight"]}`, `中文字重超过 ${opt["max-weight"]}：${m.heavy.join("；")}`);
rule("文字颜色", m.colors >= 2, `文字颜色 ${m.colors} 级`, "文字只有一种颜色，分不出主次");
rule("居中", m.centered <= 0.7, `居中的文字占 ${Math.round(m.centered * 100)}%`, `${Math.round(m.centered * 100)}% 的文字居中，超过 70%`);
rule("间距刻度", m.offShare <= 0.1, `间距 ${Math.round((1 - m.offShare) * 100)}% 在刻度上`, `${Math.round(m.offShare * 100)}% 的间距不在刻度上：${m.offScale.slice(0, 8).map((o) => `${o.v}px×${o.n}`).join("、")}`);
rule("间距种数", m.spacingKinds >= 3, `间距 ${m.spacingKinds} 种`, `间距只有 ${m.spacingKinds} 种，疏密拉不开`);
rule("行高", !m.tight.length, "长段落行高不小于 1.5", `长段落行高不到 1.5：${m.tight.join("；")}`);
rule("横向溢出", m.overflow <= 0, "没有横向溢出", `页面比屏幕宽 ${m.overflow}px`);
rule("行长", !m.wide.length, "长段落一行不超过 45 字", `一行太长：${m.wide.join("；")}`, opt.type === "reading");
rule("圆角刻度", !m.offRadii.length, "圆角都在刻度上", `圆角不在刻度上：${m.offRadii.join("、")}px`, false);
rule("卡片", m.cards <= 6 && !m.nested, `卡片 ${m.cards} 个`, `卡片 ${m.cards} 个${m.nested ? `，其中 ${m.nested} 处卡片套卡片` : ""}：确认每个都是在分组，不是习惯性包一层`, false);
if (!lint) rule("显示检查", false, "", "显示检查没跑成（shoot.mjs 出错），对比度这几项没查", false);
else {
  for (const [key, [name, pass]] of Object.entries(LINT_HARD)) {
    const hit = lint.find((i) => i.rule === key);
    rule(name, !hit, pass, hit ? lintText(hit) : "");
  }
  for (const hit of lint) if (LINT_SOFT[hit.rule]) rule(LINT_SOFT[hit.rule], false, "", lintText(hit), false);
}

const skip = new Set(opt.skip.split(",").map((s) => s.trim()).filter(Boolean));
if (opt.board) skip.add("字号种数");
const failed = out.filter((r) => !r.ok && r.hard && !skip.has(r.key));
if (opt.json) console.log(JSON.stringify({ url, type: opt.type, size: opt.size, pass: !failed.length, rules: out, raw: m }, null, 2));
else {
  console.log(`做工检查：${target}（${type.name}，${opt.size}）`);
  for (const r of out) console.log(`${r.ok ? "✔" : !r.hard ? "◇" : skip.has(r.key) ? "–" : "✘"} ${r.key}：${r.text}${!r.ok && r.hard && skip.has(r.key) ? "（已跳过）" : ""}`);
  console.log(failed.length ? `\n不通过，${failed.length} 项要改：${failed.map((r) => r.key).join("、")}。确实是这个产品的选择，在 DESIGN.md「例外」写明理由后加 --skip 项名。` : "\n通过。◇ 是提示，自己判断。这只说明做工没有硬伤，好不好看还要看图。");
}
process.exit(failed.length ? 1 : 0);
