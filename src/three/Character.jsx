// 캐릭터: 종족 × 옷 × 머리 × 소품 × 펫 조합. 모두 기본 도형이라 가볍다.
import { useEffect, useReducer, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { toon, glow } from './materials';
import { normalizeLook, SPECIES_WITH_HAIR } from '../data/character';
import { NEON } from '../theme/tokens';
import Pet from './Pet';
import { SPECIES_EXTRA, TAIL_EXTRA, SHINY_EYES, ORANGE_LEGS, SNOW_BASE } from './CharacterSpecies';
import { HATS_EXTRA, HAIR_EXTRA, OUTFITS_EXTRA, ACCS_EXTRA, CAPE_FIXED, CAPE_FUR, CAPE_STRIPES, RIDES, Ride } from './CharacterExtra';

const EMOTE_MS = 2600;
const INK = '#2a2346';

const PASTEL_BARK = '#a77b5b';

export function Hat({ type, accent }) {
  const Extra = HATS_EXTRA[type];
  if (Extra) return <Extra accent={accent} />;
  if (type === 'crown')
    return (
      <group position={[0, 0.5, 0]}>
        <mesh material={glow(NEON.gold, 1.3)}>
          <cylinderGeometry args={[0.07, 0.065, 0.05, 8, 1, true]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <mesh key={i} material={glow(NEON.gold, 1.3)} position={[Math.cos(a) * 0.065, 0.04, Math.sin(a) * 0.065]}>
              <coneGeometry args={[0.018, 0.04, 4]} />
            </mesh>
          );
        })}
      </group>
    );
  if (type === 'star')
    return (
      <mesh material={glow(NEON.gold, 1.6)} position={[0.08, 0.47, 0.03]} rotation={[0, 0, 0.4]}>
        <octahedronGeometry args={[0.035, 0]} />
      </mesh>
    );
  if (type === 'beanie')
    return (
      <group position={[0, 0.44, 0]}>
        <mesh material={toon('#ef8f8f')} scale={[1, 0.75, 1]}>
          <sphereGeometry args={[0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[0, 0.11, 0]}>
          <sphereGeometry args={[0.03, 8, 6]} />
        </mesh>
      </group>
    );
  if (type === 'sprout')
    return (
      <group position={[0, 0.5, 0]}>
        <mesh material={toon('#7fc77a')} position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.06, 4]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={toon('#9ad88f')} position={[s * 0.03, 0.06, 0]} rotation={[0, 0, -s * 0.8]} scale={[1, 0.45, 0.6]}>
            <sphereGeometry args={[0.03, 8, 6]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'wizard')
    return (
      <group position={[0, 0.47, -0.01]} rotation={[-0.15, 0, 0.12]}>
        <mesh material={toon('#5b4bb0')} position={[0, -0.005, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.012, 20]} />
        </mesh>
        <mesh material={toon('#5b4bb0')} position={[0, 0.11, 0]}>
          <coneGeometry args={[0.1, 0.22, 14]} />
        </mesh>
        <mesh material={glow(NEON.gold, 1.6)} position={[0.03, 0.08, 0.075]}>
          <octahedronGeometry args={[0.02, 0]} />
        </mesh>
      </group>
    );
  if (type === 'ribbon')
    return (
      <group position={[0.07, 0.48, 0.02]} rotation={[0, 0, -0.4]}>
        {[-1, 1].map((s) => (
          <mesh key={s} material={toon('#ff7aa8')} position={[s * 0.035, 0, 0]} rotation={[0, 0, s * Math.PI / 2]} scale={[1, 1.4, 0.5]}>
            <coneGeometry args={[0.025, 0.05, 4]} />
          </mesh>
        ))}
        <mesh material={toon('#ff5c95')}>
          <sphereGeometry args={[0.014, 8, 6]} />
        </mesh>
      </group>
    );
  if (type === 'catEars')
    return (
      <group position={[0, 0.47, 0]}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.07, 0, 0]} rotation={[0, 0, -s * 0.35]}>
            <mesh material={toon('#4c4566')}>
              <coneGeometry args={[0.04, 0.07, 4]} />
            </mesh>
            <mesh material={toon('#ffb3c7')} position={[0, -0.005, 0.012]} scale={0.55}>
              <coneGeometry args={[0.04, 0.07, 4]} />
            </mesh>
          </group>
        ))}
      </group>
    );
  if (type === 'flowers')
    return (
      <group position={[0, 0.45, 0]} rotation={[0.15, 0, 0]}>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} material={toon(['#ff8fb1', '#ffe08a', '#c3b2ec', '#ffffff'][i % 4])} position={[Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11]}>
              <sphereGeometry args={[0.022, 8, 6]} />
            </mesh>
          );
        })}
      </group>
    );
  if (type === 'helmet')
    return (
      <group position={[0, 0.37, 0]}>
        <mesh>
          <sphereGeometry args={[0.165, 20, 14]} />
          <meshBasicMaterial color="#d8f4ff" transparent opacity={0.22} depthWrite={false} />
        </mesh>
        <mesh material={toon('#e8ecf5')} position={[0, -0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.1, 0.02, 6, 20]} />
        </mesh>
        <mesh material={toon('#e8ecf5')} position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.005, 0.005, 0.06, 4]} />
        </mesh>
        <mesh material={glow(NEON.pink, 1.8)} position={[0, 0.205, 0]}>
          <sphereGeometry args={[0.014, 8, 6]} />
        </mesh>
      </group>
    );
  if (type === 'headband')
    return (
      <mesh material={toon(accent)} position={[0, 0.43, 0.0]} rotation={[0.25, 0, 0]}>
        <torusGeometry args={[0.118, 0.014, 6, 24, Math.PI]} />
      </mesh>
    );
  if (type === 'cap')
    return (
      <group position={[0, 0.44, 0]}>
        <mesh material={toon(accent)} scale={[1, 0.6, 1]}>
          <sphereGeometry args={[0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={toon(accent)} position={[0, 0.0, 0.12]} rotation={[0.15, 0, 0]} scale={[1, 0.12, 1]}>
          <cylinderGeometry args={[0.08, 0.08, 0.05, 14, 1, false, -Math.PI / 2, Math.PI]} />
        </mesh>
      </group>
    );
  if (type === 'pirate')
    return (
      <group position={[0, 0.48, 0]}>
        <mesh material={toon('#2b2338')} scale={[1.3, 0.45, 0.8]}>
          <sphereGeometry args={[0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[0, 0.03, 0.09]}>
          <sphereGeometry args={[0.018, 8, 6]} />
        </mesh>
      </group>
    );
  if (type === 'santa')
    return (
      <group position={[0, 0.45, 0]} rotation={[0, 0, -0.25]}>
        <mesh material={toon('#ef4b4b')} position={[0, 0.07, 0]}>
          <coneGeometry args={[0.11, 0.18, 14]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[0, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.11, 0.025, 6, 18]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[0, 0.17, 0]}>
          <sphereGeometry args={[0.03, 8, 6]} />
        </mesh>
      </group>
    );
  if (type === 'rudolph')
    return (
      <group position={[0, 0.37, 0]}>
        <mesh material={toon('#a9764f')}>
          <torusGeometry args={[0.124, 0.009, 5, 18, Math.PI]} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh material={toon('#d9a86c')} position={[s * 0.062, 0.165, 0]} rotation={[0, 0, -s * 0.32]}>
              <cylinderGeometry args={[0.007, 0.01, 0.1, 5]} />
            </mesh>
            <mesh material={toon('#d9a86c')} position={[s * 0.097, 0.185, 0]} rotation={[0, 0, -s * 1.05]}>
              <cylinderGeometry args={[0.006, 0.008, 0.055, 5]} />
            </mesh>
            <mesh material={toon('#d9a86c')} position={[s * 0.058, 0.205, 0.012]} rotation={[0.5, 0, s * 0.35]}>
              <cylinderGeometry args={[0.006, 0.007, 0.045, 5]} />
            </mesh>
          </group>
        ))}
        {/* 빨간 코 */}
        <mesh material={glow('#ff4d4d', 1.7)} position={[0, -0.03, 0.122]}>
          <sphereGeometry args={[0.017, 8, 6]} />
        </mesh>
      </group>
    );
  if (type === 'treeHat')
    return (
      <group position={[0, 0.46, 0]}>
        <mesh material={toon('#ffffff')} position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.1, 0.02, 6, 18]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} material={toon(i % 2 ? '#4aa878' : '#3f9a6c')} position={[0, 0.05 + i * 0.06, 0]}>
            <coneGeometry args={[0.1 - i * 0.026, 0.1, 9]} />
          </mesh>
        ))}
        {['#ff6b6b', '#ffd76a', '#6ff3ff', '#ff7ad9', '#ffd76a', '#ff6b6b'].map((c, i) => {
          const a = i * 1.9;
          const lv = i % 3;
          const r = (0.1 - lv * 0.026) * 0.7;
          return (
            <mesh key={i} material={glow(c, 1.5)} position={[Math.sin(a) * r, 0.03 + lv * 0.06, Math.cos(a) * r]}>
              <sphereGeometry args={[0.011, 6, 5]} />
            </mesh>
          );
        })}
        <mesh material={glow(NEON.gold, 1.8)} position={[0, 0.235, 0]} scale={[1, 1.3, 1]}>
          <octahedronGeometry args={[0.022, 0]} />
        </mesh>
      </group>
    );
  if (type === 'earmuffs')
    return (
      <group position={[0, 0.37, 0]}>
        {/* 머리카락 밖으로 보이게 머리보다 넉넉히 크게: 띠는 포인트 색, 귀덮개는 흰 솜털 */}
        <mesh material={toon(accent)}>
          <torusGeometry args={[0.146, 0.012, 6, 20, Math.PI]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={toon('#ffffff')} position={[s * 0.143, -0.01, 0]} scale={[0.6, 1, 1]}>
            <sphereGeometry args={[0.055, 12, 10]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'bunnyBand')
    return (
      <group position={[0, 0.47, 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} material={toon('#ffffff')} position={[s * 0.05, 0.08, 0]} rotation={[0, 0, -s * 0.15]} scale={[0.6, 1, 0.4]}>
            <capsuleGeometry args={[0.025, 0.11, 4, 8]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'halo')
    return (
      <mesh material={glow(NEON.gold, 1.8)} position={[0, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.08, 0.012, 6, 28]} />
      </mesh>
    );
  if (type === 'unicorn')
    return (
      <mesh material={glow('#ffd1f0', 1.5)} position={[0, 0.52, 0.06]} rotation={[0.35, 0, 0]}>
        <coneGeometry args={[0.025, 0.12, 8]} />
      </mesh>
    );
  if (type === 'gat')
    // 조선 선비의 갓: 넓은 챙 + 원통 모자, 턱끈
    return (
      <group position={[0, 0.48, 0]}>
        <mesh material={toon('#2b2338')}>
          <cylinderGeometry args={[0.2, 0.2, 0.006, 24]} />
        </mesh>
        <mesh material={toon('#2b2338')} position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.06, 0.07, 0.1, 16]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={toon('#c9a3d9')} position={[s * 0.12, -0.08, 0.02]} rotation={[0, 0, s * 0.15]}>
            <cylinderGeometry args={[0.004, 0.004, 0.16, 4]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'jokduri')
    return (
      <group position={[0, 0.5, 0.01]}>
        <mesh material={toon('#2b2338')} scale={[1, 0.7, 1]}>
          <cylinderGeometry args={[0.05, 0.065, 0.06, 6]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} material={glow(i % 2 ? NEON.pink : NEON.gold, 1.2)} position={[Math.cos(i * 1.256) * 0.045, 0.035, Math.sin(i * 1.256) * 0.045]}>
            <sphereGeometry args={[0.01, 6, 4]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'graduation')
    return (
      <group position={[0, 0.48, 0]}>
        <mesh material={toon('#2b2338')}>
          <cylinderGeometry args={[0.1, 0.11, 0.05, 14]} />
        </mesh>
        <mesh material={toon('#2b2338')} position={[0, 0.03, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.24, 0.012, 0.24]} />
        </mesh>
        <mesh material={glow(NEON.gold, 1.2)} position={[0.1, -0.02, 0.06]}>
          <cylinderGeometry args={[0.004, 0.004, 0.08, 4]} />
        </mesh>
      </group>
    );
  if (type === 'frog')
    return (
      <group position={[0, 0.44, 0]}>
        <mesh material={toon('#8fd18a')} scale={[1, 0.7, 1]}>
          <sphereGeometry args={[0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.06, 0.08, 0.05]}>
            <mesh material={toon('#ffffff')}>
              <sphereGeometry args={[0.03, 10, 8]} />
            </mesh>
            <mesh material={toon(INK)} position={[0, 0.005, 0.024]}>
              <sphereGeometry args={[0.013, 8, 6]} />
            </mesh>
          </group>
        ))}
      </group>
    );
  if (type === 'chef')
    return (
      <group position={[0, 0.47, 0]}>
        <mesh material={toon('#ffffff')}>
          <cylinderGeometry args={[0.08, 0.08, 0.07, 16]} />
        </mesh>
        {[[0, 0.09, 0], [0.05, 0.07, 0.02], [-0.05, 0.07, 0.01], [0, 0.07, -0.05]].map((p, i) => (
          <mesh key={i} material={toon('#ffffff')} position={p}>
            <sphereGeometry args={[0.055, 10, 8]} />
          </mesh>
        ))}
      </group>
    );
  return null;
}



// 머리 모양
function HairStyle({ style, color }) {
  const m = toon(color);
  const cap = (
    <mesh material={m} position={[0, 0.405, -0.015]} scale={[1.06, 0.82, 1.06]}>
      <sphereGeometry args={[0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
    </mesh>
  );
  if (style === 'none') return null;
  if (HAIR_EXTRA[style]) return HAIR_EXTRA[style](m, cap);
  if (style === 'bob')
    return (
      <>
        <mesh material={m} position={[0, 0.39, -0.01]} scale={[1.1, 0.95, 1.08]}>
          <sphereGeometry args={[0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={m} position={[s * 0.1, 0.33, 0]} scale={[0.5, 1, 0.9]}>
            <sphereGeometry args={[0.06, 10, 8]} />
          </mesh>
        ))}
      </>
    );
  if (style === 'pigtails')
    return (
      <>
        {cap}
        {[-1, 1].map((s) => (
          <mesh key={s} material={m} position={[s * 0.14, 0.36, -0.03]} rotation={[0, 0, s * 0.5]}>
            <capsuleGeometry args={[0.035, 0.08, 4, 8]} />
          </mesh>
        ))}
      </>
    );
  if (style === 'curly')
    return (
      <>
        {Array.from({ length: 11 }, (_, i) => {
          const a = (i / 11) * Math.PI * 2;
          return (
            <mesh key={i} material={m} position={[Math.cos(a) * 0.1, 0.44 + Math.sin(i * 1.7) * 0.02, Math.sin(a) * 0.1 - 0.02]}>
              <sphereGeometry args={[0.045, 8, 6]} />
            </mesh>
          );
        })}
        <mesh material={m} position={[0, 0.47, -0.01]}>
          <sphereGeometry args={[0.07, 10, 8]} />
        </mesh>
      </>
    );
  if (style === 'long')
    return (
      <>
        <mesh material={m} position={[0, 0.4, -0.015]} scale={[1.08, 0.88, 1.08]}>
          <sphereGeometry args={[0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        </mesh>
        <mesh material={m} position={[0, 0.28, -0.07]} scale={[1.15, 1.4, 0.5]}>
          <sphereGeometry args={[0.1, 12, 10]} />
        </mesh>
      </>
    );
  if (style === 'bun')
    return (
      <>
        {cap}
        <mesh material={m} position={[0, 0.52, -0.03]}>
          <sphereGeometry args={[0.05, 10, 8]} />
        </mesh>
      </>
    );
  if (style === 'mohawk')
    return (
      <>
        {[-0.06, -0.02, 0.02, 0.06].map((z, i) => (
          <mesh key={z} material={m} position={[0, 0.49 - Math.abs(i - 1.5) * 0.01, z]}>
            <coneGeometry args={[0.025, 0.09, 5]} />
          </mesh>
        ))}
      </>
    );
  return (
    <>
      {cap}
      {[-0.05, 0, 0.05].map((x, i) => (
        <mesh key={x} material={m} position={[x, 0.48 - (i === 1 ? 0 : 0.012), 0.03]} rotation={[0.3, 0, x * -6]}>
          <coneGeometry args={[0.025, 0.07, 5]} />
        </mesh>
      ))}
    </>
  );
}

function Eyes({ type, big = 1, robot, shine }) {
  const ink = toon(INK);
  if (robot)
    return (
      <mesh material={glow(NEON.cyan, 1.6)} position={[0, 0.37, 0.112]}>
        <boxGeometry args={[0.15, 0.035, 0.01]} />
      </mesh>
    );
  return [-0.042, 0.042].map((x, i) => (
    <group key={x} position={[x * big, 0.37, 0.108]} scale={big}>
      {type === 'smile' || (type === 'wink' && i === 1) ? (
        <mesh material={ink} rotation={[0, 0, Math.PI]} position={[0, -0.004, 0]}>
          <torusGeometry args={[0.012, 0.004, 4, 10, Math.PI]} />
        </mesh>
      ) : type === 'sleepy' ? (
        <mesh material={ink} position={[0, 0.002, 0]}>
          <torusGeometry args={[0.012, 0.004, 4, 10, Math.PI]} />
        </mesh>
      ) : type === 'star' ? (
        <mesh material={glow(NEON.gold, 1.5)} rotation={[0, 0, Math.PI / 4]}>
          <octahedronGeometry args={[0.017, 0]} />
        </mesh>
      ) : type === 'heart' ? (
        <group scale={[1, 1, 0.55]}>
          {[-0.0075, 0.0075].map((hx) => (
            <mesh key={hx} material={glow('#ff5c8a', 1.1)} position={[hx, 0.005, 0]}>
              <sphereGeometry args={[0.0105, 8, 6]} />
            </mesh>
          ))}
          <mesh material={glow('#ff5c8a', 1.1)} position={[0, -0.008, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.0165, 0.02, 8]} />
          </mesh>
        </group>
      ) : type === 'dizzy' ? (
        <>
          <mesh material={ink}>
            <torusGeometry args={[0.013, 0.0035, 4, 14]} />
          </mesh>
          <mesh material={ink}>
            <sphereGeometry args={[0.005, 6, 4]} />
          </mesh>
        </>
      ) : type === 'big' ? (
        <>
          <mesh material={ink} scale={[1, 1.15, 0.8]}>
            <sphereGeometry args={[0.021, 10, 8]} />
          </mesh>
          <mesh position={[0.007, 0.009, 0.016]}>
            <sphereGeometry args={[0.0075, 6, 4]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-0.006, -0.008, 0.017]}>
            <sphereGeometry args={[0.004, 6, 4]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </>
      ) : (
        <>
          <mesh material={ink} scale={type === 'sparkle' ? 1.3 : 1}>
            <sphereGeometry args={[0.014, 8, 6]} />
          </mesh>
          {(type === 'sparkle' || big > 1 || shine) && (
            <mesh position={[0.005, 0.006, 0.014]}>
              <sphereGeometry args={[0.005, 6, 4]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          )}
        </>
      )}
    </group>
  ));
}

// 종족별 머리 모양 (귀·주둥이·더듬이 등)
function SpeciesHead({ species, skin, accent }) {
  const fur = toon(skin);
  const head =
    species === 'robot' ? (
      <mesh material={toon(skin)} position={[0, 0.37, 0]}>
        <boxGeometry args={[0.22, 0.2, 0.2]} />
      </mesh>
    ) : (
      <mesh material={species === 'ghost' ? undefined : fur} position={[0, 0.37, 0]}>
        <sphereGeometry args={[0.12, 16, 12]} />
        {species === 'ghost' && <meshToonMaterial color={skin} transparent opacity={0.85} />}
      </mesh>
    );
  const ears = {
    cat: [-1, 1].map((s) => (
      <group key={s} position={[s * 0.07, 0.47, 0]} rotation={[0, 0, -s * 0.35]}>
        <mesh material={fur}>
          <coneGeometry args={[0.04, 0.07, 4]} />
        </mesh>
        <mesh material={toon('#ffb3c7')} position={[0, -0.005, 0.012]} scale={0.55}>
          <coneGeometry args={[0.04, 0.07, 4]} />
        </mesh>
      </group>
    )),
    fox: [-1, 1].map((s) => (
      <group key={s} position={[s * 0.075, 0.47, 0]} rotation={[0, 0, -s * 0.3]}>
        <mesh material={fur}>
          <coneGeometry args={[0.045, 0.09, 4]} />
        </mesh>
        <mesh material={toon('#3b2a22')} position={[0, 0.035, 0]} scale={0.4}>
          <coneGeometry args={[0.045, 0.09, 4]} />
        </mesh>
      </group>
    )),
    dog: [-1, 1].map((s) => (
      <mesh key={s} material={toon('#7a5034')} position={[s * 0.115, 0.37, 0]} rotation={[0, 0, s * 0.25]} scale={[0.45, 1, 0.7]}>
        <sphereGeometry args={[0.06, 10, 8]} />
      </mesh>
    )),
    bunny: [-1, 1].map((s) => (
      <group key={s} position={[s * 0.04, 0.53, -0.01]} rotation={[0, 0, -s * 0.12]}>
        <mesh material={fur} scale={[0.6, 1, 0.4]}>
          <capsuleGeometry args={[0.03, 0.12, 4, 8]} />
        </mesh>
        <mesh material={toon('#ffc6d5')} position={[0, 0, 0.012]} scale={[0.35, 0.8, 0.2]}>
          <capsuleGeometry args={[0.03, 0.12, 4, 8]} />
        </mesh>
      </group>
    )),
    bear: [-1, 1].map((s) => (
      <mesh key={s} material={fur} position={[s * 0.085, 0.47, 0]}>
        <sphereGeometry args={[0.038, 10, 8]} />
      </mesh>
    )),
    alien: [-1, 1].map((s) => (
      <group key={s} position={[s * 0.05, 0.47, 0]} rotation={[0, 0, -s * 0.35]}>
        <mesh material={fur} position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.08, 4]} />
        </mesh>
        <mesh material={glow(accent, 1.4)} position={[0, 0.09, 0]}>
          <sphereGeometry args={[0.02, 8, 6]} />
        </mesh>
      </group>
    )),
    robot: (
      <group position={[0, 0.47, 0]}>
        <mesh material={toon('#6b6386')} position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.06, 4]} />
        </mesh>
        <mesh material={glow(accent, 1.8)} position={[0, 0.07, 0]}>
          <sphereGeometry args={[0.018, 8, 6]} />
        </mesh>
      </group>
    ),
  }[species];
  const snout = ['dog', 'bear', 'fox'].includes(species) && (
    <>
      <mesh material={toon(species === 'bear' ? '#e9cfae' : '#fff4e6')} position={[0, 0.33, 0.1]} scale={[1, 0.75, 0.8]}>
        <sphereGeometry args={[0.045, 10, 8]} />
      </mesh>
      <mesh material={toon(INK)} position={[0, 0.345, 0.14]}>
        <sphereGeometry args={[0.013, 8, 6]} />
      </mesh>
    </>
  );
  const small = (species === 'cat' || species === 'bunny') && (
    <mesh material={toon('#ff9fb4')} position={[0, 0.345, 0.118]}>
      <sphereGeometry args={[0.01, 6, 4]} />
    </mesh>
  );
  const penguin = species === 'penguin' && (
    <>
      <mesh material={toon('#ffffff')} position={[0, 0.355, 0.04]} scale={[0.85, 0.8, 0.75]}>
        <sphereGeometry args={[0.11, 14, 10]} />
      </mesh>
      <mesh material={toon('#ffb84a')} position={[0, 0.335, 0.125]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.022, 0.04, 6]} />
      </mesh>
    </>
  );
  const Extra = SPECIES_EXTRA[species];
  return (
    <>
      {head}
      {ears}
      {snout}
      {small}
      {penguin}
      {Extra && <Extra fur={fur} skin={skin} accent={accent} />}
    </>
  );
}

