// 겨울 대규모 업데이트에서 늘어난 펫 13종. 크기 기준은 Pet.jsx 와 같다 (몸 가운데 y 0.06, 머리 y 0.12 z 0.05).
// 이름이 'wing' 인 것은 Pet.jsx 가 파닥이게 한다.
import { toon, glow } from './materials';
import { NEON } from '../theme/tokens';

const INK = '#2a2346';
const DARK = '#3b3f5e';
const pair = (fn) => [-1, 1].map((s) => <group key={s}>{fn(s)}</group>);

const Eyes = ({ y = 0.13, z = 0.095, gap = 0.022, r = 0.008, color = INK }) =>
  [-gap, gap].map((x) => (
    <mesh key={x} material={toon(color)} position={[x, y, z]}>
      <sphereGeometry args={[r, 6, 4]} />
    </mesh>
  ));

// 네발 친구 몸통 + 머리
const Base = ({ mat, body = [0.9, 0.8, 1.15], head = 0.05 }) => (
  <>
    <mesh material={mat} position={[0, 0.06, 0]} scale={body}>
      <sphereGeometry args={[0.06, 12, 10]} />
    </mesh>
    <mesh material={mat} position={[0, 0.12, 0.05]}>
      <sphereGeometry args={[head, 12, 10]} />
    </mesh>
  </>
);
const Ears = ({ mat, r = 0.016, x = 0.035, y = 0.16, z = 0.04 }) =>
  pair((s) => (
    <mesh material={mat} position={[s * x, y, z]}>
      <sphereGeometry args={[r, 8, 6]} />
    </mesh>
  ));
const Nose = ({ color = INK, y = 0.115, z = 0.1, r = 0.007 }) => (
  <mesh material={toon(color)} position={[0, y, z]}>
    <sphereGeometry args={[r, 6, 4]} />
  </mesh>
);

function Panda({ color }) {
  const c = toon(color);
  return (
    <group>
      <Base mat={c} head={0.053} />
      <Ears mat={toon(DARK)} r={0.019} x={0.04} y={0.163} />
      {pair((s) => (
        <mesh material={toon(DARK)} position={[s * 0.022, 0.128, 0.088]} rotation={[0, 0, s * 0.5]} scale={[0.9, 1.25, 0.5]}>
          <sphereGeometry args={[0.014, 8, 6]} />
        </mesh>
      ))}
      <Eyes y={0.13} z={0.098} r={0.0055} color="#ffffff" />
      <Nose y={0.112} z={0.101} />
      {pair((s) =>
        [-0.03, 0.04].map((z) => (
          <mesh key={z} material={toon(DARK)} position={[s * 0.038, 0.022, z]}>
            <sphereGeometry args={[0.02, 8, 6]} />
          </mesh>
        )),
      )}
    </group>
  );
}

function Squirrel({ color }) {
  const c = toon(color);
  return (
    <group>
      <Base mat={c} />
      {pair((s) => (
        <mesh material={c} position={[s * 0.03, 0.172, 0.045]} rotation={[0, 0, -s * 0.25]}>
          <coneGeometry args={[0.014, 0.036, 5]} />
        </mesh>
      ))}
      <mesh material={toon('#fff4e6')} position={[0, 0.058, 0.038]} scale={[0.7, 0.8, 0.7]}>
        <sphereGeometry args={[0.045, 10, 8]} />
      </mesh>
      <Eyes />
      <Nose />
      {/* 등 위로 말려 올라간 큰 꼬리 */}
      <mesh material={c} position={[0, 0.1, -0.085]} rotation={[0.25, 0, 0]} scale={[0.75, 1.5, 0.7]}>
        <sphereGeometry args={[0.05, 10, 8]} />
      </mesh>
      <mesh material={toon('#fff4e6')} position={[0, 0.172, -0.062]} scale={[0.8, 0.8, 0.8]}>
        <sphereGeometry args={[0.03, 8, 6]} />
      </mesh>
      {/* 도토리 */}
      <mesh material={toon('#c98a4b')} position={[0, 0.07, 0.085]} scale={[1, 1.2, 1]}>
        <sphereGeometry args={[0.014, 8, 6]} />
      </mesh>
      <mesh material={toon('#7a5034')} position={[0, 0.084, 0.085]} scale={[1.15, 0.6, 1.15]}>
        <sphereGeometry args={[0.014, 8, 6]} />
      </mesh>
    </group>
  );
}

