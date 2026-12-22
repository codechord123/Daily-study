// 수학 5단원 「직육면체」 문항 (선생님 검수 완료 → src/data/missions/bank/math.js 에 넣음. 문제를 고칠 때는 은행 파일을 고치고, 그림을 다시 만들 때만 이 파일을 씀)
// 바탕: 교과서 107~132쪽, 단원평가(기초1, 기본3·5·7, 1~2, 심화2·3·4) 유형. 수와 그림은 새로 만듦
// 성취기준(2022 개정): [6수03-03] 직육면체·정육면체의 구성 요소와 성질 · [6수03-04] 겨냥도와 전개도
// 그림: 겨냥도는 보이는 면을 계산해 보이지 않는 모서리를 점선으로, 전개도는 실제로 접어 보아
//       평행한 면·겹치는 점·겹치는 선분을 구한다 (정답을 손으로 세지 않는다)
// 검수 페이지: node scripts/drafts/review.mjs math5  →  review/수학5단원_검수.html
import { svgDoc, text, dim } from '../../src/engine/mathFigures.js';

const U = 4; // 수학 5단원 (0부터)
const A = '[6수03-03]';
const B = '[6수03-04]';
const INK = '#1f2937';
const HID = '#64748b';
const SHADE = '#fde68a';
const SHADE2 = '#bfdbfe';
const f1 = (n) => Math.round(n * 10) / 10;
const q = (std, level, kind, rest) => ({ unit: U, std, level, kind, ...(kind === 'choice' ? { answer: 0 } : {}), ...rest });
const uniq = (a) => [...new Set(a)];

/* ================= 겨냥도: 앞면 다각형을 뒤로 민 기둥 ================= */
const ANG = (38 * Math.PI) / 180;
const KD = 0.55; // 깊이 줄임
// 화면 쪽에서 본 방향: 오른쪽·위·앞이 보인다 (면의 바깥 방향과 이 방향의 내적이 양수면 보이는 면)
const VIEW = [KD * Math.cos(ANG), KD * Math.sin(ANG)];

/**
 * 기둥 그림. front: 앞면 꼭짓점 [x, y] (cm, 위가 +y, 시계 반대 방향), depth: 깊이(cm)
 * opt: names[앞..., 뒤...], shade {면이름: 색}, dims [[i, j, '5cm'], ...] (꼭짓점 번호), bad(잘못 그리기)
 */
function prism(front, depth, opt = {}) {
  const n = front.length;
  const P3 = [...front.map(([x, y]) => [x, y, 0]), ...front.map(([x, y]) => [x, y, depth])];
  const p2 = (v) => [v[0] + v[2] * VIEW[0], v[1] + v[2] * VIEW[1]];
  const pts = P3.map(p2);
  const box = opt.box ?? [30, 22, 300, opt.h ? opt.h - 44 : 160];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const s = Math.min(box[2] / (Math.max(...xs) - Math.min(...xs)), box[3] / (Math.max(...ys) - Math.min(...ys)), opt.maxScale ?? 40);
  const ox = box[0] + (box[2] - (Math.max(...xs) - Math.min(...xs)) * s) / 2;
  const oy = box[1] + (box[3] - (Math.max(...ys) - Math.min(...ys)) * s) / 2;
  const S = pts.map(([x, y]) => [f1(ox + (x - Math.min(...xs)) * s), f1(oy + (Math.max(...ys) - y) * s)]);
  // 옆면 i (앞 i → 앞 i+1) 이 보이는지: 바깥 방향 (dy, -dx) 과 보는 방향
  const latVis = front.map((a, i) => {
    const b = front[(i + 1) % n];
    const [nx, ny] = [b[1] - a[1], -(b[0] - a[0])];
    return nx * VIEW[0] + ny * VIEW[1] > 1e-9;
  });
  const edges = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    edges.push({ a: i, b: j, vis: true }); // 앞면
    edges.push({ a: n + i, b: n + j, vis: latVis[i] }); // 뒷면: 그 옆면이 보일 때만
    edges.push({ a: i, b: n + i, vis: latVis[i] || latVis[(i - 1 + n) % n] }); // 옆 모서리
  }
  let body = '';
  // 색칠한 면 (먼저 깔고 그 위에 모서리)
  for (const [face, color] of Object.entries(opt.shade ?? {})) {
    const idx = [...face].map((c) => opt.names.indexOf(c));
    body += `<polygon points="${idx.map((k) => S[k].join(',')).join(' ')}" fill="${color}" fill-opacity=".85" stroke="none"/>`;
  }
  const bad = opt.bad ?? {};
  for (const e of edges) {
    const key = [e.a, e.b].sort((x, y) => x - y).join('-');
    if (bad.missing === key) continue;
    let vis = e.vis;
    if (bad.flip === key) vis = !vis;
    if (bad.allSolid) vis = true;
    const [a, b] = [S[e.a], S[e.b]];
    body += vis
      ? `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
      : `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${HID}" stroke-width="2" stroke-dasharray="6 5"/>`;
  }
  if (opt.names) {
    const cx = S.reduce((t, p) => t + p[0], 0) / S.length;
    const cy = S.reduce((t, p) => t + p[1], 0) / S.length;
    S.forEach((p, i) => {
      let [dx, dy] = [p[0] - cx, p[1] - cy];
      const l = Math.hypot(dx, dy) || 1;
      [dx, dy] = [(dx / l) * 15, (dy / l) * 15];
      // ㄹ·ㅂ은 바깥쪽에 모서리가 지나가므로 선이 없는 쪽으로 (R16)
      if (opt.names[i] === 'ㄹ') [dx, dy] = [13, 13];
      if (opt.names[i] === 'ㅂ') [dx, dy] = [-13, -10];
      body += text(p[0] + dx, p[1] + dy, opt.names[i], { size: 16 });
    });
  }
  for (const [i, j, label, side = 1] of opt.dims ?? []) {
    const [a, b] = [S[i], S[j]];
    const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const cx = S.reduce((t, p) => t + p[0], 0) / S.length;
    const cy = S.reduce((t, p) => t + p[1], 0) / S.length;
    let [nx, ny] = [-(b[1] - a[1]), b[0] - a[0]];
    const l = Math.hypot(nx, ny);
    [nx, ny] = [nx / l, ny / l];
    if ((mx - cx) * nx + (my - cy) * ny < 0) [nx, ny] = [-nx, -ny];
    body += dim(a, b, label, [nx * 22 * side, ny * 22 * side]);
  }
  return { body, S, w: 360, h: opt.h ?? 200 };
}
const BOX_NAMES = ['ㄴ', 'ㄷ', 'ㄹ', 'ㄱ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅁ'];
const rect = (W, H) => [[0, 0], [W, 0], [W, H], [0, H]];
// 꼭짓점 번호: 0 ㄴ 1 ㄷ 2 ㄹ 3 ㄱ 4 ㅂ 5 ㅅ 6 ㅇ 7 ㅁ
const V = Object.fromEntries(BOX_NAMES.map((c, i) => [c, i]));

/** 이름 붙인 직육면체 겨냥도 (가로 W, 높이 H, 깊이 D) */
function boxFig(W, H, D, opt = {}) {
  const dims = (opt.dims ?? []).map(([a, b, l, side]) => [V[a], V[b], l, side]);
  // 길이 표시가 있으면 치수선과 글자가 들어갈 여백을 둔다
  const h = opt.h ?? (dims.length ? 240 : 210);
  const box = opt.box ?? (dims.length ? [48, 34, 236, h - 84] : undefined);
  const f = prism(rect(W, H), D, { names: opt.names === false ? null : BOX_NAMES, shade: opt.shade, dims, h, maxScale: opt.maxScale, bad: opt.bad, box });
  return svgDoc(f.h, f.body);
}

// 면 이름 (교과서 표기)과 관계
const FACES = {
  front: 'ㄱㄴㄷㄹ', back: 'ㅁㅂㅅㅇ', bottom: 'ㄴㅂㅅㄷ', top: 'ㄱㅁㅇㄹ', right: 'ㄷㅅㅇㄹ', left: 'ㄱㄴㅂㅁ',
};
const OPP = { front: 'back', back: 'front', bottom: 'top', top: 'bottom', right: 'left', left: 'right' };
const perp = (f) => Object.keys(FACES).filter((g) => g !== f && g !== OPP[f]);
const F = (k) => `면 ${FACES[k]}`;

/** 작은 그림 여러 개를 가로로 (가·나·다·라 이름표) */
function row(figs, labels, h = 150) {
  const w = 360 / figs.length;
  let body = '';
  figs.forEach((fn, i) => {
    const f = fn([w * i + 10, 14, w - 20, h - 50]);
    body += f.body + text(w * i + w / 2, h - 14, labels[i], { size: 17 });
  });
  return svgDoc(h, body);
}

/* ================= 전개도: 칸을 접어 정육면체·직육면체를 만든다 ================= */
const add = (a, b) => a.map((x, i) => x + b[i]);
const neg = (a) => a.map((x) => -x);
const sc = (a, k) => a.map((x) => x * k);
const axis = (v) => v.findIndex((x) => x !== 0);
const key3 = (p) => p.map((x) => Math.round(x * 100) / 100).join(',');

/**
 * cells: [[gx, gy], ...] 칸 자리 (이웃한 칸끼리 접힌다), L: 세 축의 길이 [가로, 세로(높이), 깊이] (cm)
 * 돌려주는 것: 칸마다 n(바깥 방향)·u·v, 화면 직사각형(cm), 정육면체가 되는지(ok)
 */