// 동물 종족의 꼬리
function Tail({ species, skin, accent }) {
  const fur = toon(skin);
  const Extra = TAIL_EXTRA[species];
  if (Extra) return <Extra fur={fur} skin={skin} accent={accent} />;
  if (species === 'fox')
    return (
      <mesh material={fur} position={[0, 0.12, -0.13]} rotation={[-0.9, 0, 0]} scale={[0.7, 1.6, 0.7]}>
        <sphereGeometry args={[0.05, 10, 8]} />
      </mesh>
    );
  if (species === 'cat')
    return (
      <mesh material={fur} position={[0, 0.14, -0.12]} rotation={[-0.5, 0, 0]}>
        <capsuleGeometry args={[0.012, 0.14, 4, 6]} />
      </mesh>
    );
  if (species === 'bunny' || species === 'bear' || species === 'dog')
    return (
      <mesh material={fur} position={[0, 0.1, -0.1]}>
        <sphereGeometry args={[0.03, 8, 6]} />
      </mesh>
    );
  return null;
}

// 옷
function Outfit({ type, coat, accent, species }) {
  const c = toon(coat);
  const a = toon(accent);
  if (species === 'ghost')
    return (
      <mesh position={[0, 0.17, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.12, 0.26, 12]} />
        <meshToonMaterial color={coat} transparent opacity={0.85} />
      </mesh>
    );
  if (OUTFITS_EXTRA[type]) {
    const Extra = OUTFITS_EXTRA[type];
    return <Extra coat={coat} accent={accent} />;
  }
  if (type === 'overalls')
    return (
      <>
        <mesh material={a} position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.075, 0.085, 0.12, 12]} />
        </mesh>
        <mesh material={c} position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.088, 0.095, 0.1, 12]} />
        </mesh>
        <mesh material={c} position={[0, 0.2, 0.075]}>
          <boxGeometry args={[0.09, 0.08, 0.01]} />
        </mesh>
        {[-0.035, 0.035].map((x) => (
          <mesh key={x} material={c} position={[x, 0.235, 0.0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.078, 0.008, 4, 12, Math.PI]} />
          </mesh>
        ))}
      </>
    );
  if (type === 'dress')
    return (
      <>
        <mesh material={c} position={[0, 0.15, 0]}>
          <coneGeometry args={[0.14, 0.22, 14]} />
        </mesh>
        <mesh material={a} position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.12, 0.012, 4, 20]} />
        </mesh>
      </>
    );
  if (type === 'hoodie')
    return (
      <>
        <mesh material={c} position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.07, 0.095, 0.18, 12]} />
        </mesh>
        <mesh material={a} position={[0, 0.13, 0.085]}>
          <boxGeometry args={[0.08, 0.04, 0.01]} />
        </mesh>
        <mesh material={c} position={[0, 0.3, -0.08]} rotation={[0.4, 0, 0]} scale={[1, 0.8, 0.6]}>
          <sphereGeometry args={[0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </>
    );
  if (type === 'hanbok')
    return (
      <>
        <mesh material={c} position={[0, 0.13, 0]}>
          <coneGeometry args={[0.13, 0.2, 14]} />
        </mesh>
        <mesh material={a} position={[0, 0.215, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.07, 12]} />
        </mesh>
        <mesh material={toon('#ef4b6b')} position={[0.02, 0.2, 0.08]} rotation={[0, 0, -0.3]}>
          <boxGeometry args={[0.015, 0.07, 0.006]} />
        </mesh>
      </>
    );
  if (type === 'tuxedo')
    return (
      <>
        <mesh material={c} position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.18, 12]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[0, 0.19, 0.068]}>
          <boxGeometry args={[0.04, 0.12, 0.01]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={a} position={[s * 0.016, 0.245, 0.075]} rotation={[0, 0, (s * Math.PI) / 2]}>
            <coneGeometry args={[0.014, 0.03, 3]} />
          </mesh>
        ))}
      </>
    );
  if (type === 'spacesuit')
    return (
      <>
        <mesh material={c} position={[0, 0.17, 0]}>
          <capsuleGeometry args={[0.085, 0.08, 6, 12]} />
        </mesh>
        <mesh material={glow(accent, 1.4)} position={[0, 0.19, 0.083]}>
          <boxGeometry args={[0.05, 0.03, 0.01]} />
        </mesh>
      </>
    );
  if (type === 'raincoat')
    // 노란 우비: 모자 달린 넉넉한 비옷 (날씨 단원)
    return (
      <>
        <mesh material={toon('#ffd34d')} position={[0, 0.16, 0]}>
          <coneGeometry args={[0.125, 0.22, 12]} />
        </mesh>
        <mesh material={toon('#ffd34d')} position={[0, 0.31, -0.07]} rotation={[0.5, 0, 0]} scale={[1, 0.8, 0.6]}>
          <sphereGeometry args={[0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {[0.2, 0.15, 0.1].map((y) => (
          <mesh key={y} material={toon('#c99a20')} position={[0, y, 0.088 - (0.2 - y) * 0.2]}>
            <sphereGeometry args={[0.008, 6, 4]} />
          </mesh>
        ))}
      </>
    );
  if (type === 'santa')
    return (
      <>
        <mesh material={toon('#d9363e')} position={[0, 0.165, 0]}>
          <cylinderGeometry args={[0.072, 0.1, 0.19, 12]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.099, 0.018, 6, 16]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[0, 0.175, 0.088]} rotation={[-0.146, 0, 0]}>
          <boxGeometry args={[0.03, 0.16, 0.012]} />
        </mesh>
        <mesh material={toon(INK)} position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.09, 0.094, 0.026, 12]} />
        </mesh>
        <mesh material={glow(NEON.gold, 1.3)} position={[0, 0.15, 0.096]}>
          <boxGeometry args={[0.032, 0.032, 0.008]} />
        </mesh>
      </>
    );
  if (type === 'elf')
    return (
      <>
        <mesh material={toon('#3f9a6c')} position={[0, 0.165, 0]}>
          <cylinderGeometry args={[0.072, 0.1, 0.19, 12]} />
        </mesh>
        {/* 뾰족뾰족 빨간 깃 */}
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <mesh key={i} material={toon('#e8506b')} position={[Math.sin(a) * 0.078, 0.235, Math.cos(a) * 0.078]} rotation={[Math.PI, a, 0]}>
              <coneGeometry args={[0.026, 0.05, 4]} />
            </mesh>
          );
        })}
        <mesh material={toon('#e8506b')} position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.091, 0.095, 0.022, 12]} />
        </mesh>
        {[0.185, 0.105].map((y) => (
          <mesh key={y} material={glow(NEON.gold, 1.4)} position={[0, y, y > 0.15 ? 0.086 : 0.099]}>
            <sphereGeometry args={[0.01, 6, 5]} />
          </mesh>
        ))}
      </>
    );
  if (type === 'labcoat')
    return (
      <>
        <mesh material={toon('#ffffff')} position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.075, 0.11, 0.21, 12]} />
        </mesh>
        <mesh material={a} position={[0, 0.19, 0.075]}>
          <boxGeometry args={[0.03, 0.12, 0.006]} />
        </mesh>
        <mesh material={toon('#7fa9e6')} position={[0.04, 0.17, 0.08]}>
          <boxGeometry args={[0.025, 0.03, 0.006]} />
        </mesh>
      </>
    );
  return (
    <mesh material={c} position={[0, 0.16, 0]}>
      <coneGeometry args={[0.11, 0.2, 10]} />
    </mesh>
  );
}

