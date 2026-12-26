// 🌱 성장 엔진: 배움 포인트 → 레벨·칭호, 과목별 레벨, 배지, 오늘의 도전.
// 화면·저장과 떨어진 순수 계산 (store/useGame.js 가 profile.growth 를 넘겨 부른다). 숫자는 data/growth.js
//
// profile.growth = {
//   v, xp(누적, 줄지 않음), seen(축하를 본 레벨),
//   day(한국 날짜 번호), dayXp, dayExtra(연습 몫), dayDaily(아침 미션 값으로 친 문제 수), dayHonest,
//   sub{과목: 포인트}, week{ k(그 주 월요일 날짜 번호), xp }, log[[날짜 번호, 포인트] … 최근 28일],
//   c{ ans, ok, mis, perf, strk, fix, grad, combo, prac, quest, prince, hon }(배지를 세는 값),
//   badges{ 배지: 받은 단계 수 }, quest{ day, list[{ kind, goal, n, xp, done, subject }], bonus }
// }
import { MAX_LEVEL, xpToNext, XP, STREAK_MAX, CAPS, levelStardust, TITLES, SUBJECT_MAX_LEVEL, subjectXpToNext, GROWTH_SUBJECTS, TIERS, BADGES, QUESTS, QUEST_BONUS } from '../data/growth';

export const GROWTH_VER = 1;
const LOG_DAYS = 28;

/** 한국 날짜 번호 (보안 규칙·learnStore 와 같은 계산) */
export const kstDay = (t = Date.now()) => Math.floor((t + 9 * 3600e3) / 864e5);
/** 그 주 월요일의 날짜 번호 (1970-01-01 은 목요일) */
export const weekOf = (day = kstDay()) => day - ((day + 3) % 7);
/** 'YYYY-MM-DD' → 날짜 번호 */
export const dayOfKey = (key) => Math.round(Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10)) / 864e5);

// ───────── 레벨 ─────────
const LEVEL_XP = [0, 0]; // LEVEL_XP[L]: 레벨 L 이 되는 누적 포인트
for (let L = 1; L < MAX_LEVEL; L++) LEVEL_XP[L + 1] = LEVEL_XP[L] + xpToNext(L);
export const levelStart = (L) => LEVEL_XP[Math.min(Math.max(Math.floor(L), 1), MAX_LEVEL)];

export const titleOf = (level) => [...TITLES].reverse().find((t) => level >= t.from) ?? TITLES[0];
export const nextTitle = (level) => TITLES.find((t) => t.from > level) ?? null;

/** 누적 포인트 → { level, into(이 레벨에서 모은 양), need(다음 레벨까지 전체), left, pct, max, title } */
export function levelInfo(xp = 0) {
  let level = 1;
  while (level < MAX_LEVEL && xp >= LEVEL_XP[level + 1]) level++;
  const max = level >= MAX_LEVEL;
  const into = xp - LEVEL_XP[level];
  const need = max ? 0 : xpToNext(level);
  return { level, into, need, left: max ? 0 : need - into, pct: max ? 100 : Math.floor((into / need) * 100), max, title: titleOf(level) };
}
/** 프로필(또는 growth)의 레벨. 기록이 없으면 1 */
export const levelOf = (x) => levelInfo(x?.growth?.xp ?? x?.xp ?? 0).level;

const SUBJ_XP = [0, 0];
for (let L = 1; L < SUBJECT_MAX_LEVEL; L++) SUBJ_XP[L + 1] = SUBJ_XP[L] + subjectXpToNext(L);
export function subjectLevel(xp = 0) {
  let level = 1;
  while (level < SUBJECT_MAX_LEVEL && xp >= SUBJ_XP[level + 1]) level++;
  const max = level >= SUBJECT_MAX_LEVEL;
  const into = xp - SUBJ_XP[level];
  const need = max ? 0 : subjectXpToNext(level);
  return { level, into, need, pct: max ? 100 : Math.floor((into / need) * 100), max };
}

