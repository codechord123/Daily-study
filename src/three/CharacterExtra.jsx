// 겨울 대규모 업데이트에서 늘어난 머리 장식 · 머리 모양 · 옷 · 소품 · 탈것.
// 자리 기준(Character.jsx 와 같음): 머리 가운데 y 0.37 (반지름 0.12), 몸통 y 0.07~0.26, 손 [0.12, 0.15, 0.06], 등 z -0.1
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { toon, glow, glass } from './materials';
import { NEON } from '../theme/tokens';

const INK = '#2a2346';
const BARK = '#a77b5b';
const pair = (fn) => [-1, 1].map((s) => <group key={s}>{fn(s)}</group>);

// ───────────────────────── 머리 장식 ─────────────────────────
function PropellerHat({ accent }) {
  const blades = useRef();
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.y += dt * 9;
  });
  return (
    <group position={[0, 0.4, -0.01]}>
      {['#ff6b6b', '#ffd76a', '#6fd3ff', '#8fe08a'].map((c, i) => (
        <mesh key={c} material={toon(c)} scale={[1.07, 0.9, 1.07]}>
          <sphereGeometry args={[0.122, 8, 8, (i * Math.PI) / 2, Math.PI / 2, 0, Math.PI * 0.42]} />
        </mesh>
      ))}
      <mesh material={toon(accent)} position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.04, 5]} />
      </mesh>
      <group ref={blades} position={[0, 0.148, 0]}>
        {[0, Math.PI / 2].map((r) => (
          <mesh key={r} material={toon('#ff6b6b')} rotation={[0.25, r, 0]}>
            <boxGeometry args={[0.13, 0.004, 0.026]} />
          </mesh>
        ))}
        <mesh material={glow(NEON.gold, 1.2)}>
          <sphereGeometry args={[0.012, 8, 6]} />
        </mesh>
      </group>
    </group>
  );
}

function StarCrown() {
  const ring = useRef();
  useFrame((_, dt) => {
    if (ring.current) ring.current.rotation.y += dt * 0.9;
  });
  return (
    <group ref={ring} position={[0, 0.54, 0]}>
      <mesh material={glow(NEON.gold, 1.1)} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.095, 0.005, 5, 24]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} material={glow(i % 2 ? '#fff4b0' : NEON.gold, 1.9)} position={[Math.cos(a) * 0.095, 0.012, Math.sin(a) * 0.095]} scale={[1, 1.35, 1]}>
            <octahedronGeometry args={[i ? 0.02 : 0.028, 0]} />
          </mesh>
        );
      })}
    </group>
  );
}

// 🌱 레벨 40 보상: 별이 떠 있는 금빛 왕관
function KeeperCrown() {
  const star = useRef();
  useFrame(({ clock }) => {
    if (!star.current) return;
    star.current.rotation.y = clock.elapsedTime * 1.4;
    star.current.position.y = 0.088 + Math.sin(clock.elapsedTime * 2.4) * 0.006;
  });
  return (
    <group position={[0, 0.492, 0]}>
      <mesh material={glow(NEON.gold, 1.1)}>
        <cylinderGeometry args={[0.082, 0.074, 0.042, 12, 1, true]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <group key={i} position={[Math.sin(a) * 0.08, 0.02, Math.cos(a) * 0.08]}>
            <mesh material={glow(NEON.gold, 1.1)} position={[0, 0.026, 0]}>
              <coneGeometry args={[0.02, 0.05, 4]} />
            </mesh>
            <mesh material={glow(['#ff6b8a', '#6ff3ff', '#b48cff'][i % 3], 1.8)} position={[0, -0.018, 0.004]}>
              <sphereGeometry args={[0.009, 6, 5]} />
            </mesh>
          </group>
        );
      })}
      <mesh ref={star} material={glow('#fff4b0', 2.1)} position={[0, 0.088, 0]} scale={[1, 1.35, 1]}>
        <octahedronGeometry args={[0.021, 0]} />
      </mesh>
    </group>
  );
}

