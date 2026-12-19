#!/bin/sh
# 一屏一屏截一个页面，再拼成一张总图 stitch.png。
#   sh screens.sh <页面文件或网址> <输出目录> [尺寸，默认 1728x950] [最多几屏，默认 16] [--lang zh-CN] [shoot.mjs 参数…]
#   sh screens.sh index.html shots 390x844 16 --root . --query "lang=zh" --lang zh-CN
# 第四个位置参数之后，--lang 设置浏览器语言（默认 zh-CN），其余参数原样交给 shoot.mjs。
# 在首次截图的同一页面内，每次瞬时下滚 0.7 屏，按实际滚动位置判断是否到底。
# screens.log 记录各屏的滚动位置，shoot.mjs 的显示诊断使用它正常生成的截图。
set -eu
if [ "$#" -lt 2 ]; then sed -n '2,6p' "$0" >&2; exit 2; fi
here=$(cd "$(dirname "$0")" && pwd)
exec node --input-type=module - "$here" "$@" <<'NODE'
import { spawn } from "node:child_process";
import { mkdirSync, openSync, closeSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [here, page, directory, size = "1728x950", limit = "16", ...extras] = process.argv.slice(2);
const max = Number(limit);
if (!/^[1-9]\d*x[1-9]\d*$/.test(size) || !/^[1-9]\d*$/.test(limit) || !Number.isSafeInteger(max)) {
  console.error("用法：sh screens.sh <页面> <输出目录> [尺寸，如 1728x950] [最多几屏，默认 16] [--lang zh-CN] [shoot.mjs 参数…]");
  process.exit(2);
}

let lang = "zh-CN";
const forwarded = [];
for (let i = 0; i < extras.length; i++) {
  const arg = extras[i];
  if (arg === "--lang") {
    lang = extras[i + 1]?.startsWith("--") ? undefined : extras[++i];
    if (!lang) break;
  }
  else if (arg.startsWith("--lang=")) lang = arg.slice(7);
  else forwarded.push(arg);
}
try { [lang] = Intl.getCanonicalLocales(lang ?? ""); } catch { lang = undefined; }
if (!lang) { console.error("--lang 需要浏览器语言，例如 zh-CN 或 en"); process.exit(2); }

const out = resolve(directory);
const shoot = join(here, "shoot.mjs");
const { shootNodeArgs } = await import(pathToFileURL(join(here, "check.mjs")).href);

// 通过上游截图前的 CDP 回调运行。不要从调用方的闭包里取变量。
async function captureScreens(send, { out, max }) {
  const { writeFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || "无法读取页面的滚动位置");
    return result.result.value;
  };
  const move = (left, top) => evaluate(`window.scrollTo({ left: ${left}, top: ${top}, behavior: "instant" })`);
  const position = () => evaluate(`(() => {
    const viewport = innerHeight;
    const bottom = Math.max(0, document.scrollingElement.scrollHeight - viewport);
    const footer = document.querySelector("footer:last-of-type")?.getBoundingClientRect();
    return { x: scrollX, y: scrollY, viewport, bottom, footerVisible: Boolean(footer?.height && footer.bottom > 0 && footer.top < viewport) };
  })()`);
  const settle = () => evaluate(`(async () => {
    const timeout = (ms) => new Promise((done) => setTimeout(done, ms));
    await Promise.race([new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))), timeout(120)]);
    // 滚动触发的入场和展开要等它播完再截，不然截到半透明或半展开的中间状态。循环动画不等。
    await timeout(250);
    const finite = document.getAnimations().filter((a) => a.playState === "running" && Number.isFinite(a.effect?.getComputedTiming().endTime));
    if (finite.length) await Promise.race([Promise.allSettled(finite.map((a) => a.finished)), timeout(1200)]);
    const images = [...document.images].filter((img) => {
      const box = img.getBoundingClientRect();
      return !img.complete && box.width && box.height && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
    });
    if (images.length) await Promise.race([Promise.allSettled(images.map((img) => img.decode())), timeout(400)]);
  })()`);
  const files = [];
  const initial = await position();
  const started = Date.now();
  let atBottom = false;
  let current;
  try {
    // 线上页面偶尔在样式和字体还没到齐时就开始截，先等页面加载完。
    await evaluate(`Promise.race([Promise.all([document.readyState === "complete" ? null : new Promise((done) => addEventListener("load", done, { once: true })), document.fonts.ready]), new Promise((done) => setTimeout(done, 5000))]).then(() => null)`);
    await move(0, 0);
    for (let i = 0; i < max; i++) {
      await settle();
      current = await position();
      const { data } = await send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
      const file = `page-s${String(i).padStart(Math.max(2, String(max - 1).length), "0")}.png`;
      writeFileSync(join(out, file), Buffer.from(data, "base64"));
      files.push(file);
      console.log(`${file}：y=${current.y}/${current.bottom}，视口高 ${current.viewport}${current.footerVisible ? "，页脚可见" : ""}`);
      const after = await position();
      if (current.bottom - current.y <= 1 && Math.abs(after.bottom - current.bottom) <= 1 && after.bottom - after.y <= 1) {
        atBottom = true;
        break;
      }
      if (i + 1 === max) break;
      const next = Math.min(after.bottom, current.y + Math.max(1, Math.floor(current.viewport * 0.7)));
      await move(0, next);
    }
  } finally {
    await move(initial.x, initial.y);
  }
  const page = await evaluate(`({ url: location.href, language: document.documentElement.lang, browserLanguage: navigator.language })`);
  console.log(`实际页面：${page.url}（页面语言 ${page.language || "未声明"}，浏览器语言 ${page.browserLanguage}）`);
  console.log(`逐屏取图：${((Date.now() - started) / 1000).toFixed(2)} 秒`);
  writeFileSync(join(out, "screens.json"), JSON.stringify({ ...page, atBottom, files, last: current }, null, 2));
}