// 망토. 색이 정해진 망토도 있다 (크리스마스: 빨강에 흰 털, 눈꽃: 하늘색에 반짝이는 눈, 은하수: 밤하늘, 무지개: 일곱 빛깔)
function Cape({ type, color, capeRef }) {
  if (type === 'none') return null;
  const winter = CAPE_FUR.has(type);
  return (
    <>
      <group ref={capeRef} position={[0, 0.25, -0.06]}>
        <group position={[0, -0.1, -0.02]} rotation={[0.15, 0, 0]}>
          {CAPE_STRIPES[type] ? (
            CAPE_STRIPES[type].colors.map((c, i, all) => (
              <mesh key={i} material={CAPE_STRIPES[type].glow ? glow(c, CAPE_STRIPES[type].glow) : toon(c)}>
                <coneGeometry args={[0.13, 0.22, 3, 1, true, Math.PI * (0.6 + (i * 0.8) / all.length), (Math.PI * 0.8) / all.length]} />
              </mesh>
            ))
          ) : (
            <mesh material={toon(CAPE_FIXED[type] ?? color)}>
              <coneGeometry args={[0.13, 0.22, 10, 1, true, Math.PI * 0.6, Math.PI * 0.8]} />
            </mesh>
          )}
          {/* 아랫단 흰 털 */}
          {winter &&
            Array.from({ length: 7 }, (_, i) => {
              const a = Math.PI * (0.62 + (i / 6) * 0.76);
              return (
                <mesh key={i} material={toon('#ffffff')} position={[Math.sin(a) * 0.13, -0.11, Math.cos(a) * 0.13]}>
                  <sphereGeometry args={[0.021, 8, 6]} />
                </mesh>
              );
            })}
        </group>
        {type === 'stars' &&
          [[-0.05, -0.12], [0.04, -0.07], [0.02, -0.17]].map(([x, y], i) => (
            <mesh key={i} material={glow(NEON.gold, 1.5)} position={[x, y, -0.1]}>
              <octahedronGeometry args={[0.012, 0]} />
            </mesh>
          ))}
        {type === 'galaxy' &&
          [[-0.05, -0.08, '#ffd76a'], [0.045, -0.1, '#6ff3ff'], [-0.015, -0.13, '#ff7ad9'], [0.06, -0.17, '#ffffff'], [-0.065, -0.18, '#c79bff'], [0.01, -0.19, '#ffd76a']].map(([x, y, c], i) => (
            <mesh key={i} material={glow(c, 1.7)} position={[x, y, -0.105 - (y + 0.1) * -0.15]}>
              <octahedronGeometry args={[i % 2 ? 0.008 : 0.012, 0]} />
            </mesh>
          ))}
        {type === 'keeper' && (
          <>
            {/* 가운데 큰 별과 금빛 밑단 */}
            <mesh material={glow(NEON.gold, 1.7)} position={[0, -0.11, -0.108]} scale={[1, 1.3, 0.4]}>
              <octahedronGeometry args={[0.026, 0]} />
            </mesh>
            {[-0.075, -0.04, 0, 0.04, 0.075].map((x) => (
              <mesh key={x} material={glow(NEON.gold, 1.4)} position={[x, -0.2, -0.118 + Math.abs(x) * 0.35]}>
                <sphereGeometry args={[0.009, 6, 5]} />
              </mesh>
            ))}
          </>
        )}
        {(type === 'rainbow' || type === 'aurora') &&
          [[-0.04, -0.1], [0.05, -0.16]].map(([x, y], i) => (
            <mesh key={i} material={glow('#ffffff', 1.6)} position={[x, y, -0.105 - (y + 0.1) * -0.15]}>
              <octahedronGeometry args={[0.011, 0]} />
            </mesh>
          ))}
        {type === 'xmas' &&
          [[-0.045, -0.1], [0.05, -0.13], [0.0, -0.17]].map(([x, y], i) => (
            <mesh key={i} material={glow(NEON.gold, 1.5)} position={[x, y, -0.105 - (y + 0.1) * -0.15]}>
              <octahedronGeometry args={[0.012, 0]} />
            </mesh>
          ))}
        {type === 'snow' &&
          [[-0.05, -0.08], [0.045, -0.11], [-0.01, -0.14], [0.06, -0.17], [-0.06, -0.18]].map(([x, y], i) => (
            <mesh key={i} material={glow('#ffffff', 1.5)} position={[x, y, -0.105 - (y + 0.1) * -0.15]}>
              <octahedronGeometry args={[0.01, 0]} />
            </mesh>
          ))}
      </group>
      {/* 목깃의 흰 털과 방울 (망토가 펄럭여도 목에 그대로) */}
      {winter && (
        <>
          <mesh material={toon('#ffffff')} position={[0, 0.262, -0.005]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.072, 0.024, 6, 16]} />
          </mesh>
          <mesh material={glow(type === 'xmas' ? NEON.gold : '#bff6ff', 1.6)} position={[0, 0.25, 0.092]}>
            <sphereGeometry args={[0.016, 8, 6]} />
          </mesh>
        </>
      )}
    </>
  );
}