function fold(cells, L = [1, 1, 1]) {
  const at = new Map(cells.map((c, i) => [c.join(','), i]));
  const info = cells.map(() => null);
  info[0] = { n: [0, 0, -1], u: [1, 0, 0], v: [0, -1, 0], x: 0, y: 0 };
  const len = (e) => L[axis(e)];
  const queue = [0];
  while (queue.length) {
    const i = queue.shift();
    const c = info[i];
    const [gx, gy] = cells[i];
    const w = len(c.u);
    const h = len(c.v);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const j = at.get(`${gx + dx},${gy + dy}`);
      if (j === undefined || info[j]) continue;
      let o;
      if (dx === 1) o = { n: c.u, u: neg(c.n), v: c.v };
      if (dx === -1) o = { n: neg(c.u), u: c.n, v: c.v };
      if (dy === 1) o = { n: c.v, u: c.u, v: neg(c.n) };
      if (dy === -1) o = { n: neg(c.v), u: c.u, v: c.n };
      const cw = len(o.u);
      const ch = len(o.v);
      o.x = dx === 1 ? c.x + w : dx === -1 ? c.x - cw : c.x;
      o.y = dy === 1 ? c.y + h : dy === -1 ? c.y - ch : c.y;
      info[j] = o;
      queue.push(j);
    }
  }
  for (const c of info) {
    c.w = len(c.u);
    c.h = len(c.v);
  }
  const ok = info.every(Boolean) && new Set(info.map((c) => c.n.join(','))).size === 6 && cells.length === 6;
  // 칸 모서리(화면 점) → 접었을 때 3D 자리
  const pos3 = (c, s, t) => add(add(sc(c.n, len(c.n) / 2), sc(c.u, s - c.w / 2)), sc(c.v, t - c.h / 2));
  return { info, ok, pos3 };
}

const CONS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const FACE_MARK = ['㉮', '㉯', '㉰', '㉱', '㉲', '㉳'];

/**
 * 전개도 그리기와 관계 계산. opt: names(꼭짓점 이름 붙이기), faceMarks(칸 이름), shade {칸번호: 색},
 * dims [[이름1, 이름2, '5cm'], ...], px(1cm 당 화면 길이), box(그릴 자리)
 */
