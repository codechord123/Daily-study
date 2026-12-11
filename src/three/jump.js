// 점프: 화면의 🦘 버튼이나 스페이스 키가 요청하면, 별 위 내 캐릭터(PlanetScene 의 Player)가 다음 프레임에 뛰어오른다.
// 뛴 순간은 presence 의 jumpAt 으로 친구들에게도 알려, 친구 화면에서도 같은 모양으로 뛴다.
// 술래잡기 규칙(잡기·잡히기)에는 영향이 없다: 뛰는 동안에도 땅 위 자리로 잡기를 따진다.

export const JUMP_TIME = 0.6; // 한 번 뛰는 데 걸리는 시간(초)
export const JUMP_HEIGHT = 0.6; // 가장 높이 뜨는 높이 (별 반지름 단위가 아닌 캐릭터 기준 길이)

// 버튼·키가 넣는 요청 (Player 가 읽어서 처리한다)
export const jumpInput = { req: 0 };

export function requestJump() {
  jumpInput.req = performance.now();
}

/** 뛴 지 age초일 때의 높이 (포물선: 빠르게 올라가 천천히 멈췄다 내려온다) */
export function jumpHeight(age) {
  if (!(age >= 0) || age >= JUMP_TIME) return 0;
  const u = age / JUMP_TIME;
  return 4 * JUMP_HEIGHT * u * (1 - u);
}

/** 뛰는 동안 땅에 남은 그림자 크기 (높이 뜰수록 작게) */
export function shadowScale(h, base) {
  return base * (1 - 0.4 * Math.min(1, h / JUMP_HEIGHT));
}