// ───────── 기록 틀 ─────────
const COUNTERS = ['ans', 'ok', 'mis', 'perf', 'strk', 'fix', 'grad', 'combo', 'prac', 'quest', 'prince', 'hon'];
export function emptyGrowth() {
  return { v: GROWTH_VER, xp: 0, seen: 1, day: 0, dayXp: 0, dayExtra: 0, dayDaily: 0, dayHonest: 0, sub: {}, week: { k: 0, xp: 0 }, log: [], c: Object.fromEntries(COUNTERS.map((k) => [k, 0])), badges: {}, quest: null };
}
/** 저장된 값의 빈칸을 채운다 (예전 판·손상된 값에도 계산이 멈추지 않게) */
export function normalizeGrowth(g) {
  const e = emptyGrowth();
  if (!g || typeof g !== 'object') return e;
  const n = { ...e, ...g, sub: { ...(g.sub ?? {}) }, week: { ...e.week, ...(g.week ?? {}) }, log: Array.isArray(g.log) ? g.log.slice(-LOG_DAYS) : [], c: { ...e.c, ...(g.c ?? {}) }, badges: { ...(g.badges ?? {}) } };
  n.xp = Math.max(0, Math.floor(Number(n.xp) || 0));
  n.seen = Math.max(1, Math.floor(Number(n.seen) || 1));
  return n;
}

// 날짜가 바뀌면 오늘 받은 양을 비운다
function roll(g, day) {
  if (g.day === day) return;
  g.day = day;
  g.dayXp = 0;
  g.dayExtra = 0;
  g.dayDaily = 0;
  g.dayHonest = 0;
}

/**
 * 포인트를 더한다 (상한을 넘는 만큼은 버린다). 돌려주는 값: 실제로 받은 양
 *  extra: 연습 몫(하루 CAPS.extra 까지) · free: 상한과 상관없음(배지·오늘의 도전 보너스)
 */
function grant(g, res, key, amount, { extra = false, free = false, subject } = {}) {
  let a = Math.max(0, Math.round(amount));
  if (!a) return 0;
  if (!free) {
    if (extra) a = Math.min(a, CAPS.extra - g.dayExtra);
    a = Math.max(0, Math.min(a, CAPS.day - g.dayXp));
    if (a < Math.round(amount)) res.capped = true;
    if (!a) return 0;
    g.dayXp += a;
    if (extra) g.dayExtra += a;
  }
  g.xp += a;
  if (subject && GROWTH_SUBJECTS.includes(subject)) g.sub[subject] = (g.sub[subject] ?? 0) + a;
  const wk = weekOf(g.day);
  if (g.week.k !== wk) g.week = { k: wk, xp: 0 };
  g.week.xp += a;
  const last = g.log[g.log.length - 1];
  if (last && last[0] === g.day) last[1] += a;
  else {
    g.log.push([g.day, a]);
    if (g.log.length > LOG_DAYS) g.log.splice(0, g.log.length - LOG_DAYS);
  }
  res.xp += a;
  res.parts[key] = (res.parts[key] ?? 0) + a;
  return a;
}

// ───────── 배지 ─────────
function badgeStat(g, stat) {
  if (stat === 'level') return levelInfo(g.xp).level;
  if (stat.startsWith('sub:')) return subjectLevel(g.sub[stat.slice(4)] ?? 0).level;
  return g.c[stat] ?? 0;
}
/** 배지마다 지금 단계와 다음 목표 (화면용) */
export function badgeProgress(growth) {
  const g = normalizeGrowth(growth);
  return BADGES.map((b) => {
    const value = badgeStat(g, b.stat);
    const tier = g.badges[b.id] ?? 0;
    const goal = b.goals[Math.min(tier, b.goals.length - 1)];
    const prev = tier ? b.goals[tier - 1] : 0;
    const done = tier >= b.goals.length;
    return { ...b, value, tier, goal, done, pct: done ? 100 : Math.max(0, Math.min(100, Math.floor(((value - prev) / (goal - prev)) * 100))), tierInfo: tier ? TIERS[tier - 1] : null, nextTier: done ? null : TIERS[tier] };
  });
}
// 새로 채운 배지 단계를 적고 보너스 포인트를 준다 (보너스로 레벨·과목 레벨이 올라 또 채워질 수 있어 되풀이)
function settleBadges(g, res, { silent = false } = {}) {
  for (let pass = 0; pass < 4; pass++) {
    let any = false;
    for (const b of BADGES) {
      const value = badgeStat(g, b.stat);
      let tier = g.badges[b.id] ?? 0;
      while (tier < b.goals.length && value >= b.goals[tier]) {
        tier += 1;
        g.badges[b.id] = tier;
        any = true;
        grant(g, res, 'badge', TIERS[tier - 1].xp, { free: true });
        if (!silent) res.badges.push({ id: b.id, tier });
      }
    }
    if (!any) break;
  }
}

// ───────── 오늘의 도전 ─────────
const hashNum = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};
const quest = (kind, goal, extra) => ({ kind, goal, n: 0, xp: QUESTS[kind].perGoal ? QUESTS[kind].xp * goal : QUESTS[kind].xp, done: false, ...extra });