export const HATS_EXTRA = {
  straw: ({ accent }) => (
    <group position={[0, 0.452, 0]} rotation={[-0.1, 0, 0.05]}>
      <mesh material={toon('#f2d38a')}>
        <cylinderGeometry args={[0.172, 0.178, 0.008, 22]} />
      </mesh>
      <mesh material={toon('#f2d38a')} position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.09, 0.104, 0.075, 16]} />
      </mesh>
      <mesh material={toon(accent)} position={[0, 0.016, 0]}>
        <cylinderGeometry args={[0.105, 0.106, 0.022, 16]} />
      </mesh>
    </group>
  ),
  tiara: ({ accent }) => (
    <group position={[0, 0.37, 0]} rotation={[0.5, 0, 0]}>
      <mesh material={glow(NEON.gold, 1.2)}>
        <torusGeometry args={[0.127, 0.006, 5, 20, Math.PI]} />
      </mesh>
      {[-0.42, 0, 0.42].map((a) => (
        <group key={a} position={[Math.sin(a) * 0.13, Math.cos(a) * 0.13, 0]} rotation={[0, 0, -a]}>
          <mesh material={glow(NEON.gold, 1.2)} position={[0, a ? 0.016 : 0.024, 0]}>
            <coneGeometry args={[0.014, a ? 0.034 : 0.05, 4]} />
          </mesh>
          <mesh material={glow(a ? '#ffffff' : accent, 1.8)} position={[0, a ? 0.036 : 0.052, 0]}>
            <sphereGeometry args={[a ? 0.007 : 0.01, 6, 5]} />
          </mesh>
        </group>
      ))}
    </group>
  ),
  explorer: () => (
    <group position={[0, 0.418, -0.005]}>
      <mesh material={toon('#dcc491')} scale={[1.07, 0.9, 1.07]}>
        <sphereGeometry args={[0.126, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={toon('#dcc491')} position={[0, 0.002, 0.012]} rotation={[0.07, 0, 0]}>
        <cylinderGeometry args={[0.165, 0.172, 0.01, 22]} />
      </mesh>
      <mesh material={toon('#8a6b4a')} position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.134, 0.136, 0.022, 18]} />
      </mesh>
      <mesh material={toon('#8a6b4a')} position={[0, 0.115, 0]}>
        <sphereGeometry args={[0.014, 8, 6]} />
      </mesh>
    </group>
  ),
  bearEars: () => (
    <group position={[0, 0.37, 0]}>
      <mesh material={toon('#a9764f')}>
        <torusGeometry args={[0.124, 0.009, 5, 18, Math.PI]} />
      </mesh>
      {pair((s) => (
        <group position={[s * 0.078, 0.118, 0]}>
          <mesh material={toon('#a9764f')}>
            <sphereGeometry args={[0.04, 10, 8]} />
          </mesh>
          <mesh material={toon('#f3d7b4')} position={[0, -0.004, 0.024]} scale={[0.6, 0.6, 0.4]}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  ),
  dinoHood: () => (
    <group position={[0, 0.385, -0.01]}>
      <mesh material={toon('#7fcf7a')}>
        <sphereGeometry args={[0.134, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
      </mesh>
      {/* 뒤통수까지 덮는 부분 */}
      <mesh material={toon('#7fcf7a')} rotation={[-0.85, 0, 0]}>
        <sphereGeometry args={[0.133, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
      </mesh>
      {[0.15, 0.75, 1.35, 1.95].map((a) => (
        <mesh key={a} material={toon('#ffb84a')} position={[0, Math.cos(a) * 0.14, -Math.sin(a) * 0.14]} rotation={[-a, 0, 0]}>
          <coneGeometry args={[0.024, 0.05, 4]} />
        </mesh>
      ))}
      {pair((s) => (
        <group position={[s * 0.052, 0.098, 0.082]}>
          <mesh material={toon('#ffffff')}>
            <sphereGeometry args={[0.022, 8, 6]} />
          </mesh>
          <mesh material={toon(INK)} position={[0, 0.002, 0.016]}>
            <sphereGeometry args={[0.01, 6, 5]} />
          </mesh>
        </group>
      ))}
      {[-0.6, -0.3, 0, 0.3, 0.6].map((a) => (
        <mesh key={a} material={toon('#ffffff')} position={[Math.sin(a) * 0.128, 0.022, Math.cos(a) * 0.128]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.012, 0.028, 4]} />
        </mesh>
      ))}
    </group>
  ),
  propeller: ({ accent }) => <PropellerHat accent={accent} />,
  // ❄️ 겨울 한정
  elfHat: () => (
    <group position={[0, 0.455, 0]}>
      <mesh material={toon('#e8506b')} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.1, 0.02, 6, 18]} />
      </mesh>
      <mesh material={toon('#3f9a6c')} position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.052, 0.1, 0.09, 12]} />
      </mesh>
      {/* 끝이 옆으로 꺾여 방울이 달랑 (상점 그림 칸 안에 들어오게 낮게) */}
      <mesh material={toon('#3f9a6c')} position={[0.045, 0.115, 0]} rotation={[0, 0, -1.1]}>
        <coneGeometry args={[0.053, 0.13, 12]} />
      </mesh>
      <mesh material={glow(NEON.gold, 1.7)} position={[0.108, 0.14, 0]}>
        <sphereGeometry args={[0.021, 8, 6]} />
      </mesh>
    </group>
  ),
  snowPin: () => (
    <group position={[0.088, 0.462, 0.075]} rotation={[-0.35, 0.6, 0.15]}>
      {[0, Math.PI / 3, (Math.PI * 2) / 3].map((r) => (
        <mesh key={r} material={glow('#dff6ff', 1.6)} rotation={[0, 0, r]}>
          <boxGeometry args={[0.085, 0.01, 0.008]} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} material={glow('#ffffff', 1.8)} position={[Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0]}>
            <octahedronGeometry args={[0.009, 0]} />
          </mesh>
        );
      })}
      <mesh material={glow('#8fdcff', 1.8)}>
        <octahedronGeometry args={[0.014, 0]} />
      </mesh>
    </group>
  ),
  // ⭐ 별 뽑기
  starCrown: () => <StarCrown />,
  // 🌱 레벨 보상
  cloverPin: () => (
    <group position={[0.052, 0.492, 0.04]} rotation={[0, 0, -0.28]}>
      <mesh material={toon('#5fae6a')} position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.006, 0.008, 0.035, 5]} />
      </mesh>
      {/* 하트 모양 잎 네 장 (앞에서 잘 보이게 살짝만 뒤로 눕힌다) */}
      <group position={[0, 0.05, 0.004]} rotation={[-0.5, 0, 0]}>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          return (
            <group key={i} position={[Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0]} rotation={[0, 0, a]}>
              {[-1, 1].map((s) => (
                <mesh key={s} material={toon(i % 2 ? '#6fcf6a' : '#8fe08a')} position={[0.005, s * 0.012, 0]} scale={[1, 1, 0.4]}>
                  <sphereGeometry args={[0.02, 8, 6]} />
                </mesh>
              ))}
            </group>
          );
        })}
        <mesh material={glow('#eaffd0', 1.4)} position={[0, 0, 0.009]}>
          <sphereGeometry args={[0.007, 6, 5]} />
        </mesh>
      </group>
    </group>
  ),
  pilotGoggles: ({ accent }) => (
    <group position={[0, 0.37, 0]}>
      {/* 머리를 두른 끈 */}
      <mesh material={toon('#7a5034')} position={[0, 0.062, 0]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
        <torusGeometry args={[0.118, 0.012, 6, 22]} />
      </mesh>
      {/* 이마 위에 올린 고글 */}
      {pair((s) => (
        <group position={[s * 0.043, 0.072, 0.108]} rotation={[-0.22, s * 0.2, 0]}>
          <mesh material={glow(NEON.gold, 0.9)}>
            <torusGeometry args={[0.03, 0.008, 6, 16]} />
          </mesh>
          <mesh material={glow('#9fe8ff', 0.9)}>
            <circleGeometry args={[0.028, 14]} />
          </mesh>
          <mesh position={[-0.008, 0.01, 0.002]}>
            <circleGeometry args={[0.007, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
      <mesh material={toon(accent)} position={[0, 0.074, 0.117]}>
        <boxGeometry args={[0.03, 0.012, 0.01]} />
      </mesh>
    </group>
  ),
  keeperCrown: () => <KeeperCrown />,
};

// ───────────────────────── 머리 모양 ─────────────────────────
// (m: 머리 색 재질, cap: 정수리를 덮는 기본 머리) => JSX
export const HAIR_EXTRA = {
  ponytail: (m, cap) => (
    <>
      {cap}
      <mesh material={m} position={[0, 0.455, -0.115]}>
        <sphereGeometry args={[0.034, 10, 8]} />
      </mesh>
      <mesh material={m} position={[0, 0.375, -0.168]} rotation={[0.42, 0, 0]}>
        <capsuleGeometry args={[0.03, 0.1, 4, 8]} />
      </mesh>
    </>
  ),
  braids: (m, cap) => (
    <>
      {cap}
      {pair((s) =>
        [0, 1, 2, 3].map((i) => (
          <mesh key={i} material={m} position={[s * (0.118 - i * 0.004), 0.335 - i * 0.042, 0.015]}>
            <sphereGeometry args={[0.032 - i * 0.003, 8, 6]} />
          </mesh>
        )),
      )}
    </>
  ),
  afro: (m) => (
    <>
      <mesh material={m} position={[0, 0.455, -0.035]}>
        <sphereGeometry args={[0.155, 14, 12]} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const a = -1.75 + (i / 8) * 3.5;
        return (
          <mesh key={i} material={m} position={[Math.sin(a) * 0.135, 0.455 + Math.cos(a) * 0.135, -0.03]}>
            <sphereGeometry args={[0.052, 8, 6]} />
          </mesh>
        );
      })}
    </>
  ),
};

// ───────────────────────── 옷 ─────────────────────────
// 기본 몸통 (어깨 0.072, 밑단 0.1)
const Torso = ({ mat, top = 0.072, bottom = 0.1, h = 0.19, y = 0.165 }) => (
  <mesh material={mat} position={[0, y, 0]}>
    <cylinderGeometry args={[top, bottom, h, 12]} />
  </mesh>
);
// 몸통 겉면의 반지름 (높이 y 에서): 단추·무늬를 겉에 붙일 때
const rAt = (y) => 0.1 - ((y - 0.07) / 0.19) * 0.028;

// ({ coat, accent }) => JSX
export const OUTFITS_EXTRA = {
  taekwondo: ({ accent }) => (
    <>
      <Torso mat={toon('#ffffff')} />
      {/* 검은 깃 (V자) */}
      {pair((s) => (
        <mesh material={toon(INK)} position={[s * 0.022, 0.215, rAt(0.215) + 0.002]} rotation={[-0.146, 0, s * 0.5]}>
          <boxGeometry args={[0.012, 0.085, 0.008]} />
        </mesh>
      ))}
      <mesh material={toon(accent)} position={[0, 0.135, 0]}>
        <cylinderGeometry args={[0.092, 0.096, 0.024, 12]} />
      </mesh>
      <mesh material={toon(accent)} position={[0, 0.135, 0.097]}>
        <boxGeometry args={[0.03, 0.026, 0.014]} />
      </mesh>
      {pair((s) => (
        <mesh material={toon(accent)} position={[s * 0.014, 0.1, 0.1]} rotation={[0, 0, s * 0.25]}>
          <boxGeometry args={[0.016, 0.055, 0.008]} />
        </mesh>
      ))}
    </>
  ),
  soccer: ({ coat, accent }) => (
    <>
      <Torso mat={toon(coat)} top={0.072} bottom={0.09} h={0.12} y={0.2} />
      <Torso mat={toon('#2f3566')} top={0.091} bottom={0.1} h={0.07} y={0.105} />
      <mesh material={toon(accent)} position={[0, 0.2, 0.0835]} rotation={[-0.15, 0, 0]}>
        <boxGeometry args={[0.03, 0.115, 0.008]} />
      </mesh>
      <mesh material={toon(accent)} position={[0, 0.258, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.066, 0.01, 5, 14]} />
      </mesh>
      <mesh material={toon('#ffffff')} position={[0, 0.072, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.099, 0.006, 4, 16]} />
      </mesh>
    </>
  ),
  pajamas: ({ coat, accent }) => (
    <>
      <Torso mat={toon(coat)} />
      {Array.from({ length: 12 }, (_, i) => {
        const y = [0.115, 0.165, 0.215][i % 3];
        const a = (i / 12) * Math.PI * 2 + (i % 3) * 0.4;
        return (
          <mesh key={i} material={toon(accent)} position={[Math.sin(a) * rAt(y), y, Math.cos(a) * rAt(y)]}>
            <sphereGeometry args={[0.011, 6, 5]} />
          </mesh>
        );
      })}
      <mesh material={toon('#ffffff')} position={[0, 0.255, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.07, 0.014, 5, 14]} />
      </mesh>
      <mesh material={toon('#ffffff')} position={[0, 0.076, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.099, 0.01, 5, 16]} />
      </mesh>
    </>
  ),
  princess: ({ coat, accent }) => (
    <>
      <mesh material={toon(coat)} position={[0, 0.14, 0]}>
        <coneGeometry args={[0.165, 0.24, 16]} />
      </mesh>
      {/* 치마 위에 한 겹 더 */}
      <mesh material={toon(accent)} position={[0, 0.185, 0]}>
        <coneGeometry args={[0.115, 0.15, 16]} />
      </mesh>
      <mesh material={toon('#ffffff')} position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.152, 0.014, 5, 22]} />
      </mesh>
      {pair((s) => (
        <mesh material={toon(coat)} position={[s * 0.07, 0.232, 0]}>
          <sphereGeometry args={[0.034, 10, 8]} />
        </mesh>
      ))}
      <mesh material={glow(NEON.gold, 1.6)} position={[0, 0.215, 0.068]} scale={[1, 1.25, 0.6]}>
        <octahedronGeometry args={[0.017, 0]} />
      </mesh>
    </>
  ),
  knight: ({ accent }) => (
    <>
      <Torso mat={toon('#c9d3e6')} />
      <mesh material={toon('#e6ecf7')} position={[0, 0.2, 0.05]} scale={[1, 1, 0.55]}>
        <sphereGeometry args={[0.07, 12, 10]} />
      </mesh>
      {pair((s) => (
        <mesh material={toon('#e6ecf7')} position={[s * 0.088, 0.24, 0]} scale={[1, 0.75, 1]}>
          <sphereGeometry args={[0.04, 10, 8]} />
        </mesh>
      ))}
      <mesh material={toon('#5f6c8a')} position={[0, 0.135, 0]}>
        <cylinderGeometry args={[0.092, 0.096, 0.02, 12]} />
      </mesh>
      {/* 허리 아래 갑옷 치마 */}
      <mesh material={toon(accent)} position={[0, 0.095, 0]}>
        <cylinderGeometry args={[0.097, 0.108, 0.055, 8]} />
      </mesh>
      <mesh material={glow(accent, 1.5)} position={[0, 0.205, 0.092]} scale={[1, 1.3, 0.5]}>
        <octahedronGeometry args={[0.02, 0]} />
      </mesh>
    </>
  ),
  ninja: ({ accent }) => (
    <>
      <Torso mat={toon('#2f3352')} />
      <mesh material={toon(accent)} position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.091, 0.095, 0.03, 12]} />
      </mesh>
      {/* 어깨에서 허리로 비스듬한 끈 */}
      <mesh material={toon('#4a4f78')} position={[0, 0.2, 0.084]} rotation={[-0.146, 0, 0.75]}>
        <boxGeometry args={[0.016, 0.13, 0.008]} />
      </mesh>
      <mesh material={glow('#dfe9ff', 1.2)} position={[-0.02, 0.185, 0.094]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 0.3]}>
        <octahedronGeometry args={[0.02, 0]} />
      </mesh>
      {/* 허리끈 매듭 */}
      {pair((s) => (
        <mesh material={toon(accent)} position={[0.085 + s * 0.006, 0.105, 0.04]} rotation={[0, 0, s * 0.3]}>
          <boxGeometry args={[0.014, 0.06, 0.008]} />
        </mesh>
      ))}
    </>
  ),
  // ❄️ 겨울 한정
  puffer: ({ coat, accent }) => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={toon(coat)} position={[0, 0.232 - i * 0.047, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.95]}>
          <torusGeometry args={[0.052 + i * 0.009, 0.034, 8, 18]} />
        </mesh>
      ))}
      <mesh material={toon(coat)} position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 0.17, 12]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={glow(accent, 1.1)} position={[0, 0.232 - i * 0.047, 0.087 + i * 0.009]}>
          <sphereGeometry args={[0.008, 6, 5]} />
        </mesh>
      ))}
      <mesh material={toon('#ffffff')} position={[0, 0.266, -0.004]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.07, 0.025, 6, 16]} />
      </mesh>
    </>
  ),
  xmasSweater: () => (
    <>
      <Torso mat={toon('#c9404a')} />
      <mesh material={toon('#3f9a6c')} position={[0, 0.083, 0]}>
        <cylinderGeometry args={[0.099, 0.102, 0.03, 12]} />
      </mesh>
      {/* 흰 뾰족 무늬 띠 */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const y = 0.125;
        return (
          <mesh key={i} material={toon('#ffffff')} position={[Math.sin(a) * (rAt(y) + 0.001), y, Math.cos(a) * (rAt(y) + 0.001)]} rotation={[0, a, 0]} scale={[1, 1, 0.3]}>
            <coneGeometry args={[0.016, 0.028, 4]} />
          </mesh>
        );
      })}
      {/* 가슴의 트리와 별 */}
      {[0, 1].map((i) => (
        <mesh key={i} material={toon('#3f9a6c')} position={[0, 0.188 + i * 0.026, rAt(0.2) + 0.004 - i * 0.004]} scale={[1, 1, 0.35]}>
          <coneGeometry args={[0.03 - i * 0.008, 0.04, 6]} />
        </mesh>
      ))}
      <mesh material={glow(NEON.gold, 1.7)} position={[0, 0.24, rAt(0.24) + 0.004]}>
        <octahedronGeometry args={[0.011, 0]} />
      </mesh>
      <mesh material={toon('#ffffff')} position={[0, 0.258, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.068, 0.012, 5, 14]} />
      </mesh>
    </>
  ),
};