// 소품 (얼굴·등·손)
function Accessory({ type, accent, wingRef }) {
  const a = toon(accent);
  if (ACCS_EXTRA[type]) {
    const Extra = ACCS_EXTRA[type];
    return <Extra accent={accent} />;
  }
  if (type === 'glasses' || type === 'sunglasses')
    return (
      <group position={[0, 0.37, 0.115]}>
        {[-0.042, 0.042].map((x) =>
          type === 'glasses' ? (
            <mesh key={x} material={toon(INK)} position={[x, 0, 0]}>
              <torusGeometry args={[0.024, 0.004, 4, 16]} />
            </mesh>
          ) : (
            <mesh key={x} material={toon('#1d1830')} position={[x, 0, 0.004]}>
              <boxGeometry args={[0.05, 0.03, 0.008]} />
            </mesh>
          ),
        )}
        <mesh material={toon(INK)}>
          <boxGeometry args={[0.03, 0.005, 0.005]} />
        </mesh>
      </group>
    );
  if (type === 'heartGlasses')
    return (
      <group position={[0, 0.37, 0.12]}>
        {[-0.042, 0.042].map((x) => (
          <group key={x} position={[x, 0, 0]} scale={0.026}>
            {[-0.5, 0.5].map((hx) => (
              <mesh key={hx} material={glow('#ff6fa8', 1.2)} position={[hx, 0.3, 0]}>
                <sphereGeometry args={[0.62, 8, 6]} />
              </mesh>
            ))}
            <mesh material={glow('#ff6fa8', 1.2)} position={[0, -0.25, 0]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[1.05, 1.3, 8]} />
            </mesh>
          </group>
        ))}
      </group>
    );
  if (type === 'giftBag')
    return (
      <group position={[0, 0.2, -0.125]}>
        <mesh material={toon('#f7efe1')} scale={[1, 1.15, 0.85]}>
          <sphereGeometry args={[0.085, 12, 10]} />
        </mesh>
        <mesh material={toon('#e8506b')} position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.035, 0.011, 5, 12]} />
        </mesh>
        {/* 자루 위로 삐죽 나온 선물 */}
        <mesh material={toon('#4aa878')} position={[-0.025, 0.115, 0]} rotation={[0, 0.5, 0.2]}>
          <boxGeometry args={[0.045, 0.045, 0.045]} />
        </mesh>
        <mesh material={toon('#5b8def')} position={[0.028, 0.11, -0.005]} rotation={[0, -0.3, -0.25]}>
          <boxGeometry args={[0.04, 0.05, 0.04]} />
        </mesh>
        <mesh material={glow(NEON.gold, 1.5)} position={[0, 0.15, 0]}>
          <octahedronGeometry args={[0.014, 0]} />
        </mesh>
      </group>
    );
  if (type === 'candyCane')
    return (
      <group position={[0.115, 0.13, 0.06]} rotation={[0.15, 0, -0.2]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} material={toon(i % 2 ? '#ffffff' : '#e8506b')} position={[0, i * 0.028, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.029, 8]} />
          </mesh>
        ))}
        <mesh material={toon('#e8506b')} position={[-0.028, 0.153, 0]}>
          <torusGeometry args={[0.028, 0.011, 6, 12, Math.PI]} />
        </mesh>
        <mesh material={toon('#ffffff')} position={[-0.056, 0.146, 0]}>
          <sphereGeometry args={[0.0115, 8, 6]} />
        </mesh>
      </group>
    );
  if (type === 'backpack')
    return (
      <mesh material={a} position={[0, 0.2, -0.1]}>
        <boxGeometry args={[0.12, 0.12, 0.05]} />
      </mesh>
    );
  if (type === 'wand')
    return (
      <group position={[0.11, 0.16, 0.06]} rotation={[0.3, 0, -0.4]}>
        <mesh material={toon('#7a5034')}>
          <cylinderGeometry args={[0.006, 0.006, 0.14, 4]} />
        </mesh>
        <mesh material={glow(NEON.gold, 2)} position={[0, 0.08, 0]}>
          <octahedronGeometry args={[0.025, 0]} />
        </mesh>
      </group>
    );
  if (type === 'bouquet')
    return (
      <group position={[0.09, 0.15, 0.08]}>
        {['#ff8fb1', '#ffe08a', '#c3b2ec'].map((col, i) => (
          <mesh key={col} material={toon(col)} position={[(i - 1) * 0.02, 0.04, 0]}>
            <sphereGeometry args={[0.02, 8, 6]} />
          </mesh>
        ))}
        <mesh material={toon('#6fae7a')}>
          <coneGeometry args={[0.025, 0.06, 6]} />
        </mesh>
      </group>
    );
  if (type === 'balloon')
    return (
      <group position={[0.11, 0.15, 0]}>
        <mesh material={toon('#e8e2f0')} position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.002, 0.002, 0.34, 3]} />
        </mesh>
        <mesh material={toon(accent)} position={[0, 0.38, 0]} scale={[1, 1.15, 1]}>
          <sphereGeometry args={[0.07, 12, 10]} />
        </mesh>
      </group>
    );
  if (type === 'magnifier')
    return (
      <group position={[0.12, 0.2, 0.05]} rotation={[0, 0, -0.5]}>
        <mesh material={toon(PASTEL_BARK)} position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.08, 6]} />
        </mesh>
        <mesh material={toon('#5f6c8a')} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.035, 0.007, 6, 16]} />
        </mesh>
        <mesh material={glow('#cfefff', 0.9)} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.032, 14]} />
        </mesh>
      </group>
    );
  if (type === 'umbrella')
    return (
      <group position={[0.11, 0.18, 0]}>
        <mesh material={toon('#5f6c8a')} position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.3, 4]} />
        </mesh>
        <mesh material={toon(accent)} position={[0, 0.28, 0]}>
          <coneGeometry args={[0.16, 0.07, 8, 1, true]} />
        </mesh>
      </group>
    );
  if (type === 'headphones')
    return (
      <group position={[0, 0.36, 0]}>
        <mesh material={toon('#3c4166')} position={[0, 0.07, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.125, 0.01, 6, 20, Math.PI]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={toon(accent)} position={[s * 0.125, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.025, 12]} />
          </mesh>
        ))}
      </group>
    );
  if (type === 'book')
    return (
      <group position={[0.1, 0.17, 0.06]} rotation={[0.2, -0.4, 0.1]}>
        <mesh material={toon(accent)}>
          <boxGeometry args={[0.07, 0.09, 0.02]} />
        </mesh>
        <mesh material={toon('#f7efe1')} position={[0.004, 0, 0]}>
          <boxGeometry args={[0.064, 0.084, 0.022]} />
        </mesh>
      </group>
    );
  if (type === 'angelWings' || type === 'butterflyWings' || type === 'fairyWings') {
    const mat =
      type === 'angelWings' ? toon('#ffffff') : type === 'fairyWings' ? glow('#bff6ff', 1.1) : toon(accent);
    return (
      <group ref={wingRef} position={[0, 0.25, -0.08]}>
        {[-1, 1].map((s) => (
          <group key={s} rotation={[0, s * 0.5, 0]}>
            <mesh material={mat} position={[s * 0.1, 0.03, 0]} rotation={[0, 0, s * 0.5]} scale={[1, type === 'angelWings' ? 0.6 : 1, 0.15]}>
              <sphereGeometry args={[0.09, 10, 8]} />
            </mesh>
            {type !== 'angelWings' && (
              <mesh material={mat} position={[s * 0.07, -0.06, 0]} rotation={[0, 0, -s * 0.4]} scale={[0.7, 0.6, 0.15]}>
                <sphereGeometry args={[0.07, 10, 8]} />
              </mesh>
            )}
          </group>
        ))}
      </group>
    );
  }
  return null;
}