/**
 * 오늘의 도전 3개를 만든다 (그날 처음 한 번). 학생의 지금 상태에 맞춘다:
 *  ① 오늘의 미션 ② 남은 오답 → 다시 볼 문제 → 연습 순으로 하나 ③ 날마다 바뀌는 하나
 * ctx: { sid, openNotes, dueReviews, weak(약한 과목), missionDone }
 */
export function makeQuests(day, ctx = {}) {
  const list = [];
  if (!ctx.missionDone) list.push(quest('mission', 1));
  if (ctx.openNotes > 0) list.push(quest('notes', Math.min(3, ctx.openNotes)));
  else if (ctx.dueReviews > 0) list.push(quest('queue', Math.min(3, ctx.dueReviews)));
  else list.push(quest('practice', 10));
  const pool = [quest('combo', 5), ...(ctx.weak ? [quest('subject', 5, { subject: ctx.weak })] : []), quest('practice', 10), ...(ctx.dueReviews > 0 ? [quest('queue', Math.min(3, ctx.dueReviews))] : [])].filter(
    (q) => !list.some((x) => x.kind === q.kind),
  );
  let i = hashNum(`${ctx.sid ?? ''}:${day}`);
  while (list.length < 3 && pool.length) list.push(pool.splice(i++ % pool.length, 1)[0]);
  return { day, list, bonus: false };
}
/** 오늘의 도전이 없거나 어제 것이면 새로 만든다. 바꿨으면 true */
export function ensureQuests(g, ctx = {}, day = kstDay()) {
  if (g.quest?.day === day && Array.isArray(g.quest.list)) return false;
  g.quest = makeQuests(day, ctx);
  return true;
}
// 한 일을 도전에 반영한다
function progressQuests(g, res, ev) {
  const qs = g.quest;
  if (!qs || qs.day !== g.day) return;
  for (const q of qs.list) {
    if (q.done) continue;
    let n = q.n;
    if (q.kind === 'mission') n += ev.type === 'mission' ? 1 : 0;
    else if (ev.type !== 'answer') continue;
    else if (q.kind === 'notes') n += ev.ok && ev.fixed ? 1 : 0;
    else if (q.kind === 'queue') n += ev.ok && (ev.mode === 'queue' || ev.review) ? 1 : 0;
    else if (q.kind === 'practice') n += ev.mode === 'practice' ? 1 : 0;
    else if (q.kind === 'combo') n = Math.max(n, ev.ok ? (ev.combo ?? 0) : 0);
    else if (q.kind === 'subject') n += ev.ok && ev.mode === 'practice' && ev.subject === q.subject ? 1 : 0;
    if (n === q.n) continue;
    q.n = Math.min(n, q.goal);
    if (q.n >= q.goal) {
      q.done = true;
      g.c.quest += 1;
      grant(g, res, 'quest', q.xp, { free: true });
      res.quests.push({ ...q });
    }
  }
  if (!qs.bonus && qs.list.length && qs.list.every((q) => q.done)) {
    qs.bonus = true;
    grant(g, res, 'questBonus', QUEST_BONUS.xp, { free: true });
    res.questBonus = true;
  }
}

// ───────── 포인트 주기 ─────────
/**
 * 한 가지 일(ev)에 배움 포인트를 준다. growth 를 직접 바꾸고 결과를 돌려준다.
 *
 * ev.type
 *  'answer'  { mode: 'daily'|'practice'|'note'|'queue'|'prince', ok, level, subject, review(다시 보기로 나온 문제),
 *              graduated(3번째 맞혀 졸업), combo(이 문제까지 이어 맞힌 수), fixed(오답 노트에서 지워짐), noteSource('daily'|'practice') }
 *  'honest'  { subject }           '사실 헷갈렸어요'
 *  'mission' { correct, total, streak, week5 }
 *  'prince'  {}
 *
 * 결과: { xp(받은 양), parts{이유: 양}, before, after(레벨), levelUps[새 레벨…], badges[{id, tier}], quests[해낸 도전], questBonus, capped }
 */