// ───────────────────────── 소품 ─────────────────────────
// ({ accent }) => JSX
export const ACCS_EXTRA = {
  sword: ({ accent }) => (
    <group position={[0.128, 0.115, 0.07]} rotation={[0.3, 0, -0.22]}>
      <mesh material={toon(BARK)}>
        <cylinderGeometry args={[0.009, 0.009, 0.045, 6]} />
      </mesh>
      <mesh material={glow(NEON.gold, 1.1)} position={[0, -0.028, 0]}>
        <sphereGeometry args={[0.012, 6, 5]} />
      </mesh>
      <mesh material={toon(accent)} position={[0, 0.028, 0]}>
        <boxGeometry args={[0.065, 0.014, 0.018]} />
      </mesh>
      <mesh material={glow('#dfe9ff', 0.9)} position={[0, 0.115, 0]}>
        <boxGeometry args={[0.022, 0.16, 0.008]} />
      </mesh>
      <mesh material={glow('#dfe9ff', 0.9)} position={[0, 0.207, 0]} scale={[1, 1, 0.36]}>
        <coneGeometry args={[0.0155, 0.026, 4]} />
      </mesh>
    </group>
  ),
  shield: ({ accent }) => (
    <group position={[-0.122, 0.165, 0.055]} rotation={[0, -0.55, 0]}>
      <mesh material={toon(accent)} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.068, 0.068, 0.014, 18]} />
      </mesh>
      <mesh material={toon('#dfe6f5')}>
        <torusGeometry args={[0.068, 0.009, 6, 20]} />
      </mesh>
      <mesh material={glow(NEON.gold, 1.5)} position={[0, 0, 0.014]} scale={[1, 1, 0.4]}>
        <octahedronGeometry args={[0.026, 0]} />
      </mesh>
    </group>
  ),
  guitar: ({ accent }) => (
    <group position={[0.01, 0.155, 0.105]} rotation={[-0.1, 0, 0.85]}>
      <mesh material={toon('#d39a5a')} position={[0, -0.03, 0]} scale={[1, 1, 0.32]}>
        <sphereGeometry args={[0.05, 12, 10]} />
      </mesh>
      <mesh material={toon('#d39a5a')} position={[0, 0.028, 0]} scale={[1, 1, 0.32]}>
        <sphereGeometry args={[0.038, 12, 10]} />
      </mesh>
      <mesh material={toon('#5a3a28')} position={[0, -0.012, 0.016]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.004, 12]} />
      </mesh>
      <mesh material={toon('#7a5034')} position={[0, 0.11, 0.006]}>
        <boxGeometry args={[0.016, 0.12, 0.01]} />
      </mesh>
      <mesh material={toon(accent)} position={[0, 0.178, 0.006]}>
        <boxGeometry args={[0.028, 0.03, 0.012]} />
      </mesh>
    </group>
  ),
  soccerBall: () => (
    <group position={[0.135, 0.046, 0.09]}>
      <mesh material={toon('#ffffff')}>
        <sphereGeometry args={[0.046, 12, 10]} />
      </mesh>
      {[
        [0, 0.55, 0.83],
        [0.78, 0.2, 0.6],
        [-0.78, 0.2, 0.6],
        [0.45, -0.7, 0.55],
        [-0.45, -0.7, 0.55],
        [0, 0.95, -0.3],
        [0.6, 0.1, -0.8],
        [-0.6, 0.1, -0.8],
      ].map(([x, y, z], i) => (
        <mesh key={i} material={toon(INK)} position={[x * 0.04, y * 0.04, z * 0.04]}>
          <sphereGeometry args={[0.014, 6, 5]} />
        </mesh>
      ))}
    </group>
  ),
  iceCream: ({ accent }) => (
    <group position={[0.125, 0.15, 0.075]} rotation={[0.1, 0, -0.15]}>
      <mesh material={toon('#e9b872')} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.024, 0.075, 8]} />
      </mesh>
      <mesh material={toon(accent)} position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.031, 10, 8]} />
      </mesh>
      <mesh material={toon('#fff1c9')} position={[0, 0.09, 0]}>
        <sphereGeometry args={[0.025, 10, 8]} />
      </mesh>
      <mesh material={glow('#ff5c6c', 1.2)} position={[0, 0.118, 0]}>
        <sphereGeometry args={[0.01, 6, 5]} />
      </mesh>
    </group>
  ),
  cottonCandy: () => (
    <group position={[0.125, 0.1, 0.075]} rotation={[0.1, 0, -0.18]}>
      <mesh material={toon('#ffffff')} position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.13, 5]} />
      </mesh>
      {[
        [0, 0.13, 0, 0.042, '#ffb3d9'],
        [0.026, 0.115, 0.01, 0.03, '#ffc6e4'],
        [-0.026, 0.118, -0.008, 0.03, '#bfe6ff'],
        [0.004, 0.165, 0.004, 0.03, '#ffc6e4'],
        [-0.012, 0.142, 0.026, 0.026, '#ffb3d9'],
      ].map(([x, y, z, r, c], i) => (
        <mesh key={i} material={toon(c)} position={[x, y, z]}>
          <sphereGeometry args={[r, 10, 8]} />
        </mesh>
      ))}
    </group>
  ),
  camera: ({ accent }) => (
    <group position={[0, 0.185, 0.098]} rotation={[-0.15, 0, 0]}>
      <mesh material={toon('#3b3f5e')}>
        <boxGeometry args={[0.075, 0.048, 0.03]} />
      </mesh>
      <mesh material={toon(accent)} position={[-0.02, 0.03, 0]}>
        <boxGeometry args={[0.024, 0.014, 0.022]} />
      </mesh>
      <mesh material={toon('#dfe6f5')} position={[0.006, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.016, 12]} />
      </mesh>
      <mesh material={glow(NEON.cyan, 1.2)} position={[0.006, 0, 0.029]}>
        <circleGeometry args={[0.014, 12]} />
      </mesh>
      <mesh material={glow('#fff4b0', 1.6)} position={[0.028, 0.014, 0.016]}>
        <sphereGeometry args={[0.005, 6, 4]} />
      </mesh>
    </group>
  ),
  // ❄️ 겨울 한정
  hotChoco: () => (
    <group position={[0.125, 0.155, 0.075]}>
      <mesh material={toon('#d9363e')}>
        <cylinderGeometry args={[0.03, 0.026, 0.05, 12]} />
      </mesh>
      <mesh material={toon('#d9363e')} position={[0.034, 0, 0]}>
        <torusGeometry args={[0.016, 0.006, 5, 10]} />
      </mesh>
      <mesh material={toon('#7a4a30')} position={[0, 0.0255, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.003, 12]} />
      </mesh>
      <mesh material={toon('#ffffff')} position={[0, 0.034, 0]} scale={[1, 0.6, 1]}>
        <sphereGeometry args={[0.021, 10, 8]} />
      </mesh>
      <mesh material={toon('#ffffff')} position={[0.004, 0.05, 0.002]} scale={[1, 0.8, 1]}>
        <sphereGeometry args={[0.011, 8, 6]} />
      </mesh>
      <mesh material={glow('#ff9fb4', 0.8)} position={[-0.008, 0.044, 0.012]}>
        <boxGeometry args={[0.01, 0.01, 0.01]} />
      </mesh>
    </group>
  ),
  snowball: () => (
    <>
      <mesh material={toon('#ffffff')} position={[0.125, 0.165, 0.08]}>
        <sphereGeometry args={[0.036, 12, 10]} />
      </mesh>
      {[
        [-0.135, 0.03, 0.07],
        [-0.185, 0.03, 0.03],
        [-0.158, 0.076, 0.05],
      ].map((p, i) => (
        <mesh key={i} material={toon(i === 2 ? '#ffffff' : '#eef6ff')} position={p}>
          <sphereGeometry args={[0.03, 10, 8]} />
        </mesh>
      ))}
    </>
  ),
  bell: () => (
    <group position={[0.125, 0.16, 0.075]} rotation={[0, 0, -0.2]}>
      <mesh material={glow(NEON.gold, 1.2)}>
        <cylinderGeometry args={[0.012, 0.038, 0.05, 12]} />
      </mesh>
      <mesh material={glow(NEON.gold, 1.2)} position={[0, 0.025, 0]}>
        <sphereGeometry args={[0.014, 8, 6]} />
      </mesh>
      <mesh material={glow(NEON.gold, 1.2)} position={[0, -0.027, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.038, 0.005, 5, 14]} />
      </mesh>
      <mesh material={toon('#b9733f')} position={[0, -0.036, 0]}>
        <sphereGeometry args={[0.011, 6, 5]} />
      </mesh>
      {/* 빨간 리본과 잎 */}
      {pair((s) => (
        <mesh material={toon('#e8506b')} position={[s * 0.02, 0.047, 0]} rotation={[0, 0, s * Math.PI * 0.5]}>
          <coneGeometry args={[0.014, 0.03, 4]} />
        </mesh>
      ))}
      <mesh material={toon('#3f9a6c')} position={[0, 0.062, 0]} scale={[1.6, 0.6, 0.5]}>
        <sphereGeometry args={[0.012, 6, 5]} />
      </mesh>
    </group>
  ),
};

