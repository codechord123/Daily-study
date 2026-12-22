// 별 주변 효과: 반딧불·눈·꽃잎·비눗방울·단풍잎이 별 둘레를 천천히 떠다닌다
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { dotTexture } from './Sparks';

// 스스로 빛나는 효과 (밝게, 더해서 그린다)
const SHINY = new Set(['fireflies', 'stardust', 'gems', 'meteor']);

export default function Ambient({ type, color, radius }) {
  const pts = useRef();
  const n = type === 'bubbles' ? 26 : type === 'rain' ? 90 : type === 'meteor' ? 34 : 60;
  const { geo, seeds } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    const seeds = Array.from({ length: n }, () => ({
      r: radius * (1.08 + Math.random() * 0.55),
      a: Math.random() * Math.PI * 2,
      b: (Math.random() - 0.5) * Math.PI,
      s: 0.05 + Math.random() * 0.15,
      ph: Math.random() * 10,
    }));
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo: g, seeds };
  }, [n, radius]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const p = geo.attributes.position.array;
    seeds.forEach((s, i) => {
      // 눈·꽃잎·잎은 위에서 아래로 살랑, 나머지는 둥실둥실 돈다
      const falling = type === 'snow' || type === 'petals' || type === 'leaves' || type === 'rain' || type === 'meteor';
      const fall = type === 'rain' ? 3.5 : type === 'meteor' ? 2.2 : 0.6; // 비·별똥별은 빠르게
      const a = s.a + t * s.s * (falling ? 0.4 : 1);
      const b = falling ? ((s.b + Math.PI / 2 - t * s.s * fall) % Math.PI + Math.PI) % Math.PI - Math.PI / 2 : s.b + Math.sin(t * 0.7 + s.ph) * 0.2;
      const r = s.r + Math.sin(t * 1.3 + s.ph) * 0.06;
      p[i * 3] = Math.cos(b) * Math.sin(a) * r;
      p[i * 3 + 1] = Math.sin(b) * r;
      p[i * 3 + 2] = Math.cos(b) * Math.cos(a) * r;
    });
    geo.attributes.position.needsUpdate = true;
    if (pts.current && SHINY.has(type)) pts.current.material.opacity = 0.6 + Math.sin(t * (type === 'fireflies' ? 3 : 5)) * 0.3;
  });

  return (
    <points ref={pts} geometry={geo}>
      <pointsMaterial
        color={new THREE.Color(color).multiplyScalar(SHINY.has(type) ? 2 : 1.2)}
        size={type === 'bubbles' ? 0.22 : type === 'fireflies' ? 0.13 : type === 'rain' ? 0.06 : type === 'stardust' ? 0.08 : type === 'meteor' ? 0.12 : 0.1}
        map={dotTexture()}
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={SHINY.has(type) || type === 'bubbles' ? THREE.AdditiveBlending : THREE.NormalBlending}
        toneMapped={false}
        sizeAttenuation
      />
    </points>
  );
}