// 등에 메는 로켓 추진기. thrustRef(0~1)에 따라 불꽃 크기가 변한다
function Jetpack({ thrustRef }) {
  const flames = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const p = thrustRef?.current ?? 0;
    flames.current.forEach((f, i) => {
      if (!f) return;
      const len = 0.35 + p * 1.1 + Math.sin(t * 30 + i * 2) * 0.12;
      f.scale.set(1, len, 1);
    });
  });
  return (
    <group position={[0, 0.2, -0.12]}>
      {/* 어깨끈 */}
      <mesh material={toon('#4c4f86')} position={[0, 0.03, 0.06]}>
        <boxGeometry args={[0.2, 0.025, 0.02]} />
      </mesh>
      {[-0.055, 0.055].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh material={toon('#f7efe1')}>
            <capsuleGeometry args={[0.045, 0.12, 4, 10]} />
          </mesh>
          <mesh material={toon('#ef7d7d')} position={[0, 0.1, 0]}>
            <coneGeometry args={[0.045, 0.06, 10]} />
          </mesh>
          <mesh material={toon('#4c4f86')} position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.03, 8]} />
          </mesh>
          {/* 불꽃: 원점이 위쪽 끝이 되도록 아래로 뻗는다 */}
          <group ref={(el) => (flames.current[i] = el)} position={[0, -0.115, 0]}>
            <mesh material={glow('#ffb35c', 2)} position={[0, -0.05, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.03, 0.1, 8]} />
            </mesh>
            <mesh material={glow('#fff3c4', 2.4)} position={[0, -0.03, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.015, 0.06, 6]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}