// ───────────────────────── 망토 ─────────────────────────
// 색이 정해진 망토, 그리고 흰 털이 달린 겨울 망토
export const CAPE_FIXED = { xmas: '#d9363e', snow: '#bfe6ff', galaxy: '#2a1f5c', keeper: '#27336e' };
// 세로 줄무늬 망토: 색 띠를 나란히 (glow: 스스로 빛난다)
export const CAPE_STRIPES = {
  rainbow: { colors: ['#ff7a7a', '#ffb84a', '#ffe066', '#8fe08a', '#7cc4ff', '#c79bff'] },
  aurora: { colors: ['#6ff3ff', '#8fffc8', '#b48cff', '#ff8fd0', '#b48cff', '#8fffc8', '#6ff3ff'], glow: 0.9 }, // 🌱 레벨 35 보상
};
export const CAPE_FUR = new Set(['xmas', 'snow']);

// ───────────────────────── 탈것 ─────────────────────────
// lift: 캐릭터를 띄우는 높이 · sit: 앉는다(다리를 앞으로) · hover: 둥실둥실 · lean: 움직일 때 앞으로 숙임 · wobble: 움직일 때 좌우 흔들림
// hideLegs: 다리가 안 보인다 (차 안)
export const RIDES = {
  skateboard: { lift: 0.047, lean: 0.06, wobble: 0.035 },
  cloud: { lift: 0.12, hover: 0.014, lean: 0.07 },
  broom: { lift: 0.17, sit: true, hover: 0.014, lean: 0.12 },
  car: { lift: 0, sit: true, hideLegs: true, lean: 0, wobble: 0.012 },
  sled: { lift: 0, sit: true, lean: 0.05, wobble: 0.02 },
  snowboard: { lift: 0.024, lean: 0.1, wobble: 0.05 },
  // 🌱 레벨 보상
  starBoard: { lift: 0.085, hover: 0.012, lean: 0.1, wobble: 0.03 },
  meteor: { lift: 0.13, sit: true, hover: 0.014, lean: 0.12 },
};