function net(cells, L = [1, 1, 1], opt = {}) {
  const fd = fold(cells, L);
  const { info } = fd;
  // 화면 자리 맞추기
  const minX = Math.min(...info.map((c) => c.x));
  const minY = Math.min(...info.map((c) => c.y));
  const maxX = Math.max(...info.map((c) => c.x + c.w));
  const maxY = Math.max(...info.map((c) => c.y + c.h));
  const box = opt.box ?? [30, 26, 300, 170];
  const s = Math.min(box[2] / (maxX - minX), box[3] / (maxY - minY), opt.px ?? 40);
  const ox = box[0] + (box[2] - (maxX - minX) * s) / 2;
  const oy = box[1] + (box[3] - (maxY - minY) * s) / 2;
  const X = (x) => f1(ox + (x - minX) * s);
  const Y = (y) => f1(oy + (y - minY) * s);
  // 칸마다 네 변 (시계 방향): 다른 칸과 맞닿으면 접는 선(점선), 아니면 자르는 선(바깥)
  const segs = [];
  info.forEach((c, i) => {
    const P = [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h]];
    const T = [[0, 0], [c.w, 0], [c.w, c.h], [0, c.h]];
    for (let k = 0; k < 4; k++) segs.push({ cell: i, a: P[k], b: P[(k + 1) % 4], a3: fd.pos3(c, ...T[k]), b3: fd.pos3(c, ...T[(k + 1) % 4]) });
  });
  const pk = (p) => `${f1(p[0])},${f1(p[1])}`;
  const inner = new Set();
  for (const x of segs) for (const y of segs) if (x !== y && pk(x.a) === pk(y.b) && pk(x.b) === pk(y.a)) inner.add(x);
  const outer = segs.filter((x) => !inner.has(x));
  // 바깥 둘레를 따라 꼭짓점에 이름 (왼쪽 위에서 시계 방향)
  const next = new Map(outer.map((x) => [pk(x.a), x]));
  let start = outer.reduce((m, x) => (x.a[1] < m.a[1] - 1e-9 || (Math.abs(x.a[1] - m.a[1]) < 1e-9 && x.a[0] < m.a[0]) ? x : m), outer[0]);
  const loop = [];
  for (let cur = start, guard = 0; guard < 40; guard++) {
    loop.push(cur);
    cur = next.get(pk(cur.b));
    if (!cur || cur === start) break;
  }
  const names = new Map(); // 화면 점 → 이름
  const p3of = new Map(); // 이름 → 3D 자리
  loop.forEach((sg, i) => {
    names.set(pk(sg.a), CONS[i]);
    p3of.set(CONS[i], key3(sg.a3));
  });
  const nameOf = (p) => names.get(pk(p));
  // 겹치는 점, 겹치는 선분 (둘레의 변끼리 짝)
  const meet = (nm) => [...p3of].filter(([k, v]) => k !== nm && v === p3of.get(nm)).map(([k]) => k);
  const segName = (sg) => `${nameOf(sg.a)}${nameOf(sg.b)}`;
  const mates = (nm2) => {
    const sg = loop.find((x) => segName(x) === nm2 || segName(x) === [...nm2].reverse().join(''));
    const k = [key3(sg.a3), key3(sg.b3)].sort().join('|');
    return loop.filter((x) => x !== sg && [key3(x.a3), key3(x.b3)].sort().join('|') === k).map(segName);
  };
  let body = '';
  for (const [i, color] of Object.entries(opt.shade ?? {})) {
    const c = info[i];
    body += `<rect x="${X(c.x)}" y="${Y(c.y)}" width="${f1(c.w * s)}" height="${f1(c.h * s)}" fill="${color}"/>`;
  }
  for (const x of segs) {
    if (inner.has(x) && pk(x.a) > pk(x.b)) continue; // 접는 선은 한 번만
    const [a, b] = [x.a, x.b];
    body += inner.has(x)
      ? `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${HID}" stroke-width="1.8" stroke-dasharray="5 4"/>`
      : `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  if (opt.faceMarks) info.forEach((c, i) => (body += text(X(c.x + c.w / 2), Y(c.y + c.h / 2), opt.faceMarks[i] ?? '', { size: opt.markSize ?? 18 })));
  if (opt.names) {
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    for (const sg of loop) {
      const p = sg.a;
      // 이름은 바깥쪽: 그 점에서 만나는 바깥 변 두 개의 바깥 방향 평균
      const prev = loop.find((x) => pk(x.b) === pk(p));
      const outN = (x) => {
        const [dx, dy] = [x.b[0] - x.a[0], x.b[1] - x.a[1]];
        const l = Math.hypot(dx, dy);
        return [dy / l, -dx / l]; // 시계 방향 둘레의 바깥쪽 (화면 y 아래)
      };
      let [nx, ny] = add(outN(sg), outN(prev));
      let l = Math.hypot(nx, ny);
      if (l < 1e-6) [nx, ny, l] = [p[0] - cx, p[1] - cy, Math.hypot(p[0] - cx, p[1] - cy) || 1];
      body += text(X(p[0]) + (nx / l) * 13, Y(p[1]) + (ny / l) * 13, nameOf(p), { size: 15 });
    }
  }
  for (const [n1, n2, label] of opt.dims ?? []) {
    const sg = loop.find((x) => segName(x) === `${n1}${n2}` || segName(x) === `${n2}${n1}`);
    const [a, b] = [[X(sg.a[0]), Y(sg.a[1])], [X(sg.b[0]), Y(sg.b[1])]];
    const [dx, dy] = [sg.b[0] - sg.a[0], sg.b[1] - sg.a[1]];
    const l = Math.hypot(dx, dy);
    body += dim(a, b, label, [(dy / l) * 26, (-dx / l) * 26]);
  }
  const ptOf = (nm) => loop.find((x) => nameOf(x.a) === nm).a;
  const dist = (n1, n2) => {
    const [a, b] = [ptOf(n1), ptOf(n2)];
    return Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 100) / 100;
  };
  const perimeter = Math.round(outer.reduce((t, x) => t + Math.hypot(x.b[0] - x.a[0], x.b[1] - x.a[1]), 0) * 100) / 100;
  const par = (i, j) => info[i].n.every((x, k) => x === -info[j].n[k]);
  // 칸(면)의 이름: 네 모서리가 모두 둘레 위에 있으면 꼭짓점 이름으로 (왼쪽 위부터 시계 방향)
  const faceName = (i) => {
    const c = info[i];
    const ns = [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h]].map(nameOf);
    return ns.every(Boolean) ? ns.join('') : null;
  };
  return { body, ok: fd.ok, info, meet, mates, dist, perimeter, par, h: opt.h ?? 220, segName, loop, faceName };
}
const netFig = (cells, L, opt) => {
  const r = net(cells, L, opt);
  return { ...r, svg: svgDoc(r.h, r.body) };
};
/** 전개도 여러 개를 가로로 (고르기용, 칸 이름 없이) */
function netRow(list, labels, h = 150) {
  const w = 360 / list.length;
  let body = '';
  list.forEach((cells, i) => {
    body += net(cells, [1, 1, 1], { box: [w * i + 10, 12, w - 20, h - 46], px: 26 }).body;
    body += text(w * i + w / 2, h - 14, labels[i], { size: 17 });
  });
  return svgDoc(h, body);
}

// 정육면체 전개도 칸 배치 (맞는 것 · 틀린 것은 접어 보아 확인)
const NET = {
  cross: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]],
  t141: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]],
  z141: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  s231: [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]],
  stairs: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
  s33: [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
  // 틀린 것
  five: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]],
  block: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]],
  ttop: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [2, 2]],
  same: [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]],
};
for (const [k, c] of Object.entries(NET)) {
  const ok = fold(c).ok;
  const want = !['five', 'block', 'ttop', 'same'].includes(k);
  if (ok !== want) throw new Error(`전개도 ${k}: 접어 본 결과(${ok})가 생각과 달라요`);
}

/* ================= 문제 ================= */
const items = [];
const sec = [];
const section = (title) => sec.push({ title, n: 0 });
const add1 = (x) => {
  items.push(x);
  sec[sec.length - 1].n++;
};

/* ----- 1. 직육면체와 정육면체 ----- */
section('1. 직육면체와 정육면체 — 뜻, 면·모서리·꼭짓점');
{
  const shapes = [
    (b) => prism(rect(3, 3), 3, { box: b, maxScale: 22 }), // 정육면체
    (b) => prism(rect(5, 2.5), 3, { box: b, maxScale: 22 }), // 직육면체
    (b) => prism([[0, 0], [4.5, 0], [3.3, 2.6], [1.2, 2.6]], 2.4, { box: b, maxScale: 22 }), // 사다리꼴 기둥
    (b) => prism([[0, 0], [4, 0], [2, 3]], 3, { box: b, maxScale: 22 }), // 삼각기둥
  ];
  const svg = row(shapes, ['가', '나', '다', '라'], 150);
  add1(q(A, 1, 'choice', {
    svg,
    prompt: '직육면체를 모두 고른 것은?',
    choices: ['가, 나', '나', '가, 나, 다', '나, 다'],
    explain: '직사각형 6개로 둘러싸인 도형이 직육면체예요. 가는 정사각형 6개라 정육면체이면서 직육면체예요. 다는 앞면이 사다리꼴, 라는 삼각형이라 직육면체가 아니에요.',
  }));
  add1(q(A, 1, 'choice', {
    svg,
    prompt: '정육면체는 어느 것일까요?',
    choices: ['가', '나', '다', '라'],
    explain: '정사각형 6개로 둘러싸인 도형이 정육면체예요. 가는 모든 모서리의 길이가 같아요.',
  }));
}
add1(q(A, 1, 'choice', {
  prompt: '직사각형 6개로 둘러싸인 도형을 무엇이라고 할까요?',
  choices: ['직육면체', '정육면체', '삼각기둥', '사각뿔'],
  explain: '직사각형 6개로 둘러싸인 도형은 직육면체, 그중 정사각형 6개로 둘러싸인 도형은 정육면체예요.',
}));
add1(q(A, 1, 'ox', {
  prompt: '정육면체는 모든 면이 직사각형이므로 직육면체라고 할 수 있어요.',
  answer: true,
  explain: '정사각형은 네 각이 모두 직각인 직사각형이에요. 그래서 정육면체는 직육면체라고 할 수 있어요.',
}));
add1(q(A, 2, 'ox', {
  prompt: '직육면체는 모든 모서리의 길이가 같으므로 정육면체라고 할 수 있어요.',
  answer: false,
  explain: '직육면체의 모서리는 길이가 서로 다를 수 있어요. 모든 면이 정사각형인 것만 정육면체예요.',
}));
add1(q(A, 2, 'choice', {
  prompt: '직육면체와 정육면체의 같은 점으로 알맞은 것은?',
  choices: ['면 6개, 모서리 12개, 꼭짓점 8개이다', '모든 면이 정사각형이다', '모든 모서리의 길이가 같다', '면의 모양이 모두 같은 크기이다'],
  explain: '둘 다 면 6개, 모서리 12개, 꼭짓점 8개예요. 정사각형 면, 같은 모서리 길이는 정육면체만의 특징이에요.',
}));
add1(q(A, 1, 'number', {
  svg: boxFig(5, 3, 3.5, { names: false, h: 170 }),
  prompt: '직육면체에서 모서리의 수와 꼭짓점의 수를 더하면 몇 개일까요? (개)',
  answer: 20,
  hint: '모서리는 몇 개, 꼭짓점은 몇 개인지 먼저 세어요',
  explain: '모서리는 12개, 꼭짓점은 8개예요. 12+8=20(개)이에요.',
}));
add1(q(A, 2, 'number', {
  prompt: '직육면체에서 모서리의 수는 면의 수보다 몇 개 더 많을까요? (개)',
  answer: 6,
  explain: '모서리는 12개, 면은 6개예요. 12−6=6(개) 더 많아요.',
}));
add1(q(A, 2, 'number', {
  svg: boxFig(3, 3, 3, { dims: [['ㄴ', 'ㄷ', '?cm']], maxScale: 30 }),
  prompt: '정육면체의 모든 모서리의 길이의 합은 48cm예요. 한 모서리의 길이는 몇 cm일까요? (cm)',
  answer: 4,
  hint: '정육면체의 모서리는 모두 길이가 같아요',
  explain: '정육면체의 모서리 12개는 길이가 모두 같아요. 48÷12=4(cm)예요.',
}));
add1(q(A, 2, 'number', {
  svg: boxFig(6, 3, 4, { dims: [['ㄴ', 'ㄷ', '6cm'], ['ㅇ', 'ㅅ', '3cm'], ['ㄷ', 'ㅅ', '4cm']] }),
  prompt: '직육면체의 모든 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 52,
  hint: '길이가 같은 모서리가 4개씩 있어요',
  explain: '6cm, 3cm, 4cm인 모서리가 4개씩 있어요. (6+3+4)×4=52(cm)예요.',
}));
add1(q(A, 3, 'number', {
  svg: boxFig(7, 3, 4, { dims: [['ㄴ', 'ㄷ', '7cm'], ['ㅇ', 'ㅅ', '?cm'], ['ㄷ', 'ㅅ', '4cm']] }),
  prompt: '직육면체의 모든 모서리의 길이의 합이 56cm예요. 높이는 몇 cm일까요? (cm)',
  answer: 3,
  hint: '세 모서리의 길이를 더한 값의 4배가 모든 모서리의 합이에요',
  explain: '7+□+4 의 4배가 56이므로 7+□+4=14, □=3(cm)이에요.',
}));

/* ----- 2. 겨냥도 ----- */
section('2. 겨냥도 — 보이는 것과 보이지 않는 것');
add1(q(B, 1, 'choice', {
  prompt: '직육면체의 겨냥도에서 보이지 않는 모서리는 어떻게 그릴까요?',
  choices: ['점선으로 그린다', '실선으로 그린다', '그리지 않는다', '빨간색으로 그린다'],
  explain: '겨냥도는 보이는 모서리는 실선, 보이지 않는 모서리는 점선으로 그려요.',
}));
{
  const svg = row(
    [
      (b) => prism(rect(5, 3), 3, { box: b, maxScale: 20 }),
      (b) => prism(rect(5, 3), 3, { box: b, maxScale: 20, bad: { allSolid: true } }),
      (b) => prism(rect(5, 3), 3, { box: b, maxScale: 20, bad: { missing: '4-5' } }),
      (b) => prism(rect(5, 3), 3, { box: b, maxScale: 20, bad: { flip: '2-6' } }),
    ],
    ['가', '나', '다', '라'],
    140,
  );
  add1(q(B, 1, 'choice', {
    svg,
    prompt: '직육면체의 겨냥도를 바르게 그린 것은?',
    choices: ['가', '나', '다', '라'],
    explain: '나는 보이지 않는 모서리를 실선으로, 다는 보이지 않는 모서리 하나를 빠뜨렸고, 라는 보이는 모서리를 점선으로 그렸어요.',
  }));
  add1(q(B, 2, 'choice', {
    svg,
    prompt: '보이지 않는 모서리를 실선으로 그려 잘못된 겨냥도는?',
    choices: ['나', '가', '다', '라'],
    explain: '나는 보이지 않는 모서리 3개를 모두 실선으로 그렸어요. 보이지 않는 모서리는 점선으로 그려야 해요.',
  }));
}
const BOX = (opt = {}) => boxFig(5, 3, 3.5, opt);
add1(q(B, 1, 'number', {
  svg: BOX({ names: false, h: 170 }),
  prompt: '직육면체의 겨냥도에서 보이는 모서리는 몇 개일까요? (개)',
  answer: 9,
  explain: '모서리 12개 중 점선으로 그린 보이지 않는 모서리 3개를 빼면 보이는 모서리는 9개예요.',
}));
add1(q(B, 2, 'number', {
  svg: BOX({ names: false, h: 170 }),
  prompt: '직육면체의 겨냥도에서 보이는 꼭짓점은 보이지 않는 꼭짓점보다 몇 개 더 많을까요? (개)',
  answer: 6,
  explain: '보이는 꼭짓점은 7개, 보이지 않는 꼭짓점은 1개예요. 7−1=6(개) 더 많아요.',
}));
add1(q(B, 2, 'number', {
  svg: BOX({ names: false, h: 170 }),
  prompt: '겨냥도에서 보이는 모서리의 수와 보이지 않는 꼭짓점의 수의 차는 몇 개일까요? (개)',
  answer: 8,
  explain: '보이는 모서리는 9개, 보이지 않는 꼭짓점은 1개예요. 9−1=8(개)이에요.',
}));
add1(q(B, 2, 'choice', {
  svg: BOX({ names: false, h: 170 }),
  prompt: '겨냥도에서 개수가 가장 많은 것은?',
  choices: ['보이는 모서리의 수', '보이는 꼭짓점의 수', '보이는 면의 수', '보이지 않는 모서리의 수'],
  explain: '보이는 모서리 9개, 보이는 꼭짓점 7개, 보이는 면 3개, 보이지 않는 모서리 3개예요.',
}));
add1(q(B, 1, 'choice', {
  svg: BOX(),
  prompt: '겨냥도에서 보이지 않는 꼭짓점은?',
  choices: ['점 ㅂ', '점 ㄴ', '점 ㅁ', '점 ㅅ'],
  explain: '점선으로 그린 모서리 3개가 모두 만나는 점 ㅂ이 보이지 않는 꼭짓점이에요.',
}));
add1(q(B, 2, 'choice', {
  svg: BOX(),
  prompt: '겨냥도에서 보이지 않는 면이 아닌 것은?',
  choices: [F('top'), F('bottom'), F('back'), F('left')],
  explain: `보이지 않는 면은 점 ㅂ을 지나는 ${F('bottom')}, ${F('back')}, ${F('left')}이에요. ${F('top')}은 위에서 보여요.`,
}));
add1(q(B, 3, 'number', {
  svg: boxFig(6, 3, 4, { dims: [['ㄴ', 'ㄷ', '6cm'], ['ㅇ', 'ㅅ', '3cm'], ['ㄷ', 'ㅅ', '4cm']] }),
  prompt: '겨냥도에서 보이지 않는 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 13,
  hint: '점선으로 그린 모서리 3개의 길이를 찾아요',
  explain: '보이지 않는 모서리는 모서리 ㅁㅂ(3cm), 모서리 ㅂㅅ(6cm), 모서리 ㄴㅂ(4cm)이에요. 3+6+4=13(cm)이에요.',
}));

/* ----- 3. 직육면체의 성질 ----- */
section('3. 직육면체의 성질 — 평행한 면, 수직인 면, 밑면과 옆면');
add1(q(A, 1, 'choice', {
  svg: BOX({ shade: { [FACES.front]: SHADE } }),
  prompt: '색칠한 면과 평행한 면은?',
  choices: [F('back'), F('top'), F('right'), F('bottom')],
  explain: `색칠한 ${F('front')}과 마주 보는 ${F('back')}이 평행한 면이에요. 직육면체에서 마주 보는 면은 서로 평행해요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX({ shade: { [FACES.right]: SHADE } }),
  prompt: '색칠한 면과 평행한 면은?',
  choices: [F('left'), F('front'), F('back'), F('top')],
  explain: `색칠한 ${F('right')}과 마주 보는 면은 ${F('left')}이에요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX(),
  prompt: `${F('top')}과 수직인 면이 아닌 것은?`,
  choices: [F('bottom'), F('front'), F('right'), F('left')],
  explain: `${F('top')}과 수직인 면은 만나는 면 4개예요. 마주 보는 ${F('bottom')}은 평행한 면이에요.`,
}));
add1(q(A, 1, 'number', {
  prompt: '직육면체에서 서로 평행한 면은 모두 몇 쌍일까요? (쌍)',
  answer: 3,
  explain: '앞과 뒤, 위와 아래, 왼쪽과 오른쪽, 마주 보는 면이 3쌍이에요.',
}));
add1(q(A, 2, 'choice', {
  svg: BOX({ shade: { [FACES.front]: SHADE, [FACES.right]: SHADE2 } }),
  prompt: '색칠한 두 면과 동시에 수직인 면끼리 짝지은 것은?',
  choices: [`${F('top')}, ${F('bottom')}`, `${F('back')}, ${F('left')}`, `${F('top')}, ${F('back')}`, `${F('left')}, ${F('bottom')}`],
  explain: `${F('front')}과 ${F('right')}이 만나는 모서리 ㄷㄹ의 위아래에 있는 ${F('top')}과 ${F('bottom')}이 두 면과 모두 수직이에요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX({ shade: { [FACES.bottom]: SHADE } }),
  prompt: '색칠한 면이 한 밑면일 때 다른 밑면은?',
  choices: [F('top'), F('front'), F('back'), F('right')],
  explain: `밑면은 서로 평행한 두 면이에요. 색칠한 ${F('bottom')}과 평행한 ${F('top')}이 다른 밑면이에요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX({ shade: { [FACES.left]: SHADE } }),
  prompt: '색칠한 면이 밑면일 때 옆면이 아닌 것은?',
  choices: [F('right'), F('front'), F('top'), F('bottom')],
  explain: `색칠한 ${F('left')}과 평행한 ${F('right')}은 다른 밑면이에요. 나머지 4개 면이 옆면이에요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX(),
  prompt: '두 면 사이의 관계가 나머지 셋과 다른 것은?',
  choices: [`${F('front')}과 ${F('back')}`, `${F('front')}과 ${F('top')}`, `${F('top')}과 ${F('right')}`, `${F('bottom')}과 ${F('left')}`],
  explain: `${F('front')}과 ${F('back')}은 마주 보는 평행한 면이고, 나머지는 서로 만나는 수직인 면이에요.`,
}));
add1(q(A, 1, 'ox', {
  prompt: '직육면체에서 한 면과 수직인 면은 모두 4개예요.',
  answer: true,
  explain: '한 면과 만나는 면 4개는 모두 그 면과 수직이에요. 마주 보는 면 1개만 평행해요.',
}));
add1(q(A, 2, 'ox', {
  prompt: '직육면체에서 한 모서리에서 만나는 두 면은 서로 평행해요.',
  answer: false,
  explain: '한 모서리에서 만나는 두 면은 서로 수직이에요. 평행한 면은 만나지 않아요.',
}));
add1(q(A, 2, 'ox', {
  prompt: '직육면체에서 서로 평행한 두 면은 모양과 크기가 같아요(합동이에요).',
  answer: true,
  explain: '마주 보는 두 면은 같은 길이의 모서리로 둘러싸여 있어 서로 합동이에요.',
}));
add1(q(A, 3, 'number', {
  svg: boxFig(6, 3, 4, { dims: [['ㄴ', 'ㄷ', '6cm'], ['ㅇ', 'ㅅ', '3cm'], ['ㄷ', 'ㅅ', '4cm']], shade: { [FACES.right]: SHADE } }),
  prompt: '색칠한 면과 평행한 면의 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 14,
  hint: '평행한 면은 색칠한 면과 모양과 크기가 같아요',
  explain: `색칠한 ${F('right')}과 평행한 ${F('left')}은 가로 4cm, 세로 3cm인 직사각형이에요. (4+3)×2=14(cm)예요.`,
}));
add1(q(A, 3, 'number', {
  prompt: '주사위에서 서로 평행한 두 면의 눈의 수를 더하면 7이에요. 눈의 수가 4인 면과 수직인 면들의 눈의 수를 모두 더하면 얼마일까요?',
  answer: 14,
  hint: '눈 4인 면과 평행한 면은 수직이 아니에요',
  explain: '눈 4와 평행한 면은 눈 3이에요. 수직인 면은 나머지 1, 2, 5, 6이므로 1+2+5+6=14예요.',
}));
add1(q(A, 3, 'number', {
  svg: boxFig(5, 2, 3, { dims: [['ㄴ', 'ㄷ', '5cm'], ['ㅇ', 'ㅅ', '2cm'], ['ㄷ', 'ㅅ', '3cm']] }),
  prompt: '상자를 끈으로 묶었어요. 끈은 5cm인 모서리를 따라 2번, 3cm인 모서리를 따라 2번, 2cm인 모서리를 따라 4번 지나고, 매듭에 15cm를 썼어요. 사용한 끈은 모두 몇 cm일까요? (cm)',
  answer: 39,
  hint: '모서리마다 지난 횟수만큼 곱해서 더해요',
  explain: '5×2=10, 3×2=6, 2×4=8이므로 상자를 감은 끈은 10+6+8=24(cm)예요. 매듭 15cm를 더하면 24+15=39(cm)예요.',
}));

