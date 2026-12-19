#!/usr/bin/env node
// 做工检查：数一数页面上实际用了几种字号、间距、颜色，对照 spec.md 的硬规则。不合格退出码 1。
//   node check.mjs <页面文件或网址> --type <showcase|reading|consumer|tool|admin> [--size 1728x950] [--query "lang=zh"] [--lang zh-CN] [--max-weight 数值] [--skip 项名,项名] [--board] [--json]
//   --lang 默认 zh-CN；--max-weight 不传时，中文衬线字重上限 700，其余 600。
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
const USAGE = '用法：node check.mjs <页面文件或网址> --type <showcase|reading|consumer|tool|admin> [--size 1728x950] [--query "lang=zh"] [--lang zh-CN] [--max-weight 数值] [--skip 项名,项名] [--board] [--json]';

function protocol(socket) {
  // shoot.mjs 在同一连接上从 1 递增；给包装层的请求留出另一段 ID。
  let id = 2000000000;
  const pending = new Map(), send = socket.send.bind(socket);
  socket.addEventListener("message", ({ data }) => {
    const { id, error, result } = JSON.parse(data);
    pending.get(id)?.(error ? new Error(error.message) : null, result);
  });
  socket.addEventListener("close", () => {
    for (const finish of pending.values()) finish(new Error("浏览器连接已断开"));
  });
  return (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const request = ++id;
    const finish = (error, value) => {
      clearTimeout(timer);
      pending.delete(request);
      error ? reject(error) : resolve(value);
    };
    const timer = setTimeout(() => finish(new Error(`${method} 超时`)), 30000);
    pending.set(request, finish);
    try { send(JSON.stringify({ id: request, method, params, sessionId })); }
    catch (error) { finish(error); }
  });
}

async function setLanguage(send, sessionId, lang) {
  const { userAgent } = await send("Browser.getVersion");
  await send("Emulation.setUserAgentOverride", { userAgent, acceptLanguage: lang }, sessionId);
  await send("Emulation.setLocaleOverride", { locale: lang }, sessionId);
}

async function supplyBoardTokens(socket, send, sessionId, css) {
  socket.addEventListener("message", ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.sessionId !== sessionId || msg.method !== "Fetch.requestPaused") return;
    void send("Fetch.fulfillRequest", {
      requestId: msg.params.requestId,
      responseCode: 200,
      responseHeaders: [{ name: "Content-Type", value: "text/css; charset=utf-8" }],
      body: css,
    }, sessionId).catch((error) => console.error(`样张样式：${error.message}`));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*/tokens-a.css", resourceType: "Stylesheet" }] }, sessionId);
}

async function resolveLocalIndexes(socket, send, sessionId, origin) {
  socket.addEventListener("message", ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.sessionId !== sessionId || msg.method !== "Fetch.requestPaused") return;
    const { requestId, request } = msg.params;
    const url = new URL(request.url);
    const directory = url.origin === origin && url.pathname.endsWith("/");
    if (directory) url.pathname += "index.html";
    void send("Fetch.continueRequest", { requestId, ...(directory ? { url: url.href } : {}) }, sessionId)
      .catch((error) => console.error(`本地目录页面：${error.message}`));
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: `${origin}/*`, resourceType: "Document" }] }, sessionId);
}

// 在 shoot 打开页面前设置语言。截图包装层也用同一个 CDP 连接，在正常截图前逐屏取图。
export function shootNodeArgs(lang, beforeCapture, options) {
  const preload = `import { attachShootBrowserOptions } from ${JSON.stringify(import.meta.url)};
attachShootBrowserOptions(${JSON.stringify(lang)}, ${beforeCapture ? `(${beforeCapture})` : "null"}, ${JSON.stringify(options)});`;
  return ["--import", `data:text/javascript;base64,${Buffer.from(preload).toString("base64")}`];
}

