// 별 둘레 꾸미기: 고리, 위성, 빛 무리 색
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { toon, glow } from './materials';
import { PLANET_DECO } from '../theme/tokens';

const RAINBOW = ['#ff8f8f', '#ffc46a', '#fff08a', '#9fe0a0', '#8fc8ff', '#c3a8ff'];
const find = (slot, id) => PLANET_DECO[slot].find((x) => x.id === id);

export function Ring({ type, radius }) {
  const r = useRef();
  useFrame((_, dt) => {
    if (r.current) r.current.rotation.z += dt * 0.15;
  });
  const part = find('ring', type);
  if (!part?.color) return null;
  // 얇은 고리 여러 겹: 무지개, 그리고 colors 가 있는 뽑기 고리(오로라·사탕)
  const bands = part.color === 'rainbow' ? RAINBOW : part.colors;
  return (
    <group rotation={[Math.PI / 2 - 0.35, 0.2, 0]}>
      <group ref={r}>
        {part.belt ? (
          // 별 띠: 가는 고리 위에 반짝이는 작은 별이 줄지어 돈다
          <>
            <mesh material={glow(part.color, 0.7)}>
              <torusGeometry args={[radius * 1.55, radius * 0.006, 4, 96]} />
            </mesh>
            {Array.from({ length: 18 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2;
              const big = i % 3 === 0;
              return (
                <mesh key={i} material={glow(big ? '#fff3c4' : part.color, big ? 1.7 : 1.3)} position={[Math.cos(a) * radius * 1.55, Math.sin(a) * radius * 1.55, 0]} rotation={[0, 0, a]} scale={[1, 1, 1.4]}>
                  <octahedronGeometry args={[radius * (big ? 0.05 : 0.03), 0]} />
                </mesh>
              );
            })}
          </>
        ) : bands
          ? bands.map((c, i) => (
              <mesh key={i} material={glow(c, 1)}>
                <torusGeometry args={[radius * (1.45 + i * 0.045), radius * 0.012, 4, 96]} />
              </mesh>
            ))
          : (type === 'double' ? [1.45, 1.7] : [1.5]).map((k) => (
              <mesh key={k} material={glow(part.color, 1.1)} scale={[1, 1, 0.15]}>
                <torusGeometry args={[radius * k, radius * 0.05, 4, 96]} />
              </mesh>
            ))}
      </group>
    </group>
  );
}

export function Moon({ type, radius }) {
  const orbit = useRef();
  useFrame((_, dt) => {
    if (orbit.current) orbit.current.rotation.y += dt * 0.35;
  });
  const part = find('moon', type);
  if (!part?.color) return null;
  const moons = type === 'twins' ? [0, Math.PI] : [0];
  return (
    <group rotation={[0.3, 0, 0.2]}>
      <group ref={orbit}>
        {moons.map((a) => (
          <group key={a} position={[Math.cos(a) * radius * 1.9, 0, Math.sin(a) * radius * 1.9]}>
            {type === 'heart' ? (
              <group scale={radius * 0.09}>
                {[-0.5, 0.5].map((x) => (
                  <mesh key={x} material={toon(part.color)} position={[x, 0.3, 0]}>
                    <sphereGeometry args={[0.62, 12, 10]} />
                  </mesh>
                ))}
                <mesh material={toon(part.color)} position={[0, -0.25, 0]} rotation={[0, 0, Math.PI]}>
                  <coneGeometry args={[1.05, 1.3, 16]} />
                </mesh>
              </group>
            ) : type === 'ringed' ? (
              <group rotation={[0.5, 0, 0.3]}>
                <mesh material={toon(part.color)}>
                  <sphereGeometry args={[radius * 0.11, 16, 12]} />
                </mesh>
                <mesh material={glow('#ffe9b8', 1.1)} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.2]}>
                  <torusGeometry args={[radius * 0.19, radius * 0.022, 4, 40]} />
                </mesh>
              </group>
            ) : type === 'star' ? (
              <group>
                <mesh material={glow(part.color, 1.8)} scale={[1, 1.5, 1]}>
                  <octahedronGeometry args={[radius * 0.09, 0]} />
                </mesh>
                <mesh material={glow(part.color, 1.8)} scale={[1.5, 1, 1]}>
                  <octahedronGeometry args={[radius * 0.09, 0]} />
                </mesh>
              </group>
            ) : (
              <mesh material={toon(part.color)}>
                {type === 'rocky' ? <dodecahedronGeometry args={[radius * 0.13, 0]} /> : <sphereGeometry args={[radius * 0.12, 16, 12]} />}
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}

export function auraColor(id) {
  return find('aura', id)?.color ?? PLANET_DECO.aura[0].color;
}
