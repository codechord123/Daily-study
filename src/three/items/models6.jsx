// 겨울 대규모 업데이트 소품 8종: 겨울 한정 4 (벽난로·사탕 지팡이 문·눈 요새·북극 표지판) + 일반 4 (회전목마·관람차·나무 위 집·농구대).
// 다른 소품처럼 원점(땅)에서 +Y로 자라고 앞은 +Z. 높이는 0.5 안쪽 (더 크면 상점 그림에서 위 칸으로 넘어간다)
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { toon, glow } from '../materials';

const M = (c) => toon(c);
const SNOW = '#fbfdff';
const GOLD = '#ffd76a';

/* ───────── 겨울 한정 ───────── */

function Fireplace() {
  const fire = useRef();
  useFrame(({ clock }) => {
    if (!fire.current) return;
    const t = clock.elapsedTime;
    fire.current.scale.set(1 + Math.sin(t * 9) * 0.08, 1 + Math.sin(t * 7 + 1) * 0.14, 1);
  });
  return (
    <group>
      {/* 벽돌 몸통 */}
      <mesh material={M('#c9605a')} position={[0, 0.13, -0.02]}>
        <boxGeometry args={[0.34, 0.26, 0.14]} />
      </mesh>
      {[0.06, 0.13, 0.2].map((y, r) =>
        [-0.12, -0.04, 0.04, 0.12].map((x) => (
          <mesh key={`${y}${x}`} material={M('#e08a7a')} position={[x + (r % 2 ? 0.04 : 0), y, 0.051]}>
            <boxGeometry args={[0.06, 0.008, 0.004]} />
          </mesh>
        )),
      )}
      {/* 불 아궁이 */}
      <mesh material={M('#3b2a33')} position={[0, 0.085, 0.045]}>
        <boxGeometry args={[0.17, 0.15, 0.03]} />
      </mesh>
      <group ref={fire} position={[0, 0.02, 0.065]}>
        <mesh material={glow('#ff8a4a', 1.8)} position={[0, 0.045, 0]}>
          <coneGeometry args={[0.045, 0.09, 6]} />
        </mesh>
        <mesh material={glow(GOLD, 2)} position={[0.008, 0.03, 0.01]}>
          <coneGeometry args={[0.024, 0.055, 6]} />
        </mesh>
      </group>
      {[-0.03, 0.03].map((x) => (
        <mesh key={x} material={M('#8a5a3a')} position={[x, 0.018, 0.065]} rotation={[0, 0, Math.PI / 2 + x * 6]}>
          <cylinderGeometry args={[0.012, 0.012, 0.09, 6]} />
        </mesh>
      ))}
      {/* 선반과 그 위 장식 */}
      <mesh material={M('#f4e6d0')} position={[0, 0.27, 0]}>
        <boxGeometry args={[0.38, 0.024, 0.19]} />
      </mesh>
      <mesh material={M(SNOW)} position={[0, 0.286, 0]} scale={[1, 0.35, 1]}>
        <boxGeometry args={[0.36, 0.03, 0.17]} />
      </mesh>
      {/* 걸어 둔 양말 */}
      {[
        [-0.11, '#e8506b'],
        [0, '#4aa878'],
        [0.11, '#e8506b'],
      ].map(([x, c]) => (
        <group key={x} position={[x, 0.225, 0.1]}>
          <mesh material={M(c)} position={[0, -0.005, 0]}>
            <boxGeometry args={[0.032, 0.055, 0.016]} />
          </mesh>
          <mesh material={M(c)} position={[0.012, -0.036, 0]}>
            <boxGeometry args={[0.052, 0.024, 0.016]} />
          </mesh>
          <mesh material={M(SNOW)} position={[0, 0.026, 0]}>
            <boxGeometry args={[0.04, 0.016, 0.02]} />
          </mesh>
        </group>
      ))}
      {/* 굴뚝 */}
      <mesh material={M('#c9605a')} position={[0, 0.36, -0.03]}>
        <boxGeometry args={[0.13, 0.15, 0.1]} />
      </mesh>
      <mesh material={M(SNOW)} position={[0, 0.44, -0.03]}>
        <boxGeometry args={[0.15, 0.022, 0.12]} />
      </mesh>
    </group>
  );
}