const _tagPos = new THREE.Vector3();

// level: 이름표 앞에 붙는 레벨 (없으면 안 보인다)
export default function Character({ look: rawLook, movingRef, moving, name, emote, emoteAt, isMe, scale = 1, jetpack, thrustRef, noPet, tagClass, level }) {
  const body = useRef();
  const legL = useRef();
  const legR = useRef();
  const scarf = useRef();
  const cape = useRef();
  const wings = useRef();
  const rider = useRef();
  const look = normalizeLook(rawLook);
  const { species } = look;
  // 탈것: 타고 있으면 걷는 대신 미끄러지듯 움직인다 (별 사이를 날 때는 내린다)
  const ride = jetpack ? 'none' : look.ride;
  const R = RIDES[ride];
  const hasLegs = species !== 'ghost' && !SNOW_BASE.has(species) && !R?.hideLegs;
  const showHair = SPECIES_WITH_HAIR.has(species);

  // 이름표·말풍선: 멀면 작아지고, 가까워도 원래 크기 이상 커지지 않게 (확대·내 모습에서 화면을 가리지 않게)
  const tagAnchor = useRef();
  const tagEl = useRef();
  useFrame(({ clock, camera }) => {
    if (tagAnchor.current && tagEl.current) {
      const d = tagAnchor.current.getWorldPosition(_tagPos).distanceTo(camera.position);
      const k = Math.min(1, Math.max(0.3, 6 / (2 * Math.tan((camera.fov * Math.PI) / 360) * d)));
      tagEl.current.style.transform = `scale(${k.toFixed(3)})`;
    }
    const t = clock.elapsedTime;
    const isMoving = movingRef ? movingRef.current : moving;
    const sp = isMoving ? 11 : 2;
    if (rider.current) {
      // 탈것 위: 띄우고, 움직일 때는 앞으로 살짝 숙이고 좌우로 흔들린다
      const r = rider.current;
      r.position.y = R ? R.lift + (R.hover ? Math.sin(t * 2.2) * R.hover : 0) : 0;
      r.rotation.x += ((R && isMoving ? R.lean ?? 0 : 0) - r.rotation.x) * 0.15;
      r.rotation.z = R?.wobble && isMoving ? Math.sin(t * 7) * R.wobble : 0;
    }
    if (body.current) {
      const walking = isMoving && !R;
      body.current.position.y =
        species === 'ghost' && !R ? 0.05 + Math.sin(t * 2) * 0.02 : walking ? Math.abs(Math.sin(t * sp)) * 0.035 : R ? 0 : Math.sin(t * sp) * 0.006;
      // 숨 쉬듯 살짝 부풀고, 걸을 땐 발 디딜 때마다 통통 눌린다
      const sq = walking ? 1 - Math.max(0, Math.cos(t * sp * 2)) * 0.05 : 1 + Math.sin(t * 2.1) * 0.018;
      body.current.scale.set(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6);
    }
    // 다리: 탈것에 앉으면 앞으로 뻗고, 서서 타면 가만히
    const swing = jetpack ? 0.25 + Math.sin(t * 2.5) * 0.12 : R ? (R.sit ? -1.35 : 0) : isMoving ? Math.sin(t * sp) * 0.6 : 0;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = jetpack ? swing * 0.7 : R ? swing : -swing;
    if (cape.current) cape.current.rotation.x = -(isMoving || jetpack ? 0.35 : 0.05) - Math.sin(t * (isMoving ? 8 : 1.8)) * 0.06;
    if (scarf.current) scarf.current.rotation.x = -0.9 - (isMoving ? 0.5 : 0) + Math.sin(t * (isMoving ? 9 : 2.2)) * 0.15;
    if (wings.current) wings.current.scale.x = 1 + Math.sin(t * (isMoving || jetpack ? 14 : 4)) * 0.12;
  });

  // 말풍선은 잠깐만 보이고 사라진다
  const [, rerender] = useReducer((x) => x + 1, 0);
  const left = EMOTE_MS - (Date.now() - (emoteAt ?? 0));
  useEffect(() => {
    if (!emoteAt || left <= 0) return;
    const t = setTimeout(rerender, left + 20);
    return () => clearTimeout(t);
  }, [emoteAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const showEmote = emote && left > 0;

  return (
    <group scale={scale}>
      {/* 발밑 그림자 */}
      <mesh visible={!jetpack} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[0.11, 16]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <group ref={rider}>
      {R && <Ride type={ride} accent={look.accent} />}
      {hasLegs &&
        [[legL, -0.04], [legR, 0.04]].map(([ref, x]) => (
          <group key={x} ref={ref} position={[x, 0.09, R?.sit ? 0.07 : 0]}>
            <mesh material={toon(ORANGE_LEGS.has(species) ? '#ffb84a' : '#3b3f6e')} position={[0, -0.045, 0]}>
              <capsuleGeometry args={[0.022, 0.05, 4, 6]} />
            </mesh>
          </group>
        ))}
      {/* 눈사람: 다리 대신 눈덩이 */}
      {SNOW_BASE.has(species) && !R?.hideLegs && (
        <mesh material={toon(look.skin)} position={[0, 0.062, 0]} scale={[1, 0.62, 1]}>
          <sphereGeometry args={[0.108, 14, 10]} />
        </mesh>
      )}
      <group ref={body}>
        <Outfit type={look.outfit} coat={species === 'ghost' ? look.skin : look.coat} accent={look.accent} species={species} />
        {species !== 'ghost' && species !== 'robot' && (
          <>
            <mesh material={toon(look.scarf)} position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.055, 0.022, 6, 14]} />
            </mesh>
            <group ref={scarf} position={[0.03, 0.25, -0.05]}>
              <mesh material={toon(look.scarf)} position={[0, -0.07, 0]}>
                <boxGeometry args={[0.04, 0.14, 0.012]} />
              </mesh>
            </group>
          </>
        )}
        <SpeciesHead species={species} skin={look.skin} accent={look.accent} />
        {showHair && <HairStyle style={look.hairStyle} color={look.hair} />}
        <Eyes type={look.eyes} big={species === 'alien' ? 1.6 : 1} robot={species === 'robot'} shine={SHINY_EYES.has(species)} />
        {species !== 'robot' &&
          [-0.042, 0.042].map((x) => (
            <mesh key={x} position={[x * 1.6, 0.335, 0.09]}>
              <circleGeometry args={[0.018, 10]} />
              <meshBasicMaterial color="#ff9fb4" transparent opacity={0.55} />
            </mesh>
          ))}
        <Tail species={species} skin={look.skin} accent={look.accent} />
        <Cape type={look.cape} color={look.capeColor} capeRef={cape} />
        <Accessory type={look.acc} accent={look.accent} wingRef={wings} />
        <Hat type={look.hat} accent={look.accent} />
        {jetpack && <Jetpack thrustRef={thrustRef} />}
      </group>
      </group>
      {!noPet && look.pet !== 'none' && <Pet type={look.pet} color={look.petColor} movingRef={movingRef} moving={moving} flying={jetpack} />}

      {(name || emote) && (
        <group ref={tagAnchor} position={[0, 0.72, 0]}>
          <Html center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="char-tag" ref={tagEl}>
            <div className="emote-bubble" key={emoteAt} style={{ display: showEmote ? undefined : 'none' }}>{emote}</div>
            {name && (
              <div className={`name-tag ${isMe ? 'is-me' : ''} ${tagClass ?? ''}`}>
                {level > 0 && <b className="tag-lv">{level}</b>}
                {name}
              </div>
            )}
          </div>
          </Html>
        </group>
      )}
    </group>
  );
}