export function attachShootBrowserOptions(lang, beforeCapture, options) {
  const ChromeSocket = globalThis.WebSocket;
  globalThis.WebSocket = class extends ChromeSocket {
    constructor(url, ...args) {
      super(url, ...args);
      if (!/^ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\//.test(String(url))) return;
      const request = protocol(this), send = this.send.bind(this);
      const localized = new Map();
      let captured = false;
      this.send = (data) => {
        const { id, method, params, sessionId } = JSON.parse(data);
        let work;
        if (method === "Page.navigate" && sessionId) {
          if (!localized.has(sessionId)) {
            const setup = async () => {
              await setLanguage(request, sessionId, lang);
              if (options?.boardTokens) await supplyBoardTokens(this, request, sessionId, options.boardTokens);
              if (options?.localIndexes && /^http:\/\/127\.0\.0\.1:\d+\//.test(params.url)) {
                await resolveLocalIndexes(this, request, sessionId, new URL(params.url).origin);
              }
            };
            localized.set(sessionId, setup());
          }
          work = localized.get(sessionId);
        } else if (beforeCapture && !captured && method === "Page.captureScreenshot" && sessionId && params.format === "png") {
          captured = true;
          work = beforeCapture((method, params) => request(method, params, sessionId), options);
        }
        if (!work) return send(data);
        void work.then(() => send(data)).catch((error) => {
          if (this.readyState === ChromeSocket.OPEN) {
            this.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ id, error: { message: error.message } }) }));
          }
        });
      };
    }
  };
}

async function evaluate(send, sessionId, expression) {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, sessionId);
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || "页面里的检查脚本出错");
  return result.result.value;
}