function CandyArch() {
  // 빨강·하양 줄무늬 지팡이 두 개가 문처럼 맞닿는다
  const seg = 9;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0, 0]}>
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} material={M(i % 2 ? SNOW : '#e8506b')} position={[0, 0.02 + i * 0.04, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 0.041, 10]} />
            </mesh>
          ))}
          {Array.from({ length: seg }, (_, i) => {
            const a = ((i + 0.5) / seg) * (Math.PI / 2);
            return (
              <mesh key={i} material={M(i % 2 ? '#e8506b' : SNOW)} position={[-s * (0.15 - Math.cos(a) * 0.15), 0.28 + Math.sin(a) * 0.15, 0]} rotation={[0, 0, s * a]}>
                <cylinderGeometry args={[0.022, 0.022, 0.03, 10]} />
              </mesh>
            );
          })}
          <mesh material={M(SNOW)} position={[0, 0.01, 0]} scale={[1, 0.45, 1]}>
            <sphereGeometry args={[0.05, 10, 8]} />
          </mesh>
        </group>
      ))}
      {/* 가운데 리본과 방울 */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={M('#4aa878')} position={[s * 0.035, 0.4, 0.02]} rotation={[0, 0, s * Math.PI * 0.5]}>
          <coneGeometry args={[0.03, 0.06, 4]} />
        </mesh>
      ))}
      <mesh material={glow(GOLD, 1.8)} position={[0, 0.385, 0.03]}>
        <sphereGeometry args={[0.026, 10, 8]} />
      </mesh>
    </group>
  );
}

function SnowFort() {
  const blocks = [];
  // 반원 모양으로 쌓은 눈 벽돌 3줄
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 7; i++) {
      const a = -1.25 + ((i + (r % 2) * 0.5) / 6.5) * 2.5;
      if (r === 2 && i % 2) continue; // 맨 윗줄은 성벽처럼 띄엄띄엄
      blocks.push({ p: [Math.sin(a) * 0.2, 0.035 + r * 0.066, -Math.cos(a) * 0.2 + 0.08], a, r });
    }
  return (
    <group>
      {blocks.map((b, i) => (
        <mesh key={i} material={M(i % 3 ? '#f4fbff' : '#dcecf8')} position={b.p} rotation={[0, -b.a, 0]}>
          <boxGeometry args={[0.078, 0.062, 0.06]} />
        </mesh>
      ))}
      {/* 쌓아 둔 눈덩이 */}
      {[
        [-0.05, 0.03, 0.06],
        [0.01, 0.03, 0.09],
        [0.065, 0.03, 0.05],
        [-0.018, 0.075, 0.072],
        [0.04, 0.075, 0.066],
        [0.012, 0.118, 0.07],
      ].map((p, i) => (
        <mesh key={i} material={M(SNOW)} position={p}>
          <sphereGeometry args={[0.032, 10, 8]} />
        </mesh>
      ))}
      {/* 깃발 */}
      <mesh material={M('#a77b5b')} position={[-0.17, 0.2, -0.03]}>
        <cylinderGeometry args={[0.006, 0.006, 0.3, 5]} />
      </mesh>
      <mesh material={M('#e8506b')} position={[-0.125, 0.315, -0.03]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.2]}>
        <coneGeometry args={[0.035, 0.09, 3]} />
      </mesh>
    </group>
  );
}

function NorthPole() {
  return (
    <group>
      <mesh material={M(SNOW)} position={[0, 0.012, 0]} scale={[1, 0.3, 1]}>
        <sphereGeometry args={[0.11, 14, 8]} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} material={M(i % 2 ? SNOW : '#e8506b')} position={[0, 0.045 + i * 0.038, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.039, 10]} />
        </mesh>
      ))}
      <mesh material={glow(GOLD, 1.7)} position={[0, 0.41, 0]}>
        <sphereGeometry args={[0.04, 12, 10]} />
      </mesh>
      {/* 화살표 팻말 */}
      <group position={[0.02, 0.27, 0.028]}>
        <mesh material={M('#f4e6d0')}>
          <boxGeometry args={[0.2, 0.07, 0.014]} />
        </mesh>
        <mesh material={M('#f4e6d0')} position={[0.12, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.16]}>
          <coneGeometry args={[0.05, 0.05, 3]} />
        </mesh>
        {[-0.055, -0.015, 0.025, 0.065].map((x, i) => (
          <mesh key={x} material={M(i % 2 ? '#4aa878' : '#e8506b')} position={[x, 0, 0.009]}>
            <boxGeometry args={[0.022, 0.03, 0.004]} />
          </mesh>
        ))}
        <mesh material={M(SNOW)} position={[0, 0.04, 0]} scale={[1, 0.5, 1]}>
          <boxGeometry args={[0.2, 0.02, 0.03]} />
        </mesh>
      </group>
    </group>
  );
}

/* ───────── 일반 ───────── */

