// ⭐ 별 뽑기 화면: 별가루로 한정 별 꾸미기·소품을 뽑는다 (규칙은 engine/gacha.js)
import { useEffect, useRef, useState } from 'react';
import { useGame } from '../store/useGame';
import { useUI } from '../store/useUI';
import { getSettings, onSettings } from '../store/classSettings';
import { GACHA_COST, GACHA_DAILY, GACHA_PITY, GACHA_POOL, RARITY, gachaLeft, gachaBlock, ownsReward, slotLabel } from '../engine/gacha';
import { PLANET_TINTS } from '../theme/tokens';
import { Thumb } from './ItemThumb';
import { sfx } from '../services/sound';
import { useEscape } from './useEscape';

/** 선생님 설정: 별 뽑기 켜짐 */
export function useGachaOpen() {
  const [open, setOpen] = useState(() => getSettings().gachaOpen !== false);
  useEffect(() => onSettings((s) => setOpen(s.gachaOpen !== false)), []);
  return open;
}

// 보상 그림: 소품·별 꾸미기는 3D 썸네일, 별 색은 색 구슬
function RewardThumb({ r, size = 64 }) {
  if (r.kind === 'tint') {
    const t = PLANET_TINTS.find((x) => x.id === r.id);
    return <span className="gacha-tint" style={{ width: size * 0.78, height: size * 0.78, background: `radial-gradient(circle at 35% 30%, ${t.base}, ${t.shade})` }} aria-hidden />;
  }
  if (r.kind === 'deco') return <Thumb kind="deco" k={`${r.slot}:${r.id}`} size={size} />;
  if (r.kind === 'char') return <Thumb kind="char" k={r.key} size={size} />;
  return <Thumb kind="items" k={r.id} size={size} />;
}

const BLOCK_TEXT = {
  daily: '오늘은 다 뽑았어요. 내일 또 뽑아요!',
  stardust: `별가루가 모자라요 (한 번에 ✦${GACHA_COST})`,
};

/** 별 아래 버튼 줄의 ⭐ 별 뽑기 (내 별에서만) */
export function GachaDock() {
  const profile = useGame((s) => s.profile);
  const open = useGachaOpen();
  if (!open) return null;
  const left = gachaLeft(profile);
  return (
    <button className="btn btn-gacha" onClick={() => useUI.getState().openSheet('gacha')}>
      ⭐ 별 뽑기{left > 0 && <b className="gacha-left">{left}</b>}
    </button>
  );
}