export function award(g, ev, day = kstDay()) {
  const res = { xp: 0, parts: {}, before: levelInfo(g.xp).level, after: 0, levelUps: [], badges: [], quests: [], questBonus: false, capped: false };
  roll(g, day);
  const c = g.c;
  if (ev.type === 'answer') {
    const { ok, subject } = ev;
    // 아침 미션 값은 하루에 미션 한 번 분량까지만. 넘으면 연습으로 친다
    let mode = ev.mode;
    if (mode === 'daily') {
      if (g.dayDaily >= CAPS.dailyAnswers) mode = 'practice';
      else g.dayDaily += 1;
    }
    c.ans += 1;
    if (ok) c.ok += 1;
    if (ok && ev.combo > c.combo) c.combo = ev.combo;
    if (ev.graduated) c.grad += 1;
    if (ok && ev.fixed) c.fix += 1;
    if (mode === 'daily' || mode === 'prince') {
      if (ok) {
        grant(g, res, 'correct', mode === 'prince' ? XP.princeCorrect : (XP.correct[ev.level] ?? XP.correct[1]), { subject });
        if (ev.review) grant(g, res, 'review', XP.reviewBonus, { subject });
        if (mode === 'daily' && ev.combo > 0 && ev.combo % 5 === 0) grant(g, res, 'combo', XP.combo);
      } else grant(g, res, 'tried', XP.tried, { subject });
    } else if (mode === 'note') {
      if (ok && ev.fixed) {
        const fromDaily = ev.noteSource === 'daily';
        grant(g, res, 'fix', fromDaily ? XP.noteFix : XP.noteFixPractice, { subject, extra: !fromDaily });
      } else if (ok) grant(g, res, 'practice', XP.practice, { subject, extra: true });
      else grant(g, res, 'tried', XP.noteTry, { subject, extra: true });
    } else if (mode === 'queue') {
      if (ok) grant(g, res, 'review', XP.queueFix, { subject });
      else grant(g, res, 'tried', XP.queueTry, { subject, extra: true });
    } else {
      c.prac += 1;
      grant(g, res, ok ? 'practice' : 'tried', ok ? XP.practice : XP.practiceTry, { subject, extra: true });
    }
    if (ev.graduated) grant(g, res, 'graduate', XP.graduate, { subject });
  } else if (ev.type === 'honest') {
    if (g.dayHonest < CAPS.honest) {
      g.dayHonest += 1;
      c.hon += 1;
      grant(g, res, 'honest', XP.honest, { subject: ev.subject });
    }
  } else if (ev.type === 'mission') {
    c.mis += 1;
    if (ev.total > 0 && ev.correct === ev.total) c.perf += 1;
    if ((ev.streak ?? 0) > c.strk) c.strk = ev.streak;
    grant(g, res, 'missionDone', XP.missionDone);
    if (ev.total > 0 && ev.correct === ev.total) grant(g, res, 'perfect', XP.perfect);
    grant(g, res, 'streak', XP.streakPerDay * Math.min(ev.streak ?? 0, STREAK_MAX));
    if (ev.week5) grant(g, res, 'week5', XP.week5);
  } else if (ev.type === 'prince') {
    c.prince += 1;
    grant(g, res, 'prince', XP.prince);
  }
  progressQuests(g, res, ev);
  settleBadges(g, res);
  res.after = levelInfo(g.xp).level;
  for (let L = res.before + 1; L <= res.after; L++) res.levelUps.push(L);
  return res;
}

/** 축하를 아직 안 본 레벨들과 그 보상 (별가루) */
export function pendingLevels(growth) {
  const g = normalizeGrowth(growth);
  const level = levelInfo(g.xp).level;
  const levels = [];
  for (let L = g.seen + 1; L <= level; L++) levels.push(L);
  return { level, levels, stardust: levels.reduce((s, L) => s + levelStardust(L), 0), title: levels.map((L) => TITLES.find((t) => t.from === L)).filter(Boolean).pop() ?? null };
}

// ───────── 예전 기록에서 처음 레벨 ─────────
// 직전 등교일(주말 건너뜀)의 날짜 번호
const prevSchoolDay = (day) => {
  let d = day - 1;
  while ((d + 3) % 7 >= 5) d -= 1; // 토(5)·일(6)
  return d;
};
/**
 * 레벨이 생기기 전부터 공부해 온 학생: 남아 있는 기록(출석 달력 120일·정복한 오답·어린 왕자 선물)으로
 * 그동안의 배움 포인트를 어림해 준다. 지금 규칙과 같은 값으로 셈하되, 남지 않은 것(연습·이어 맞히기)은 치지 않는다.
 */
