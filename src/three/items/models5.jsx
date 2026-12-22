// 겨울 한정 소품 8종과 ⭐ 별 뽑기 소품 4종. 다른 소품처럼 원점(땅)에서 +Y로 자라고 앞은 +Z.
// 높이는 0.5 안쪽으로: 더 크면 상점 그림(thumbAtlas)에서 위 칸으로 넘어간다
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { toon, glow, glass } from '../materials';
import { PASTEL } from '../../theme/tokens';

const M = (c) => toon(c);
const SNOW = '#fbfdff';

// 반짝이는 작은 별 (팔면체가 천천히 커졌다 작아진다)
function Twinkle({ position, color = '#ffd76a', size = 0.028, phase = 0, power = 1.8 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const k = 1 + Math.sin(clock.elapsedTime * 3 + phase) * 0.22;
    ref.current.scale.set(k, k * 1.25, k);
    ref.current.rotation.y = clock.elapsedTime * 0.8 + phase;
  });
  return (
    <mesh ref={ref} material={glow(color, power)} position={position}>
      <octahedronGeometry args={[size, 0]} />
    </mesh>
  );
}

/* ───────── 겨울 한정 ───────── */

const ORNAMENTS = ['#ff6b6b', '#ffd76a', '#6ff3ff', '#ff7ad9'];
function XmasTree() {
  return (
    <group scale={0.76}>
      <mesh material={M(PASTEL.bark)} position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 0.1, 7]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const r = 0.2 - i * 0.042;
        const y = 0.17 + i * 0.11;
        return (
          <group key={i}>
            <mesh material={M(i % 2 ? '#4aa878' : '#3f9a6c')} position={[0, y, 0]}>
              <coneGeometry args={[r, 0.19, 9]} />
            </mesh>
            {[0, 1, 2, 3].map((k) => {
              const a = (k * Math.PI) / 2 + i * 0.7;
              return (
                <mesh key={k} material={glow(ORNAMENTS[(k + i) % 4], 1.5)} position={[Math.sin(a) * r * 0.74, y - 0.055, Math.cos(a) * r * 0.74]}>
                  <sphereGeometry args={[0.018, 8, 6]} />
                </mesh>
              );
            })}
          </group>
        );
      })}
      <Twinkle position={[0, 0.63, 0]} size={0.04} />
    </group>
  );
}

