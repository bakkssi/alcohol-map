// Fig 1 · 술 공방: 원료 → 발효 → 증류 → 혼성 → 완성
import * as k from "./kit/iso-kit.mjs";
import { scene } from "./scene.mjs";

export const W = 960, H = 560;
const PLATE = { x: -192, y: -80, w: 372, d: 150, r: 10 };
const COLS = { src: -152, fer: -80, still: 6, mix: 82, out: 140 };
const ROW = [-46, -4, 38];

export function buildBench() {
  const P = k.fitProjection([...k.boxCorners(PLATE, -17, 0), [COLS.still, -26, 112], [COLS.fer + 14, ROW[1], 70]], W, H, { pad: 18, azimuth: 68 });
  const sc = scene(P);
  const { S, L, D, G, at, up, put, halo } = sc;
  const [vx, vy] = k.towardViewer(P);
  const seeded = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

  // 받침판 + 단계 이름(앞쪽에 새김)
  let base = sc.plate(PLATE);
  const steps = [["src", "1 RAW"], ["fer", "2 FERMENT"], ["still", "3 DISTIL"], ["mix", "4 BLEND"], ["out", "5 POUR"]];
  const tag = (x, text) => {
    const pl = { x: x - 22, y: PLATE.y + PLATE.d - 17, w: 44, d: 11, r: 1.2 };
    return S(k.slabOf(pl, 0, 0.8, P, 2, 0.3), { tone: "lo", crease: "none" }) + k.faceTextSvg(k.topMatrix([x, pl.y + 7.4], 0.8, P, "x"), text, { size: 4.4, tone: "mid", anchor: "middle" });
  };
  base += steps.map(([key, t]) => `<g class="step-tag" data-step="${key}">${tag(COLS[key], t)}</g>`).join("");
  // 단계 사이 홈(흐름)
  const groove = [];
  for (let i = 0; i < steps.length - 1; i++) groove.push(k.lineOnTop([COLS[steps[i][0]] + 23, PLATE.y + PLATE.d - 11.5], [COLS[steps[i + 1][0]] - 23, PLATE.y + PLATE.d - 11.5], 0, P));
  base += L(groove.join(""), { tone: "lo", free: true });

  const crate = (x, y, w, d, h) => {
    const plan = { x: x - w / 2, y: y - d / 2, w, d, r: 1 };
    const seams = [h * 0.35, h * 0.7].map((z) => k.sideSeam(plan, z, P, 1)).join("");
    return `<g class="wood">${S(k.slabOf(plan, 0, h, P, 1, 0.4), { tone: "mid", inner: L(seams, { tone: "faint" }) })}</g>`;
  };

  // ── 1. 원료 ──
  {
    const [x, y] = [COLS.src, ROW[0]];
    const out = [halo(x, y, 18), crate(x, y, 34, 26, 10)];
    const balls = [];
    const rnd = seeded(4);
    for (let i = 0; i < 7; i++) balls.push([x - 11 + (i % 4) * 7 + rnd() * 1.5, y - 7 + Math.floor(i / 4) * 10 + rnd() * 2, 14.5]);
    balls.sort((a, b) => sc.depth(a) - sc.depth(b));
    for (const b of balls) out.push(`<g class="apple">${S(G.sphereOf(b, 4.6, P), { tone: "hi" })}</g>`);
    for (const b of balls) out.push(D([at([b[0], b[1], b[2] + 4.6])], { size: 0.5 }));
    put([x, y, 0], `<g class="stage" data-stage="fruit" data-tip="fruit">${out.join("")}</g>`);
  }
  {
    const [x, y] = [COLS.src, ROW[1]];
    const out = [halo(x, y, 16)];
    // 곡물 자루: 둥근 자루 몸통 + 묶은 목
    const F = up(x, y, 0);
    out.push(`<g class="sack">${S(G.solidOf([[0, 13], [3, 14.5, 1], [14, 15, 1], [22, 12, 1], [27, 6, 1], [29, 3.4]], F, P), { tone: "hi" })}</g>`);
    out.push(L(G.arcOf(F, 26, 6.8, P, { slope: -1.6 }), { tone: "lo" }));
    out.push(`<g class="sack">${S(G.solidOf([[0, 3.4], [2, 4.6, 1], [5, 5.4, 1], [6, 4.6]], up(x, y, 29), P), { tone: "hi" })}</g>`);
    const rnd = seeded(9);
    const g = [];
    for (let i = 0; i < 40; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 4.6; g.push(at([x + Math.cos(a) * r, y + Math.sin(a) * r, 35])); }
    out.push(`<g class="grain-dots">${D(g, { size: 0.42 })}</g>`);
    put([x, y, 0], `<g class="stage" data-stage="grain" data-tip="grain">${out.join("")}</g>`);
  }
  {
    const [x, y] = [COLS.src, ROW[2]];
    const out = [halo(x, y, 16)];
    // 꿀단지 + 사탕수수 세 대
    const F = up(x - 6, y, 0);
    out.push(`<g class="honey">${S(G.solidOf([[0, 7], [1, 8.4, 1], [8, 9.4, 1], [14, 7.6, 1], [17, 5.4, 1], [18, 5.6]], F, P), { tone: "hi" })}</g>`);
    out.push(S(G.solidOf([[0, 6.2], [2.4, 6.2]], up(x - 6, y, 18), P), { tone: "mid" }));
    const canes = [];
    for (const [dx, dy, h] of [[9, -5, 40], [12, 1, 34], [8, 6, 30]]) {
      const pts = [[x + dx, y + dy, 0], [x + dx + 1, y + dy, h]];
      canes.push(`<g class="cane">${S(k.cylinder(x + dx, y + dy, 1.6, 0, h, P, 14), { tone: "hi", crease: "none", inner: L([h * 0.25, h * 0.5, h * 0.75].map((z) => k.sideArc(x + dx, y + dy, 1.6, z, P, 8)).join(""), { tone: "lo" }) })}</g>`);
      void pts;
    }
    out.push(...canes);
    put([x, y, 0], `<g class="stage" data-stage="etc" data-tip="etc">${out.join("")}</g>`);
  }

  // ── 2. 발효 ──
  // 단발효: 나무 발효통(뚜껑 없음)
  {
    const [x, y] = [COLS.fer, ROW[0]];
    const out = [halo(x, y, 16)];
    out.push(S(k.cylinder(x, y, 15, 0, 2.4, P, 40, 0.4), { tone: "mid" }));
    const staves = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const f = G.facingOf(up(x, y, 0), a, P, 0);
      if (f < 0.4) continue;
      staves.push({ d: k.segment(G.pointOf(up(x, y, 0), 6, 13, a), G.pointOf(up(x, y, 0), 22, 13, a), P), alpha: G.fadeOf(f, [0.4, 0.75]) });
    }
    const hoops = [6, 14, 22].map((z) => G.arcOf(up(x, y, 0), z, 13, P, { trim: 0 })).join("");
    out.push(`<g class="wood">${S(k.cylinder(x, y, 13, 2.4, 26, P, 40), { tone: "hi", crease: "none", inner: k.fadedSvg(staves, { tone: "faint" }) + L(hoops, { tone: "mid" }) })}</g>`);
    out.push(`<g class="dram">${S(k.cylinder(x, y, 11.6, 24, 1.2, P, 40), { tone: "mid", crease: "none" })}</g>`);
    const rnd = seeded(2);
    out.push(`<g class="bubbles">${D(Array.from({ length: 14 }, () => { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 10; return at([x + Math.cos(a) * r, y + Math.sin(a) * r, 25.3]); }), { size: 0.6, tone: "hi" })}</g>`);
    out.push(L(k.ring(x, y, 13, 28.4, P, 40), { tone: "mid" }));
    put([x, y, 0], `<g class="stage" data-stage="single" data-tip="single">${out.join("")}</g>`);
  }
  // 단행복발효: 당화조(구리) → 발효조(스테인리스)
  {
    const y = ROW[1];
    const xm = COLS.fer - 14, xf = COLS.fer + 14;
    const out = [halo(COLS.fer, y, 22)];
    out.push(`<g class="copper">${S(k.cylinder(xm, y, 10, 0, 22, P, 36), { tone: "hi", crease: "none", inner: L(k.sideArc(xm, y, 10, 8, P, 20), { tone: "lo" }) })}</g>`);
    out.push(`<g class="copper">${S(G.solidOf([[0, 10.6], [1.4, 10.6], [2.2, 9.4, 1], [6, 5, 1], [8, 2.6], [12, 2.6]], up(xm, y, 22), P), { tone: "hi" })}</g>`);
    sc.pipeInto([[xm, y, 33], [xm, y, 38], [xf, y, 38], [xf, y, 36]], 1.4, 3, out, "mid", "copper");
    out.push(S(k.cylinder(xf, y, 9, 0, 34, P, 36), { tone: "hi", crease: "none", inner: L([10, 24].map((z) => k.sideArc(xf, y, 9, z, P, 20)).join(""), { tone: "lo" }) }));
    out.push(S(G.solidOf([[0, 9.4], [1.2, 9.4], [2, 8.6, 1], [3, 0.6]], up(xf, y, 34), P), { tone: "hi" }));
    out.push(D([at([xf + vx * 9.1, y + vy * 9.1, 18])], { size: 0.8, tone: "hi" }));
    out.push(L(k.sideRing([xf + vx * 9.2, y + vy * 9.2, 18], 2.2, "y", P, 14), { tone: "mid" }));
    put([COLS.fer, y, 0], `<g class="stage" data-stage="seq" data-tip="seq">${out.join("")}</g>`);
  }
  // 병행복발효: 옹기 + 누룩 덩이
  {
    const [x, y] = [COLS.fer - 4, ROW[2]];
    const out = [halo(x, y, 16)];
    const F = up(x, y, 0);
    out.push(`<g class="onggi">${S(G.solidOf([[0, 8], [1.5, 10, 1], [10, 14, 1], [18, 13, 1], [24, 9, 1], [26, 8.4], [28, 8.6]], F, P), { tone: "hi", inner: L(G.arcOf(F, 12, 14, P, { trim: 0 }), { tone: "lo" }) })}</g>`);
    out.push(`<g class="onggi">${S(G.solidOf([[0, 9.8], [1.4, 9.8], [3, 6, 1], [4, 2], [5.4, 2]], up(x, y, 28), P), { tone: "hi" })}</g>`);
    for (const [dx, dy, z] of [[17, -4, 0], [17, 6, 0], [17.5, 1, 3]]) out.push(`<g class="nuruk">${S(k.cylinder(x + dx, y + dy, 4.6, z, 3, P, 24, 0.5), { tone: "hi" })}</g>`);
    put([x, y, 0], `<g class="stage" data-stage="par" data-tip="par">${out.join("")}</g>`);
  }

  // ── 3. 증류: 단식 증류기 + 응축기 ──
  {
    const [x, y] = [COLS.still - 8, -26];
    const out = [halo(x, y, 18, 6)];
    out.push(S(k.cylinder(x, y, 17, 0, 4, P, 44, 0.5), { tone: "mid" }));
    const F = up(x, y, 4);
    out.push(`<g class="copper">${S(G.solidOf([[0, 13], [1.5, 15, 1], [9, 17, 1], [16, 15, 1], [22, 10.6, 1], [26, 6.4, 1], [29, 4.8, 1], [52, 4.1], [56, 4.1]], F, P), { tone: "hi", inner: L(G.arcOf(F, 9, 17, P, { trim: 0 }), { tone: "lo" }) })}</g>`);
    out.push(D(G.dotsOf(F, 9, 17, 18, P, { fade: [0.04, 0.42] }), { size: 0.42 }));
    const cx = x + 30;
    sc.pipeInto([[x, y, 59], [x, y, 66], [x + 9, y, 68], [cx, y, 62], [cx, y, 54.4]], 2.4, 5, out, "hi", "copper");
    out.push(S(k.cylinder(cx, y, 5.2, 0, 2.2, P, 24), { tone: "mid" }));
    out.push(`<g class="copper">${S(k.cylinder(cx, y, 4, 2.2, 50, P, 28), { tone: "hi", crease: "none", inner: L([14, 30, 44].map((z) => k.sideArc(cx, y, 4, z, P, 16)).join(""), { tone: "lo" }) })}</g>`);
    out.push(S(k.cylinder(cx, y, 4.6, 52.2, 2.2, P, 24), { tone: "mid" }));
    // 받는 병
    out.push(`<g class="glass">${S(k.cylinder(cx + 2, y + 14, 4, 0, 12, P, 24), { tone: "hi", crease: "none" })}</g>`);
    out.push(`<g class="dram dram-thin">${S(k.cylinder(cx + 2, y + 14, 3.4, 0.6, 6, P, 24), { tone: "mid", crease: "none" })}</g>`);
    out.push(L(k.cylinder(cx + 2, y + 14, 4, 0, 12, P, 24).outline, { tone: "hi" }));
    sc.pipeInto([[cx + vx * 4, y + vy * 4, 6], [cx + 2, y + 9, 13], [cx + 2, y + 14, 13]], 0.8, 2, out, "mid", "copper");
    put([x + 14, y, 0], `<g class="stage" data-stage="still" data-tip="still">${out.join("")}</g>`);
  }

  // ── 4. 혼성: 담금 병 (과일·약초가 든 유리병) ──
  {
    const [x, y] = [COLS.mix, -20];
    const out = [halo(x, y, 16)];
    out.push(S(k.cylinder(x, y, 14, 0, 2.4, P, 40, 0.4), { tone: "mid" }));
    out.push(`<g class="glass">${S(k.cylinder(x, y, 12, 2.4, 36, P, 44), { tone: "hi", crease: "none" })}</g>`);
    out.push(`<g class="dram">${S(k.cylinder(x, y, 11.3, 3, 26, P, 44), { tone: "mid", crease: "none" })}</g>`);
    const rnd = seeded(13);
    const bits = [];
    for (let i = 0; i < 11; i++) { const a = rnd() * 6.28, r = rnd() * 8; bits.push([x + Math.cos(a) * r, y + Math.sin(a) * r, 5 + rnd() * 20]); }
    bits.sort((a, b) => sc.depth(a) - sc.depth(b));
    for (const b of bits) out.push(`<g class="infuse">${S(G.sphereOf(b, 2.6, P), { tone: "hi" })}</g>`);
    out.push(L(k.cylinder(x, y, 12, 2.4, 36, P, 44).outline, { tone: "hi" }));
    out.push(L(k.ring(x, y, 12, 29, P, 44), { tone: "faint" }));
    out.push(S(k.cylinder(x, y, 12.6, 38.4, 4, P, 40, 0.5), { tone: "mid" }));
    out.push(L(k.knurl(x, y, 12.6, 39, 42, 48, P, 0.3), { tone: "lo" }));
    // 설탕 그릇
    out.push(S(G.solidOf([[0, 4], [1, 6.4, 1], [4, 7.6], [4.6, 7.8]], up(x + 22, y + 14, 0), P), { tone: "hi" }));
    out.push(`<g class="sugar">${D(Array.from({ length: 12 }, () => { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 6; return at([x + 22 + Math.cos(a) * r, y + 14 + Math.sin(a) * r, 4.2]); }), { size: 0.55, tone: "hi" })}</g>`);
    put([x, y, 0], `<g class="stage" data-stage="mix" data-tip="mix">${out.join("")}</g>`);
  }

  // ── 5. 완성: 병 + 잔 ──
  {
    const [x, y] = [COLS.out - 4, -24];
    const F = up(x, y, 0);
    const out = [halo(x, y, 12)];
    out.push(`<g class="dram dram-bottle">${S(G.solidOf([[0, 10.4], [0.8, 11.2, 1], [2, 11.4], [36, 11.4], [37.5, 11, 1], [42, 8, 1], [46, 4.8, 1], [49, 3.9, 1], [60, 3.7]], F, P), { tone: "mid", crease: "none" })}</g>`);
    out.push(S(G.lathe([[12, 11.55], [31, 11.55]], F, P, { rims: "all" }), { tone: "mid", crease: "none", inner: L(G.arcOf(F, 15, 11.55, P) + G.arcOf(F, 28, 11.55, P), { tone: "faint" }) }));
    out.push(S(G.solidOf([[0, 4.1], [1.2, 4.1], [1.2, 5.4], [7, 5.4, 1], [8, 4.8]], up(x, y, 58), P), { tone: "mid" }));
    out.push(L(k.knurl(x, y, 5.4, 60.6, 64.6, 26, P), { tone: "lo" }));
    put([x, y, 0], `<g data-tip="bottle">${out.join("")}</g>`);
    const [gx, gy] = [COLS.out + 8, 24];
    const G2 = up(gx, gy, 0);
    const GP = [[0, 10.5], [3.5, 10.5], [5, 8.4, 1], [8, 10.6, 1], [14, 13, 1], [22, 12.2, 1], [30, 9.8, 1], [37, 8.3, 1], [40, 8.5]];
    const g = [halo(gx, gy, 12, 4)];
    g.push(`<g class="glass">${S(G.solidOf(GP, G2, P), { tone: "hi", crease: "none" })}</g>`);
    g.push(`<g class="dram">${S(G.solidOf([[5.6, 7.6], [8, 9.8, 1], [12, 11.8, 1], [15.5, 12.2]], G2, P), { tone: "mid", crease: "none" })}</g>`);
    g.push(L(G.circleOf(G2, 40, 8.5, P, 64), { tone: "hi" }));
    g.push(L(G.solidOf(GP, G2, P).outline, { tone: "lit" }));
    put([gx, gy, 0], `<g data-tip="glass">${g.join("")}</g>`);
  }

  const svg = k.figureSvg({
    width: W,
    height: H,
    label: "술 공방. 왼쪽부터 원료(과일 상자, 곡물 자루, 꿀단지와 사탕수수), 발효(나무 발효통, 당화조와 발효조, 옹기와 누룩), 증류기, 과일과 약초를 담근 유리병, 완성된 병과 잔이 차례로 놓여 있습니다. 술을 고르면 그 술이 거치는 단계만 밝게 보입니다.",
    body: [base, ...sc.finish()],
  });
  return { svg, config: { P } };
}