function Hedgehog({ color }) {
  const spikes = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 7; j++) {
      const lat = 0.25 + i * 0.36; // 위에서 아래로
      const lon = (j / 6 - 0.5) * 2.5 + (i % 2) * 0.2;
      // 등 쪽 반구(-z) 위에 가시를 꽂는다
      const d = [Math.sin(lat) * Math.sin(lon), Math.cos(lat), -Math.sin(lat) * Math.cos(lon)];
      spikes.push({ p: [d[0] * 0.058, 0.07 + d[1] * 0.05, -0.012 + d[2] * 0.066], rx: Math.atan2(d[2], d[1]), rz: -Math.asin(d[0]) });
    }
  return (
    <group>
      <mesh material={toon('#fff1dc')} position={[0, 0.058, 0.012]} scale={[0.92, 0.8, 1.15]}>
        <sphereGeometry args={[0.06, 12, 10]} />
      </mesh>
      <mesh material={toon(color)} position={[0, 0.068, -0.012]} scale={[1, 0.88, 1.1]}>
        <sphereGeometry args={[0.062, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      </mesh>
      {spikes.map((s, i) => (
        <mesh key={i} material={toon(color)} position={s.p} rotation={[s.rx, 0, s.rz]}>
          <coneGeometry args={[0.012, 0.034, 4]} />
        </mesh>
      ))}
      {/* 뾰족한 코 */}
      <mesh material={toon('#fff1dc')} position={[0, 0.06, 0.082]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.022, 0.04, 8]} />
      </mesh>
      <Nose y={0.062} z={0.104} r={0.008} />
      <Eyes y={0.082} z={0.07} gap={0.02} r={0.007} />
      {pair((s) => (
        <mesh material={toon('#ffb3c7')} position={[s * 0.034, 0.07, 0.064]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.008, 6, 4]} />
        </mesh>
      ))}
    </group>
  );
}