function SnowPine() {
  return (
    <group scale={0.86}>
      <mesh material={M(SNOW)} position={[0, 0.012, 0]} scale={[1, 0.18, 1]}>
        <sphereGeometry args={[0.17, 14, 8]} />
      </mesh>
      <mesh material={M(PASTEL.bark)} position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 0.14, 6]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const r = 0.18 - i * 0.045;
        const y = 0.2 + i * 0.125;
        return (
          <group key={i}>
            <mesh material={M(i % 2 ? '#6aa58c' : '#5c9c84')} position={[0, y, 0]}>
              <coneGeometry args={[r, 0.21, 8]} />
            </mesh>
            <mesh material={M(SNOW)} position={[0, y + 0.047, 0]}>
              <coneGeometry args={[r * 0.6, 0.125, 8]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Igloo() {
  const R = 0.2;
  return (
    <group>
      <mesh material={M('#f4fbff')}>
        <sphereGeometry args={[R, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* 얼음 벽돌 줄 */}
      {[0.065, 0.125, 0.17].map((h) => (
        <mesh key={h} material={M('#bcdcf0')} position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[Math.sqrt(R * R - h * h) + 0.001, 0.005, 4, 28]} />
        </mesh>
      ))}
      {/* 들어가는 굴 */}
      <mesh material={M('#f4fbff')} position={[0, 0.015, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.078, 0.078, 0.13, 14]} />
      </mesh>
      <mesh material={M('#39457e')} position={[0, 0.022, 0.266]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.006, 14]} />
      </mesh>
    </group>
  );
}

function Sled() {
  return (
    <group>
      {[-0.08, 0.08].map((x) => (
        <group key={x}>
          <mesh material={M('#c98a4b')} position={[x, 0.012, -0.02]}>
            <boxGeometry args={[0.02, 0.016, 0.32]} />
          </mesh>
          {/* 앞이 위로 휜 날 */}
          <mesh material={M('#c98a4b')} position={[x, 0.04, 0.165]} rotation={[-0.85, 0, 0]}>
            <boxGeometry args={[0.02, 0.016, 0.09]} />
          </mesh>
          {[-0.11, 0.07].map((z) => (
            <mesh key={z} material={M('#a77b5b')} position={[x, 0.045, z]}>
              <boxGeometry args={[0.016, 0.056, 0.016]} />
            </mesh>
          ))}
        </group>
      ))}
      {[-0.062, 0, 0.062].map((x, i) => (
        <mesh key={x} material={M(i === 1 ? '#f7efe1' : '#e8506b')} position={[x, 0.08, -0.02]}>
          <boxGeometry args={[0.056, 0.016, 0.27]} />
        </mesh>
      ))}
      <mesh material={M('#a77b5b')} position={[0, 0.062, 0.2]}>
        <boxGeometry args={[0.18, 0.014, 0.016]} />
      </mesh>
    </group>
  );
}

// 네 발 동물 몸통 (순록·유니콘이 함께 쓴다)
function Quadruped({ coat, leg, hoof }) {
  return (
    <>
      <mesh material={M(coat)} position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.07, 0.14, 6, 12]} />
      </mesh>
      {[-0.042, 0.042].flatMap((x) =>
        [-0.075, 0.075].map((z) => (
          <group key={`${x}:${z}`}>
            <mesh material={M(leg)} position={[x, 0.08, z]}>
              <cylinderGeometry args={[0.017, 0.015, 0.13, 6]} />
            </mesh>
            <mesh material={M(hoof)} position={[x, 0.012, z]}>
              <cylinderGeometry args={[0.019, 0.021, 0.024, 6]} />
            </mesh>
          </group>
        )),
      )}
      {/* 목과 머리 */}
      <mesh material={M(coat)} position={[0, 0.285, 0.105]} rotation={[0.5, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 0.13, 8]} />
      </mesh>
      <mesh material={M(coat)} position={[0, 0.365, 0.145]} scale={[0.92, 0.92, 1.12]}>
        <sphereGeometry args={[0.055, 12, 10]} />
      </mesh>
      <mesh material={M(coat)} position={[0, 0.348, 0.2]}>
        <sphereGeometry args={[0.035, 10, 8]} />
      </mesh>
      {[-0.03, 0.03].map((x) => (
        <mesh key={x} material={M('#2a2f52')} position={[x, 0.378, 0.188]}>
          <sphereGeometry args={[0.008, 6, 6]} />
        </mesh>
      ))}
      {[-0.045, 0.045].map((x) => (
        <mesh key={x} material={M(coat)} position={[x, 0.41, 0.125]} rotation={[0, 0, x < 0 ? 0.5 : -0.5]}>
          <coneGeometry args={[0.015, 0.04, 5]} />
        </mesh>
      ))}
    </>
  );
}

function Reindeer() {
  return (
    <group>
      <Quadruped coat="#a9764f" leg="#8a5a3c" hoof="#4a3a36" />
      <mesh material={glow('#ff4d4d', 1.8)} position={[0, 0.352, 0.236]}>
        <sphereGeometry args={[0.017, 8, 6]} />
      </mesh>
      {/* 뿔 */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={M('#e2bf98')} position={[s * 0.035, 0.455, 0.125]} rotation={[0, 0, -s * 0.35]}>
            <cylinderGeometry args={[0.006, 0.009, 0.1, 5]} />
          </mesh>
          <mesh material={M('#e2bf98')} position={[s * 0.066, 0.47, 0.125]} rotation={[0, 0, -s * 1.05]}>
            <cylinderGeometry args={[0.005, 0.007, 0.05, 5]} />
          </mesh>
          <mesh material={M('#e2bf98')} position={[s * 0.03, 0.495, 0.14]} rotation={[0.6, 0, s * 0.3]}>
            <cylinderGeometry args={[0.005, 0.006, 0.04, 5]} />
          </mesh>
        </group>
      ))}
      {/* 목도리와 꼬리 */}
      <mesh material={M('#e8506b')} position={[0, 0.275, 0.1]} rotation={[Math.PI / 2 - 0.5, 0, 0]}>
        <torusGeometry args={[0.04, 0.013, 6, 14]} />
      </mesh>
      <mesh material={M(SNOW)} position={[0, 0.235, -0.135]}>
        <sphereGeometry args={[0.022, 8, 6]} />
      </mesh>
    </group>
  );
}