/* ----- 4. 정육면체의 전개도 ----- */
section('4. 정육면체의 전개도');
add1(q(B, 1, 'choice', {
  svg: netRow([NET.five, NET.cross, NET.block], ['가', '나', '다']),
  prompt: '정육면체의 전개도는?',
  choices: ['나', '가', '다'],
  explain: '접었을 때 겹치는 면이 없고 6개의 면이 모두 생겨야 해요. 가는 한 줄에 5칸이 있어 면이 겹치고, 다는 네 칸이 모인 부분이 있어 겹쳐요.',
}));
add1(q(B, 2, 'choice', {
  svg: netRow([NET.s33, NET.stairs, NET.ttop], ['가', '나', '다']),
  prompt: '정육면체의 전개도가 아닌 것은?',
  choices: ['다', '가', '나'],
  explain: '다를 접으면 두 면이 같은 자리에서 겹치고 한쪽 면이 비어요. 가와 나는 접으면 정육면체가 돼요.',
}));
{
  const n = netFig(NET.cross, [1, 1, 1], { faceMarks: FACE_MARK, px: 44 });
  const parOf = (i) => n.info.findIndex((_, j) => n.par(i, j));
  const perpOf = (i) => n.info.map((_, j) => j).filter((j) => j !== i && j !== parOf(i));
  add1(q(B, 1, 'choice', {
    svg: n.svg,
    prompt: '전개도를 접어 정육면체를 만들 때 면 ㉮와 평행한 면은?',
    choices: [FACE_MARK[parOf(0)], ...uniq(perpOf(0).slice(0, 3).map((j) => FACE_MARK[j]))].map((x) => `면 ${x}`),
    explain: `접으면 면 ㉮와 마주 보는 면 ${FACE_MARK[parOf(0)]}가 평행해요. 전개도에서 한 칸 건너 마주한 면끼리 평행해요.`,
  }));
  const p2 = parOf(2);
  const wrong = perpOf(2);
  add1(q(B, 2, 'choice', {
    svg: n.svg,
    prompt: '전개도를 접어 정육면체를 만들 때 면 ㉰와 수직인 면이 아닌 것은?',
    choices: [`면 ${FACE_MARK[p2]}`, ...wrong.slice(0, 3).map((j) => `면 ${FACE_MARK[j]}`)],
    explain: `면 ㉰와 마주 보는 면 ${FACE_MARK[p2]}는 평행해요. 나머지 4개 면(${wrong.map((j) => FACE_MARK[j]).join(', ')})은 면 ㉰와 수직이에요.`,
  }));
}
{
  const n = netFig(NET.t141, [1, 1, 1], { faceMarks: FACE_MARK, px: 44 });
  const parOf = (i) => n.info.findIndex((_, j) => n.par(i, j));
  const others = n.info.map((_, j) => j).filter((j) => j !== 1 && j !== parOf(1));
  add1(q(B, 2, 'choice', {
    svg: n.svg,
    prompt: '전개도를 접어 정육면체를 만들 때 면 ㉯와 평행한 면은?',
    choices: [`면 ${FACE_MARK[parOf(1)]}`, ...others.slice(0, 3).map((j) => `면 ${FACE_MARK[j]}`)],
    explain: `접으면 면 ㉯와 면 ${FACE_MARK[parOf(1)]}가 마주 봐요. 한 줄로 이어진 네 면 중 한 칸 건너뛴 면끼리 평행해요.`,
  }));
  const pairs = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) pairs.push([i, j, n.par(i, j)]);
  const parPair = pairs.find((p) => p[2] && p[0] !== 1 && p[1] !== 1);
  const perPairs = pairs.filter((p) => !p[2]).slice(0, 3);
  add1(q(B, 3, 'choice', {
    svg: n.svg,
    prompt: '두 면 사이의 관계가 나머지 셋과 다른 것은?',
    choices: [parPair, ...perPairs].map(([i, j]) => `면 ${FACE_MARK[i]}와 면 ${FACE_MARK[j]}`),
    explain: `면 ${FACE_MARK[parPair[0]]}와 면 ${FACE_MARK[parPair[1]]}는 접으면 마주 보는 평행한 면이고, 나머지는 서로 수직인 면이에요.`,
  }));
}
{
  // 주사위 전개도: 평행한 면의 눈의 합이 7
  const cells = NET.cross;
  const n = net(cells);
  const pips = [1, 2, 3, 0, 0, 0]; // 앞 세 칸만 보여 주고 나머지는 계산
  const parOf = (i) => n.info.findIndex((_, j) => n.par(i, j));
  for (let i = 0; i < 3; i++) pips[parOf(i)] = 7 - pips[i];
  const ask = [0, 1, 2].map(parOf)[0]; // ㉮(1)의 맞은편
  const marks = pips.map((p, i) => (i < 3 ? String(p) : i === ask ? '□' : ''));
  const f = netFig(cells, [1, 1, 1], { faceMarks: marks, px: 44, markSize: 22 });
  add1(q(B, 2, 'number', {
    svg: f.svg,
    prompt: '주사위의 전개도예요. 평행한 두 면의 눈의 수를 더하면 7일 때, □인 면의 눈의 수는?',
    answer: 6,
    hint: '□인 면과 마주 보는 면을 먼저 찾아요',
    explain: '□인 면은 접으면 눈 1인 면과 마주 봐요. 7−1=6이에요.',
  }));
}
{
  const n = netFig(NET.cross, [1, 1, 1], { names: true, px: 42 });
  const pick = CONS.find((c) => n.meet(c).length === 1);
  const ans = n.meet(pick)[0];
  const near = CONS.filter((c) => c !== pick && c !== ans);
  add1(q(B, 2, 'choice', {
    svg: n.svg,
    prompt: `전개도를 접어 정육면체를 만들 때 점 ${pick}과 만나는 점은?`,
    choices: [`점 ${ans}`, ...near.slice(0, 3).map((c) => `점 ${c}`)],
    explain: `접으면 점 ${pick}과 점 ${ans}이 같은 꼭짓점이 돼요. 한 모서리를 사이에 두고 이웃한 변을 접어 붙여 보며 찾아요.`,
  }));
  const segs = n.loop.map((x) => n.segName(x));
  // 이웃한 변끼리 겹치는 것은 너무 쉬우니, 둘레에서 떨어져 있는 짝을 고른다
  const far = (s) => {
    const d = Math.abs(segs.indexOf(n.mates(s)[0]) - segs.indexOf(s));
    return Math.min(d, segs.length - d) > 1;
  };
  const pickSeg = segs.find(far) ?? segs[0];
  const mate = n.mates(pickSeg)[0];
  const others = segs.filter((s) => s !== pickSeg && s !== mate);
  add1(q(B, 3, 'choice', {
    svg: n.svg,
    prompt: `전개도를 접어 정육면체를 만들 때 선분 ${pickSeg}과 겹치는 선분은?`,
    choices: [`선분 ${mate}`, ...others.slice(0, 3).map((s) => `선분 ${s}`)],
    explain: `접으면 선분 ${pickSeg}과 선분 ${mate}이 같은 모서리가 돼요.`,
  }));
  add1(q(B, 2, 'number', {
    svg: netFig(NET.cross, [1, 1, 1], { px: 40, dims: [[n.segName(n.loop[0])[0], n.segName(n.loop[0])[1], '3cm']], names: true }).svg,
    prompt: '한 모서리가 3cm인 정육면체의 전개도예요. 전개도의 둘레는 몇 cm일까요? (cm)',
    answer: n.perimeter * 3,
    hint: '둘레에 정육면체의 모서리가 몇 개 있는지 세어요',
    explain: `전개도의 둘레에는 길이 3cm인 선분이 ${n.perimeter}개 있어요. 3×${n.perimeter}=${n.perimeter * 3}(cm)예요.`,
  }));
}
add1(q(B, 1, 'ox', {
  prompt: '정육면체의 전개도를 접으면 서로 겹치는 면이 없어야 해요.',
  answer: true,
  explain: '전개도를 접었을 때 면이 겹치거나 빈 곳이 생기면 정육면체가 되지 않아요.',
}));