function Dino({ color }) {
  const c = toon(color);
  return (
    <group>
      <mesh material={c} position={[0, 0.075, -0.005]} scale={[0.9, 1.1, 1]}>
        <sphereGeometry args={[0.058, 12, 10]} />
      </mesh>
      <mesh material={toon('#fff4c9')} position={[0, 0.068, 0.03]} scale={[0.65, 0.85, 0.6]}>
        <sphereGeometry args={[0.05, 10, 8]} />
      </mesh>
      <mesh material={c} position={[0, 0.158, 0.035]} scale={[1, 0.9, 1.1]}>
        <sphereGeometry args={[0.052, 12, 10]} />
      </mesh>
      {/* 주둥이 */}
      <mesh material={c} position={[0, 0.146, 0.082]} scale={[1, 0.7, 1]}>
        <sphereGeometry args={[0.034, 10, 8]} />
      </mesh>
      {[-0.012, 0.012].map((x) => (
        <mesh key={x} material={toon(INK)} position={[x, 0.156, 0.112]}>
          <sphereGeometry args={[0.004, 5, 4]} />
        </mesh>
      ))}
      <Eyes y={0.172} z={0.078} gap={0.026} r={0.008} />
      {/* 등의 뾰족한 판 */}
      {[0.205, 0.165, 0.115, 0.07].map((y, i) => (
        <mesh key={y} material={toon('#ffb84a')} position={[0, y, [0.0, -0.03, -0.062, -0.085][i]]} rotation={[-0.5 - i * 0.25, 0, 0]}>
          <coneGeometry args={[0.014, 0.032, 4]} />
        </mesh>
      ))}
      <mesh material={c} position={[0, 0.045, -0.085]} rotation={[-1.25, 0, 0]}>
        <coneGeometry args={[0.03, 0.1, 8]} />
      </mesh>
      {pair((s) => (
        <group>
          <mesh material={c} position={[s * 0.045, 0.092, 0.04]} rotation={[0.9, 0, 0]}>
            <capsuleGeometry args={[0.008, 0.018, 3, 6]} />
          </mesh>
          <mesh material={c} position={[s * 0.03, 0.016, 0.012]} scale={[1, 0.7, 1.5]}>
            <sphereGeometry args={[0.02, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Duck({ color }) {
  const c = toon(color);
  return (
    <group>
      <mesh material={c} position={[0, 0.06, -0.005]} scale={[0.92, 0.85, 1.15]}>
        <sphereGeometry args={[0.058, 12, 10]} />
      </mesh>
      <mesh material={c} position={[0, 0.132, 0.04]}>
        <sphereGeometry args={[0.044, 12, 10]} />
      </mesh>
      <mesh material={toon('#ff9f3a')} position={[0, 0.123, 0.088]} scale={[1.2, 0.45, 1]}>
        <sphereGeometry args={[0.022, 8, 6]} />
      </mesh>
      <Eyes y={0.142} z={0.078} gap={0.02} r={0.007} />
      {pair((s) => (
        <group>
          <mesh name="wing" material={c} position={[s * 0.055, 0.065, -0.005]} rotation={[0, 0, s * 0.3]} scale={[0.3, 0.75, 1]}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </mesh>
          <mesh material={toon('#ff9f3a')} position={[s * 0.026, 0.008, 0.03]} scale={[1, 0.3, 1.5]}>
            <sphereGeometry args={[0.017, 8, 6]} />
          </mesh>
        </group>
      ))}
      <mesh material={c} position={[0, 0.085, -0.07]} rotation={[-0.8, 0, 0]}>
        <coneGeometry args={[0.022, 0.045, 5]} />
      </mesh>
      <mesh material={c} position={[0, 0.18, 0.03]} rotation={[-0.4, 0, 0]}>
        <coneGeometry args={[0.009, 0.03, 4]} />
      </mesh>
    </group>
  );
}

function Frog({ color }) {
  const c = toon(color);
  return (
    <group>
      <mesh material={c} position={[0, 0.05, 0]} scale={[1.1, 0.78, 1.1]}>
        <sphereGeometry args={[0.062, 12, 10]} />
      </mesh>
      <mesh material={toon('#f4ffd9')} position={[0, 0.04, 0.03]} scale={[0.85, 0.6, 0.7]}>
        <sphereGeometry args={[0.056, 10, 8]} />
      </mesh>
      {/* 머리 위로 톡 튀어나온 눈 */}
      {pair((s) => (
        <group position={[s * 0.034, 0.105, 0.03]}>
          <mesh material={c}>
            <sphereGeometry args={[0.024, 10, 8]} />
          </mesh>
          <mesh material={toon('#ffffff')} position={[0, 0.003, 0.012]}>
            <sphereGeometry args={[0.016, 8, 6]} />
          </mesh>
          <mesh material={toon(INK)} position={[0, 0.004, 0.024]}>
            <sphereGeometry args={[0.008, 6, 5]} />
          </mesh>
        </group>
      ))}
      <mesh material={toon('#4a7a4a')} position={[0, 0.062, 0.062]} rotation={[0.35, 0, Math.PI]}>
        <torusGeometry args={[0.022, 0.003, 4, 10, Math.PI]} />
      </mesh>
      {pair((s) => (
        <group>
          <mesh material={toon('#ffb3c7')} position={[s * 0.045, 0.058, 0.05]} scale={[1, 0.7, 0.5]}>
            <sphereGeometry args={[0.009, 6, 4]} />
          </mesh>
          <mesh material={c} position={[s * 0.058, 0.02, -0.01]} scale={[0.8, 0.6, 1.5]}>
            <sphereGeometry args={[0.026, 8, 6]} />
          </mesh>
          <mesh material={c} position={[s * 0.04, 0.012, 0.055]} scale={[1.2, 0.4, 1.2]}>
            <sphereGeometry args={[0.014, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Bee({ color }) {
  return (
    <group position={[0, 0.02, 0]}>
      <mesh material={toon(color)} position={[0, 0.07, 0]} scale={[0.95, 0.9, 1.25]}>
        <sphereGeometry args={[0.055, 12, 10]} />
      </mesh>
      {/* 까만 줄무늬: 그 자리의 몸통 둘레보다 살짝 크게 */}
      {[-0.034, 0.004].map((z) => {
        const f = Math.sqrt(1 - (z / 0.069) ** 2);
        return (
          <mesh key={z} material={toon(DARK)} position={[0, 0.07, z]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 1, 1]}>
            <cylinderGeometry args={[0.0508 * f, 0.0508 * f, 0.017, 16]} />
          </mesh>
        );
      })}
      <mesh material={toon(DARK)} position={[0, 0.07, -0.072]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.012, 0.03, 6]} />
      </mesh>
      <Eyes y={0.082} z={0.058} gap={0.02} r={0.008} />
      {pair((s) => (
        <group>
          <mesh material={toon('#ffb3c7')} position={[s * 0.034, 0.068, 0.052]} scale={[1, 0.7, 0.5]}>
            <sphereGeometry args={[0.008, 6, 4]} />
          </mesh>
          <mesh name="wing" material={glow('#e8f8ff', 0.7)} position={[s * 0.04, 0.13, -0.01]} rotation={[0.2, 0, -s * 0.7]} scale={[0.55, 1, 0.12]}>
            <sphereGeometry args={[0.042, 10, 8]} />
          </mesh>
          <mesh material={toon(DARK)} position={[s * 0.016, 0.135, 0.05]} rotation={[0.5, 0, -s * 0.3]}>
            <cylinderGeometry args={[0.003, 0.003, 0.04, 4]} />
          </mesh>
          <mesh material={toon(DARK)} position={[s * 0.022, 0.154, 0.06]}>
            <sphereGeometry args={[0.007, 6, 4]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Butterfly({ color }) {
  return (
    <group position={[0, 0.05, 0]}>
      <mesh material={toon(DARK)} position={[0, 0.07, 0]} rotation={[Math.PI / 2 - 0.5, 0, 0]}>
        <capsuleGeometry args={[0.013, 0.07, 4, 8]} />
      </mesh>
      <mesh material={toon(DARK)} position={[0, 0.105, 0.035]}>
        <sphereGeometry args={[0.019, 8, 6]} />
      </mesh>
      <Eyes y={0.108} z={0.052} gap={0.009} r={0.0045} color="#ffffff" />
      {pair((s) => (
        <group rotation={[0, s * 0.45, 0]}>
          <mesh name="wing" material={toon(color)} position={[s * 0.062, 0.115, -0.01]} rotation={[0, 0, s * 0.35]} scale={[1, 1.1, 0.1]}>
            <sphereGeometry args={[0.058, 12, 10]} />
          </mesh>
          <mesh name="wing" material={glow('#ffd76a', 0.9)} position={[s * 0.05, 0.04, -0.012]} rotation={[0, 0, -s * 0.35]} scale={[1, 1, 0.1]}>
            <sphereGeometry args={[0.04, 10, 8]} />
          </mesh>
          <mesh material={glow('#ffffff', 1.4)} position={[s * 0.07, 0.125, 0.0]}>
            <sphereGeometry args={[0.012, 6, 5]} />
          </mesh>
          <mesh material={toon(DARK)} position={[s * 0.012, 0.135, 0.045]} rotation={[0.6, 0, -s * 0.35]}>
            <cylinderGeometry args={[0.0025, 0.0025, 0.04, 4]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GhostPet({ color }) {
  const c = toon(color);
  return (
    <group position={[0, 0.02, 0]}>
      <mesh material={c} position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.058, 14, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={c} position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.058, 0.062, 0.06, 14]} />
      </mesh>
      {/* 너풀너풀 밑단 */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} material={c} position={[Math.sin(a) * 0.042, 0.038, Math.cos(a) * 0.042]}>
            <sphereGeometry args={[0.022, 8, 6]} />
          </mesh>
        );
      })}
      {[-0.02, 0.02].map((x) => (
        <mesh key={x} material={toon(INK)} position={[x, 0.108, 0.052]} scale={[1, 1.4, 0.6]}>
          <sphereGeometry args={[0.008, 6, 5]} />
        </mesh>
      ))}
      <mesh material={toon(INK)} position={[0, 0.084, 0.058]} scale={[1, 1.2, 0.5]}>
        <sphereGeometry args={[0.007, 6, 5]} />
      </mesh>
      {pair((s) => (
        <group>
          <mesh material={toon('#ffb3c7')} position={[s * 0.036, 0.092, 0.046]} scale={[1, 0.7, 0.5]}>
            <sphereGeometry args={[0.008, 6, 4]} />
          </mesh>
          <mesh material={c} position={[s * 0.064, 0.085, 0.01]} rotation={[0, 0, s * 0.9]} scale={[0.6, 1, 0.6]}>
            <sphereGeometry args={[0.022, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Slime({ color }) {
  return (
    <group>
      <mesh material={glow(color, 0.55)} position={[0, 0.045, 0]} scale={[1.15, 0.85, 1.15]}>
        <sphereGeometry args={[0.062, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      </mesh>
      <mesh material={glow(color, 0.55)} position={[0, 0.022, 0]}>
        <cylinderGeometry args={[0.069, 0.074, 0.03, 16]} />
      </mesh>
      <mesh material={glow(color, 0.55)} position={[0.005, 0.104, 0]}>
        <coneGeometry args={[0.014, 0.03, 8]} />
      </mesh>
      <mesh position={[-0.026, 0.078, 0.04]} scale={[1.4, 0.8, 0.6]}>
        <sphereGeometry args={[0.009, 6, 5]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <Eyes y={0.052} z={0.064} gap={0.02} r={0.008} />
      <mesh material={toon(INK)} position={[0, 0.036, 0.07]} rotation={[0.2, 0, Math.PI]}>
        <torusGeometry args={[0.009, 0.0028, 4, 8, Math.PI]} />
      </mesh>
      {pair((s) => (
        <mesh material={toon('#ffb3c7')} position={[s * 0.04, 0.04, 0.058]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.008, 6, 4]} />
        </mesh>
      ))}
    </group>
  );
}

// ❄️ 겨울 한정
function PolarBear({ color }) {
  const c = toon(color);
  return (
    <group>
      <Base mat={c} body={[1, 0.85, 1.2]} head={0.054} />
      <Ears mat={c} r={0.017} x={0.04} y={0.165} />
      <mesh material={toon('#fff4e6')} position={[0, 0.108, 0.092]} scale={[1, 0.75, 0.8]}>
        <sphereGeometry args={[0.022, 8, 6]} />
      </mesh>
      <Nose y={0.114} z={0.11} r={0.008} />
      <Eyes y={0.135} z={0.096} gap={0.024} />
      {/* 빨간 목도리 */}
      <mesh material={toon('#e8506b')} position={[0, 0.09, 0.03]} rotation={[Math.PI / 2 - 0.5, 0, 0]}>
        <torusGeometry args={[0.044, 0.011, 6, 14]} />
      </mesh>
      <mesh material={toon('#e8506b')} position={[0.03, 0.055, 0.068]} rotation={[0.2, 0, -0.3]}>
        <boxGeometry args={[0.02, 0.05, 0.008]} />
      </mesh>
      <mesh material={c} position={[0, 0.06, -0.07]}>
        <sphereGeometry args={[0.018, 8, 6]} />
      </mesh>
    </group>
  );
}

function ArcticFox({ color }) {
  const c = toon(color);
  return (
    <group>
      <Base mat={c} />
      {pair((s) => (
        <group position={[s * 0.03, 0.172, 0.045]} rotation={[0, 0, -s * 0.3]}>
          <mesh material={c}>
            <coneGeometry args={[0.018, 0.046, 4]} />
          </mesh>
          <mesh material={toon('#bfe6ff')} position={[0, -0.004, 0.006]} scale={0.55}>
            <coneGeometry args={[0.018, 0.046, 4]} />
          </mesh>
        </group>
      ))}
      <mesh material={c} position={[0, 0.112, 0.092]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.02, 0.03, 8]} />
      </mesh>
      <Nose y={0.114} z={0.108} />
      <Eyes />
      {/* 풍성한 꼬리, 끝은 얼음빛 */}
      <mesh material={c} position={[0, 0.085, -0.09]} rotation={[-0.7, 0, 0]} scale={[0.7, 1.5, 0.7]}>
        <sphereGeometry args={[0.042, 10, 8]} />
      </mesh>
      <mesh material={glow('#8fdcff', 1.1)} position={[0, 0.128, -0.128]}>
        <sphereGeometry args={[0.02, 8, 6]} />
      </mesh>
      <mesh material={glow('#ffffff', 1.8)} position={[0.05, 0.19, -0.02]}>
        <octahedronGeometry args={[0.011, 0]} />
      </mesh>
    </group>
  );
}

// ⭐ 별 뽑기 전설
function Phoenix({ color }) {
  const c = toon(color);
  return (
    <group position={[0, 0.03, 0]}>
      <mesh material={c} position={[0, 0.07, 0]} scale={[0.9, 0.95, 1.15]}>
        <sphereGeometry args={[0.05, 12, 10]} />
      </mesh>
      <mesh material={c} position={[0, 0.132, 0.04]}>
        <sphereGeometry args={[0.04, 12, 10]} />
      </mesh>
      <mesh material={glow(NEON.gold, 1.2)} position={[0, 0.124, 0.085]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.012, 0.03, 5]} />
      </mesh>
      <Eyes y={0.14} z={0.074} gap={0.018} r={0.007} />
      {/* 볏 */}
      {[-0.4, 0, 0.4].map((r) => (
        <mesh key={r} material={glow(r ? '#ffb84a' : NEON.gold, 1.6)} position={[r * 0.035, 0.185 - Math.abs(r) * 0.02, 0.025]} rotation={[-0.3, 0, -r]}>
          <coneGeometry args={[0.01, 0.045, 4]} />
        </mesh>
      ))}
      {/* 불꽃 꼬리깃 */}
      {[
        [0, '#ff5c4a', 0.15, -0.95],
        [-0.45, '#ffb84a', 0.12, -0.8],
        [0.45, '#ffb84a', 0.12, -0.8],
        [0, NEON.gold, 0.09, -1.25],
      ].map(([rz, col, len, rx], i) => (
        <group key={i} position={[0, 0.06, -0.045]} rotation={[rx, 0, rz]}>
          <mesh material={glow(col, 1.5)} position={[0, len / 2, 0]} scale={[1, 1, 0.4]}>
            <coneGeometry args={[0.02, len, 5]} />
          </mesh>
        </group>
      ))}
      {pair((s) => (
        <group rotation={[0, s * 0.3, 0]}>
          <mesh name="wing" material={glow('#ff8a4a', 1.0)} position={[s * 0.072, 0.095, -0.01]} rotation={[0, 0, -s * 0.55]} scale={[0.55, 1.15, 0.14]}>
            <sphereGeometry args={[0.062, 10, 8]} />
          </mesh>
          <mesh name="wing" material={glow(NEON.gold, 1.4)} position={[s * 0.105, 0.132, -0.014]} rotation={[0, 0, -s * 0.8]} scale={[0.45, 1, 0.12]}>
            <sphereGeometry args={[0.04, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 🌱 레벨 25 보상: 둥실 떠다니는 아기 별
function StarBaby({ color }) {
  return (
    <group position={[0, 0.07, 0]}>
      <mesh material={glow(color, 1.1)} scale={[1, 1, 0.7]}>
        <sphereGeometry args={[0.05, 12, 10]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} material={glow(color, 1.1)} position={[Math.sin(a) * 0.058, Math.cos(a) * 0.058, 0]} rotation={[0, 0, -a]} scale={[1, 1, 0.55]}>
            <coneGeometry args={[0.03, 0.06, 5]} />
          </mesh>
        );
      })}
      <Eyes y={0.006} z={0.036} gap={0.017} r={0.007} />
      <mesh material={toon(INK)} position={[0, -0.012, 0.037]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.008, 0.0026, 4, 8, Math.PI]} />
      </mesh>
      {pair((s) => (
        <mesh material={toon('#ff9fb4')} position={[s * 0.03, -0.006, 0.033]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.008, 6, 4]} />
        </mesh>
      ))}
      {[
        [-0.09, -0.07, -0.02, '#fff4b0'],
        [-0.12, -0.11, -0.03, '#6ff3ff'],
      ].map(([x, y, z, c], i) => (
        <mesh key={i} material={glow(c, 1.8)} position={[x, y, z]}>
          <octahedronGeometry args={[0.012 - i * 0.003, 0]} />
        </mesh>
      ))}
    </group>
  );
}

export const PETS_EXTRA = {
  panda: (c) => <Panda color={c} />,
  squirrel: (c) => <Squirrel color={c} />,
  hedgehog: (c) => <Hedgehog color={c} />,
  dino: (c) => <Dino color={c} />,
  duck: (c) => <Duck color={c} />,
  frog: (c) => <Frog color={c} />,
  bee: (c) => <Bee color={c} />,
  butterfly: (c) => <Butterfly color={c} />,
  ghost: (c) => <GhostPet color={c} />,
  slime: (c) => <Slime color={c} />,
  polarBear: (c) => <PolarBear color={c} />,
  arcticFox: (c) => <ArcticFox color={c} />,
  phoenix: (c) => <Phoenix color={c} />,
  starBaby: (c) => <StarBaby color={c} />,
};

// 펫 색을 안 바꿨을 때 어울리는 색
export const NATURAL_EXTRA = {
  panda: '#ffffff',
  squirrel: '#c98a4b',
  hedgehog: '#a9764f',
  dino: '#8fd18a',
  duck: '#ffe066',
  frog: '#8fe08a',
  bee: '#ffd76a',
  butterfly: '#c79bff',
  ghost: '#ffffff',
  slime: '#7fe0d0',
  polarBear: '#ffffff',
  arcticFox: '#eef6ff',
  phoenix: '#ff7a4a',
  starBaby: '#ffe066',
};

// 하늘에 떠서 따라오는 펫
export const FLYERS_EXTRA = ['bee', 'butterfly', 'ghost', 'phoenix', 'starBaby'];