function SnowGlobe() {
  const flakes = useRef();
  useFrame((_, dt) => {
    if (flakes.current) flakes.current.rotation.y += dt * 0.5;
  });
  return (
    <group>
      <mesh material={M('#a77b5b')} position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.105, 0.13, 0.06, 16]} />
      </mesh>
      <mesh material={M('#ffd76a')} position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.105, 0.008, 5, 22]} />
      </mesh>
      <mesh material={M(SNOW)} position={[0, 0.078, 0]} scale={[1, 0.28, 1]}>
        <sphereGeometry args={[0.1, 14, 8]} />
      </mesh>
      <mesh material={M('#4aa878')} position={[0, 0.15, 0]}>
        <coneGeometry args={[0.042, 0.1, 7]} />
      </mesh>
      <mesh material={M('#3f9a6c')} position={[0, 0.195, 0]}>
        <coneGeometry args={[0.028, 0.07, 7]} />
      </mesh>
      <mesh material={glow('#ffd76a', 1.8)} position={[0, 0.24, 0]}>
        <octahedronGeometry args={[0.014, 0]} />
      </mesh>
      <group ref={flakes}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = i * 0.9;
          return (
            <mesh key={i} material={glow('#ffffff', 1.4)} position={[Math.sin(a) * 0.07, 0.12 + ((i * 37) % 11) * 0.012, Math.cos(a) * 0.07]}>
              <sphereGeometry args={[0.007, 5, 4]} />
            </mesh>
          );
        })}
      </group>
      <mesh material={glass()} position={[0, 0.17, 0]}>
        <sphereGeometry args={[0.13, 18, 14]} />
      </mesh>
    </group>
  );
}

function IceLantern() {
  const flame = useRef();
  useFrame(({ clock }) => {
    if (flame.current) flame.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 6) * 0.08);
  });
  return (
    <group>
      <mesh material={M('#bfe3f7')} position={[0, 0.018, 0]}>
        <boxGeometry args={[0.2, 0.036, 0.2]} />
      </mesh>
      {[-0.08, 0.08].flatMap((x) =>
        [-0.08, 0.08].map((z) => (
          <mesh key={`${x}:${z}`} material={M('#d8f1ff')} position={[x, 0.115, z]}>
            <boxGeometry args={[0.032, 0.16, 0.032]} />
          </mesh>
        )),
      )}
      <mesh material={M('#bfe3f7')} position={[0, 0.21, 0]}>
        <boxGeometry args={[0.2, 0.034, 0.2]} />
      </mesh>
      <mesh material={M('#e8f8ff')} position={[0, 0.265, 0]} scale={[1, 1.5, 1]}>
        <octahedronGeometry args={[0.045, 0]} />
      </mesh>
      <mesh ref={flame} material={glow('#ffd29a', 2)} position={[0, 0.105, 0]}>
        <sphereGeometry args={[0.045, 10, 8]} />
      </mesh>
      <mesh material={glass()} position={[0, 0.115, 0]}>
        <boxGeometry args={[0.15, 0.16, 0.15]} />
      </mesh>
    </group>
  );
}