let child;
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child?.kill(signal));
const run = (args, stdio) => new Promise((resolve, reject) => {
  child = spawn(process.execPath, args, { stdio });
  child.once("error", reject);
  child.once("exit", (code, signal) => {
    child = null;
    resolve(code ?? (signal === "SIGINT" ? 130 : 143));
  });
});

if (forwarded.includes("--dry-run")) process.exit(await run([shoot, page, "--size", size, ...forwarded, "--out", out], "inherit"));

mkdirSync(out, { recursive: true });
for (const file of readdirSync(out)) {
  if (/^page-s\d+\.png$/.test(file) || ["stitch.png", "screens.json"].includes(file)) rmSync(join(out, file));
}
const logPath = join(out, "screens.log");
const log = openSync(logPath, "w");
try {
  const begin = Date.now();
  const options = shootNodeArgs(lang, captureScreens, { out, max, localIndexes: !/^https?:\/\//i.test(page) });
  const status = await run([...options, shoot, page, "--size", size, ...forwarded, "--out", out], ["ignore", log, log]);
  if (status) {
    console.error(readFileSync(logPath, "utf8"));
    process.exitCode = status;
  } else {
    const { files, atBottom, last } = JSON.parse(readFileSync(join(out, "screens.json"), "utf8"));
    const stitch = files.flatMap((file, index) => ["--stitch", join(out, file), "--label", String(index + 1)]);
    const stitchStart = Date.now();
    process.exitCode = await run([shoot, ...stitch, "--columns", "3", "--out", out], ["ignore", log, log]);
    if (process.exitCode) console.error(readFileSync(logPath, "utf8"));
    else {
      console.log(`${files.length} 张，总图 ${join(out, "stitch.png")}，检查结果 ${logPath}`);
      console.log(`打开页面及截图 ${((stitchStart - begin) / 1000).toFixed(2)} 秒，拼图 ${((Date.now() - stitchStart) / 1000).toFixed(2)} 秒`);
      if (atBottom) console.log(`已到底（y=${last.y}/${last.bottom}${last.footerVisible ? "，页脚可见" : ""}）`);
      else console.error(`注意：截满 ${max} 屏还没确认到底，页面更长就把第 4 个参数调大`);
    }
  }
} catch (error) {
  console.error(`screens：${error.message}。详见 ${logPath}`);
  process.exitCode = 1;
} finally {
  closeSync(log);
}
NODE
