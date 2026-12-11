// 별 술래잡기의 3D: 술래잡기 진행(tick), 발밑 고리, 쫓을 쪽 화살표, 로봇 친구
import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import Character from './Character';
import { blobShadow } from './materials';
import { lookAlongSurface } from './sphere';
import { PLANET_RADIUS as R, NEON } from '../theme/tokens';
import { useTag, tagLive, posOf } from '../store/useTag';
import { TAG, arc } from '../engine/tagRules';
import { botInfo } from '../engine/tagBots';

const CHAR_SCALE = 1.3; // PlanetScene 과 같게
export const IT_COLOR = '#ff5a6e';

/** 이름표에 붙일 말과 모양 */
export function tagName(role, name) {
  if (!name) return name;
  return role === 'it' ? `술래 · ${name}` : name;
}

/** 발밑 고리: 술래는 빨갛게 두근두근 (세는 동안은 깜빡), 같이 하는 친구는 하늘색 */
export function TagRing({ role }) {
  const ring = useRef();
  const mat = useRef();
  useFrame(({ clock }) => {
    if (!ring.current || !mat.current) return;
    const t = clock.elapsedTime;
    const it = role === 'it';
    const counting = it && performance.now() < tagLive.frozenUntil;
    ring.current.scale.setScalar(it ? 1 + Math.sin(t * 7) * 0.08 : 1);
    mat.current.opacity = counting ? (Math.sin(t * 16) > 0 ? 0.9 : 0.25) : 0.85;
  });
  if (!role) return null;
  const it = role === 'it';
  return (
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} renderOrder={2}>
      <ringGeometry args={it ? [0.3, 0.42, 40] : [0.3, 0.35, 40]} />
      <meshBasicMaterial ref={mat} color={it ? IT_COLOR : NEON.cyan} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** 내 발 앞 화살표: 술래면 가장 가까운 친구 쪽(노랑), 도망치는 중엔 가까이 온 술래 쪽(빨강) */
function TagPointer() {
  const group = useRef();
  const mat = useRef();
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g || !mat.current) return;
    const s = useTag.getState();
    const me = tagLive.myPos;
    let target = null;
    let near = false;
    if (s.phase === 'play' && me) {
      if (s.it === s.me) {
        let bd = Infinity;
        for (const id of Object.keys(s.roles)) {
          if (id === s.me) continue;
          const p = posOf(id);
          const d = arc(me, p);
          if (d < bd) {
            bd = d;
            target = p;
          }
        }
      } else {
        target = posOf(s.it);
        near = true;
        if (arc(me, target) > TAG.NEAR_DIST) target = null; // 멀리 있으면 안 보여 준다
      }
    }
    if (!target || arc(me, target) < 0.3) {
      g.visible = false;
      return;
    }
    g.visible = true;
    g.position.copy(me).multiplyScalar(R);
    g.quaternion.copy(lookAlongSurface(me, target.clone().sub(me)));
    mat.current.color.set(near ? IT_COLOR : NEON.gold);
    mat.current.opacity = 0.65 + Math.sin(clock.elapsedTime * 8) * 0.25;
  });
  return (
    <group ref={group} visible={false}>
      <mesh position={[0, 0.05, 0.62]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.3]}>
        <coneGeometry args={[0.11, 0.24, 3]} />
        <meshBasicMaterial ref={mat} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** 로봇 친구 (혼자 할 때). 이름표(Html)를 그리는 중에 떼어 내면 React가 경고해서, 한 번 생긴 로봇은 판이 끝나도 숨기기만 한다 */
function Bot({ id, active }) {
  const group = useRef();
  const moving = useRef(false);
  const role = useTag((s) => s.roles[id]);
  const { name, look } = botInfo(id);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const b = active && tagLive.bots.find((x) => x.id === id);
    g.visible = !!b;
    if (!b) return;
    g.position.copy(b.pos).multiplyScalar(R);
    g.quaternion.slerp(lookAlongSurface(b.pos, b.facing), 1 - Math.exp(-dt * 12));
    moving.current = b.moving;
  });
  return (
    <group ref={group} visible={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} material={blobShadow()} scale={0.46} renderOrder={1}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <Character scale={CHAR_SCALE} look={look} movingRef={moving} name={tagName(role, `🤖 ${name}`)} tagClass={!active ? 'tag-gone' : role === 'it' ? 'is-it' : 'is-bot'} noPet />
      <TagRing role={active ? role : null} />
    </group>
  );
}

export default function TagLayer({ ownerId, me }) {
  const botIds = useTag((s) => s.botIds);
  const [slots, setSlots] = useState([]); // 이 별에서 한 번이라도 나온 로봇
  useEffect(() => {
    if (botIds.some((id) => !slots.includes(id))) setSlots((prev) => [...new Set([...prev, ...botIds])]);
  }, [botIds, slots]);
  useFrame((_, dt) => useTag.getState().tick(ownerId, me, Math.min(dt, 0.1)));
  // 다른 별로 가거나 별 화면을 떠나면 그만한다
  useEffect(() => () => useTag.getState().quit(), []);
  return (
    <>
      {slots.map((id) => (
        <Bot key={id} id={id} active={botIds.includes(id)} />
      ))}
      <TagPointer />
    </>
  );
}
