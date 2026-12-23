// 겨울 대규모 업데이트에서 늘어난 종족의 머리 꾸밈(귀·주둥이·뿔 등)과 꼬리.
// 머리 공(반지름 0.12, 가운데 y 0.37)과 눈(z 0.108)은 Character.jsx 가 그린다. 여기서는 그 위에 얹는 것만.
import { toon, glow } from './materials';
import { NEON } from '../theme/tokens';

const INK = '#2a2346';
const CREAM = '#fff4e6';
const PINK = '#ffb3c7';
const HY = 0.37; // 머리 가운데 높이

// 좌우 한 쌍
const pair = (fn) => [-1, 1].map((s) => <group key={s}>{fn(s)}</group>);

// 동그란 귀 (안쪽 색이 있으면 앞에 작은 동그라미)
function RoundEars({ mat, inner, r = 0.04, x = 0.085, y = 0.47, z = 0 }) {
  return pair((s) => (
    <group position={[s * x, y, z]}>
      <mesh material={mat}>
        <sphereGeometry args={[r, 10, 8]} />
      </mesh>
      {inner && (
        <mesh material={toon(inner)} position={[0, -r * 0.05, r * 0.52]} scale={[0.6, 0.6, 0.62]}>
          <sphereGeometry args={[r, 8, 6]} />
        </mesh>
      )}
    </group>
  ));
}

// 주둥이 (밝은 동그라미 + 코)
function Muzzle({ color = CREAM, nose = INK, r = 0.045, noseR = 0.013 }) {
  return (
    <>
      <mesh material={toon(color)} position={[0, 0.33, 0.1]} scale={[1, 0.75, 0.8]}>
        <sphereGeometry args={[r, 10, 8]} />
      </mesh>
      <mesh material={toon(nose)} position={[0, 0.345, 0.1 + r * 0.86]}>
        <sphereGeometry args={[noseR, 8, 6]} />
      </mesh>
    </>
  );
}

const RAINBOW = ['#ff7a7a', '#ffb84a', '#ffe066', '#8fe08a', '#7cc4ff', '#c79bff'];