function Gift({ size, color, ribbon, position, rotY = 0 }) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh material={M(color)}>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      <mesh material={M(ribbon)}>
        <boxGeometry args={[w + 0.006, h + 0.006, d * 0.2]} />
      </mesh>
      <mesh material={M(ribbon)}>
        <boxGeometry args={[w * 0.2, h + 0.006, d + 0.006]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} material={M(ribbon)} position={[s * w * 0.13, h / 2 + 0.014, 0]} scale={[1.3, 0.8, 0.8]}>
          <sphereGeometry args={[0.018, 8, 6]} />
        </mesh>
      ))}
    </group>
  );
}
function GiftPile() {
  return (
    <group>
      <Gift size={[0.17, 0.12, 0.17]} color="#e8506b" ribbon="#ffd76a" position={[-0.05, 0.06, -0.01]} />
      <Gift size={[0.13, 0.09, 0.13]} color="#5b8def" ribbon="#ffffff" position={[0.11, 0.045, 0.05]} rotY={0.5} />
      <Gift size={[0.1, 0.08, 0.1]} color="#4aa878" ribbon="#ff9ad5" position={[-0.04, 0.163, -0.01]} rotY={0.7} />
    </group>
  );
}

/* ───────── ⭐ 별 뽑기 ───────── */

const MANE = ['#ff9ad5', '#c79bff', '#8fc8ff', '#8fffc8'];
function Unicorn() {
  return (
    <group>
      <Quadruped coat="#fdfbff" leg="#f1ecfb" hoof="#ffd76a" />
      {/* 뿔 */}
      <mesh material={glow('#ffd76a', 1.9)} position={[0, 0.44, 0.17]} rotation={[0.35, 0, 0]}>
        <coneGeometry args={[0.013, 0.085, 7]} />
      </mesh>
      {/* 갈기 */}
      {MANE.map((c, i) => (
        <mesh key={c} material={M(c)} position={[0, 0.405 - i * 0.045, 0.1 - i * 0.022]}>
          <sphereGeometry args={[0.03 - i * 0.002, 8, 6]} />
        </mesh>
      ))}
      {/* 꼬리 */}
      {MANE.slice(0, 3).map((c, i) => (
        <mesh key={c} material={M(c)} position={[0, 0.235 - i * 0.04, -0.14 - i * 0.018]}>
          <sphereGeometry args={[0.03 - i * 0.004, 8, 6]} />
        </mesh>
      ))}
      {[-0.036, 0.036].map((x) => (
        <mesh key={x} material={M('#ffc2d6')} position={[x, 0.345, 0.2]}>
          <sphereGeometry args={[0.011, 6, 5]} />
        </mesh>
      ))}
    </group>
  );
}

function MoonRabbit() {
  const pestle = useRef();
  useFrame(({ clock }) => {
    if (pestle.current) pestle.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 2.2)) * 0.04;
  });
  return (
    <group>
      {/* 토끼 */}
      <group position={[0, 0, -0.07]}>
        <mesh material={M('#ffffff')} position={[0, 0.1, 0]} scale={[1, 1.15, 0.95]}>
          <sphereGeometry args={[0.078, 12, 10]} />
        </mesh>
        <mesh material={M('#ffffff')} position={[0, 0.235, 0.01]}>
          <sphereGeometry args={[0.062, 12, 10]} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh material={M('#ffffff')} position={[s * 0.03, 0.335, 0]} rotation={[0, 0, -s * 0.14]}>
              <capsuleGeometry args={[0.016, 0.08, 4, 8]} />
            </mesh>
            <mesh material={M('#ffc2d6')} position={[s * 0.03, 0.335, 0.012]} rotation={[0, 0, -s * 0.14]}>
              <capsuleGeometry args={[0.008, 0.06, 4, 6]} />
            </mesh>
            <mesh material={M('#2a2f52')} position={[s * 0.023, 0.245, 0.064]}>
              <sphereGeometry args={[0.009, 6, 6]} />
            </mesh>
            <mesh material={M('#ffffff')} position={[s * 0.045, 0.02, 0.04]} scale={[1, 0.6, 1.4]}>
              <sphereGeometry args={[0.028, 8, 6]} />
            </mesh>
            <mesh material={M('#ffffff')} position={[s * 0.055, 0.155, 0.055]}>
              <sphereGeometry args={[0.024, 8, 6]} />
            </mesh>
          </group>
        ))}
        <mesh material={M('#ff9ab0')} position={[0, 0.228, 0.07]}>
          <sphereGeometry args={[0.008, 6, 5]} />
        </mesh>
        <mesh material={M('#ffffff')} position={[0, 0.07, -0.08]}>
          <sphereGeometry args={[0.026, 8, 6]} />
        </mesh>
      </group>
      {/* 절구와 떡 */}
      <mesh material={M('#a77b5b')} position={[0, 0.05, 0.11]}>
        <cylinderGeometry args={[0.075, 0.052, 0.1, 12]} />
      </mesh>
      <mesh material={M('#fff6e6')} position={[0, 0.098, 0.11]} scale={[1, 0.35, 1]}>
        <sphereGeometry args={[0.058, 10, 6]} />
      </mesh>
      {/* 절굿공이: 콩콩 찧는다 */}
      <group ref={pestle}>
        <mesh material={M('#c98a4b')} position={[0, 0.205, 0.085]} rotation={[0.28, 0, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.19, 6]} />
        </mesh>
        <mesh material={M('#c98a4b')} position={[0, 0.125, 0.108]} rotation={[0.28, 0, 0]}>
          <cylinderGeometry args={[0.026, 0.024, 0.05, 8]} />
        </mesh>
      </group>
    </group>
  );
}

