// 혼자 술래잡기할 때 함께 뛰는 로봇 친구 (내 기기에서만 움직인다. 친구 화면에는 보이지 않음)
import * as THREE from 'three';
import { TAG, arc } from './tagRules';

const NAMES = ['로봇 깡통이', '로봇 삐삐', '로봇 뚝딱이', '로봇 반짝이'];
const LOOKS = [
  { species: 'robot', eyes: 'dot', hat: 'helmet', coat: '#7fa9ff', accent: '#ffd76a', skin: '#e8ecf5' },
  { species: 'robot', eyes: 'sparkle', hat: 'cap', coat: '#f58f7c', accent: '#6ff3ff', skin: '#e8ecf5' },
  { species: 'robot', eyes: 'smile', hat: 'beanie', coat: '#8fd18a', accent: '#ff8fb1', skin: '#b9b3c9' },
  { species: 'robot', eyes: 'star', hat: 'sprout', coat: '#c3b2ec', accent: '#ffb84a', skin: '#e8ecf5' },
];

/** 로봇 이름·모습 (번호로 정해져 있다: bot1, bot2 …) */
export function botInfo(id) {
  const i = Math.max(0, Number(String(id).replace('bot', '')) - 1);
  return { name: NAMES[i % NAMES.length], look: LOOKS[i % LOOKS.length] };
}

const tangent = (p, v) => v.sub(p.clone().multiplyScalar(v.dot(p)));

function randomUnit() {
  const v = new THREE.Vector3();
  do v.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
  while (v.lengthSq() < 0.05 || v.lengthSq() > 1);
  return v.normalize();
}

/** 내 자리(avoid)에서 떨어진 곳에 로봇 친구를 놓는다 */
export function makeBots(count = TAG.BOTS, avoid = null) {
  return Array.from({ length: count }, (_, i) => {
    let pos = randomUnit();
    for (let k = 0; k < 20 && avoid && pos.angleTo(avoid) < 1.1; k++) pos = randomUnit();
    const facing = tangent(pos, randomUnit()).normalize();
    const id = `bot${i + 1}`;
    return { id, bot: true, ...botInfo(id), pos, facing, moving: false, turn: 0, seed: Math.random() * 10 };
  });
}

/** 표면 위에서 dir(접선) 쪽으로 step(라디안)만큼 */
export function moveOnSphere(p, dir, step) {
  const axis = new THREE.Vector3().crossVectors(p, dir);
  if (axis.lengthSq() < 1e-10) return p.clone();
  return p.clone().applyAxisAngle(axis.normalize(), step).normalize();
}

/**
 * 로봇 하나를 dt초만큼 움직인다
 * @param ctx { isIt, frozen, itPos: 술래 자리, runners: [{ id, pos }] (술래일 때 쫓을 대상), t: 흐른 시간(초) }
 */
export function stepBot(b, dt, { isIt, frozen, itPos, runners, t }) {
  const want = new THREE.Vector3();
  if (isIt) {
    if (frozen) {
      b.moving = false;
      return;
    }
    // 가장 가까운 친구를 쫓는다 (조금 흔들리며)
    let best = null;
    let bd = Infinity;
    for (const r of runners) {
      const d = arc(b.pos, r.pos);
      if (d < bd) {
        bd = d;
        best = r;
      }
    }
    if (best) tangent(b.pos, want.copy(best.pos).sub(b.pos));
  } else if (itPos && arc(b.pos, itPos) < 1.4) {
    // 술래가 가까우면 반대쪽으로 (똑바로만 달아나지 않게 좌우로 흔든다)
    tangent(b.pos, want.copy(b.pos).sub(itPos));
    if (want.lengthSq() > 1e-6) want.normalize().applyAxisAngle(b.pos, Math.sin(t * 1.3 + b.seed) * 0.6);
  }
  if (want.lengthSq() < 1e-6) {
    // 어슬렁어슬렁
    b.turn = THREE.MathUtils.clamp(b.turn + (Math.random() - 0.5) * dt * 6, -1.2, 1.2);
    want.copy(b.facing).applyAxisAngle(b.pos, b.turn * dt);
  }
  want.normalize();
  b.facing.lerp(want, 1 - Math.exp(-dt * (isIt ? 6 : 4)));
  tangent(b.pos, b.facing);
  if (b.facing.lengthSq() < 1e-6) b.facing.copy(tangent(b.pos, randomUnit()));
  b.facing.normalize();
  const speed = (isIt ? TAG.BOT_IT_SPEED : TAG.BOT_RUN_SPEED) * TAG.WALK;
  b.pos = moveOnSphere(b.pos, b.facing, speed * dt);
  b.moving = true;
}
