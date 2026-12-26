// 🌱 레벨 검사기: 배움 포인트 규칙(src/data/growth.js)을 고친 뒤 돌려 본다.
//   npm run check:growth
//  ① 한 학년(등교일 190일)을 여러 유형의 학생으로 돌려 레벨이 오르는 속도를 보여 준다 (docs/레벨규칙.md 의 표)
//  ② 저장소를 거친 규칙(포인트 받기·하루 상한·레벨 보상·레벨 꾸미기·예전 기록 환산·선생님이 껐을 때)을 확인한다.
//     하나라도 어긋나면 실패(종료 코드 1)
import { createServer } from 'vite';

// 저장소는 브라우저 저장 공간을 쓰므로 흉내 낸다. 시계도 정해 둔다 (날짜가 바뀌는 것을 시험하려고)
const RealDate = Date;
let now = new RealDate('2027-01-11T09:00:00').getTime(); // 월요일
globalThis.Date = class extends RealDate {
  constructor(...a) {
    if (a.length) super(...a);
    else super(now);
  }
  static now() {
    return now;
  }
};
const at = (s) => (now = new RealDate(s).getTime());
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), key: (i) => [...mem.keys()][i], get length() { return mem.size; } };
globalThis.sessionStorage = globalThis.localStorage;

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const L = (p) => server.ssrLoadModule(p);
const G = await L('/src/engine/growth.js');
const D = await L('/src/data/growth.js');

// ───────── ① 한 학년 동안 얼마나 오르나 ─────────
console.log('① 한 학년 동안 얼마나 오르나 (등교일 190일, 5번 돌린 가운데값)\n');
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const SUBJ = ['math','math','math','math','math','math','english','english','english','english','english','korean','korean','korean','social','social','social','science','science','science'];