function Treasure() {
  return (
    <group>
      <mesh material={M('#8a5a3c')} position={[0, 0.07, 0]}>
        <boxGeometry args={[0.3, 0.14, 0.2]} />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} material={M('#ffd76a')} position={[x, 0.07, 0]}>
          <boxGeometry args={[0.03, 0.146, 0.206]} />
        </mesh>
      ))}
      <mesh material={M('#ffd76a')} position={[0, 0.09, 0.104]}>
        <boxGeometry args={[0.05, 0.05, 0.012]} />
      </mesh>
      {/* 금화와 보석 */}
      <mesh material={glow('#ffd76a', 1.5)} position={[0, 0.142, 0]} scale={[1, 0.32, 0.62]}>
        <sphereGeometry args={[0.13, 14, 8]} />
      </mesh>
      <Twinkle position={[0.06, 0.2, 0.02]} color="#6ff3ff" size={0.03} phase={1} power={1.7} />
      <Twinkle position={[-0.07, 0.195, -0.01]} color="#ff7ad9" size={0.026} phase={2.4} power={1.7} />
      <Twinkle position={[0, 0.215, -0.03]} color="#ffffff" size={0.018} phase={4} power={1.6} />
      {/* 열린 뚜껑 */}
      <group position={[0, 0.14, -0.1]} rotation={[-1.05, 0, 0]}>
        <mesh material={M('#8a5a3c')} position={[0, 0.03, 0.1]}>
          <boxGeometry args={[0.3, 0.06, 0.2]} />
        </mesh>
        {[-0.1, 0.1].map((x) => (
          <mesh key={x} material={M('#ffd76a')} position={[x, 0.03, 0.1]}>
            <boxGeometry args={[0.03, 0.066, 0.206]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

const FRUIT = [
  [0.16, 0.42, 0.06],
  [-0.15, 0.38, 0.08],
  [0.02, 0.36, 0.19],
  [-0.05, 0.56, 0.1],
  [0.12, 0.6, -0.02],
  [-0.13, 0.5, -0.1],
  [0.06, 0.44, -0.18],
];
function StarTree() {
  return (
    <group scale={0.78}>
      <mesh material={M('#6b5a8e')} position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.03, 0.048, 0.26, 7]} />
      </mesh>
      <mesh material={M('#5f6bd0')} position={[0, 0.42, 0]}>
        <icosahedronGeometry args={[0.19, 1]} />
      </mesh>
      <mesh material={M('#7c83d6')} position={[0.09, 0.53, 0.03]}>
        <icosahedronGeometry args={[0.11, 1]} />
      </mesh>
      {FRUIT.map((p, i) => (
        <Twinkle key={i} position={p} phase={i * 1.3} size={0.03} />
      ))}
    </group>
  );
}

export const MODELS5 = {
  xmasTree: XmasTree,
  snowPine: SnowPine,
  igloo: Igloo,
  sled: Sled,
  reindeer: Reindeer,
  snowGlobe: SnowGlobe,
  iceLantern: IceLantern,
  giftPile: GiftPile,
  unicorn: Unicorn,
  moonRabbit: MoonRabbit,
  treasure: Treasure,
  starTree: StarTree,
};
