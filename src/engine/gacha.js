// ⭐ 별 뽑기: 별가루로 뽑는 한정 별 꾸미기(색·무늬·고리·위성·빛 무리·주변 효과), 한정 캐릭터 꾸미기(종족·펫·머리 장식·망토)와 한정 소품.
//  - 실제 돈과는 아무 관계가 없다. 별가루(공부해서 받는 것)만 쓴다. 확률은 화면에 그대로 보여 준다
//  - 이미 가진 별 꾸미기·캐릭터 꾸미기는 다시 나오지 않는다 (소품은 여러 개 놓을 수 있어 다시 나올 수 있다)
//  - PITY 번 안에 전설이 한 번은 나온다
//  - 뽑기 값은 '무료 꾸미기' 설정과 상관없이 늘 든다. 보안 규칙(firestore.rules)은 '별가루가 줄 때만
//    ownedParts 가 늘 수 있다'고 보므로, 한 번 뽑을 때마다 별가루가 반드시 줄어야 한다
import { ITEMS, ITEM_BY_ID } from '../data/items';
import { PLANET_DECO, PLANET_TINTS } from '../theme/tokens';
import { OPTION_SLOTS } from '../data/character';

export const GACHA_COST = 50; // 한 번 뽑는 값(별가루)
export const GACHA_DAILY = 3; // 하루에 뽑을 수 있는 횟수
export const GACHA_PITY = 10; // 이 횟수 안에 전설 한 번 보장

export const RARITY = {
  common: { label: '보통', p: 0.55, color: '#9fd8ff' },
  rare: { label: '희귀', p: 0.35, color: '#c79bff' },
  epic: { label: '전설', p: 0.1, color: '#ffd76a' },
};
const TIERS = ['common', 'rare', 'epic'];

const DECO_LABEL = { pattern: '무늬', ambient: '주변 효과', ring: '고리', moon: '위성', aura: '빛 무리', tint: '별 색' };

/** 뽑기에서 나오는 것 모두 (도감 순서: 전설 → 희귀 → 보통) */
export const GACHA_POOL = [
  // 별 색
  ...PLANET_TINTS.filter((t) => t.gacha).map((t) => ({ kind: 'tint', slot: 'tint', id: t.id, name: t.name, rarity: t.gacha, key: `planet:tint:${t.id}` })),
  // 별 꾸미기
  ...Object.entries(PLANET_DECO).flatMap(([slot, list]) =>
    list.filter((x) => x.gacha).map((x) => ({ kind: 'deco', slot, id: x.id, name: x.name, rarity: x.gacha, key: `planet:${slot}:${x.id}` })),
  ),
  // 캐릭터 꾸미기 (data/character.js 에서 gacha 표시가 붙은 것). 받은 것은 ownedParts 에 '칸:이름'
  ...Object.entries(OPTION_SLOTS).flatMap(([slot, def]) =>
    def.options.filter((x) => x.gacha).map((x) => ({ kind: 'char', slot, id: x.id, name: x.name, rarity: x.gacha, key: `${slot}:${x.id}` })),
  ),
  // 한정 소품
  ...[
    ['unicorn', 'epic'],
    ['moonRabbit', 'rare'],
    ['treasure', 'rare'],
    ['starTree', 'rare'],
  ].map(([id, rarity]) => ({ kind: 'item', id, name: ITEM_BY_ID[id].name, rarity, key: `item:${id}` })),
].sort((a, b) => TIERS.indexOf(b.rarity) - TIERS.indexOf(a.rarity));

export const slotLabel = (r) => (r.kind === 'item' ? '소품' : r.kind === 'char' ? OPTION_SLOTS[r.slot].label : DECO_LABEL[r.slot]);

// '보통'에서 함께 나오는 상점 소품: 값이 20~70인 것 중 하나 (한정·철 소품은 빼고)
const SHOP_BONUS = ITEMS.filter((it) => !it.limited && it.category !== 'winter' && it.price >= 20 && it.price <= 70);
const SHOP_WEIGHT = 2; // 보통 등급 후보에 '상점 소품'을 이만큼 넣는다

const kstDay = (t = Date.now()) => Math.floor((t + 9 * 3600e3) / 864e5);

/** 오늘 뽑은 횟수와 전설 없이 뽑은 횟수 */
export function gachaState(profile, day = kstDay()) {
  const g = profile?.gacha;
  return { day, n: g?.day === day ? (g.n ?? 0) : 0, since: g?.since ?? 0 };
}
export const gachaLeft = (profile, day) => Math.max(0, GACHA_DAILY - gachaState(profile, day).n);

/** 이 학생이 가진 뽑기 보상인지 (소품은 한 번이라도 받았으면) */
export function ownsReward(profile, r) {
  if (r.kind === 'item') return !!profile?.gachaGot?.includes(r.id);
  return !!profile?.ownedParts?.includes(r.key);
}

/** 지금 뽑을 수 없는 까닭 (null 이면 뽑을 수 있다) */
export function gachaBlock(profile, day) {
  if (!profile) return 'profile';
  if (gachaLeft(profile, day) <= 0) return 'daily';
  if ((profile.stardust ?? 0) < GACHA_COST) return 'stardust';
  return null;
}

/**
 * 한 번 뽑기 (프로필은 바꾸지 않는다). rnd: 0 이상 1 미만의 수를 돌려주는 함수
 * 돌려주는 값: { rarity, reward } — reward 는 GACHA_POOL 의 한 칸이거나 { kind: 'item', id, bonus: true } (상점 소품)
 */
export function rollGacha(profile, rnd = Math.random, day) {
  const st = gachaState(profile, day);
  let rarity;
  if (st.since >= GACHA_PITY - 1) rarity = 'epic';
  else {
    const x = rnd();
    rarity = x < RARITY.epic.p ? 'epic' : x < RARITY.epic.p + RARITY.rare.p ? 'rare' : 'common';
  }
  // 그 등급에서 아직 없는 별 꾸미기 + 소품(다시 나올 수 있음). 보통은 상점 소품도 함께
  const cands = GACHA_POOL.filter((r) => r.rarity === rarity && (r.kind === 'item' || !ownsReward(profile, r)));
  if (rarity === 'common') for (let i = 0; i < SHOP_WEIGHT; i++) cands.push({ kind: 'item', bonus: true, rarity });
  const pick = cands[Math.floor(rnd() * cands.length)];
  if (pick.bonus) {
    const it = SHOP_BONUS[Math.floor(rnd() * SHOP_BONUS.length)];
    return { rarity, reward: { kind: 'item', id: it.id, name: it.name, rarity, bonus: true, key: `item:${it.id}` } };
  }
  return { rarity, reward: pick };
}

/** 뽑은 것을 프로필에 적는다 (별가루 빼기 · 받은 것 넣기 · 오늘 횟수). 프로필을 직접 바꾼다 */
export function applyGacha(p, { rarity, reward }, day) {
  const st = gachaState(p, day);
  p.stardust -= GACHA_COST;
  p.gacha = { day: st.day, n: st.n + 1, since: rarity === 'epic' ? 0 : st.since + 1 };
  if (reward.kind === 'item') {
    p.inventory[reward.id] = (p.inventory[reward.id] ?? 0) + 1;
    if (!reward.bonus) {
      p.gachaGot ??= [];
      if (!p.gachaGot.includes(reward.id)) p.gachaGot.push(reward.id);
    }
  } else if (!p.ownedParts.includes(reward.key)) p.ownedParts.push(reward.key);
  return p;
}