export default function GachaSheet() {
  const { profile, drawGacha, setPlanetPart, setTint, wearPart, setMode } = useGame();
  const open = useGachaOpen();
  const close = () => useUI.getState().openSheet(null);
  const [phase, setPhase] = useState('idle'); // idle | rolling | reveal
  const [result, setResult] = useState(null);
  const [worn, setWorn] = useState(false);
  const timer = useRef(0);
  useEscape(close);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) close(); // 선생님이 잠그면 닫는다
  }, [open]);

  const left = gachaLeft(profile);
  const block = gachaBlock(profile);
  const got = GACHA_POOL.filter((r) => ownsReward(profile, r)).length;

  const draw = () => {
    if (phase === 'rolling' || block) return;
    const res = drawGacha();
    if (!res) return;
    setResult(res);
    setWorn(false);
    setPhase('rolling');
    sfx('page');
    timer.current = setTimeout(() => {
      setPhase('reveal');
      sfx(res.rarity === 'epic' ? 'complete' : res.rarity === 'rare' ? 'star' : 'coin');
    }, 1150);
  };

  const r = result?.reward;
  const wear = () => {
    if (!r) return;
    const ok = r.kind === 'char' ? wearPart(r.slot, r.id) : r.kind === 'tint' ? setTint(r.id) : setPlanetPart(r.slot, r.id);
    if (ok) {
      setWorn(true);
      sfx('buy');
    }
  };
  const place = () => {
    close();
    setMode('decorate');
    useUI.getState().hold(r.id);
  };

  return (
    <div className="sheet-backdrop" onClick={phase === 'rolling' ? undefined : close}>
      <section className="records panel rise gacha" onClick={(e) => e.stopPropagation()} aria-label="별 뽑기">
        <div className="records-head">
          <h2 className="title">⭐ 별 뽑기</h2>
          <button className="btn btn-icon btn-ghost" onClick={close} aria-label="닫기">✕</button>
        </div>
        <p className="gacha-meta">
          <span>내 별가루 <b>✦{profile.stardust}</b></span>
          <span>오늘 남은 횟수 <b>{left}/{GACHA_DAILY}</b></span>
          <span>모은 것 <b>{got}/{GACHA_POOL.length}</b></span>
        </p>

        <div className={`gacha-stage is-${phase} ${phase === 'reveal' ? `r-${result.rarity}` : ''}`} style={phase === 'reveal' ? { '--rc': RARITY[result.rarity].color } : undefined} aria-live="polite">
          {phase !== 'reveal' ? (
            <div className="gacha-ball" aria-hidden>
              <span>{phase === 'rolling' ? '✦' : '?'}</span>
            </div>
          ) : (
            <div className="gacha-card rise" key={profile.gacha?.n}>
              <span className="gacha-rarity">{RARITY[result.rarity].label}</span>
              <RewardThumb r={r} size={96} />
              <b className="gacha-name">{r.name}</b>
              <small className="muted">
                {r.kind === 'item' ? (r.bonus ? '상점 소품 · 가방에 넣었어요' : '한정 소품 · 가방에 넣었어요') : r.kind === 'char' ? `한정 ${slotLabel(r)} · ${worn ? '바로 입었어요!' : '꾸미기 → 내 모습에서 언제든 입을 수 있어요'}` : `한정 ${slotLabel(r)} · ${worn ? '내 별에 달았어요!' : '별 꾸미기에서 언제든 달 수 있어요'}`}
              </small>
            </div>
          )}
        </div>

        <div className="onboard-actions gacha-actions">
          {phase === 'reveal' && r.kind !== 'item' && !worn && <button className="btn" onClick={wear}>{r.kind === 'char' ? '바로 입기' : '바로 달기'}</button>}
          {phase === 'reveal' && r.kind === 'item' && <button className="btn" onClick={place}>별에 놓으러 가기</button>}
          <button className="btn btn-primary" onClick={draw} disabled={phase === 'rolling' || !!block}>
            {phase === 'rolling' ? '두근두근…' : phase === 'reveal' ? `한 번 더 ✦${GACHA_COST}` : `뽑기 ✦${GACHA_COST}`}
          </button>
        </div>
        {block && phase !== 'rolling' && <p className="gacha-block">{BLOCK_TEXT[block]}</p>}

        <p className="muted small-note gacha-odds">
          나올 가능성: {Object.values(RARITY).map((x) => `${x.label} ${Math.round(x.p * 100)}%`).join(' · ')} · {GACHA_PITY}번 안에 전설이 한 번은 꼭 나와요 · 이미 가진 꾸미기는 다시 나오지 않아요
        </p>

        <h3 className="gacha-sub">뽑기에서만 나오는 것</h3>
        <div className="gacha-grid">
          {GACHA_POOL.map((x) => {
            const mine = ownsReward(profile, x);
            return (
              <div key={x.key} className={`gacha-cell ${mine ? 'is-mine' : ''}`} style={{ '--rc': RARITY[x.rarity].color }}>
                <RewardThumb r={x} size={56} />
                <span className="opt-name">{x.name}</span>
                <small>{RARITY[x.rarity].label} · {slotLabel(x)}</small>
                {mine && <span className="opt-check" aria-hidden>✓</span>}
              </div>
            );
          })}
        </div>
        <p className="muted small-note">보통에서는 상점 소품도 하나씩 나와요. 별가루는 아침 미션으로 모아요.</p>
      </section>
    </div>
  );
}