/* ----- 5. 직육면체의 전개도 ----- */
section('5. 직육면체의 전개도');
{
  const L = [5, 3, 2]; // 가로 5, 높이 3, 깊이 2
  const cells = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
  const n = netFig(cells, L, { names: true, px: 18, box: [40, 30, 280, 180], h: 240 });
  const segs = n.loop.map((x) => n.segName(x));
  const lenOf = (s) => n.dist(s[0], s[1]);
  // 길이 표시는 둘레에서 빈 곳이 있는 변에 (이름과 겹치지 않게): 위 ㄱㄴ, 왼쪽 ㅎㄱ, 오른쪽 끝 ㅁㅂ
  const [d5, d3, d2] = ['ㄱㄴ', 'ㅎㄱ', 'ㅁㅂ'];
  if (lenOf(d5) !== 5 || lenOf(d3) !== 3 || lenOf(d2) !== 2) throw new Error('전개도 길이 표시 자리가 맞지 않아요');
  const f = netFig(cells, L, { names: true, px: 18, box: [40, 30, 280, 180], h: 240, dims: [[d5[0], d5[1], '5cm'], [d3[0], d3[1], '3cm'], [d2[0], d2[1], '2cm']] });
  // 겹치는 선분
  const pickSeg = segs.find((s) => s !== d5 && s !== d3 && s !== d2 && n.mates(s).length && !n.mates(s).includes(d5));
  const mate = n.mates(pickSeg)[0];
  const others = segs.filter((s) => s !== pickSeg && s !== mate && lenOf(s) === lenOf(pickSeg));
  add1(q(B, 2, 'choice', {
    svg: f.svg,
    prompt: `전개도를 접어 직육면체를 만들 때 선분 ${pickSeg}과 겹치는 선분은?`,
    choices: [`선분 ${mate}`, ...others.slice(0, 3).map((s) => `선분 ${s}`)],
    explain: `접으면 선분 ${pickSeg}과 선분 ${mate}이 같은 모서리가 돼요. 겹치는 선분은 길이도 같아요.`,
  }));
  // 점이 2개 이상 만나는 점
  const pick = CONS.find((c) => n.meet(c).length === 2) ?? CONS.find((c) => n.meet(c).length);
  const ms = n.meet(pick);
  const rest = CONS.filter((c) => c !== pick && !ms.includes(c));
  add1(q(B, 3, 'choice', {
    svg: f.svg,
    prompt: `전개도를 접어 직육면체를 만들 때 점 ${pick}과 만나는 점을 모두 고른 것은?`,
    choices: [ms.map((c) => `점 ${c}`).join(', '), `점 ${ms[0]}, 점 ${rest[0]}`, `점 ${rest[1]}, 점 ${rest[2]}`, `점 ${ms[ms.length - 1]}, 점 ${rest[3]}`],
    explain: `접으면 점 ${pick}, ${ms.map((c) => `점 ${c}`).join(', ')}이 모두 한 꼭짓점에서 만나요.`,
  }));
  add1(q(B, 2, 'number', {
    svg: f.svg,
    prompt: '이 직육면체 전개도의 둘레는 몇 cm일까요? (cm)',
    answer: n.perimeter,
    hint: '둘레를 따라 5cm, 3cm, 2cm인 선분이 각각 몇 개인지 세어요',
    explain: `둘레를 이루는 선분은 5cm가 ${segs.filter((s) => lenOf(s) === 5).length}개, 3cm가 ${segs.filter((s) => lenOf(s) === 3).length}개, 2cm가 ${segs.filter((s) => lenOf(s) === 2).length}개예요. 모두 더하면 ${n.perimeter}cm예요.`,
  }));
}
{
  const L = [6, 2, 4];
  const cells = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
  const n = net(cells, L, { names: true, px: 14, box: [30, 30, 300, 190] });
  const segs = n.loop.map((x) => n.segName(x));
  const lenOf = (s) => n.dist(s[0], s[1]);
  const [d6, d2, d4] = ['ㄱㄴ', 'ㅎㄱ', 'ㅁㅂ'];
  if (lenOf(d6) !== 6 || lenOf(d2) !== 2 || lenOf(d4) !== 4) throw new Error('전개도 길이 표시 자리가 맞지 않아요');
  // 맨 왼쪽 점에서 맨 오른쪽 점까지 (한 줄로 놓인 네 면의 가로)
  const leftTop = n.loop.map((x) => x.a).filter((p) => p[1] === Math.min(...n.loop.map((x) => (x.a[0] === Math.min(...n.loop.map((y) => y.a[0])) ? x.a[1] : Infinity))));
  const pts = n.loop.map((x) => x.a);
  const minX = Math.min(...pts.map((p) => p[0]));
  const maxX = Math.max(...pts.map((p) => p[0]));
  const yRow = Math.min(...pts.filter((p) => p[0] === minX).map((p) => p[1]));
  const nm = (p) => CONS[n.loop.findIndex((x) => x.a === p)];
  const pL = pts.find((p) => p[0] === minX && p[1] === yRow);
  const pR = pts.find((p) => p[0] === maxX && p[1] === yRow);
  void leftTop;
  const total = n.dist(nm(pL), nm(pR));
  const rowW = cells.map((c, i) => [c, n.info[i]]).filter(([c]) => c[1] === 1).sort((a, b) => a[0][0] - b[0][0]).map(([, c]) => c.w);
  if (rowW.reduce((a, b) => a + b, 0) !== total) throw new Error('전개도 한 줄 길이가 맞지 않아요');
  const f = netFig(cells, L, { names: true, px: 14, box: [30, 30, 300, 190], h: 250, dims: [[d6[0], d6[1], '6cm'], [d2[0], d2[1], '2cm'], [d4[0], d4[1], '4cm']] });
  add1(q(B, 3, 'number', {
    svg: f.svg,
    prompt: `직육면체의 전개도에서 선분 ${nm(pL)}${nm(pR)}의 길이는 몇 cm일까요? (cm)`,
    answer: total,
    hint: '한 줄로 이어진 네 면의 가로 길이를 차례로 더해요',
    explain: `선분 ${nm(pL)}${nm(pR)}은 한 줄로 놓인 네 면의 가로를 이어 붙인 길이예요. ${rowW.join('+')}=${total}(cm)예요.`,
  }));
}
add1(q(B, 2, 'ox', {
  prompt: '직육면체의 전개도에서 접었을 때 겹치는 선분끼리는 길이가 같아야 해요.',
  answer: true,
  explain: '겹치는 두 선분은 접으면 같은 모서리가 되므로 길이가 같아야 해요.',
}));
add1(q(B, 2, 'choice', {
  prompt: '직육면체의 전개도에 대한 설명으로 알맞지 않은 것은?',
  choices: ['마주 보는 면끼리는 모양과 크기가 달라도 된다', '잘린 모서리는 실선, 잘리지 않은 모서리는 점선으로 그린다', '서로 마주 보는 면이 3쌍 있다', '접었을 때 겹치는 면이 없어야 한다'],
  explain: '접으면 마주 보는 면이 되는 두 면은 모양과 크기가 같아야(합동이어야) 해요.',
}));

