// 🌱 레벨 보상: 레벨이 오르면 열리는 것 (칭호 · 전용 꾸미기 · 별가루).
// 전용 꾸미기는 data/character.js·theme/tokens.js 에서 level 표시가 붙은 것이고, 가졌는지는 레벨만으로 정한다
// (ownedParts 에 적지 않는다 — 보안 규칙은 별가루가 줄 때만 ownedParts 가 늘 수 있다고 보기 때문)
import { OPTION_SLOTS } from '../data/character';
import { PLANET_TINTS, PLANET_DECO } from '../theme/tokens';
import { TITLES, levelStardust, MAX_LEVEL } from '../data/growth';

const DECO_LABEL = { pattern: '별 무늬', ambient: '주변 효과', ring: '고리', moon: '위성', aura: '빛 무리' };

/** 레벨로 열리는 꾸미기 모두 (레벨 순) */
export const LEVEL_UNLOCKS = [
  ...Object.entries(OPTION_SLOTS).flatMap(([slot, def]) =>
    def.options.filter((o) => o.level).map((o) => ({ level: o.level, kind: 'char', slot, id: o.id, name: o.name, label: def.label, thumb: { kind: 'char', k: `${slot}:${o.id}` } })),
  ),
  ...PLANET_TINTS.filter((t) => t.level).map((t) => ({ level: t.level, kind: 'tint', slot: 'tint', id: t.id, name: t.name, label: '별 색', tint: t })),
  ...Object.entries(PLANET_DECO).flatMap(([slot, list]) =>
    list.filter((x) => x.level).map((x) => ({ level: x.level, kind: 'deco', slot, id: x.id, name: x.name, label: DECO_LABEL[slot] ?? '별 꾸미기', thumb: { kind: 'deco', k: `${slot}:${x.id}` } })),
  ),
].sort((a, b) => a.level - b.level);

/** from 보다 높고 to 이하인 레벨에서 열리는 꾸미기 */
export const unlocksBetween = (from, to) => LEVEL_UNLOCKS.filter((u) => u.level > from && u.level <= to);

/** 레벨 L 이 되면 받는 것: { level, stardust, title(새 칭호), unlocks } */
export function rewardAt(L) {
  return { level: L, stardust: levelStardust(L), title: TITLES.find((t) => t.from === L) ?? null, unlocks: LEVEL_UNLOCKS.filter((u) => u.level === L) };
}

/** 앞으로 받을 눈에 띄는 보상 (칭호·꾸미기가 있는 레벨) n개 */
export function upcomingRewards(level, n = 4) {
  const out = [];
  for (let L = level + 1; L <= MAX_LEVEL && out.length < n; L++) {
    const r = rewardAt(L);
    if (r.title || r.unlocks.length) out.push(r);
  }
  return out;
}
/** 지금까지 연 꾸미기 수 / 전체 */
export const unlockCount = (level) => ({ got: LEVEL_UNLOCKS.filter((u) => u.level <= level).length, all: LEVEL_UNLOCKS.length });
