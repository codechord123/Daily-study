// 별 술래잡기 규칙: 화면·네트워크와 상관없는 계산만 (store/useTag.js 가 쓴다)
//
// 한 판의 상태는 같은 별의 친구들이 각자 실시간 연결(presence)에 올려 둔다.
//   { g: 판 번호, n: 몇 번째 술래인지, it: 지금 술래, s: 시작 시각, e: 끝 시각, ms·c: 내 기록 }
// 술래를 바꿀 수 있는 사람은 지금 술래(잡았을 때)와 판 주인(술래가 나갔을 때)뿐이고,
// 서로 다른 소식을 받으면 모든 기기가 같은 규칙(newer)으로 같은 쪽을 고른다.

export const TAG = {
  LOBBY_MS: 8000, // 같이 할 친구를 기다리는 시간
  SOLO_READY_MS: 3000, // 로봇 친구와 할 때 시작 전 준비
  ROUND_MS: 90000, // 한 판
  FREEZE_MS: 3000, // 새 술래는 3초 동안 제자리에서 센다 (도망칠 틈 · 바로 되잡기 막기)
  TAG_DIST: 0.24, // 이만큼(라디안) 가까우면 잡힘. 별 반지름 2에서 약 0.5
  NEAR_DIST: 0.75, // 술래가 이만큼 가까우면 '가까워요!'
  WALK: 0.9, // 걷는 빠르기(라디안/초): three/PlanetScene.jsx WALK_SPEED 와 같게
  IT_SPEED: 1.25, // 술래는 조금 빠르게 (둥근 별에서는 같은 빠르기면 끝없이 도망칠 수 있다)
  RUN_SPEED: 1,
  BOT_RUN_SPEED: 0.8, // 로봇 친구는 조금 느리게 (잡을 수 있게)
  BOT_IT_SPEED: 1.1,
  BOTS: 3,
  ALONE_MS: 3000, // 친구가 모두 나가고 이만큼 지나면 판을 끝낸다
};

/** 같은 판(g)의 두 상태 중 a가 더 새 것인가: 술래가 더 많이 바뀐 쪽, 같으면 술래 번호가 앞선 쪽 */
export function newer(a, b) {
  if (!a) return false;
  if (!b) return true;
  if ((a.n ?? 0) !== (b.n ?? 0)) return (a.n ?? 0) > (b.n ?? 0);
  return (a.it ?? '') < (b.it ?? '') && !!a.it;
}

/** 판 번호: 연 시각 + 연 사람. 글자 순서가 곧 시각 순서 (동시에 둘이 열면 먼저 연 판으로 모인다) */
export const gameId = (now, sid) => `${String(Math.floor(now)).padStart(14, '0')}-${sid}`;
export const starterOf = (g) => (g ? g.slice(15) : null);

/** 판 주인: 참가자 번호 중 가장 앞 (모든 기기가 같은 사람을 고른다) */
export const hostOf = (sids) => [...sids].sort()[0];

/** 결과 순서: 술래였던 시간이 짧은 순, 같으면 많이 잡은 순 */
export function ranking(list) {
  return [...list].sort((a, b) => (a.ms ?? 0) - (b.ms ?? 0) || (b.c ?? 0) - (a.c ?? 0));
}

/** 두 단위 벡터([x,y,z] 또는 {x,y,z}) 사이 각도(라디안) */
export function arc(a, b) {
  if (!a || !b) return Infinity;
  const [ax, ay, az] = Array.isArray(a) ? a : [a.x, a.y, a.z];
  const [bx, by, bz] = Array.isArray(b) ? b : [b.x, b.y, b.z];
  const la = Math.hypot(ax, ay, az) || 1;
  const lb = Math.hypot(bx, by, bz) || 1;
  const d = (ax * bx + ay * by + az * bz) / (la * lb);
  return Math.acos(Math.max(-1, Math.min(1, d)));
}

/** 남은 시간 '1:05' */
export function clock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