/* =================================================================
 * 더 만든 문제 (53번부터): 같은 유형을 수·그림·전개도 모양을 바꿔 늘리고, 빠진 유형을 더함
 * ================================================================= */
const polyFig = (pts, b) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const s = Math.min(b[2] / (Math.max(...xs) - Math.min(...xs)), b[3] / (Math.max(...ys) - Math.min(...ys)), 24);
  const ox = b[0] + (b[2] - (Math.max(...xs) - Math.min(...xs)) * s) / 2;
  const oy = b[1] + (b[3] - (Math.max(...ys) - Math.min(...ys)) * s) / 2;
  const P = pts.map(([x, y]) => `${f1(ox + (x - Math.min(...xs)) * s)},${f1(oy + (Math.max(...ys) - y) * s)}`);
  return { body: `<polygon points="${P.join(' ')}" fill="#dbeafe" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` };
};
const E = (a) => `모서리 ${a}`;

/* ----- 6. 더: 직육면체와 정육면체 ----- */
section('6. 더 풀어 보기 — 직육면체와 정육면체');
add1(q(A, 1, 'choice', {
  prompt: '정육면체의 면은 어떤 모양일까요?',
  choices: ['정사각형', '정사각형이 아닌 직사각형', '사다리꼴', '평행사변형'],
  explain: '정육면체는 크기가 같은 정사각형 6개로 둘러싸여 있어요.',
}));
{
  const svg = row(
    [
      (b) => polyFig([[0, 0], [5, 0], [5, 3], [0, 3]], b),
      (b) => polyFig([[0, 0], [5, 0], [3.8, 3], [1.2, 3]], b),
      (b) => polyFig([[0, 0], [3, 0], [3, 3], [0, 3]], b),
      (b) => polyFig([[0, 0], [4, 0], [5.2, 3], [1.2, 3]], b),
    ],
    ['가', '나', '다', '라'],
    120,
  );
  add1(q(A, 2, 'choice', {
    svg,
    prompt: '직육면체의 한 면이 될 수 있는 모양을 모두 고른 것은?',
    choices: ['가, 다', '가', '가, 나, 다', '다, 라'],
    explain: '직육면체의 면은 모두 직사각형이에요. 가는 직사각형, 다는 정사각형(직사각형)이에요. 나는 사다리꼴, 라는 평행사변형이라 될 수 없어요.',
  }));
}
add1(q(A, 2, 'choice', {
  passage: '윤아: 직육면체는 정육면체라고 할 수 있어.\n지원: 직육면체와 정육면체는 면, 모서리, 꼭짓점의 수가 같아.',
  prompt: '잘못 말한 사람은 누구일까요?',
  choices: ['윤아', '지원', '둘 다 바르게 말했어요', '둘 다 잘못 말했어요'],
  explain: '정육면체는 직육면체라고 할 수 있지만, 직육면체는 모든 면이 정사각형이 아닐 수 있어서 정육면체라고 할 수 없어요. 지원이의 말은 맞아요.',
}));
add1(q(A, 1, 'number', {
  svg: boxFig(3, 3, 3, { dims: [['ㄴ', 'ㄷ', '5cm']], maxScale: 30 }),
  prompt: '한 모서리가 5cm인 정육면체의 모든 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 60,
  explain: '정육면체의 모서리 12개는 길이가 모두 5cm예요. 5×12=60(cm)이에요.',
}));
add1(q(A, 2, 'number', {
  prompt: '모든 모서리의 길이의 합이 72cm인 정육면체가 있어요. 한 모서리의 길이는 몇 cm일까요? (cm)',
  answer: 6,
  explain: '정육면체의 모서리는 12개이고 길이가 모두 같아요. 72÷12=6(cm)이에요.',
}));
add1(q(A, 2, 'number', {
  svg: boxFig(8, 3, 5, { dims: [['ㄴ', 'ㄷ', '8cm'], ['ㅇ', 'ㅅ', '3cm'], ['ㄷ', 'ㅅ', '5cm']] }),
  prompt: '직육면체의 모든 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 64,
  explain: '8cm, 3cm, 5cm인 모서리가 4개씩 있어요. (8+3+5)×4=64(cm)예요.',
}));
add1(q(A, 3, 'number', {
  svg: boxFig(9, 2, 4, { dims: [['ㄴ', 'ㄷ', '9cm'], ['ㅇ', 'ㅅ', '?cm'], ['ㄷ', 'ㅅ', '4cm']] }),
  prompt: '직육면체의 모든 모서리의 길이의 합이 60cm예요. 높이는 몇 cm일까요? (cm)',
  answer: 2,
  hint: '세 모서리의 길이를 더한 값을 먼저 구해요',
  explain: '60÷4=15이므로 9+□+4=15예요. □=15−13=2(cm)예요.',
}));
add1(q(A, 1, 'number', {
  prompt: '직육면체의 꼭짓점의 수와 면의 수를 더하면 몇 개일까요? (개)',
  answer: 14,
  explain: '꼭짓점은 8개, 면은 6개예요. 8+6=14(개)예요.',
}));
add1(q(A, 1, 'ox', {
  prompt: '직육면체의 면은 모두 직사각형이에요.',
  answer: true,
  explain: '직육면체는 직사각형 6개로 둘러싸인 도형이에요.',
}));
add1(q(A, 2, 'ox', {
  prompt: '정육면체와 직육면체는 꼭짓점의 수가 서로 달라요.',
  answer: false,
  explain: '둘 다 꼭짓점이 8개, 모서리가 12개, 면이 6개로 같아요.',
}));

/* ----- 7. 더: 겨냥도 ----- */
section('7. 더 풀어 보기 — 겨냥도');
add1(q(B, 2, 'choice', {
  svg: boxFig(5, 3, 3.5, { bad: { flip: '2-6' } }),
  prompt: '직육면체의 겨냥도에서 잘못 그린 모서리는?',
  choices: [E('ㄹㅇ'), E('ㄱㅁ'), E('ㄷㅅ'), E('ㅁㅇ')],
  explain: '모서리 ㄹㅇ은 앞에서 보이는 모서리인데 점선으로 그렸어요. 보이는 모서리는 실선으로 그려야 해요.',
}));
add1(q(B, 2, 'choice', {
  svg: boxFig(5, 3, 3.5, { bad: { flip: '0-4' } }),
  prompt: '직육면체의 겨냥도에서 잘못 그린 모서리는?',
  choices: [E('ㄴㅂ'), E('ㅂㅅ'), E('ㅁㅂ'), E('ㄴㄷ')],
  explain: '모서리 ㄴㅂ은 보이지 않는 모서리인데 실선으로 그렸어요. 보이지 않는 모서리는 점선으로 그려야 해요.',
}));
add1(q(B, 1, 'number', {
  svg: BOX({ names: false, h: 170 }),
  prompt: '겨냥도에서 보이는 면의 수와 보이지 않는 모서리의 수를 더하면 몇 개일까요? (개)',
  answer: 6,
  explain: '보이는 면은 3개, 보이지 않는 모서리는 3개예요. 3+3=6(개)이에요.',
}));
add1(q(B, 2, 'choice', {
  svg: BOX({ names: false, h: 170 }),
  passage: '㉠ 보이는 면의 수\n㉡ 보이는 모서리의 수\n㉢ 보이지 않는 꼭짓점의 수',
  prompt: '개수가 많은 것부터 차례대로 쓴 것은?',
  choices: ['㉡, ㉠, ㉢', '㉠, ㉡, ㉢', '㉡, ㉢, ㉠', '㉢, ㉠, ㉡'],
  explain: '보이는 모서리 9개, 보이는 면 3개, 보이지 않는 꼭짓점 1개예요. 많은 것부터 ㉡, ㉠, ㉢이에요.',
}));
add1(q(B, 2, 'choice', {
  svg: BOX(),
  prompt: '겨냥도에서 보이는 면을 모두 고른 것은?',
  choices: [`${F('front')}, ${F('right')}, ${F('top')}`, `${F('front')}, ${F('left')}, ${F('top')}`, `${F('back')}, ${F('right')}, ${F('bottom')}`, `${F('front')}, ${F('right')}, ${F('bottom')}`],
  explain: `실선으로만 둘러싸인 ${F('front')}, ${F('right')}, ${F('top')}이 보이는 면이에요.`,
}));
add1(q(B, 1, 'choice', {
  svg: BOX(),
  prompt: '겨냥도에서 보이지 않는 모서리는?',
  choices: [E('ㅂㅅ'), E('ㄷㅅ'), E('ㅁㅇ'), E('ㄱㄴ')],
  explain: '점선으로 그린 모서리 ㄴㅂ, 모서리 ㅂㅅ, 모서리 ㅁㅂ이 보이지 않는 모서리예요.',
}));
add1(q(B, 2, 'number', {
  svg: boxFig(8, 4, 5, { dims: [['ㄴ', 'ㄷ', '8cm'], ['ㅇ', 'ㅅ', '4cm'], ['ㄷ', 'ㅅ', '5cm']] }),
  prompt: '겨냥도에서 보이지 않는 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 17,
  explain: '보이지 않는 모서리는 모서리 ㅁㅂ(4cm), 모서리 ㅂㅅ(8cm), 모서리 ㄴㅂ(5cm)이에요. 4+8+5=17(cm)이에요.',
}));
add1(q(B, 2, 'number', {
  svg: boxFig(3, 3, 3, { dims: [['ㄴ', 'ㄷ', '6cm']], maxScale: 30 }),
  prompt: '정육면체의 겨냥도에서 보이지 않는 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 18,
  explain: '보이지 않는 모서리는 3개이고 모두 6cm예요. 6×3=18(cm)이에요.',
}));
add1(q(B, 3, 'number', {
  svg: boxFig(5, 3, 4, { dims: [['ㄴ', 'ㄷ', '5cm'], ['ㅇ', 'ㅅ', '3cm'], ['ㄷ', 'ㅅ', '4cm']] }),
  prompt: '겨냥도에서 보이는 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 36,
  hint: '모든 모서리의 합에서 보이지 않는 모서리의 합을 빼요',
  explain: '모든 모서리의 합은 (5+3+4)×4=48(cm), 보이지 않는 모서리의 합은 5+3+4=12(cm)예요. 48−12=36(cm)이에요.',
}));