export function backfillGrowth(profile, today = kstDay()) {
  const g = emptyGrowth();
  const res = { xp: 0, parts: {}, badges: [], capped: false };
  const history = profile?.history ?? {};
  const wk = weekOf(today);
  let run = 0;
  let prev = null;
  for (const key of Object.keys(history).sort()) {
    const h = history[key];
    if (!h || !(h.total > 0)) continue;
    const day = dayOfKey(key);
    run = prev !== null && prevSchoolDay(day) <= prev ? run + 1 : 1;
    prev = day;
    const wrong = Math.max(0, h.total - h.correct);
    const perfect = wrong === 0;
    let xp = XP.missionDone + (perfect ? XP.perfect : 0) + XP.streakPerDay * Math.min(run, STREAK_MAX);
    let fromSubjects = 0;
    for (const [s, pair] of Object.entries(h.subjects ?? {})) {
      const [a = 0, b = 0] = pair ?? [];
      const sx = a * XP.correct[1] + Math.max(0, b - a) * XP.tried;
      if (GROWTH_SUBJECTS.includes(s)) g.sub[s] = (g.sub[s] ?? 0) + sx;
      fromSubjects += sx;
    }
    xp += fromSubjects || h.correct * XP.correct[1] + wrong * XP.tried;
    g.xp += xp;
    g.c.ans += h.total;
    g.c.ok += h.correct;
    g.c.mis += 1;
    if (perfect) g.c.perf += 1;
    if (run > g.c.strk) g.c.strk = run;
    g.log.push([day, xp]);
    if (day >= wk) g.week = { k: wk, xp: (g.week.k === wk ? g.week.xp : 0) + xp };
  }
  g.log = g.log.slice(-LOG_DAYS);
  g.c.strk = Math.max(g.c.strk, profile?.streak ?? 0);
  const fixed = (profile?.wrongNotes ?? []).filter((n) => n.cleared).length;
  g.c.fix = fixed;
  g.xp += fixed * XP.noteFix;
  const gifts = (profile?.gifts ?? []).length;
  g.c.prince = gifts;
  g.xp += gifts * XP.prince;
  g.day = today;
  settleBadges(g, res, { silent: true });
  g.seen = levelInfo(g.xp).level; // 지나온 레벨은 축하 없이 (보상 꾸미기는 레벨만으로 열린다)
  g.back = g.xp > 0; // 예전 기록으로 시작했다는 표시 (처음 안내에 쓴다)
  return g;
}

// 아직 레벨 기록이 없는 프로필(업데이트 뒤 한 번도 들어오지 않은 친구)은 남은 기록으로 어림해 보여 준다
const viewCache = new Map();
/** 프로필의 성장 기록 (화면에 보여 줄 때). 저장하지 않는다 */
export function growthView(profile) {
  if (!profile) return emptyGrowth();
  if (profile.growth) return normalizeGrowth(profile.growth);
  const key = `${profile.sid}:${profile.updatedAt ?? 0}`;
  if (!viewCache.has(key)) {
    if (viewCache.size > 80) viewCache.clear();
    viewCache.set(key, backfillGrowth(profile));
  }
  return viewCache.get(key);
}

// ───────── 화면용 ─────────
/** 포인트를 받은 이유의 이름 (결과 화면) */
export const PART_LABEL = {
  correct: '맞힌 문제',
  tried: '끝까지 풀어 본 문제',
  review: '다시 맞힌 예전 문제',
  graduate: '🔁 세 번 이어 맞혀 졸업',
  combo: '⚡ 이어 맞히기',
  missionDone: '미션 끝까지',
  perfect: '💯 모두 정답',
  streak: '🔥 연속 출석',
  week5: '📅 이번 주 5일 개근',
  fix: '📕 오답 정복',
  practice: '✏️ 연습',
  honest: '🤔 솔직하게 표시',
  prince: '🌹 어린 왕자의 부탁',
  quest: '🎯 오늘의 도전',
  questBonus: '🎯 도전 모두 해냄',
  badge: '🏅 배지',
};
export const PART_ORDER = Object.keys(PART_LABEL);
/** 오늘 더 받을 수 있는 양 */
export function todayRoom(growth, day = kstDay()) {
  const g = normalizeGrowth(growth);
  const same = g.day === day;
  return { xp: same ? g.dayXp : 0, cap: CAPS.day, extra: same ? g.dayExtra : 0, extraCap: CAPS.extra };
}
/** 최근 n일의 날짜별 포인트 (없는 날은 0). 오늘이 맨 뒤 */
export function recentLog(growth, n = 14, day = kstDay()) {
  const g = normalizeGrowth(growth);
  const map = new Map(g.log);
  return Array.from({ length: n }, (_, i) => {
    const d = day - (n - 1 - i);
    return { day: d, xp: map.get(d) ?? 0, dow: (d + 3) % 7 };
  });
}
/** 이번 주에 받은 양 */
export const weekXp = (growth, day = kstDay()) => (growth?.week?.k === weekOf(day) ? (growth.week.xp ?? 0) : 0);
export { levelStardust, QUEST_BONUS };