// 종족별 머리 꾸밈: ({ fur, skin, accent }) => JSX
export const SPECIES_EXTRA = {
  panda: ({ fur }) => (
    <>
      <RoundEars mat={toon('#3b3f5e')} r={0.042} x={0.088} y={0.468} />
      {/* 눈 둘레의 검은 무늬 (눈은 반짝이를 넣어 보이게 한다) */}
      {pair((s) => (
        <mesh material={toon('#3b3f5e')} position={[s * 0.045, 0.368, 0.089]} rotation={[0, 0, s * 0.45]} scale={[0.95, 1.25, 0.5]}>
          <sphereGeometry args={[0.03, 10, 8]} />
        </mesh>
      ))}
      <mesh material={fur} position={[0, 0.33, 0.1]} scale={[1, 0.7, 0.7]}>
        <sphereGeometry args={[0.036, 10, 8]} />
      </mesh>
      <mesh material={toon(INK)} position={[0, 0.34, 0.128]}>
        <sphereGeometry args={[0.011, 8, 6]} />
      </mesh>
    </>
  ),
  tiger: ({ fur }) => (
    <>
      <RoundEars mat={fur} inner="#ffffff" r={0.038} />
      <Muzzle nose="#ff8fa8" />
      {/* 이마와 볼의 줄무늬 */}
      {[-0.035, 0, 0.035].map((x) => (
        <mesh key={x} material={toon('#5a3a28')} position={[x, 0.468 - Math.abs(x) * 0.35, 0.068 - Math.abs(x) * 0.2]} rotation={[-0.75, 0, 0]}>
          <boxGeometry args={[0.012, 0.04, 0.012]} />
        </mesh>
      ))}
      {pair((s) =>
        [0.39, 0.355].map((y) => (
          <mesh key={y} material={toon('#5a3a28')} position={[s * 0.112, y, 0.03]} rotation={[0, s * 0.9, 0]}>
            <boxGeometry args={[0.03, 0.01, 0.012]} />
          </mesh>
        )),
      )}
    </>
  ),
  koala: ({ fur }) => (
    <>
      <RoundEars mat={fur} inner="#ffffff" r={0.056} x={0.115} y={0.435} />
      <mesh material={toon('#4a4560')} position={[0, 0.342, 0.112]} scale={[0.8, 1.15, 0.7]}>
        <sphereGeometry args={[0.024, 10, 8]} />
      </mesh>
    </>
  ),
  pig: ({ fur }) => (
    <>
      {pair((s) => (
        <mesh material={fur} position={[s * 0.078, 0.468, 0.02]} rotation={[0.5, 0, -s * 0.5]}>
          <coneGeometry args={[0.036, 0.06, 4]} />
        </mesh>
      ))}
      <mesh material={toon('#ff9fb4')} position={[0, 0.338, 0.118]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.033, 0.03, 12]} />
      </mesh>
      {[-0.011, 0.011].map((x) => (
        <mesh key={x} material={toon('#d96a86')} position={[x, 0.338, 0.134]}>
          <sphereGeometry args={[0.006, 6, 4]} />
        </mesh>
      ))}
    </>
  ),
  lion: ({ fur }) => (
    <>
      {/* 갈기: 얼굴 둘레를 빙 두른다 */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} material={toon('#b9733f')} position={[Math.sin(a) * 0.118, HY + Math.cos(a) * 0.118, -0.012]}>
            <sphereGeometry args={[0.044, 8, 6]} />
          </mesh>
        );
      })}
      <mesh material={toon('#b9733f')} position={[0, HY, -0.05]} scale={[1.15, 1.15, 0.8]}>
        <sphereGeometry args={[0.12, 12, 10]} />
      </mesh>
      <RoundEars mat={fur} r={0.03} x={0.07} y={0.478} z={0.035} />
      <Muzzle nose="#7a5034" />
    </>
  ),
  dragon: ({ fur, accent }) => (
    <>
      {pair((s) => (
        <mesh material={toon('#fff1c9')} position={[s * 0.06, 0.492, 0]} rotation={[-0.25, 0, -s * 0.35]}>
          <coneGeometry args={[0.02, 0.075, 6]} />
        </mesh>
      ))}
      {/* 머리 뒤로 내려가는 가시 */}
      {[0, 1, 2].map((i) => {
        const a = 0.35 + i * 0.6;
        return (
          <mesh key={i} material={toon(accent)} position={[0, HY + Math.cos(a) * 0.125, -Math.sin(a) * 0.125]} rotation={[-a, 0, 0]}>
            <coneGeometry args={[0.022, 0.05, 4]} />
          </mesh>
        );
      })}
      <mesh material={fur} position={[0, 0.333, 0.098]} scale={[1.15, 0.78, 0.85]}>
        <sphereGeometry args={[0.05, 10, 8]} />
      </mesh>
      {[-0.017, 0.017].map((x) => (
        <mesh key={x} material={toon(INK)} position={[x, 0.343, 0.138]}>
          <sphereGeometry args={[0.006, 6, 4]} />
        </mesh>
      ))}
    </>
  ),
  mouse: ({ fur }) => (
    <>
      {pair((s) => (
        <group position={[s * 0.105, 0.462, -0.005]} scale={[1, 1, 0.3]}>
          <mesh material={fur}>
            <sphereGeometry args={[0.058, 12, 10]} />
          </mesh>
          <mesh material={toon(PINK)} position={[0, 0, 0.03]} scale={0.68}>
            <sphereGeometry args={[0.058, 10, 8]} />
          </mesh>
        </group>
      ))}
      <mesh material={toon('#ff9fb4')} position={[0, 0.345, 0.119]}>
        <sphereGeometry args={[0.012, 8, 6]} />
      </mesh>
      {pair((s) => (
        <mesh material={toon(CREAM)} position={[s * 0.012, 0.318, 0.112]}>
          <boxGeometry args={[0.014, 0.02, 0.008]} />
        </mesh>
      ))}
    </>
  ),
  monkey: ({ fur }) => (
    <>
      {/* 밝은 얼굴: 눈 둘레 두 동그라미 + 주둥이 */}
      {pair((s) => (
        <mesh material={toon('#f3d7b4')} position={[s * 0.04, 0.376, 0.073]}>
          <sphereGeometry args={[0.044, 12, 10]} />
        </mesh>
      ))}
      <mesh material={toon('#f3d7b4')} position={[0, 0.333, 0.082]} scale={[1.15, 0.8, 0.85]}>
        <sphereGeometry args={[0.05, 12, 10]} />
      </mesh>
      {pair((s) => (
        <group position={[s * 0.122, 0.375, 0]} scale={[0.5, 1, 1]}>
          <mesh material={fur}>
            <sphereGeometry args={[0.042, 10, 8]} />
          </mesh>
          <mesh material={toon('#f3d7b4')} position={[s * 0.02, 0, 0.012]} scale={0.6}>
            <sphereGeometry args={[0.042, 8, 6]} />
          </mesh>
        </group>
      ))}
      {[-0.008, 0.008].map((x) => (
        <mesh key={x} material={toon('#7a5034')} position={[x, 0.343, 0.124]}>
          <sphereGeometry args={[0.004, 5, 4]} />
        </mesh>
      ))}
    </>
  ),
  duck: ({ fur }) => (
    <>
      <mesh material={toon('#ff9f3a')} position={[0, 0.336, 0.122]} scale={[1.25, 0.42, 1]}>
        <sphereGeometry args={[0.04, 10, 8]} />
      </mesh>
      {/* 머리 위 깃털 */}
      {[-0.3, 0.1, 0.5].map((r) => (
        <mesh key={r} material={fur} position={[r * 0.03, 0.5, -0.01]} rotation={[-0.3, 0, -r]}>
          <coneGeometry args={[0.014, 0.05, 5]} />
        </mesh>
      ))}
    </>
  ),
  axolotl: ({ accent }) => (
    <>
      {/* 양옆의 깃털 아가미 */}
      {pair((s) =>
        [0.42, 0.37, 0.32].map((y, i) => (
          <mesh key={y} material={toon('#ff7fa5')} position={[s * 0.135, y, -0.01]} rotation={[0, 0, -s * (Math.PI / 2 + (1 - i) * 0.5)]}>
            <coneGeometry args={[0.02, 0.085, 5]} />
          </mesh>
        )),
      )}
      {pair((s) => (
        <mesh material={glow(accent, 0.8)} position={[s * 0.176, 0.37, -0.01]}>
          <sphereGeometry args={[0.008, 6, 4]} />
        </mesh>
      ))}
    </>
  ),
  // ❄️ 겨울 한정
  snowman: () => (
    <>
      <mesh material={toon('#ff9a4a')} position={[0, 0.346, 0.155]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.019, 0.085, 8]} />
      </mesh>
      {/* 나뭇가지 팔 */}
      {pair((s) => (
        <group position={[s * 0.1, 0.19, 0]} rotation={[0, 0, -s * 1.05]}>
          <mesh material={toon('#8a5a3a')} position={[0, 0.045, 0]}>
            <cylinderGeometry args={[0.005, 0.007, 0.09, 5]} />
          </mesh>
          <mesh material={toon('#8a5a3a')} position={[s * 0.012, 0.085, 0]} rotation={[0, 0, -s * 0.7]}>
            <cylinderGeometry args={[0.004, 0.005, 0.035, 5]} />
          </mesh>
        </group>
      ))}
    </>
  ),
  gingerbread: () => (
    <>
      {/* 이마의 흰 아이싱 물결 */}
      {[-0.54, -0.27, 0, 0.27, 0.54].map((a, i) => (
        <group key={a} rotation={[0, a, 0]}>
          <mesh material={toon('#ffffff')} position={[0, HY + Math.sin(0.72) * 0.121, Math.cos(0.72) * 0.121]} rotation={[-0.72, 0, i % 2 ? 0 : Math.PI]}>
            <torusGeometry args={[0.0165, 0.006, 5, 10, Math.PI]} />
          </mesh>
        </group>
      ))}
      {/* 볼의 분홍 사탕 */}
      {pair((s) => (
        <mesh material={glow('#ff8fb0', 0.7)} position={[s * 0.082, 0.33, 0.082]}>
          <sphereGeometry args={[0.012, 8, 6]} />
        </mesh>
      ))}
      {/* 젤리 단추 */}
      {[
        ['#ff6b6b', 0.215],
        ['#8fe08a', 0.165],
      ].map(([c, y]) => (
        <mesh key={y} material={glow(c, 0.9)} position={[0, y, y > 0.2 ? 0.08 : 0.092]}>
          <sphereGeometry args={[0.013, 8, 6]} />
        </mesh>
      ))}
    </>
  ),
  reindeer: ({ fur }) => (
    <>
      {pair((s) => (
        <group>
          <mesh material={toon('#e2bf98')} position={[s * 0.06, 0.525, 0]} rotation={[0, 0, -s * 0.32]}>
            <cylinderGeometry args={[0.008, 0.011, 0.11, 5]} />
          </mesh>
          <mesh material={toon('#e2bf98')} position={[s * 0.098, 0.548, 0]} rotation={[0, 0, -s * 1.05]}>
            <cylinderGeometry args={[0.007, 0.009, 0.06, 5]} />
          </mesh>
          <mesh material={toon('#e2bf98')} position={[s * 0.056, 0.57, 0.012]} rotation={[0.5, 0, s * 0.35]}>
            <cylinderGeometry args={[0.006, 0.008, 0.05, 5]} />
          </mesh>
          <mesh material={fur} position={[s * 0.118, 0.425, 0]} rotation={[0, 0, -s * 1.15]} scale={[0.7, 1, 0.45]}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </mesh>
        </group>
      ))}
      <mesh material={toon('#f3d7b4')} position={[0, 0.33, 0.1]} scale={[1, 0.75, 0.8]}>
        <sphereGeometry args={[0.045, 10, 8]} />
      </mesh>
      <mesh material={glow('#ff4d4d', 1.8)} position={[0, 0.347, 0.14]}>
        <sphereGeometry args={[0.018, 8, 6]} />
      </mesh>
    </>
  ),
  // ⭐ 별 뽑기 전설
  unicorn: ({ fur }) => (
    <>
      <mesh material={glow(NEON.gold, 1.5)} position={[0, 0.535, 0.05]} rotation={[0.25, 0, 0]}>
        <coneGeometry args={[0.02, 0.11, 8]} />
      </mesh>
      {pair((s) => (
        <group position={[s * 0.07, 0.475, 0]} rotation={[0, 0, -s * 0.3]}>
          <mesh material={fur}>
            <coneGeometry args={[0.03, 0.07, 4]} />
          </mesh>
          <mesh material={toon(PINK)} position={[0, -0.005, 0.01]} scale={0.55}>
            <coneGeometry args={[0.03, 0.07, 4]} />
          </mesh>
        </group>
      ))}
      {/* 무지개 갈기: 이마에서 뒤통수로 */}
      {RAINBOW.map((c, i) => {
        const a = -0.35 + i * 0.5;
        return (
          <mesh key={c} material={toon(c)} position={[0, HY + Math.cos(a) * 0.118, -Math.sin(a) * 0.118]} scale={[1, 1, 1]}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </mesh>
        );
      })}
      <Muzzle color="#ffe3ee" nose="#ff9fb4" r={0.04} noseR={0.009} />
    </>
  ),
};