function Carousel() {
  const spin = useRef();
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 0.6;
  });
  const HORSES = ['#ffb3c7', '#9cc8ee', '#f3e3a1', '#a8dcc4'];
  return (
    <group scale={0.93}>
      <mesh material={M('#c3b2ec')} position={[0, 0.018, 0]}>
        <cylinderGeometry args={[0.21, 0.22, 0.036, 20]} />
      </mesh>
      <mesh material={M('#f7efe1')} position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.34, 8]} />
      </mesh>
      <group ref={spin}>
        {HORSES.map((c, i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <group key={c} position={[Math.sin(a) * 0.145, 0, Math.cos(a) * 0.145]} rotation={[0, a + Math.PI / 2, 0]}>
              <mesh material={glow(GOLD, 0.9)} position={[0, 0.19, 0]}>
                <cylinderGeometry args={[0.005, 0.005, 0.3, 5]} />
              </mesh>
              {/* 목마: 몸통 + 머리 + 다리 */}
              <group position={[0, 0.11 + (i % 2) * 0.035, 0]}>
                <mesh material={M(c)} scale={[0.7, 0.8, 1.3]}>
                  <sphereGeometry args={[0.036, 10, 8]} />
                </mesh>
                <mesh material={M(c)} position={[0, 0.04, 0.04]} scale={[0.8, 1, 1]}>
                  <sphereGeometry args={[0.024, 8, 6]} />
                </mesh>
                <mesh material={M('#ffffff')} position={[0, 0.045, 0.012]} scale={[0.5, 1.2, 1.2]}>
                  <sphereGeometry args={[0.014, 6, 5]} />
                </mesh>
                {[-0.025, 0.028].map((z) => (
                  <mesh key={z} material={M(c)} position={[0, -0.034, z]}>
                    <boxGeometry args={[0.014, 0.036, 0.012]} />
                  </mesh>
                ))}
              </group>
            </group>
          );
        })}
      </group>
      {/* 지붕: 줄무늬 천막 */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} material={M(i % 2 ? '#ff9fb4' : '#ffffff')} position={[0, 0.4, 0]}>
          <coneGeometry args={[0.23, 0.11, 3, 1, false, (i * Math.PI) / 4, Math.PI / 4]} />
        </mesh>
      ))}
      <mesh material={M('#ff9fb4')} position={[0, 0.345, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.02, 20]} />
      </mesh>
      <mesh material={glow(GOLD, 1.8)} position={[0, 0.475, 0]} scale={[1, 1.3, 1]}>
        <octahedronGeometry args={[0.03, 0]} />
      </mesh>
    </group>
  );
}