/* ----- 8. 더: 직육면체의 성질 ----- */
section('8. 더 풀어 보기 — 직육면체의 성질');
add1(q(A, 1, 'choice', {
  svg: BOX(),
  prompt: `${F('right')}과 평행한 면은?`,
  choices: [F('left'), F('front'), F('top'), F('bottom')],
  explain: `${F('right')}과 마주 보는 ${F('left')}이 평행한 면이에요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX(),
  prompt: `${F('bottom')}과 수직인 면이 아닌 것은?`,
  choices: [F('top'), F('front'), F('back'), F('right')],
  explain: `${F('bottom')}과 마주 보는 ${F('top')}은 평행한 면이에요. 나머지 4개 면은 수직이에요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX(),
  prompt: '꼭짓점 ㄷ에서 만나는 면을 모두 고른 것은?',
  choices: [`${F('front')}, ${F('bottom')}, ${F('right')}`, `${F('front')}, ${F('top')}, ${F('right')}`, `${F('back')}, ${F('bottom')}, ${F('right')}`, `${F('front')}, ${F('bottom')}, ${F('left')}`],
  explain: `점 ㄷ을 꼭짓점으로 가진 ${F('front')}, ${F('bottom')}, ${F('right')}이 만나요. 한 꼭짓점에서는 면 3개가 만나요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX({ shade: { [FACES.top]: SHADE, [FACES.right]: SHADE2 } }),
  prompt: '색칠한 두 면과 동시에 수직인 면끼리 짝지은 것은?',
  choices: [`${F('front')}, ${F('back')}`, `${F('left')}, ${F('bottom')}`, `${F('front')}, ${F('bottom')}`, `${F('back')}, ${F('left')}`],
  explain: `${F('top')}과 ${F('right')}이 만나는 모서리 ㄹㅇ의 앞뒤에 있는 ${F('front')}과 ${F('back')}이 두 면과 모두 수직이에요.`,
}));
add1(q(A, 2, 'choice', {
  svg: BOX(),
  prompt: '모서리 ㄱㄴ에서 만나는 두 면은?',
  choices: [`${F('front')}, ${F('left')}`, `${F('front')}, ${F('top')}`, `${F('left')}, ${F('bottom')}`, `${F('top')}, ${F('left')}`],
  explain: `모서리 ㄱㄴ을 가진 면은 ${F('front')}과 ${F('left')}이에요. 한 모서리에서는 두 면이 수직으로 만나요.`,
}));
add1(q(A, 3, 'number', {
  svg: boxFig(6, 3, 4, { dims: [['ㄴ', 'ㄷ', '6cm'], ['ㅇ', 'ㅅ', '3cm'], ['ㄷ', 'ㅅ', '4cm']], shade: { [FACES.top]: SHADE } }),
  prompt: '색칠한 면과 평행한 면의 모서리의 길이의 합은 몇 cm일까요? (cm)',
  answer: 20,
  explain: `색칠한 ${F('top')}과 평행한 ${F('bottom')}은 가로 6cm, 세로 4cm인 직사각형이에요. (6+4)×2=20(cm)이에요.`,
}));
add1(q(A, 2, 'choice', {
  prompt: '직육면체의 성질을 바르게 말한 것은?',
  choices: ['서로 평행한 두 면은 모양과 크기가 같다', '서로 평행한 면은 모두 4쌍이다', '한 면과 수직인 면은 모두 2개이다', '한 모서리에서 만나는 면은 4개이다'],
  explain: '평행한 면은 3쌍, 한 면과 수직인 면은 4개, 한 모서리에서 만나는 면은 2개예요. 평행한 두 면은 합동이에요.',
}));
add1(q(A, 1, 'number', {
  prompt: '직육면체에서 한 면과 평행한 면은 몇 개일까요? (개)',
  answer: 1,
  explain: '한 면과 평행한 면은 마주 보는 면 1개뿐이에요. 나머지 4개는 수직이에요.',
}));
add1(q(A, 1, 'number', {
  prompt: '주사위에서 서로 평행한 두 면의 눈의 수를 더하면 7이에요. 눈의 수가 2인 면과 평행한 면의 눈의 수는?',
  answer: 5,
  explain: '평행한 두 면의 눈의 합이 7이므로 7−2=5예요.',
}));
add1(q(A, 3, 'number', {
  prompt: '주사위에서 서로 평행한 두 면의 눈의 수를 더하면 7이에요. 눈의 수가 3인 면과 수직인 면 중에서 눈의 수가 가장 큰 것은?',
  answer: 6,
  hint: '눈 3인 면과 평행한 면을 먼저 빼요',
  explain: '눈 3과 평행한 면은 눈 4예요. 수직인 면은 1, 2, 5, 6이고 그중 가장 큰 수는 6이에요.',
}));
add1(q(A, 3, 'number', {
  svg: boxFig(6, 3, 4, { dims: [['ㄴ', 'ㄷ', '6cm'], ['ㅇ', 'ㅅ', '3cm'], ['ㄷ', 'ㅅ', '4cm']] }),
  prompt: '상자를 끈으로 묶었어요. 끈은 6cm인 모서리를 따라 2번, 4cm인 모서리를 따라 2번, 3cm인 모서리를 따라 4번 지나고, 매듭에 20cm를 썼어요. 사용한 끈은 모두 몇 cm일까요? (cm)',
  answer: 52,
  explain: '6×2=12, 4×2=8, 3×4=12이므로 상자를 감은 끈은 12+8+12=32(cm)예요. 매듭 20cm를 더하면 52cm예요.',
}));

/* ----- 9. 더: 정육면체의 전개도 ----- */
section('9. 더 풀어 보기 — 정육면체의 전개도');
for (const [key, face, lv] of [['z141', 0, 2], ['s231', 0, 2], ['stairs', 2, 3], ['s33', 1, 3]]) {
  const n = netFig(NET[key], [1, 1, 1], { faceMarks: FACE_MARK, px: 40 });
  const p = n.info.findIndex((_, j) => n.par(face, j));
  const others = n.info.map((_, j) => j).filter((j) => j !== face && j !== p);
  add1(q(B, lv, 'choice', {
    svg: n.svg,
    prompt: `전개도를 접어 정육면체를 만들 때 면 ${FACE_MARK[face]}와 평행한 면은?`,
    choices: [`면 ${FACE_MARK[p]}`, ...others.slice(0, 3).map((j) => `면 ${FACE_MARK[j]}`)],
    explain: `접으면 면 ${FACE_MARK[face]}와 면 ${FACE_MARK[p]}가 마주 봐요. 나머지 면은 면 ${FACE_MARK[face]}와 수직이에요.`,
  }));
}
{
  const n = netFig(NET.s231, [1, 1, 1], { faceMarks: FACE_MARK, px: 40 });
  const f = 3;
  const p = n.info.findIndex((_, j) => n.par(f, j));
  const per = n.info.map((_, j) => j).filter((j) => j !== f && j !== p);
  const nm = (js) => js.map((j) => `면 ${FACE_MARK[j]}`).join(', ');
  const swap = [...per.slice(0, 3), p];
  add1(q(B, 3, 'choice', {
    svg: n.svg,
    prompt: `전개도를 접어 정육면체를 만들 때 면 ${FACE_MARK[f]}와 수직인 면을 모두 고른 것은?`,
    choices: [nm(per), nm(swap), nm(per.slice(0, 3)), nm([p, ...per.slice(1)])],
    explain: `면 ${FACE_MARK[f]}와 마주 보는 면 ${FACE_MARK[p]}만 평행하고, 나머지 4개 면이 모두 수직이에요.`,
  }));
}
add1(q(B, 2, 'choice', {
  svg: netRow([NET.t141, NET.same, NET.z141], ['가', '나', '다']),
  prompt: '정육면체의 전개도가 아닌 것은?',
  choices: ['나', '가', '다'],
  explain: '나를 접으면 위쪽 두 칸이 같은 자리에서 겹쳐요. 가와 다는 접으면 정육면체가 돼요.',
}));
add1(q(B, 2, 'choice', {
  svg: netRow([NET.block, NET.s231, NET.five], ['가', '나', '다']),
  prompt: '정육면체의 전개도는?',
  choices: ['나', '가', '다'],
  explain: '가는 네 칸이 정사각형으로 모여 있어 겹치고, 다는 한 줄에 5칸이 있어 겹쳐요. 나만 접으면 정육면체가 돼요.',
}));
{
  const n = netFig(NET.t141, [1, 1, 1], { names: true, px: 40 });
  // 만나는 점끼리 짝지은 것이 아닌 것
  const pairs = [];
  for (const a of CONS) for (const b of n.meet(a)) if (a < b) pairs.push([a, b]);
  const right = pairs.slice(0, 3);
  const used = new Set(pairs.flat());
  const a0 = CONS.find((c) => !n.meet(c).includes('ㅅ') && c !== 'ㅅ' && n.meet(c).length);
  const wrong = [a0, CONS.find((c) => c !== a0 && !n.meet(a0).includes(c) && !right.flat().includes(c))];
  void used;
  add1(q(B, 3, 'choice', {
    svg: n.svg,
    prompt: '전개도를 접어 정육면체를 만들 때 만나는 점끼리 짝지은 것이 아닌 것은?',
    choices: [`점 ${wrong[0]}과 점 ${wrong[1]}`, ...right.map(([a, b]) => `점 ${a}과 점 ${b}`)],
    explain: `점 ${wrong[0]}과 점 ${wrong[1]}은 접어도 만나지 않아요. ${right.map(([a, b]) => `점 ${a}과 점 ${b}`).join(', ')}은 접으면 만나요.`,
  }));
  const segs = n.loop.map((x) => n.segName(x));
  const far = (s) => {
    const d = Math.abs(segs.indexOf(n.mates(s)[0]) - segs.indexOf(s));
    return Math.min(d, segs.length - d) > 1;
  };
  const picks = segs.filter(far);
  const sg = picks[1] ?? picks[0];
  const mate = n.mates(sg)[0];
  add1(q(B, 3, 'choice', {
    svg: n.svg,
    prompt: `전개도를 접어 정육면체를 만들 때 선분 ${sg}과 겹치는 선분은?`,
    choices: [`선분 ${mate}`, ...segs.filter((s) => s !== sg && s !== mate).slice(2, 5).map((s) => `선분 ${s}`)],
    explain: `접으면 선분 ${sg}과 선분 ${mate}이 같은 모서리가 돼요.`,
  }));
  add1(q(B, 2, 'number', {
    svg: netFig(NET.t141, [1, 1, 1], { names: true, px: 40, dims: [[segs[0][0], segs[0][1], '4cm']] }).svg,
    prompt: '한 모서리가 4cm인 정육면체의 전개도예요. 전개도의 둘레는 몇 cm일까요? (cm)',
    answer: n.perimeter * 4,
    explain: `정육면체 전개도의 둘레에는 모서리 길이의 선분이 ${n.perimeter}개 있어요. 4×${n.perimeter}=${n.perimeter * 4}(cm)예요.`,
  }));
}
for (const [key, shown, ask] of [['t141', [1, 2, 4], null], ['stairs', [3, 1, 2], null]]) {
  const n = net(NET[key]);
  const parOf = (i) => n.info.findIndex((_, j) => n.par(i, j));
  // 앞 세 칸 중 서로 평행하지 않은 셋에 눈을 쓰고, 첫 칸과 마주 보는 칸을 묻는다
  const idx = [0, 1, 2, 3, 4, 5].filter((i) => ![0, 1, 2, 3, 4, 5].slice(0, i).some((j) => n.par(i, j))).slice(0, 3);
  const pips = {};
  idx.forEach((i, k) => (pips[i] = shown[k]));
  const target = parOf(idx[0]);
  const marks = n.info.map((_, i) => (i in pips ? String(pips[i]) : i === target ? '□' : ''));
  void ask;
  add1(q(B, 2, 'number', {
    svg: netFig(NET[key], [1, 1, 1], { faceMarks: marks, px: 40, markSize: 22 }).svg,
    prompt: '주사위의 전개도예요. 평행한 두 면의 눈의 수를 더하면 7일 때, □인 면의 눈의 수는?',
    answer: 7 - shown[0],
    hint: '□인 면과 마주 보는 면을 먼저 찾아요',
    explain: `□인 면은 접으면 눈 ${shown[0]}인 면과 마주 봐요. 7−${shown[0]}=${7 - shown[0]}이에요.`,
  }));
}

/* ----- 10. 더: 직육면체의 전개도 ----- */
section('10. 더 풀어 보기 — 직육면체의 전개도');
{
  const L = [5, 3, 2];
  const cells = NET.cross;
  const n = net(cells, L, { names: true, px: 18, box: [40, 30, 280, 180] });
  const segs = n.loop.map((x) => n.segName(x));
  const lenOf = (s) => n.dist(s[0], s[1]);
  if (lenOf('ㄱㄴ') !== 5 || lenOf('ㅎㄱ') !== 3 || lenOf('ㅁㅂ') !== 2) throw new Error('길이 표시 자리');
  const fig = netFig(cells, L, { names: true, px: 18, box: [40, 30, 280, 180], h: 240, dims: [['ㄱ', 'ㄴ', '5cm'], ['ㅎ', 'ㄱ', '3cm'], ['ㅁ', 'ㅂ', '2cm']] });
  // 면 이름으로 평행한 면
  const named = n.info.map((_, i) => [i, n.faceName(i)]).filter(([, nm]) => nm);
  const [fi, fn] = named[0];
  const pj = n.info.findIndex((_, j) => n.par(fi, j));
  const pn = n.faceName(pj);
  if (!pn) throw new Error('평행한 면 이름이 없어요');
  const others = named.filter(([i]) => i !== fi && i !== pj).map(([, nm]) => nm);
  add1(q(B, 2, 'choice', {
    svg: fig.svg,
    prompt: `전개도를 접어 직육면체를 만들 때 면 ${fn}과 평행한 면은?`,
    choices: [`면 ${pn}`, ...others.slice(0, 3).map((x) => `면 ${x}`)],
    explain: `접으면 면 ${fn}과 면 ${pn}이 마주 봐요. 평행한 두 면은 모양과 크기도 같아요.`,
  }));
  const one = CONS.find((c) => n.meet(c).length === 1);
  const m1 = n.meet(one)[0];
  add1(q(B, 2, 'choice', {
    svg: fig.svg,
    prompt: `전개도를 접어 직육면체를 만들 때 점 ${one}과 만나는 점은?`,
    choices: [`점 ${m1}`, ...CONS.filter((c) => c !== one && c !== m1).slice(3, 6).map((c) => `점 ${c}`)],
    explain: `접으면 점 ${one}과 점 ${m1}이 한 꼭짓점에서 만나요.`,
  }));
  // 세로로 가장 긴 선분 (맨 위 점에서 맨 아래 점까지)
  const pts = n.loop.map((x) => x.a);
  const top = Math.min(...pts.map((p) => p[1]));
  const bot = Math.max(...pts.map((p) => p[1]));
  const col = pts.filter((p) => p[1] === top)[0][0];
  const nmAt = (p) => CONS[n.loop.findIndex((x) => x.a === p)];
  const pT = pts.find((p) => p[1] === top && p[0] === col);
  const pB = pts.find((p) => p[1] === bot && p[0] === col);
  if (pB) {
    const len = n.dist(nmAt(pT), nmAt(pB));
    const colH = cells.map((c, i) => [c, n.info[i]]).filter(([c]) => c[0] === 1).sort((a, b) => a[0][1] - b[0][1]).map(([, c]) => c.h);
    if (colH.reduce((a, b) => a + b, 0) !== len) throw new Error('전개도 세로 길이가 맞지 않아요');
    add1(q(B, 3, 'number', {
      svg: fig.svg,
      prompt: `직육면체의 전개도에서 선분 ${nmAt(pT)}${nmAt(pB)}의 길이는 몇 cm일까요? (cm)`,
      answer: len,
      hint: '위에서 아래로 이어진 면들의 세로 길이를 차례로 더해요',
      explain: `선분 ${nmAt(pT)}${nmAt(pB)}은 위아래로 이어진 세 면의 세로를 더한 길이예요. ${colH.join('+')}=${len}(cm)예요.`,
    }));
  }
  void segs;
}
{
  const L = [6, 3, 2];
  const cells = NET.t141;
  const n = net(cells, L, { names: true, px: 14, box: [30, 30, 300, 190] });
  const segs = n.loop.map((x) => n.segName(x));
  const lenOf = (s) => n.dist(s[0], s[1]);
  // 길이 표시: 길이 6·3·2 인 변을 하나씩 (이름과 겹치지 않도록 둘레 앞쪽에서)
  // 길이 표시는 둘레에서 빈 곳이 있는 변에: 위 ㄱㄴ, 왼쪽 ㅎㄱ, 오른쪽 끝 ㅂㅅ
  const d = ['ㄱㄴ', 'ㅎㄱ', 'ㅂㅅ'];
  if (lenOf(d[0]) !== 6 || lenOf(d[1]) !== 3 || lenOf(d[2]) !== 2) throw new Error('전개도 길이 표시 자리가 맞지 않아요');
  const fig = netFig(cells, L, { names: true, px: 14, box: [30, 30, 300, 190], h: 250, dims: d.map((s, i) => [s[0], s[1], `${[6, 3, 2][i]}cm`]) });
  const far = (s) => {
    const k = Math.abs(segs.indexOf(n.mates(s)[0]) - segs.indexOf(s));
    return Math.min(k, segs.length - k) > 1;
  };
  const sg = segs.find((s) => far(s) && !d.includes(s));
  const mate = n.mates(sg)[0];
  const same = segs.filter((s) => s !== sg && s !== mate && lenOf(s) === lenOf(sg));
  add1(q(B, 3, 'choice', {
    svg: fig.svg,
    prompt: `전개도를 접어 직육면체를 만들 때 선분 ${sg}과 겹치는 선분은?`,
    choices: [`선분 ${mate}`, ...same.slice(0, 3).map((s) => `선분 ${s}`)],
    explain: `접으면 선분 ${sg}과 선분 ${mate}이 같은 모서리가 돼요. 겹치는 두 선분은 길이가 ${lenOf(sg)}cm로 같아요.`,
  }));
  add1(q(B, 2, 'number', {
    svg: fig.svg,
    prompt: '이 직육면체 전개도의 둘레는 몇 cm일까요? (cm)',
    answer: n.perimeter,
    hint: '둘레를 이루는 선분의 길이를 하나씩 더해요',
    explain: `둘레를 이루는 선분은 6cm가 ${segs.filter((s) => lenOf(s) === 6).length}개, 3cm가 ${segs.filter((s) => lenOf(s) === 3).length}개, 2cm가 ${segs.filter((s) => lenOf(s) === 2).length}개예요. 모두 더하면 ${n.perimeter}cm예요.`,
  }));
}
add1(q(B, 2, 'choice', {
  prompt: '직육면체의 전개도를 그릴 때 접히는 부분(잘리지 않은 모서리)은 어떻게 그릴까요?',
  choices: ['점선으로 그린다', '실선으로 그린다', '굵은 빨간 선으로 그린다', '그리지 않는다'],
  explain: '전개도에서 잘린 모서리는 실선, 잘리지 않고 접히는 모서리는 점선으로 그려요.',
}));

export const SECTIONS = sec;
export const META = {
  title: '수학 5단원 「직육면체」',
  file: '수학5단원',
  std: { [A]: '직육면체와 정육면체를 이해하고, 구성 요소와 성질을 탐구하고 설명할 수 있다.', [B]: '직육면체와 정육면체의 겨냥도와 전개도를 그릴 수 있다.' },
};
export default items;