// 유형: attend(출석), acc(정답률), fixNotes(오답을 그날 정복할 확률), doQueue(다시 볼 문제를 미리 푸는지), practice(하루 연습 문제 수), practiceDays(연습하는 날 비율)
const TYPES = {
  '꾸준하고 잘함':   { attend: 0.97, acc: 0.88, fixNotes: 0.95, doQueue: 0.8, practice: 10, practiceDays: 0.5 },
  '보통':           { attend: 0.88, acc: 0.72, fixNotes: 0.5,  doQueue: 0.3, practice: 10, practiceDays: 0.15 },
  '미션만(잘함)':    { attend: 0.92, acc: 0.95, fixNotes: 0,    doQueue: 0,   practice: 0,  practiceDays: 0 },
  '노력형(정답률 낮음)': { attend: 0.97, acc: 0.52, fixNotes: 0.95, doQueue: 0.9, practice: 10, practiceDays: 0.6 },
  '가끔 옴':        { attend: 0.5,  acc: 0.62, fixNotes: 0.1,  doQueue: 0,   practice: 0,  practiceDays: 0 },
  '연습만 몰아치기':  { attend: 0.9,  acc: 0.75, fixNotes: 0.2,  doQueue: 0,   practice: 200, practiceDays: 1 },
};
const MARKS = [5, 20, 60, 120, 190];
function run(name, t, seed) {
  const r = rng(seed);
  const g = G.emptyGrowth();
  let day = 20000 - ((20000 + 3) % 7); // 월요일부터
  let streak = 0, last = null, school = 0;
  const notes = []; // {source}
  const queue = []; // {due, ok}
  const out = {}; let stardust = 0; let capDays = 0; let weekDays = 0;
  const seenLevels = { n: 1 };
  while (school < 190) {
    const dow = (day + 3) % 7;
    if (dow >= 5) { day++; continue; }
    if (dow === 0) weekDays = 0;
    school++;
    if (r() < t.attend) {
      const due = queue.filter((e) => e.due <= day);
      G.ensureQuests(g, { sid: name, openNotes: notes.length, dueReviews: due.length, weak: 'math', missionDone: false }, day);
      // 아침 미션 20문제: 다시 볼 문제가 있으면 4개까지 섞인다
      const reviews = due.slice(0, 4);
      let combo = 0, correct = 0;
      for (let i = 0; i < 20; i++) {
        const rev = reviews[i];
        const level = [1, 2, 2, 3][Math.floor(r() * 4)];
        const ok = r() < (rev ? Math.min(0.95, t.acc + 0.1) : t.acc);
        combo = ok ? combo + 1 : 0; if (ok) correct++;
        let graduated = false;
        if (rev) { if (ok) { rev.ok++; if (rev.ok >= 3) { graduated = true; queue.splice(queue.indexOf(rev), 1); } else rev.due = day + [1, 3, 7][rev.ok]; } else { rev.ok = 0; rev.due = day + 1; } }
        else if (!ok) { notes.push({ source: 'daily' }); queue.push({ due: day + 1, ok: 0 }); }
        const fixed = !!rev && ok && notes.length > 0 && r() < 0.5 && !!notes.splice(0, 1);
        G.award(g, { type: 'answer', mode: 'daily', ok, level, subject: SUBJ[i], review: !!rev, graduated, combo, fixed }, day);
      }
      streak = last !== null && day - last <= (dow === 0 ? 3 : 1) ? streak + 1 : 1; last = day; weekDays++;
      G.award(g, { type: 'mission', correct, total: 20, streak, week5: weekDays === 5 }, day);
      // 오답 노트
      for (let i = notes.length - 1; i >= 0; i--) if (r() < t.fixNotes) {
        const ok = r() < Math.min(0.95, t.acc + 0.2);
        if (ok) { const n = notes.splice(i, 1)[0]; G.award(g, { type: 'answer', mode: 'note', ok: true, level: 2, subject: 'math', fixed: true, noteSource: n.source }, day); }
        else G.award(g, { type: 'answer', mode: 'note', ok: false, level: 2, subject: 'math' }, day);
      }
      // 다시 볼 문제 미리 풀기
      if (r() < t.doQueue) for (const e of queue.filter((e) => e.due <= day).slice(0, 10)) {
        const ok = r() < Math.min(0.95, t.acc + 0.1); let graduated = false;
        if (ok) { e.ok++; if (e.ok >= 3) { graduated = true; queue.splice(queue.indexOf(e), 1); } else e.due = day + [1, 3, 7][e.ok]; } else { e.ok = 0; e.due = day + 1; }
        G.award(g, { type: 'answer', mode: 'queue', ok, level: 2, subject: 'english', graduated }, day);
      }
      // 연습
      if (r() < t.practiceDays) { let c2 = 0; for (let i = 0; i < t.practice; i++) { const ok = r() < t.acc; c2 = ok ? c2 + 1 : 0; if (!ok && r() < 0.3) notes.push({ source: 'practice' }); G.award(g, { type: 'answer', mode: 'practice', ok, level: 2, subject: 'math', combo: c2 }, day); } }
      if (r() < 0.1) G.award(g, { type: 'honest', subject: 'math' }, day);
      if (school % 4 === 0 && r() < 0.5) { for (let i = 0; i < 3; i++) G.award(g, { type: 'answer', mode: 'prince', ok: r() < t.acc, subject: 'math' }, day); G.award(g, { type: 'prince' }, day); }
      if (g.dayXp >= D.CAPS.day) capDays++;
      const p = G.pendingLevels(g); stardust += p.stardust; g.seen = p.level;
    }
    if (MARKS.includes(school)) out[school] = G.levelInfo(g.xp).level;
    day++;
  }
  const badges = Object.values(g.badges).reduce((a, b) => a + b, 0);
  return { out, xp: g.xp, perDay: Math.round(g.xp / (190 * t.attend)), badges, quests: g.c.quest, stardust, capDays, sub: Object.fromEntries(Object.entries(g.sub).map(([k, v]) => [k, G.subjectLevel(v).level])), title: G.levelInfo(g.xp).title.name };
}
console.log('유형'.padEnd(16), '5일 20일 60일 120일 190일 | 하루 평균 · 배지 단계 · 도전 · 레벨 보상 별가루 · 상한 닿은 날 · 마지막 칭호 · 과목 레벨');
for (const [name, t] of Object.entries(TYPES)) {
  const runs = [1, 2, 3, 4, 5].map((s) => run(name, t, s * 7919));
  const med = (f) => runs.map(f).sort((a, b) => a - b)[2];
  console.log(name.padEnd(16), MARKS.map((m) => String(med((x) => x.out[m])).padStart(3)).join('  '), ' |', String(med((x) => x.perDay)).padStart(4), '·', String(med((x) => x.badges)).padStart(2), '/68 ·', String(med((x) => x.quests)).padStart(3), '·', String(med((x) => x.stardust)).padStart(4), '·', String(med((x) => x.capDays)).padStart(3), '·', runs[2].title, '·', JSON.stringify(runs[2].sub));
}
console.log('\n레벨표: ' + [2, 5, 10, 15, 20, 25, 30, 40, 50].map((L) => `Lv.${L}=${G.levelStart(L)}`).join(' · '));