function measure(maxWeight) {
  const SCALE = new Set([2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160]);
  const RADII = new Set([2, 4, 6, 8, 12, 16, 20, 24]);
  const cjk = /\p{Script=Han}/u;
  const add = (map, key, n = 1) => map.set(key, (map.get(key) || 0) + n);
  const shown = (el) => (el.checkVisibility ? el.checkVisibility({ checkVisibilityCSS: true }) : true);
  const sizes = new Map(), bodySizes = new Map(), colors = new Map(), heavy = [], tiny = [], fontProbes = [];
  const paragraphs = new Map();
  let sizeChars = 0;
  // 标识和品牌字是图形，不按正文查字重。
  const isBrand = (el) => el.closest('[class*="logo" i], [class*="brand" i], header a[href="/"], footer a[href="/"]');
  let chars = 0, centered = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const text = node.nodeValue.trim(), el = node.parentElement;
    if (!text || !el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(el.tagName) || !shown(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.width <= 1 || box.height <= 1) continue; // 只给读屏软件的隐藏文字（sr-only）
    const cs = getComputedStyle(el), size = Math.round(parseFloat(cs.fontSize) * 2) / 2;
    chars += text.length; add(colors, cs.color, text.length);
    if (cs.textAlign === "center" || cs.textAlign === "-webkit-center") centered += text.length;
    if (size < 12 && tiny.length < 4) tiny.push(`${text.slice(0, 12)}（${size}px）`);
    const paragraph = el.closest("p, li, dd, blockquote, h1, h2, h3, h4, h5, h6");
    if (paragraph) {
      // 列表项里经常有互相独立的标题、正文和标签，它们不组成同一个词或段落。
      let flow = el;
      while (flow !== paragraph && /^(inline|contents|ruby)$/.test(getComputedStyle(flow).display)) flow = flow.parentElement;
      if (!paragraphs.has(flow)) paragraphs.set(flow, []);
      paragraphs.get(flow).push(node);
    }
    if (el.closest("[data-mock]")) continue;
    sizeChars += text.length;
    add(sizes, size, text.length);
    if (!el.closest("header, footer, nav")) add(bodySizes, size, text.length);
    if (!cjk.test(text) || +cs.fontWeight <= (maxWeight ?? 600) || isBrand(el)) continue;
    const sample = text.slice(0, 12);
    if (maxWeight !== null || +cs.fontWeight > 700) {
      if (heavy.length < 4) heavy.push(`${sample}（${cs.fontWeight}）`);
    } else {
      fontProbes.push({ sample, han: text.match(/\p{Script=Han}/gu).join(""), family: cs.fontFamily,
        size: cs.fontSize, weight: cs.fontWeight, style: cs.fontStyle, stretch: cs.fontStretch });
    }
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
    if (!el.closest("[data-mock]")) {
      for (const p of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "rowGap", "columnGap", "marginTop", "marginBottom"]) {
        const v = parseFloat(cs[p]);
        if (v > 0 && v <= 160 && Number.isInteger(v)) add(spacing, v);
      }
      const rad = parseFloat(cs.borderTopLeftRadius);
      if (rad > 0 && !cs.borderTopLeftRadius.includes("%")) add(radii, rad >= 99 ? "全圆" : rad);
    }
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
  const lineBreaks = [];
  const range = document.createRange();
  const sameLine = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) / 2;
  for (const [paragraph, nodes] of paragraphs) {
    if (getComputedStyle(paragraph).writingMode !== "horizontal-tb") continue;
    const lines = [];
    const textParts = [];
    for (const node of nodes) {
      range.selectNodeContents(node);
      const rectangles = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
      if (!rectangles.length) continue;
      for (const rect of rectangles) if (!lines.some((line) => sameLine(line, rect))) lines.push(rect);
      textParts.push({ node, rectangles });
    }
    if (lines.length < 2) continue;
    lines.sort((a, b) => a.top - b.top);
    const last = lines.at(-1);
    let tail = "", text = "";
    const letters = [];
    const hasBreak = Boolean(paragraph.querySelector("br"));
    let previous;
    for (const { node, rectangles } of textParts) {
      if (previous) {
        range.setStart(previous, previous.length); range.setEnd(node, 0);
        if (range.toString() || (hasBreak && range.cloneContents().querySelector("br"))) text += " ";
      }
      // 保留行内元素之间的词，分块高度有变化时按字的实际范围定位。
      let offset = 0;
      for (const char of node.data) {
        const start = offset;
        offset += char.length;
        const latin = /\p{Script=Latin}/u.test(char);
        if (!/\s/u.test(char) && (latin || rectangles.some((rect) => sameLine(last, rect)))) {
          range.setStart(node, start); range.setEnd(node, offset);
          const rect = range.getBoundingClientRect();
          if (rect.width > 0 && sameLine(last, rect)) tail += char;
          if (latin && rect.width > 0) letters.push({ offset: text.length, rect });
        }
        text += char;
      }
      previous = node;
    }
    const han = tail.match(/\p{Script=Han}/gu)?.length ?? 0;
    if (han >= 1 && han <= 2 && !/[^\p{Script=Han}\p{P}\s]/u.test(tail)) {
      lineBreaks.push(`末行「${tail}」：${text.trim().slice(0, 32)}`);
    }
    for (const word of text.matchAll(/\p{Script=Latin}{2,}/gu)) {
      const fragments = letters.filter(({ offset }) => offset >= word.index && offset < word.index + word[0].length);
      if (fragments.some(({ rect }) => !sameLine(fragments[0].rect, rect))) {
        lineBreaks.push(`「${word[0]}」拆行：${text.trim().slice(0, 32)}`);
        break;
      }
    }
    if (lineBreaks.length >= 4) break;
  }
  const sorted = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]);
  // 灰阶：去掉强调色、状态色这类有彩色，只数黑白灰的文字颜色（含透明度）。
  const gray = (c) => { const v = (c.match(/[\d.]+/g) || []).map(Number); return v.length >= 3 && Math.max(v[0], v[1], v[2]) - Math.min(v[0], v[1], v[2]) <= 24; };
  const spacingAll = sorted(spacing), spacingTotal = spacingAll.reduce((s, [, n]) => s + n, 0);
  return {
    chars, centered: chars ? centered / chars : 0,
    sizes: sorted(sizes).map(([size, n]) => ({ size, share: n / sizeChars })),
    bodySize: sorted(bodySizes)[0]?.[0] ?? null,
    colors: sorted(colors).filter(([, n]) => n / chars >= 0.01).length,
    grays: sorted(colors).filter(([c, n]) => n / chars >= 0.01 && gray(c)).length,
    heavy, fontProbes, lineBreaks: lineBreaks.slice(0, 4), tiny, tight, wide, cards, nested,
    spacingKinds: spacingAll.filter(([v]) => SCALE.has(v)).length,
    offScale: spacingAll.filter(([v]) => !SCALE.has(v)).map(([v, n]) => ({ v, n })),
    offShare: spacingTotal ? spacingAll.filter(([v]) => !SCALE.has(v)).reduce((s, [, n]) => s + n, 0) / spacingTotal : 0,
    offRadii: [...radii.keys()].filter((r) => r !== "全圆" && !RADII.has(r)),
    overflow: document.documentElement.scrollWidth - innerWidth,
  };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = { size: "1728x950", lang: "zh-CN", skip: "" };
  let target;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opt.json = true;
    else if (a === "--board") opt.board = true;
    else if (a.startsWith("--")) {
      const option = a.slice(2);
      if (!["size", "type", "lang", "query", "max-weight", "skip"].includes(option) || argv[i + 1] === undefined || argv[i + 1].startsWith("--")) {
        console.error(USAGE); process.exit(2);
      }
      opt[option] = argv[++i];
    }
    else target = a;
  }
  const type = TYPES[opt.type];
  const maxWeight = opt["max-weight"] === undefined ? null : Number(opt["max-weight"]);
  let lang;
  try { [lang] = Intl.getCanonicalLocales(opt.lang); } catch {}
  if (!target || !type || !/^\d+x\d+$/.test(opt.size) || !lang || (maxWeight !== null && !(maxWeight >= 1 && maxWeight <= 1000))) {
    console.error(USAGE);
    process.exit(2);
  }
  const file = !/^https?:\/\//i.test(target);
  if (file && !existsSync(target)) { console.error(`找不到文件：${target}`); process.exit(2); }
  const address = file ? pathToFileURL(resolve(target)) : new URL(target);
  const query = new URLSearchParams(opt.query);
  for (const key of new Set(query.keys())) {
    address.searchParams.delete(key);
    for (const value of query.getAll(key)) address.searchParams.append(key, value);
  }
  const url = address.href;
  const [width, height] = opt.size.split("x").map(Number);
  const boardDir = resolve(dirname(fileURLToPath(import.meta.url)), "../templates");
  // 随 skill 发放的样张套用默认变量；项目内另存的样张仍须提供自己的样式。
  const boardTokens = opt.board && file && resolve(target) === join(boardDir, "board.html") && !existsSync(join(boardDir, "tokens-a.css"))
    ? readFileSync(join(boardDir, "tokens.css")).toString("base64") : undefined;

  const chrome = createChrome({ prefix: "sheji-check-", label: "check" });
  let ws, m, page, brokenStyles, lintUrl = url;
  try {
    ws = new WebSocket(await chrome.launch());
    await new Promise((ok, no) => {
      const timeout = setTimeout(() => no(new Error("连浏览器超时")), 30000);
      ws.onopen = () => { clearTimeout(timeout); ok(); };
      ws.onerror = () => { clearTimeout(timeout); no(new Error("连不上浏览器")); };
    });
    const send = protocol(ws);
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const evaluatePage = (expression) => evaluate(send, sessionId, expression);
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 }, sessionId);
    await setLanguage(send, sessionId, lang);
    await send("Page.enable", {}, sessionId);
    await send("Network.enable", {}, sessionId);
    if (boardTokens) await supplyBoardTokens(ws, send, sessionId, boardTokens);
    const requests = new Map(), failures = [];
    ws.addEventListener("message", ({ data }) => {
      const msg = JSON.parse(data);
      if (msg.sessionId !== sessionId || !msg.method) return;
      const p = msg.params;
      if (msg.method === "Network.requestWillBeSent") requests.set(p.requestId, { url: p.request.url, loaderId: p.loaderId });
      if (msg.method === "Network.responseReceived" && p.type === "Stylesheet" &&
          (p.response.status >= 400 || p.response.mimeType === "text/html")) {
        failures.push({ url: p.response.url, loaderId: p.loaderId });
      }
      if (msg.method === "Network.loadingFailed" && p.type === "Stylesheet" && !p.canceled && requests.has(p.requestId)) {
        failures.push(requests.get(p.requestId));
      }
    });
    await send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__shejiMissingStyles = [];
      window.addEventListener("error", ({ target }) => {
        if (target instanceof HTMLLinkElement && target.relList.contains("stylesheet")) window.__shejiMissingStyles.push(target.href);
      }, true);` }, sessionId);
    const navigate = async (url) => {
      let finishLoad;
      const onLoad = ({ data }) => {
        const msg = JSON.parse(data);
        if (msg.sessionId === sessionId && msg.method === "Page.loadEventFired") finishLoad();
      };
      const loaded = new Promise((resolve) => {
        const timeout = setTimeout(() => finishLoad(), 20000);
        finishLoad = () => {
          clearTimeout(timeout);
          ws.removeEventListener("message", onLoad);
          resolve();
        };
        ws.addEventListener("message", onLoad);
      });
      try {
        const nav = await send("Page.navigate", { url }, sessionId);
        if (nav.errorText && nav.errorText !== "net::ERR_ABORTED") throw new Error(`打不开页面：${nav.errorText}`);
        await loaded;
      } finally {
        finishLoad();
      }
      await new Promise((ok) => setTimeout(ok, 1200));
      return evaluatePage(`({ url: location.href, title: document.title, language: document.documentElement.lang, browserLanguage: navigator.language, missing: window.__shejiMissingStyles || [] })`);
    };
    page = await navigate(url);
    const finalAddress = new URL(page.url);
    if (finalAddress.protocol === "file:" && finalAddress.pathname.endsWith("/")) {
      // file:// 会显示目录列表，静态网站的目录链接应该打开同目录的 index.html。
      finalAddress.pathname += "index.html";
      if (existsSync(fileURLToPath(finalAddress))) {
        lintUrl = finalAddress.href;
        page = await navigate(lintUrl);
      }
    }
    const { frameTree: { frame } } = await send("Page.getFrameTree", {}, sessionId);
    brokenStyles = [...new Set([...page.missing, ...failures.filter((f) => f.loaderId === frame.loaderId).map((f) => f.url)])];
    delete page.missing;
    if (!brokenStyles.length) {
      m = await evaluatePage(`(${measure})(${JSON.stringify(maxWeight)})`);
      const { fontProbes, heavy } = m;
      delete m.fontProbes;
      if (fontProbes.length && heavy.length < 4) {
        // 只取触发字重检查的汉字。拉丁字母用到的字体不能代表中文的实际回退字体。
        await evaluatePage(`(async () => {
          const root = document.createElement("div");
          root.id = "__sheji-font-probe";
          root.style.cssText = "position:fixed;left:0;top:0;opacity:0;pointer-events:none;max-width:100vw";
          for (const { han, family, size, weight, style, stretch } of ${JSON.stringify(fontProbes)}) {
            const glyphs = document.createElement("span");
            Object.assign(glyphs.style, { fontFamily: family, fontSize: size, fontWeight: weight, fontStyle: style, fontStretch: stretch });
            glyphs.textContent = han;
            root.append(glyphs);
          }
          document.body.append(root);
          root.getBoundingClientRect(); // 让 CDP 读到已经排版的字形
          await Promise.race([document.fonts.ready, new Promise((ok) => setTimeout(ok, 1200))]);
        })()`);
        await send("DOM.enable", {}, sessionId);
        await send("CSS.enable", {}, sessionId);
        const { root } = await send("DOM.getDocument", {}, sessionId);
        const { nodeIds } = await send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "#__sheji-font-probe > span" }, sessionId);
        const serif = /(?<!sans[- ])\bserif\b|songti|simsun|stsong|mingliu|pming|fangsong|myeongjo|mincho|times|georgia|\bming\b|宋|明朝|明體/i;
        const fonts = await Promise.all(nodeIds.map((nodeId) => send("CSS.getPlatformFontsForNode", { nodeId }, sessionId)));
        for (const [i, { fonts: used }] of fonts.entries()) {
          if (heavy.length === 4) break;
          if (!used.length || !used.every((font) => serif.test(`${font.familyName} ${font.postScriptName}`))) {
            const { sample, weight } = fontProbes[i];
            heavy.push(`${sample}（${weight}，上限 600）`);
          }
        }
      }
    }
  } catch (error) { console.error(`check：${error.message}`); await chrome.stop(ws).catch(() => {}); process.exit(2); }
  await chrome.stop(ws);

  const heading = `做工检查：${target}（${type.name}，${opt.size}）`;
  const pageLine = `实际页面：${page.url}（页面语言 ${page.language || "未声明"}，浏览器语言 ${page.browserLanguage}）`;
  if (brokenStyles.length) {
    const rules = brokenStyles.map((href) => ({ key: "样式文件没加载到", ok: false, hard: true, text: href }));
    const reason = "样式缺失，后面的检查结果不可信，已停止检查。";
    if (opt.json) console.log(JSON.stringify({ url, page, type: opt.type, size: opt.size, pass: false, rules, reason, raw: null }, null, 2));
    else console.log([heading, ...rules.map((r) => `✘ ${r.key}：${r.text}`), reason, pageLine].join("\n"));
    process.exit(1);
  }

  // 显示检查：小字和行高用上面自己的规则，这里不重复。
  let lint = null;
  const shotDir = mkdtempSync(join(tmpdir(), "sheji-check-lint-"));
  try {
    spawnSync(process.execPath, [...shootNodeArgs(lang, null, { boardTokens }), join(dirname(fileURLToPath(import.meta.url)), "shoot.mjs"), lintUrl, "--size", opt.size, "--out", shotDir], { stdio: "ignore", timeout: 180000 });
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
  // ◇ 只说在哪，不带上游的改法：那是 oil-ui 的口味，这里的风格由各产品的旋钮定。
  const lintWhere = (hit) => hit.examples.slice(0, 3).join("；");

  const out = [];
  const rule = (key, ok, pass, fail, hard = true) => out.push({ key, ok, hard, text: ok ? pass : fail });
  const list = m.sizes.map((s) => s.size).sort((a, b) => b - a), body = m.bodySize, top = list[0] || 0;
  const middle = body === null || top < body * 2.5 || list.some((s) => s > body * 1.15 && s < top * 0.75);
  rule("字号种数", list.length >= 3 && list.length <= type.maxSizes, `字号 ${list.length} 种：${list.join("、")}`, `字号 ${list.length} 种（${list.join("、")}），${type.name}要 3–${type.maxSizes} 种`);
  rule("中间档", middle, "正文和最大标题之间有中间档", `最大 ${top}px、正文 ${body}px，中间没有过渡的字号，看着只有「巨大标题 + 小字」`);
  rule("正文字号", body === null || body >= type.minBody, body === null ? "没有正文文字" : `正文区域用得最多的字号 ${body}px`, `正文区域用得最多的字号是 ${body}px，${type.name}正文不小于 ${type.minBody}px`, /showcase|reading/.test(opt.type));
  rule("最大字号", top <= type.maxTitle, `最大 ${top}px`, `最大字号 ${top}px，${type.name}一般不超过 ${type.maxTitle}px`, type.titleHard);
  rule("小字", !m.tiny.length, "没有小于 12px 的字", `有小于 12px 的字：${m.tiny.join("；")}`);
  const weightRule = maxWeight === null ? "无衬线 ≤600，衬线 ≤700" : `≤${maxWeight}`;
  rule("字重", !m.heavy.length, `中文字重达标（${weightRule}）`, `中文字重超限（${weightRule}）：${m.heavy.join("；")}`);
  rule("文字颜色", m.colors >= 2, `文字颜色 ${m.colors} 级`, "文字只有一种颜色，分不出主次");
  rule("灰阶", m.grays <= 5, `灰色文字 ${m.grays} 级`, `灰色文字 ${m.grays} 级（规范是四级）：看是不是有地方没用 --text-* 变量`, false);
  rule("居中", m.centered <= 0.7, `居中的文字占 ${Math.round(m.centered * 100)}%`, `${Math.round(m.centered * 100)}% 的文字居中，超过 70%`);
  rule("间距刻度", m.offShare <= 0.1, `间距 ${Math.round((1 - m.offShare) * 100)}% 在刻度上`, `${Math.round(m.offShare * 100)}% 的间距不在刻度上：${m.offScale.slice(0, 8).map((o) => `${o.v}px×${o.n}`).join("、")}`);
  rule("间距种数", m.spacingKinds >= 3, `间距 ${m.spacingKinds} 种`, `间距只有 ${m.spacingKinds} 种，疏密拉不开`);
  rule("行高", !m.tight.length, "长段落行高不小于 1.5", `长段落行高不到 1.5：${m.tight.join("；")}`);
  rule("横向溢出", m.overflow <= 0, "没有横向溢出", `页面比屏幕宽 ${m.overflow}px`);
  rule("行长", !m.wide.length, "长段落一行不超过 45 字", `一行太长：${m.wide.join("；")}`, opt.type === "reading");
  if (m.lineBreaks.length) rule("中文断行", false, "", m.lineBreaks.join("；"), false);
  rule("圆角刻度", !m.offRadii.length, "圆角都在刻度上", `圆角不在刻度上：${m.offRadii.join("、")}px`, false);
  rule("卡片", m.cards <= 6 && !m.nested, `卡片 ${m.cards} 个`, `卡片 ${m.cards} 个${m.nested ? `，其中 ${m.nested} 处卡片套卡片` : ""}：确认每个都是在分组，不是习惯性包一层`, false);
  if (!lint) rule("显示检查", false, "", "显示检查没跑成（shoot.mjs 出错），对比度这几项没查", false);
  else {
    for (const [key, [name, pass]] of Object.entries(LINT_HARD)) {
      const hit = lint.find((i) => i.rule === key);
      rule(name, !hit, pass, hit ? lintText(hit) : "");
    }
    for (const hit of lint) if (LINT_SOFT[hit.rule]) rule(LINT_SOFT[hit.rule], false, "", lintWhere(hit), false);
  }

  const skip = new Set(opt.skip.split(",").map((s) => s.trim()).filter(Boolean));
  if (opt.board) skip.add("字号种数");
  const failed = out.filter((r) => !r.ok && r.hard && !skip.has(r.key));
  if (opt.json) console.log(JSON.stringify({ url, page, type: opt.type, size: opt.size, pass: !failed.length, rules: out, raw: m }, null, 2));
  else {
    console.log(heading);
    console.log(pageLine);
    if (boardTokens) console.log("随附样张使用默认 tokens.css");
    for (const r of out) console.log(`${r.ok ? "✔" : !r.hard ? "◇" : skip.has(r.key) ? "–" : "✘"} ${r.key}：${r.text}${!r.ok && r.hard && skip.has(r.key) ? "（已跳过）" : ""}`);
    console.log(failed.length ? `\n不通过，${failed.length} 项要改：${failed.map((r) => r.key).join("、")}。确实是这个产品的选择，在 DESIGN.md「例外」写明理由后加 --skip 项名。` : "\n通过。◇ 是提示，自己判断。这只说明做工没有硬伤，好不好看还要看图。");
  }
  process.exit(failed.length ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