// 눈에 반짝이를 넣어야 보이는 종족 (눈 둘레가 어두워서)
export const SHINY_EYES = new Set(['panda']);
// 다리가 주황색인 종족
export const ORANGE_LEGS = new Set(['penguin', 'duck']);
// 다리 대신 눈덩이 받침
export const SNOW_BASE = new Set(['snowman']);

// 꼬리: ({ fur, skin, accent }) => JSX
export const TAIL_EXTRA = {
  panda: ({ fur }) => (
    <mesh material={fur} position={[0, 0.1, -0.1]}>
      <sphereGeometry args={[0.028, 8, 6]} />
    </mesh>
  ),
  koala: ({ fur }) => (
    <mesh material={fur} position={[0, 0.1, -0.1]}>
      <sphereGeometry args={[0.026, 8, 6]} />
    </mesh>
  ),
  reindeer: () => (
    <mesh material={toon('#ffffff')} position={[0, 0.11, -0.1]}>
      <sphereGeometry args={[0.028, 8, 6]} />
    </mesh>
  ),
  tiger: ({ fur }) => (
    <group position={[0, 0.12, -0.1]} rotation={[-0.75, 0, 0]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={i % 2 ? toon('#5a3a28') : fur} position={[0, i * 0.04, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.041, 8]} />
        </mesh>
      ))}
    </group>
  ),
  lion: ({ fur }) => (
    <group position={[0, 0.12, -0.1]} rotation={[-0.8, 0, 0]}>
      <mesh material={fur} position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.009, 0.011, 0.13, 6]} />
      </mesh>
      <mesh material={toon('#b9733f')} position={[0, 0.135, 0]}>
        <sphereGeometry args={[0.026, 8, 6]} />
      </mesh>
    </group>
  ),
  monkey: ({ fur }) => (
    <group position={[0, 0.13, -0.1]}>
      <mesh material={fur} position={[0, 0.02, -0.03]} rotation={[-0.9, 0, 0]}>
        <cylinderGeometry args={[0.009, 0.01, 0.09, 6]} />
      </mesh>
      <mesh material={fur} position={[0, 0.09, -0.075]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.03, 0.009, 6, 12, Math.PI * 1.5]} />
      </mesh>
    </group>
  ),
  mouse: () => (
    <mesh material={toon(PINK)} position={[0, 0.1, -0.15]} rotation={[-1.1, 0, 0]}>
      <cylinderGeometry args={[0.004, 0.007, 0.15, 5]} />
    </mesh>
  ),
  pig: () => (
    <mesh material={toon('#ff9fb4')} position={[0, 0.12, -0.11]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.018, 0.006, 5, 12, Math.PI * 1.7]} />
    </mesh>
  ),
  dragon: ({ fur, accent }) => (
    <group position={[0, 0.1, -0.08]} rotation={[-1.05, 0, 0]}>
      <mesh material={fur} position={[0, 0.07, 0]}>
        <coneGeometry args={[0.04, 0.17, 8]} />
      </mesh>
      <mesh material={toon(accent)} position={[0, 0.16, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.022, 0.04, 4]} />
      </mesh>
    </group>
  ),
  duck: ({ fur }) => (
    <mesh material={fur} position={[0, 0.13, -0.105]} rotation={[-0.9, 0, 0]}>
      <coneGeometry args={[0.03, 0.06, 5]} />
    </mesh>
  ),
  axolotl: ({ fur }) => (
    <mesh material={fur} position={[0, 0.1, -0.13]} rotation={[-1.2, 0, 0]} scale={[0.25, 1, 1]}>
      <sphereGeometry args={[0.07, 8, 6]} />
    </mesh>
  ),
  unicorn: () => (
    <group position={[0, 0.13, -0.1]} rotation={[-0.7, 0, 0]}>
      {RAINBOW.slice(0, 5).map((c, i) => (
        <mesh key={c} material={toon(c)} position={[(i - 2) * 0.012, 0.03 + (2 - Math.abs(i - 2)) * 0.012, 0]} scale={[0.5, 1.5, 0.5]}>
          <sphereGeometry args={[0.03, 8, 6]} />
        </mesh>
      ))}
    </group>
  ),
};