// ───────── ② 규칙 확인 ─────────
console.log('\n② 규칙 확인\n');
const g = await L('/src/store/useGame.js');
const ps = await L('/src/store/profileStore.js');
const cs = await L('/src/store/classSettings.js');
const E = G;
const R = await L('/src/engine/growthRewards.js');
const ob = await L('/src/ui/Onboarding.jsx');
const S = () => g.useGame.getState();
const P = () => S().profile;
const row = (label, v) => console.log(label.padEnd(50), typeof v === 'string' ? v : JSON.stringify(v));
let bad = 0;
const check = (label, ok, v) => { if (!ok) bad++; console.log((ok ? '  ✓ ' : '  ✗ ') + label.padEnd(46), v === undefined ? '' : typeof v === 'string' ? v : JSON.stringify(v)); };

console.log('── ① 새 학생: 첫 아침 미션 (20문제 가운데 15개 맞힘) ──');
S().login('s01');
check('처음 레벨 1, 오늘의 도전 3개', E.levelOf(P()) === 1 && P().growth.quest.list.length === 3, P().growth.quest.list.map((q) => q.kind));
let combo = 0, total = 0;
for (let i = 0; i < 20; i++) {
  const ok = i % 4 !== 3; combo = ok ? combo + 1 : 0;
  const r = S().gainXp({ type: 'answer', mode: 'daily', ok, level: [1, 2, 3][i % 3], subject: ['math', 'english', 'korean', 'social', 'science'][i % 5], combo });
  total += r.xp;
}
const rew = S().completeMission({ correct: 15, total: 20, subjects: { math: [3, 4] }, fixed: 0 });
const rm = S().gainXp({ type: 'mission', correct: 15, total: 20, streak: rew.streak, week5: false });
total += rm.xp;
row('문제로 받은 포인트 + 미션 끝', [total - rm.xp, rm.parts]);
const info = E.levelInfo(P().growth.xp);
check('받은 만큼 누적됨', P().growth.xp === total, [P().growth.xp, `Lv.${info.level}`, info.title.name]);
check('첫날에 레벨이 오름 (2 이상)', info.level >= 2);
check('미션 도전 해냄', P().growth.quest.list.find((q) => q.kind === 'mission')?.done === true);
const sd0 = P().stardust;
const pend = E.pendingLevels(P().growth);
const cl = S().claimLevels();
check('레벨 보상 별가루를 받음 (earn 기록으로)', cl.gain === pend.stardust && P().stardust === sd0 + cl.gain, [pend.levels, `✦${cl.gain}`, 'earn', P().earn.amount]);
check('한 번 더 받을 수는 없음', S().claimLevels() === null);
check('네잎클로버 핀(Lv.3)', S().wearPart('hat', 'cloverPin') === (info.level >= 3), [`Lv.${info.level}`, P().planet.character.hat]);
check('조종사 고글(Lv.20)는 아직 못 씀', S().wearPart('hat', 'pilotGoggles') === false);
check('깊은 우주 별 색(Lv.30)은 아직 못 고름', S().setTint('deepSpace') === false);
check('레벨 꾸미기는 ownedParts 에 적지 않음', P().ownedParts.length === 0);

console.log('── ② 상한: 같은 날 연습 300문제 ──');
const before = P().growth.xp;
for (let i = 0; i < 300; i++) S().gainXp({ type: 'answer', mode: 'practice', ok: true, level: 2, subject: 'math', combo: i + 1 });
const gained = P().growth.xp - before;
check(`연습으로는 하루 ${D.CAPS.extra}까지 (+배지·도전 보너스)`, P().growth.dayExtra === D.CAPS.extra, [`연습 몫 ${P().growth.dayExtra}`, `늘어난 양 ${gained}`, `오늘 ${P().growth.dayXp}/${D.CAPS.day}`]);
for (let i = 0; i < 100; i++) S().gainXp({ type: 'answer', mode: 'daily', ok: true, level: 3, subject: 'math', combo: 1 });
check('아침 미션 값은 하루 24문제까지', P().growth.dayDaily === D.CAPS.dailyAnswers, [`친 문제 ${P().growth.dayDaily}`, `오늘 ${P().growth.dayXp}`]);
check('하루 상한을 넘지 않음', P().growth.dayXp <= D.CAPS.day, P().growth.dayXp);
for (let i = 0; i < 9; i++) S().gainXp({ type: 'honest', subject: 'math' });
check(`'헷갈렸어요'는 하루 ${D.CAPS.honest}번까지`, P().growth.dayHonest === D.CAPS.honest && P().growth.c.hon === D.CAPS.honest);