function FerrisWheel() {
  const wheel = useRef();
  const cars = useRef([]);
  useFrame((_, dt) => {
    if (!wheel.current) return;
    wheel.current.rotation.z += dt * 0.35;
    // 칸은 늘 아래를 보게 (바퀴가 돈 만큼 반대로 돌린다)
    for (const c of cars.current) if (c) c.rotation.z = -wheel.current.rotation.z;
  });
  const R = 0.17;
  const CARS = ['#ff9fb4', '#9cc8ee', '#f3e3a1', '#a8dcc4', '#c3b2ec', '#f6c89f'];
  return (
    <group>
      {/* 받침 다리 */}
      {[-1, 1].map((s) =>
        [-1, 1].map((z) => (
          <mesh key={`${s}${z}`} material={M('#8fa3c9')} position={[s * 0.06, 0.125, z * 0.045]} rotation={[0, 0, -s * 0.45]}>
            <cylinderGeometry args={[0.009, 0.009, 0.28, 6]} />
          </mesh>
        )),
      )}
      <mesh material={M('#b9b3c9')} position={[0, 0.012, 0]}>
        <boxGeometry args={[0.3, 0.024, 0.16]} />
      </mesh>
      <group ref={wheel} position={[0, 0.25, 0]}>
        {[-0.03, 0.03].map((z) => (
          <mesh key={z} material={M('#ffffff')} position={[0, 0, z]}>
            <torusGeometry args={[R, 0.008, 6, 28]} />
          </mesh>
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} material={M('#dfe6f5')} rotation={[0, 0, (i / 6) * Math.PI]}>
            <boxGeometry args={[R * 2, 0.008, 0.008]} />
          </mesh>
        ))}
        <mesh material={glow(GOLD, 1.6)} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.08, 10]} />
        </mesh>
        {CARS.map((c, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <group key={c} position={[Math.cos(a) * R, Math.sin(a) * R, 0]}>
              <group ref={(el) => (cars.current[i] = el)}>
                <mesh material={M(c)} position={[0, -0.03, 0]}>
                  <boxGeometry args={[0.052, 0.04, 0.05]} />
                </mesh>
                <mesh material={M('#ffffff')} position={[0, -0.004, 0]}>
                  <coneGeometry args={[0.04, 0.022, 4]} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function Treehouse() {
  return (
    <group scale={0.86}>
      {/* 나무 줄기와 잎 */}
      <mesh material={M('#a77b5b')} position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.04, 0.058, 0.22, 8]} />
      </mesh>
      {[
        [-0.13, 0.3, -0.04, 0.1],
        [0.13, 0.32, -0.05, 0.1],
        [0, 0.4, -0.06, 0.11],
        [-0.02, 0.3, -0.14, 0.1],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} material={M(i % 2 ? '#8fbf8a' : '#a8dcc4')} position={[x, y, z]}>
          <sphereGeometry args={[r, 10, 8]} />
        </mesh>
      ))}
      {/* 마루와 오두막 */}
      <mesh material={M('#d9a86c')} position={[0, 0.225, 0.02]}>
        <boxGeometry args={[0.26, 0.018, 0.22]} />
      </mesh>
      <mesh material={M('#f6c89f')} position={[0, 0.3, 0]}>
        <boxGeometry args={[0.17, 0.13, 0.14]} />
      </mesh>
      <mesh material={M('#e8506b')} position={[0, 0.395, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.15, 0.08, 4]} />
      </mesh>
      <mesh material={M('#7a5034')} position={[-0.035, 0.28, 0.071]}>
        <boxGeometry args={[0.045, 0.085, 0.006]} />
      </mesh>
      <mesh material={glow('#fff4b0', 1.3)} position={[0.04, 0.31, 0.071]}>
        <boxGeometry args={[0.042, 0.042, 0.006]} />
      </mesh>
      {/* 난간 */}
      {[-0.12, -0.04, 0.04, 0.12].map((x) => (
        <mesh key={x} material={M('#d9a86c')} position={[x, 0.26, 0.124]}>
          <boxGeometry args={[0.012, 0.052, 0.012]} />
        </mesh>
      ))}
      <mesh material={M('#d9a86c')} position={[0, 0.288, 0.124]}>
        <boxGeometry args={[0.26, 0.012, 0.012]} />
      </mesh>
      {/* 사다리 */}
      <group position={[0.085, 0.11, 0.155]} rotation={[-0.22, 0, 0]}>
        {[-0.022, 0.022].map((x) => (
          <mesh key={x} material={M('#a77b5b')} position={[x, 0, 0]}>
            <boxGeometry args={[0.008, 0.24, 0.008]} />
          </mesh>
        ))}
        {[-0.08, -0.03, 0.02, 0.07].map((y) => (
          <mesh key={y} material={M('#a77b5b')} position={[0, y, 0]}>
            <boxGeometry args={[0.052, 0.008, 0.008]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Hoop() {
  return (
    <group>
      <mesh material={M('#5f6c8a')} position={[0, 0.014, -0.08]}>
        <boxGeometry args={[0.16, 0.028, 0.11]} />
      </mesh>
      <mesh material={M('#8fa3c9')} position={[0, 0.2, -0.08]}>
        <cylinderGeometry args={[0.012, 0.012, 0.36, 8]} />
      </mesh>
      {/* 백보드 */}
      <mesh material={M('#ffffff')} position={[0, 0.4, -0.06]}>
        <boxGeometry args={[0.2, 0.13, 0.012]} />
      </mesh>
      <mesh material={M('#e8506b')} position={[0, 0.385, -0.052]}>
        <boxGeometry args={[0.08, 0.06, 0.004]} />
      </mesh>
      <mesh material={M('#ffffff')} position={[0, 0.385, -0.05]}>
        <boxGeometry args={[0.064, 0.044, 0.004]} />
      </mesh>
      {/* 림과 그물 */}
      <mesh material={M('#ff8a4a')} position={[0, 0.35, 0.0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.048, 0.007, 6, 16]} />
      </mesh>
      <mesh material={M('#ffffff')} position={[0, 0.315, 0.0]}>
        <cylinderGeometry args={[0.046, 0.028, 0.07, 8, 1, true]} />
      </mesh>
      {/* 농구공 */}
      <group position={[0.1, 0.045, 0.07]}>
        <mesh material={M('#ff9a4a')}>
          <sphereGeometry args={[0.045, 14, 10]} />
        </mesh>
        <mesh material={M('#5a3a28')} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.0455, 0.003, 4, 20]} />
        </mesh>
        <mesh material={M('#5a3a28')} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.0455, 0.003, 4, 20]} />
        </mesh>
      </group>
    </group>
  );
}

export const MODELS6 = {
  fireplace: Fireplace,
  candyArch: CandyArch,
  snowFort: SnowFort,
  northPole: NorthPole,
  carousel: Carousel,
  ferris: FerrisWheel,
  treehouse: Treehouse,
  hoop: Hoop,
};
