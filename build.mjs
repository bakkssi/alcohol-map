// node build.mjs → index.html + figs/bench.js
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import { ROWS, CLASSES, DRINKS, FER } from "./drinks.mjs";
import { buildBench, W, H } from "./fig-bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(HERE, f), "utf8");
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const strip = (src) => src.replace(/^export /gm, "").replace(/^import .*$/gm, "");

const bench = buildBench();
mkdirSync(join(HERE, "figs"), { recursive: true });
const js = `(window.WA_FIG = window.WA_FIG || {})["bench"] = ${JSON.stringify(bench.svg)};\n`;
writeFileSync(join(HERE, "figs", "bench.js"), js);
const FIG_VERSION = { bench: createHash("sha1").update(js).digest("hex").slice(0, 8) };

const acc = CLASSES.map((c, ci) => {
  const rows = ROWS.filter((r) => r.cls === c.id);
  const n = rows.reduce((s, r) => s + r.items.length, 0);
  return `<div class="acc-group"${ci === 0 ? " data-open" : ""}><button type="button" class="acc-head" aria-expanded="${ci === 0}"><span class="cls-dot cls-${c.id}"></span>${esc(c.ko)} <small>${n}</small><span class="caret" aria-hidden="true"></span></button><div class="acc-body"><div class="acc-inner">${rows.map((r) => `<div class="acc-row"><p class="acc-label">${esc(r.label)}</p><div class="acc-chips">${r.items.map((d) => `<button type="button" class="chip chip-sm" data-drink="${d.id}" aria-pressed="false" style="--c:${d.c}"><i></i>${esc(d.ko)}</button>`).join("")}</div></div>`).join("")}</div></div></div>`;
}).join("");

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>인포그래픽으로 말아주는 술</title>
<meta name="description" content="양조주, 증류주, 혼성주를 원료와 발효 방식으로 나눠 보는 술 분류 인포그래픽.">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>${k.ISO_CSS}${read("base.css")}${read("site.css")}</style>
<script>try{var t=localStorage.getItem("wa-theme");document.documentElement.dataset.pref=t||"";}catch(e){}</script>
</head>
<body class="iso" data-theme="dark">
<div class="splash" aria-hidden="true"><style>.splash{position:fixed;inset:0;z-index:9999;display:grid;place-content:center;justify-items:center;gap:14px;background:#0d0d0d;color:#d8d2c6;font:600 14px/1.4 "Pretendard",system-ui,sans-serif;letter-spacing:.02em;animation:sp-out .3s ease 1.4s forwards}@media (prefers-color-scheme:light){.splash{background:#f4f2ee;color:#3d3a35}}.sp-g{position:relative;width:34px;height:42px;border:2px solid currentColor;border-top:0;border-radius:0 0 9px 9px;overflow:hidden}.sp-g i{position:absolute;inset:auto 0 0;height:0;background:#d9a03f;animation:sp-fill 1.05s cubic-bezier(.3,.7,.4,1) .1s forwards}.splash p{margin:0}@keyframes sp-fill{to{height:68%}}@keyframes sp-out{to{opacity:0;visibility:hidden}}@media (prefers-reduced-motion:reduce){.sp-g i{animation:none;height:68%}}</style><div class="sp-g"><i></i></div><p>한 잔 말아 오는 중</p></div>
<header class="top">
  <div class="wrap">
    <a class="home-link" href="https://bakkssi.github.io/sul-home/">← 전체 목록</a>
    <p class="eyebrow">SUL · ${DRINKS.length} DRINKS</p>
    <h1>인포그래픽으로 말아주는 <em>술</em></h1>
    <p class="lede">술은 원료, 발효 방식, 증류 여부, 섞는지 여부로 나눌 수 있어요. 왼쪽에서 술을 고르면 그 술이 거치는 단계만 밝게 보여요. <a class="lede-link" href="https://bakkssi.github.io/whisky/">위스키 편 보기 →</a></p>
    <button class="theme" type="button" aria-label="밝은/어두운 테마 바꾸기"><span class="theme-sun">☀</span><span class="theme-moon">☾</span></button>
  </div>
</header>
<nav class="view-nav" role="tablist" aria-label="화면" hidden><div class="wrap view-tabs"><button type="button" class="view-tab" role="tab" data-view-tab="bench" aria-selected="true"><span class="vt-ko">술 분류</span></button></div></nav>
<main class="wrap">
<section class="view" data-view="bench" role="tabpanel">
  <div class="view-split">
    <aside class="side"><p class="side-title">술 고르기</p><nav class="acc" aria-label="술 분류">${acc}</nav></aside>
    <div class="center">
    ${k.plateHtml({
      fig: "Fig 1",
      title: "Sul workshop",
      hint: "부품에 마우스를 올려 보세요",
      readout: "",
      keys: [
        { mark: "lit", label: "밝은 부분 = 고른 술이 거치는 단계" },
        { mark: "raised", label: "앞쪽 번호: 원료 → 발효 → 증류 → 혼성 → 완성" },
      ],
      caption: "도수와 산지는 흔히 볼 수 있는 대략적인 범위예요. 같은 이름의 술도 만드는 곳에 따라 다를 수 있습니다.",
      body: `<div class="iso-stage" id="bench-stage" tabindex="0" aria-label="술 공방 그림" data-fig="bench" style="aspect-ratio:${W}/${H}"></div><div class="bubble" id="bench-tip" role="tooltip" hidden></div>`,
    })}
    </div>
    <section class="card" id="info" aria-live="polite"></section>
  </div>
  <section class="section">
    <h2>세 가지 발효 방식</h2>
    <dl class="glossary">${Object.values(FER).map((f) => `<div><dt>${esc(f.ko)}</dt><dd>${esc(f.note)}</dd></div>`).join("")}</dl>
  </section>
  <section class="section">
    <h2>큰 분류</h2>
    <dl class="glossary">
      <div><dt>양조주</dt><dd>원료를 발효만 한 술. 효모가 알코올을 만들다 스스로 지치는 15~20% 언저리가 한계예요.</dd></div>
      <div><dt>증류주</dt><dd>양조주를 끓여 알코올을 모은 술. 몇 번, 어떤 증류기로 내리느냐에 따라 맛이 달라요.</dd></div>
      <div><dt>혼성주</dt><dd>양조주나 증류주에 과일·약초·설탕을 넣거나 다른 술을 섞은 술. 리큐르, 진, 주정 강화 와인 등.</dd></div>
    </dl>
  </section>
  <footer class="foot"><p>음주는 만 19세 이상, 적당히. 과음은 건강을 해칩니다.</p></footer>
</section>
</main>
<script type="module">
${strip(read("kit/iso-kit.mjs")).replace(/<\/(script)/gi, "<\\/$1")}
const DRINKS = ${JSON.stringify(DRINKS)};
const FER = ${JSON.stringify(FER)};
const CLASSES = ${JSON.stringify(CLASSES)};
const FIG_VERSION = ${JSON.stringify(FIG_VERSION)};
{
${read("live-nav.js")}
}
window.WA.init.bench = () => {
${read("live-bench.js")}
};
window.WA.boot();
</script>
</body>
</html>
`;
writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", (html.length / 1024).toFixed(0) + " KB · bench", (bench.svg.length / 1024).toFixed(0) + " KB");