console.log('── ③ 다음 날: 오답 정복·다시 보기 ──');
at('2027-01-12T09:00:00');
S().touchGrowth();
check('날이 바뀌면 오늘의 도전이 새로', P().growth.quest.day === E.kstDay(), P().growth.quest.list.map((q) => `${q.kind}:${q.goal}`));
const x0 = P().growth.xp;
const r1 = S().gainXp({ type: 'answer', mode: 'note', ok: true, level: 2, subject: 'math', fixed: true, noteSource: 'daily' });
const r2 = S().gainXp({ type: 'answer', mode: 'note', ok: true, level: 2, subject: 'math', fixed: true, noteSource: 'practice' });
const r3 = S().gainXp({ type: 'answer', mode: 'queue', ok: true, level: 2, subject: 'english', graduated: true });
check('미션 오답 정복 > 연습 오답 정복', r1.parts.fix === D.XP.noteFix && r2.parts.fix === D.XP.noteFixPractice, [r1.parts, r2.parts]);
check('다시 볼 문제 졸업 보너스', r3.parts.graduate === D.XP.graduate && P().growth.c.grad === 1, r3.parts);
check('오늘 받은 양은 새로 셈', P().growth.dayXp === P().growth.xp - x0 - ((r1.parts.badge ?? 0) + (r2.parts.badge ?? 0) + (r3.parts.badge ?? 0) + (r1.parts.quest ?? 0) + (r2.parts.quest ?? 0) + (r3.parts.quest ?? 0)), [P().growth.dayXp]);

console.log('── ④ 예전부터 쓰던 학생: 기록으로 처음 레벨 ──');
const old = ps.newProfile('s02');
old.history = {}; old.streak = 7; old.stardust = 200;
let d = new RealDate('2026-09-01T09:00:00'); let days = 0;
while (days < 70) { if (d.getDay() % 6) { const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (days % 9 !== 8) old.history[key] = { correct: 15 + (days % 5), total: 20, subjects: { math: [5, 6], english: [4, 5], korean: [2, 3], social: [2, 3], science: [2 + (days % 2), 3] } }; days++; } d.setDate(d.getDate() + 1); }
old.wrongNotes = Array.from({ length: 30 }, (_, i) => ({ q: { prompt: `p${i}`, kind: 'ox', subject: 'math' }, cleared: i < 22, clearedAt: '2026-12-01', source: 'daily' }));
old.gifts = ['a', 'b'];
old.onboarded = true; old.newsSeen = 5;
ps.saveProfile(old);
S().logout(); S().login('s02');
const og = P().growth; const oi = E.levelInfo(og.xp);
row('미션 한 날 / 누적 포인트 / 레벨 / 칭호', [og.c.mis, og.xp, `Lv.${oi.level}`, oi.title.name]);
check('기록으로 레벨을 받음, 축하는 밀리지 않음', oi.level > 10 && og.seen === oi.level && E.pendingLevels(og).levels.length === 0);
check('배지도 채워져 있음', Object.keys(og.badges).length >= 5, og.badges);
check('과목 레벨', E.subjectLevel(og.sub.math).level > E.subjectLevel(og.sub.korean).level, Object.fromEntries(Object.entries(og.sub).map(([k, v]) => [k, E.subjectLevel(v).level])));
check('별지기 망토(Lv.12)는 바로 입을 수 있음', S().wearPart('cape', 'keeper') === true);
row('새 소식 첫 장', ob.newsSteps(5, og)[0].body.slice(60, 150));
check('새 소식 3장 (5판까지 본 학생)', ob.newsSteps(5, og).length === 3, ob.newsSteps(5, og).map((s) => s.title));

console.log('── ⑤ 선생님이 레벨을 끄면 ──');
cs.setSettings({ levelOpen: false });
const xb = P().growth.xp;
check('포인트를 받지 않음', S().gainXp({ type: 'answer', mode: 'daily', ok: true, level: 1, subject: 'math' }) === null && P().growth.xp === xb);
check('레벨 꾸미기를 가진 것으로 치지 않음', S().ownsPart('cape', 'keeper') === false);
check('새 소식에 레벨 안내가 없음', ob.newsSteps(5, og).length === 0);
cs.setSettings({ levelOpen: true });
check('다시 켜면 기록 그대로', E.levelOf(P()) === oi.level && S().ownsPart('cape', 'keeper') === true);

console.log('── ⑥ 그 밖에 ──');
row('레벨 보상 꾸미기', R.LEVEL_UNLOCKS.map((u) => `Lv.${u.level} ${u.name}`).join(' · '));
row('레벨마다 필요한 양 (1→2, 10→11, 30→31, 49→50)', [1, 10, 30, 49].map((l) => D.xpToNext(l)));
check('망가진 기록도 읽음', E.levelInfo(E.normalizeGrowth({ xp: 'abc', c: null, log: 3 }).xp).level === 1);
check('최고 레벨을 넘지 않음', E.levelInfo(9e9).level === D.MAX_LEVEL && E.levelInfo(9e9).max);
console.log(`\n어긋난 것: ${bad}`);
await server.close();
process.exit(bad ? 1 : 0);
