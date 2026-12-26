// 학급 설정 (교사가 바꿈). 지금은 이 기기에 저장, 나중에 Firestore classes/{id}.settings
import { SEMESTER } from '../data/missions/grade5s2';
import { uploadSettings, onRemote } from '../services/cloud';
import { WINTER_UNTIL } from '../data/items';

const KEY = 'ds:class-settings';
const DEFAULTS = {
  semesterStart: SEMESTER.start,
  // 선생님이 고른 단원 안에서만 무작위로 낸다 (날짜로 진도를 계산하지 않음). 처음 값은 지금 문항이 있는 단원
  override: { math: [2], english: [0, 1, 2, 3, 4], korean: [2], social: [2], science: [0] },
  travelOpen: true,
  gachaOpen: true, // ⭐ 별 뽑기 (선생님이 끌 수 있다)
  levelOpen: true, // 🌱 레벨·배움 포인트 (선생님이 끌 수 있다. 꺼도 그동안의 기록은 남는다)
  levelTags: true, // 이름표에 레벨을 보여 줄지 (끄면 친구끼리 레벨이 보이지 않는다)
  tagOpen: true, // 별 술래잡기 (오늘 미션·오답 노트·오늘 다시 볼 문제까지 모두 푼 학생만)
  teacherPin: '0000',
  blocked: [],
  classGoal: null, // { target, reward } 우리 반 주간 목표
  assigned: null,
  princeDay: null, // { date, questId } 선생님이 반 모두에게 어린 왕자를 보낸 날 // { date, ids } 선생님이 그날 아침 미션에 넣은 문제 // 선생님이 '출제에서 빼기' 한 문제 (learnStore qId)
  freeDecor: true, // 예전 스위치 (지금은 freeDecorUntil 을 본다. 새로 고침하지 않은 기기를 위해 값은 함께 적어 둔다)
  freeDecorUntil: WINTER_UNTIL, // 이 날까지(그날 포함) 꾸미기에 별가루가 들지 않는다. 다음 날부터 저절로 끝난다. null 이면 무료 아님
};
const listeners = new Set();

// 고른 단원이 비어 있으면(예전 '날짜로 자동' 설정 포함) 처음 값을 쓴다
const units = (o) => {
  const out = { ...DEFAULTS.override };
  for (const [k, v] of Object.entries(o ?? {})) if (Array.isArray(v) ? v.length : v != null) out[k] = Array.isArray(v) ? v : [v];
  return out;
};

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { ...DEFAULTS, ...raw, override: units(raw.override) };
  } catch {
    return { ...DEFAULTS };
  }
}

let current = read();

const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** 'YYYY-MM-DD' → '1월 8일' */
export const dayLabelOf = (key) => `${Number(key.slice(5, 7))}월 ${Number(key.slice(8, 10))}일`;
/** 지금 꾸미기가 무료인지: 선생님이 정한 날(freeDecorUntil)까지 */
export const freeDecorOn = (s = current) => !!s?.freeDecorUntil && dateKey() <= s.freeDecorUntil;
/** 무료 꾸미기를 켤 때 처음 넣는 끝 날: 겨울 행사 기간이면 그 끝 날, 아니면 오늘부터 7일 */
export function defaultFreeUntil() {
  const today = dateKey();
  if (today <= WINTER_UNTIL) return WINTER_UNTIL;
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return dateKey(d);
}
/** 꾸미기 값: 무료 꾸미기 기간이면 0 */
export const priceOf = (price) => (freeDecorOn() ? 0 : price);

export function getSettings() {
  return current;
}
export function setSettings(patch) {
  current = { ...current, ...patch, override: units({ ...current.override, ...(patch.override ?? {}) }) };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* noop */
  }
  uploadSettings(current);
  listeners.forEach((fn) => fn(current));
}
// 선생님이 다른 기기에서 바꾼 설정
onRemote('settings', (s) => {
  current = { ...DEFAULTS, ...s, override: units(s.override) };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* noop */
  }
  listeners.forEach((fn) => fn(current));
});
export function onSettings(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      current = read();
      listeners.forEach((fn) => fn(current));
    }
  });
}