// 탈것의 모양. 발 높이가 y 0 (땅은 y -lift)
export function Ride({ type, accent }) {
  if (type === 'skateboard')
    return (
      <group>
        <mesh material={toon(accent)} position={[0, -0.009, 0]}>
          <boxGeometry args={[0.1, 0.012, 0.25]} />
        </mesh>
        {pair((s) => (
          <group>
            <mesh material={toon(accent)} position={[0, -0.009, s * 0.125]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.24]}>
              <cylinderGeometry args={[0.05, 0.05, 0.05, 14, 1, false, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI]} />
            </mesh>
            <mesh material={toon('#5f6c8a')} position={[0, -0.024, s * 0.09]}>
              <boxGeometry args={[0.07, 0.01, 0.02]} />
            </mesh>
            {[-1, 1].map((x) => (
              <mesh key={x} material={toon('#fff1c9')} position={[x * 0.042, -0.031, s * 0.09]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.016, 0.016, 0.016, 10]} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh material={glow(NEON.gold, 1.2)} position={[0, -0.002, 0.07]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 0.2]}>
          <octahedronGeometry args={[0.022, 0]} />
        </mesh>
      </group>
    );
  if (type === 'snowboard')
    return (
      <group rotation={[0, 0.3, 0]}>
        <mesh material={toon(accent)} position={[0, -0.012, 0]}>
          <boxGeometry args={[0.105, 0.011, 0.3]} />
        </mesh>
        {pair((s) => (
          <mesh material={toon(accent)} position={[0, -0.008, s * 0.155]} rotation={[-s * 0.22, 0, 0]}>
            <cylinderGeometry args={[0.0525, 0.0525, 0.011, 14]} />
          </mesh>
        ))}
        <mesh material={toon('#ffffff')} position={[0, -0.0055, 0]}>
          <boxGeometry args={[0.03, 0.002, 0.3]} />
        </mesh>
        {pair((s) => (
          <mesh material={toon('#3b3f5e')} position={[0, -0.002, s * 0.075]}>
            <boxGeometry args={[0.105, 0.012, 0.022]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'cloud')
    return (
      <group position={[0, -0.045, 0]}>
        {[
          [0, 0, 0, 0.085],
          [0.085, -0.008, 0.02, 0.06],
          [-0.085, -0.008, -0.01, 0.062],
          [0.02, -0.008, 0.09, 0.058],
          [-0.03, -0.008, -0.09, 0.06],
          [0.07, -0.012, -0.07, 0.048],
          [-0.07, -0.012, 0.075, 0.048],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} material={toon('#ffffff')} position={[x, y, z]} scale={[1, 0.72, 1]}>
            <sphereGeometry args={[r, 12, 10]} />
          </mesh>
        ))}
        {[
          [0.13, 0.03, -0.05],
          [-0.12, 0.04, 0.06],
        ].map((p, i) => (
          <mesh key={i} material={glow(NEON.gold, 1.6)} position={p}>
            <octahedronGeometry args={[0.012, 0]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'broom')
    return (
      <group position={[0, 0.062, 0]}>
        <mesh material={toon(BARK)} position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.42, 6]} />
        </mesh>
        <mesh material={toon('#e9c46a')} position={[0, 0, -0.25]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.055, 0.16, 10]} />
        </mesh>
        <mesh material={toon(accent)} position={[0, 0, -0.185]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.03, 0.03, 10]} />
        </mesh>
        {[
          [0.03, 0.02, -0.36],
          [-0.035, -0.01, -0.39],
          [0.005, 0.035, -0.42],
        ].map((p, i) => (
          <mesh key={i} material={glow(i === 1 ? '#bff6ff' : NEON.gold, 1.7)} position={p}>
            <octahedronGeometry args={[0.012 - i * 0.002, 0]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'car')
    return (
      <group>
        <mesh material={toon(accent)} position={[0, 0.075, 0.01]}>
          <boxGeometry args={[0.235, 0.085, 0.34]} />
        </mesh>
        {/* 앞머리와 뒤꽁무니를 둥글게 */}
        {pair((s) => (
          <mesh material={toon(accent)} position={[0, 0.075, 0.01 + s * 0.17]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0425, 0.0425, 0.235, 12]} />
          </mesh>
        ))}
        <mesh material={glass()} position={[0, 0.15, 0.125]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.2, 0.07, 0.008]} />
        </mesh>
        {pair((s) =>
          [-1, 1].map((f) => (
            <group key={f} position={[s * 0.12, 0.04, 0.01 + f * 0.105]} rotation={[0, 0, Math.PI / 2]}>
              <mesh material={toon('#3b3f5e')}>
                <cylinderGeometry args={[0.04, 0.04, 0.03, 14]} />
              </mesh>
              <mesh material={toon('#dfe6f5')} position={[0, -s * 0.012, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 0.01, 10]} />
              </mesh>
            </group>
          )),
        )}
        {pair((s) => (
          <mesh material={glow('#fff4b0', 1.7)} position={[s * 0.075, 0.085, 0.218]}>
            <sphereGeometry args={[0.018, 8, 6]} />
          </mesh>
        ))}
        <mesh material={toon('#ffffff')} position={[0, 0.118, 0.01]}>
          <boxGeometry args={[0.24, 0.006, 0.345]} />
        </mesh>
        <mesh material={glow('#ff5c6c', 1.3)} position={[0, 0.085, -0.208]}>
          <boxGeometry args={[0.16, 0.014, 0.008]} />
        </mesh>
      </group>
    );
  if (type === 'starBoard')
    return (
      <group position={[0, -0.02, 0]}>
        {/* 다섯 갈래 별 모양 판 */}
        <mesh material={glow(NEON.gold, 1.2)} rotation={[0, Math.PI / 10, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.016, 5]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <mesh key={i} material={glow(NEON.gold, 1.2)} position={[Math.sin(a) * 0.118, 0, Math.cos(a) * 0.118]} rotation={[Math.PI / 2, 0, -a]} scale={[1, 1, 0.16]}>
              <coneGeometry args={[0.05, 0.1, 3]} />
            </mesh>
          );
        })}
        <mesh material={glow('#fff8d0', 1.9)} position={[0, 0.009, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.045, 16]} />
        </mesh>
        {/* 뒤로 흩날리는 별가루 */}
        {[
          [0.03, 0.0, -0.2, '#fff4b0'],
          [-0.04, 0.02, -0.25, '#6ff3ff'],
          [0.01, -0.01, -0.3, '#ff8fd0'],
        ].map(([x, y, z, c], i) => (
          <mesh key={i} material={glow(c, 1.8)} position={[x, y, z]}>
            <octahedronGeometry args={[0.014 - i * 0.003, 0]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'meteor')
    return (
      <group position={[0, 0.0, 0]}>
        <mesh material={toon('#7b7396')} position={[0, 0.0, 0.01]} scale={[1, 0.7, 1.25]}>
          <dodecahedronGeometry args={[0.105, 0]} />
        </mesh>
        {[
          [0.05, 0.045, 0.06, 0.02],
          [-0.06, 0.03, -0.02, 0.026],
          [0.02, 0.05, -0.07, 0.018],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} material={glow(['#6ff3ff', '#ffd76a', '#ff8fd0'][i], 1.6)} position={[x, y, z]}>
            <sphereGeometry args={[r, 8, 6]} />
          </mesh>
        ))}
        {/* 불꽃 꼬리 */}
        {[
          [0.075, '#ff8a4a', 0.26],
          [0.05, '#ffd76a', 0.2],
          [0.028, '#fff8d0', 0.14],
        ].map(([r, c, len], i) => (
          <mesh key={i} material={glow(c, 1.5 + i * 0.3)} position={[0, 0.0, -0.1 - len / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[r, len, 8]} />
          </mesh>
        ))}
        {[
          [0.07, 0.03, -0.3],
          [-0.06, -0.02, -0.36],
        ].map((p, i) => (
          <mesh key={i} material={glow('#ffd76a', 1.9)} position={p}>
            <octahedronGeometry args={[0.014, 0]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'sled')
    return (
      <group>
        {/* 앉는 판 */}
        <mesh material={toon('#d9363e')} position={[0, 0.062, 0.02]}>
          <boxGeometry args={[0.17, 0.014, 0.33]} />
        </mesh>
        {[-0.045, 0.045].map((x) => (
          <mesh key={x} material={toon('#f2b8bc')} position={[x, 0.0695, 0.02]}>
            <boxGeometry args={[0.012, 0.002, 0.33]} />
          </mesh>
        ))}
        {/* 등받이 */}
        <mesh material={toon('#d9363e')} position={[0, 0.115, -0.15]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.17, 0.1, 0.014]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[0, 0.168, -0.16]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.014, 0.15, 4, 8]} />
        </mesh>
        {pair((s) => (
          <group position={[s * 0.075, 0, 0]}>
            {/* 날과 앞으로 말려 올라간 코 */}
            <mesh material={glow(NEON.gold, 0.9)} position={[0, 0.007, 0]}>
              <boxGeometry args={[0.014, 0.014, 0.4]} />
            </mesh>
            <mesh material={glow(NEON.gold, 0.9)} position={[0, 0.052, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
              <torusGeometry args={[0.045, 0.007, 6, 12, Math.PI]} />
            </mesh>
            {[-0.1, 0.1].map((z) => (
              <mesh key={z} material={glow(NEON.gold, 0.9)} position={[0, 0.034, z]}>
                <boxGeometry args={[0.012, 0.05, 0.012]} />
              </mesh>
            ))}
          </group>
        ))}
        {/* 앞에 단 방울 */}
        <mesh material={glow(NEON.gold, 1.7)} position={[0, 0.085, 0.19]}>
          <sphereGeometry args={[0.016, 8, 6]} />
        </mesh>
        <mesh material={toon('#3f9a6c')} position={[0, 0.097, 0.2]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.006, 0.14, 4, 6]} />
        </mesh>
      </group>
    );
  return null;
}

