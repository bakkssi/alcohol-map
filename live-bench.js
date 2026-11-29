// 술 공방 그림 동작. iso-kit 함수, DRINKS·FER·CLASSES·BENCH_CFG가 앞에 인라인된다.
const stage = document.getElementById("bench-stage");
const svg = stage.querySelector("svg");
const readout = stage.closest(".iso-plate").querySelector("[data-readout]");
const info = document.getElementById("info");
const chips = [...document.querySelectorAll("[data-drink]")];
const groups = [...document.querySelectorAll(".acc-group")];
const stages = [...svg.querySelectorAll("[data-stage]")];
const tags = [...svg.querySelectorAll("[data-step]")];
const SRC_KO = { fruit: "과일", grain: "곡물", etc: "기타 원료" };
const CLS_KO = Object.fromEntries(CLASSES.map((c) => [c.id, c.ko]));
let cur = DRINKS.find((d) => d.id === "makgeolli");
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function openGroup(g, toggle = false) {
  const open = toggle ? !g.hasAttribute("data-open") : true;
  groups.forEach((x) => { const on = x === g ? open : false; x.toggleAttribute("data-open", on); x.querySelector(".acc-head").setAttribute("aria-expanded", String(on)); });
}
groups.forEach((g) => g.querySelector(".acc-head").addEventListener("click", () => openGroup(g, true)));

function pathOf(d) {
  const p = [];
  if (d.src) p.push(["src", `원료 · ${SRC_KO[d.src]}`]);
  if (d.fer) p.push(["fer", `발효 · ${FER[d.fer].ko}`]);
  if (d.still) p.push(["still", "증류"]);
  if (d.mix) p.push(["mix", "혼성 (섞거나 우리기)"]);
  return p;
}
function select(d, fromUser) {
  cur = d;
  chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.drink === d.id)));
  const chip = chips.find((c) => c.dataset.drink === d.id);
  if (chip) openGroup(chip.closest(".acc-group"));
  const on = new Set([d.src, d.fer, d.still && "still", d.mix && "mix"].filter(Boolean));
  stages.forEach((s) => s.toggleAttribute("data-on", on.has(s.dataset.stage)));
  const steps = new Set(["out", d.src && "src", d.fer && "fer", d.still && "still", d.mix && "mix"].filter(Boolean));
  tags.forEach((t) => t.toggleAttribute("data-on", steps.has(t.dataset.step)));
  svg.style.setProperty("--dram", d.c);
  readout.textContent = `${d.ko} · ${CLS_KO[d.cls]} · ${d.abv}`;
  const path = pathOf(d);
  info.style.setProperty("--dram", d.c);
  info.innerHTML = `
    <div class="info-head">
      <span class="info-swatch" aria-hidden="true"></span>
      <div>
        <p class="info-region">${esc(CLS_KO[d.cls])} · ${esc(d.row)}</p>
        <h2>${esc(d.ko)}</h2>
        <p class="info-tag">${esc(d.note)}</p>
      </div>
    </div>
    <div class="facts facts-2">
      <div class="fact"><span>도수</span><b>${esc(d.abv)}</b></div>
      <div class="fact"><span>주로 만드는 곳</span><b>${esc(d.from)}</b></div>
    </div>
    <h3 class="h3">만드는 과정</h3>
    <ol class="path">${path.map(([k, t]) => `<li data-k="${k}">${esc(t)}</li>`).join("")}<li data-k="out">완성</li></ol>
    ${d.fer ? `<p class="rule"><b>${esc(FER[d.fer].ko)}</b> ${esc(FER[d.fer].note)}</p>` : ""}
    ${d.link ? `<p class="tip"><a href="${d.link}">위스키는 따로 자세히 정리해 두었어요 →</a></p>` : ""}`;
  if (fromUser) { try { history.replaceState(null, "", "#" + d.id); } catch (e) {} }
  if (fromUser && window.WA.centerOn) window.WA.centerOn(stage, svg.querySelector("[data-stage][data-on]"));
}
chips.forEach((c) => c.addEventListener("click", () => select(DRINKS.find((d) => d.id === c.dataset.drink), true)));

const cur2 = () => cur;
const used = (key) => [cur2().src, cur2().fer, cur2().still && "still", cur2().mix && "mix"].includes(key);
const note = (key) => (used(key) ? `${cur2().ko}은(는) 이 단계를 거쳐요.` : `${cur2().ko}은(는) 이 단계를 거치지 않아요.`);
window.WA.tips(stage, document.getElementById("bench-tip"), {
  fruit: () => ["과일", "1 · 원료", `포도·사과·체리처럼 당이 많은 과일. 으깨기만 하면 바로 발효돼요. ${note("fruit")}`],
  grain: () => ["곡물", "1 · 원료", `쌀·보리·밀·옥수수·수수. 전분이라 먼저 당으로 바꿔야 발효돼요. ${note("grain")}`],
  etc: () => ["기타 원료", "1 · 원료", `꿀, 사탕수수, 용설란, 야자 수액, 말젖, 감자 등. ${note("etc")}`],
  single: () => ["나무 발효통", "2 · 단발효", `${FER.single.note} ${note("single")}`],
  seq: () => ["당화조 → 발효조", "2 · 단행복발효", `${FER.seq.note} ${note("seq")}`],
  par: () => ["옹기와 누룩", "2 · 병행복발효", `${FER.par.note} ${note("par")}`],
  still: () => ["증류기", "3 · 증류", `발효한 술을 끓이면 물보다 먼저 끓는 알코올이 증기로 올라오고, 이를 식혀 모아요. ${note("still")}`],
  mix: () => ["담금 병", "4 · 혼성", `술에 과일·약초·설탕을 넣어 우리거나 다른 술을 섞어요. ${note("mix")}`],
  bottle: () => ["병", "5 · 완성", `${cur2().ko} · ${cur2().abv}`],
  glass: () => ["잔", "5 · 완성", `잔의 색은 고른 술의 대략적인 색이에요.`],
});

const fromHash = DRINKS.find((d) => d.id === location.hash.slice(1));
select(fromHash || cur, false);
