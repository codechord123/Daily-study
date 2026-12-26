import { useEffect, useRef, useState } from 'react';
import { priceOf, freeDecorOn, getSettings, dayLabelOf } from '../store/classSettings';
import { useGame, todayKey, ownsPlanetPart, ownsCharPart, growthOn } from '../store/useGame';
import { levelOf } from '../engine/growth';
import { useUI } from '../store/useUI';
import { ITEMS, ITEM_BY_ID, ITEM_CATEGORIES, WINTER_UNTIL, categoryOpen, isSeasonal } from '../data/items';
import { OPTION_SLOTS, COLOR_SLOTS, PALETTE, LOOK_GROUPS, normalizeLook, SPECIES_WITH_HAIR, seasonOpen } from '../data/character';
import { PLANET_TINTS, PLANET_DECO } from '../theme/tokens';
import ItemThumb, { Thumb } from './ItemThumb';

// 그림 카드 하나: 썸네일 + 이름 + 가격(안 가진 것만)
// badge: 값 대신 보여 줄 말 (뽑기 전용 '⭐ 뽑기', 겨울 한정 '❄️ 무료') · fresh: 새로 나온 것 (NEW 표시)
function OptCard({ kind, k, name, price, owned, on, onClick, gacha, badge, fresh }) {
  return (
    <button className={`opt-card ${on ? 'on' : ''} ${owned ? '' : 'locked'}`} onClick={onClick} data-nosfx>
      {fresh && !on && <span className="opt-new" aria-label="새로 나온 것">NEW</span>}
      <Thumb kind={kind} k={k} size={56} fallback={<span className="opt-none">없음</span>} />
      <span className="opt-name">{name}</span>
      {!owned && <span className="opt-price">{badge ?? (gacha ? '⭐ 뽑기' : `✦${price}`)}</span>}
      {on && <span className="opt-check" aria-hidden>✓</span>}
    </button>
  );
}
import { sfx } from '../services/sound';
import { useEscape } from './useEscape';
import { useItemDrag } from './useItemDrag';

const TABS = [
  { id: 'bag', label: '가방' },
  { id: 'shop', label: '상점' },
  { id: 'tint', label: '별 꾸미기' },
  { id: 'me', label: '내 모습' },
];


// 끌 수 있는 소품 카드
function DragCard({ itemId, from, className, onClick, children }) {
  const drag = useItemDrag(itemId, from);
  return (
    <button className={`item-card draggable ${className}`} onClick={onClick} {...drag}>
      {children}
    </button>
  );
}

// 끄는 동안 손가락 위에 따라오는 소품 그림
function DragGhost() {
  const drag = useUI((s) => s.drag);
  if (!drag) return null;
  return (
    <div className="drag-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden>
      <ItemThumb itemId={drag.itemId} size={72} />
      <span>별 위에 놓아요</span>
    </div>
  );
}

function Bag() {
  const inventory = useGame((s) => s.profile.inventory);
  const { heldItem, hold } = useUI();
  const entries = Object.entries(inventory);
  if (!entries.length)
    return <p className="empty">가방이 비었어요. 상점에서 소품을 골라 보세요.</p>;
  return (
    <div className="item-grid">
      {entries.map(([id, n]) => (
        <DragCard key={id} itemId={id} from="bag" className={heldItem === id ? 'is-held' : ''} onClick={() => hold(heldItem === id ? null : id)}>
          <ItemThumb itemId={id} />
          <span className="item-name">{ITEM_BY_ID[id]?.name}</span>
          <span className="item-count">×{n}</span>
        </DragCard>
      ))}
    </div>
  );
}

function Shop({ onBought }) {
  const { profile, buyItem } = useGame();
  const showToast = useUI((s) => s.showToast);
  const today = todayKey();
  // 한정 갈래(겨울)는 기간 동안만 보이고, 열려 있으면 맨 앞에서 먼저 보여 준다
  const cats = ITEM_CATEGORIES.filter((c) => !c.limited && categoryOpen(c.id, today));
  const [cat, setCat] = useState(cats[0].until ? cats[0].id : 'nature');
  const season = cats.find((c) => c.id === cat)?.until;
  return (
    <>
      <div className="seg">
        {cats.map((c) => (
          <button key={c.id} className={`seg-btn ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      {season && (
        <p className="season-note">
          ❄️ 겨울 한정 소품이에요. <b>{Number(WINTER_UNTIL.slice(5, 7))}월 {Number(WINTER_UNTIL.slice(8))}일까지 무료</b>로 받을 수 있고, 받아 둔 소품은 그 뒤에도 내 것이에요.
        </p>
      )}
      <div className="item-grid">
        {ITEMS.filter((i) => i.category === cat && !i.limited).map((it) => {
          const price = isSeasonal(it) ? 0 : priceOf(it.price);
          const short = profile.stardust < price;
          return (
            <DragCard
              key={it.id}
              itemId={it.id}
              from="shop"
              className={short ? 'is-short' : ''}
              onClick={() => {
                if (short) return showToast(`별가루가 ${price - profile.stardust}개 더 필요해요`);
                if (buyItem(it.id)) {
                  sfx('buy');
                  showToast(`${it.name}을(를) 가방에 넣었어요`);
                  onBought(it.id);
                }
              }}
            >
              {it.fresh && <span className="opt-new" aria-label="새로 나온 것">NEW</span>}
              <ItemThumb itemId={it.id} />
              <span className="item-name">{it.name}</span>
              <span className="item-price">{price ? `✦ ${price}` : '무료'}</span>
            </DragCard>
          );
        })}
      </div>
    </>
  );
}

const DECO_LABEL = { pattern: '무늬', ambient: '주변 효과', ring: '고리', moon: '위성', aura: '빛 무리' };

function Tints() {
  const { profile, setTint, setPlanetPart } = useGame();
  const showToast = useUI((s) => s.showToast);
  const owned = (slot, p) => ownsPlanetPart(profile, slot, p);
  const gachaOnly = () => showToast('⭐ 별 뽑기에서만 나와요');
  const myLevel = levelOf(profile);
  const levelOnly = (p) => showToast(`🌱 레벨 ${p.level}이 되면 열려요 (지금 Lv.${myLevel})`);
  const levels = growthOn(); // 선생님이 레벨을 꺼 두면 레벨 보상은 보이지 않는다
  const pickDeco = (slot, p) => {
    if (p.level && !owned(slot, p)) return levelOnly(p);
    if (p.gacha && !owned(slot, p)) return gachaOnly();
    if (!owned(slot, p) && profile.stardust < p.price) return showToast(`별가루가 ${p.price - profile.stardust}개 더 필요해요`);
    const bought = !owned(slot, p);
    if (setPlanetPart(slot, p.id)) {
      sfx(bought ? 'buy' : 'rotate');
      if (bought) showToast(`${p.name}을(를) 달았어요!`);
    }
  };
  return (
    <div className="looks">
      <div className="look-row">
        <span className="look-label">별 색</span>
        <div className="swatches">
          {PLANET_TINTS.filter((t) => !t.level || levels).map((t) => {
            const locked = t.level ? !owned('tint', t) : t.gacha && !profile.ownedParts.includes(`planet:tint:${t.id}`);
            return (
              <button
                key={t.id}
                className={`swatch ${profile.planet.tint === t.id ? 'on' : ''} ${locked ? 'is-locked' : ''}`}
                style={{ background: `radial-gradient(circle at 35% 30%, ${t.base}, ${t.shade})` }}
                onClick={() => (locked ? (t.level ? levelOnly(t) : gachaOnly()) : (sfx('rotate'), setTint(t.id)))}
                aria-label={`별 색 ${t.name ?? t.id}${locked ? (t.level ? ` (레벨 ${t.level}부터)` : ' (별 뽑기에서 나와요)') : ''}`}
                data-nosfx
              >
                {locked && <span aria-hidden className={t.level ? 'sw-lv' : undefined}>{t.level ? `Lv.${t.level}` : '⭐'}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {Object.entries(PLANET_DECO).map(([slot, parts]) => {
        const cur = profile.planet[slot] ?? parts[0].id;
        return (
          <div key={slot} className="look-row">
            <span className="look-label">{DECO_LABEL[slot]}</span>
            <div className="opt-grid">
              {parts.filter((p) => !p.level || levels).map((p) => (
                <OptCard key={p.id} kind="deco" k={`${slot}:${p.id}`} name={p.name} price={p.price} owned={owned(slot, p)} on={cur === p.id} onClick={() => pickDeco(slot, p)} gacha={!!p.gacha} badge={p.level ? `🌱 Lv.${p.level}` : undefined} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 새로 나온 캐릭터 꾸미기 수 (NEW 표시가 붙는 것)
const NEW_COUNT = Object.values(OPTION_SLOTS).reduce((n, def) => n + def.options.filter((p) => p.fresh).length, 0);

function Looks() {
  const { profile, wearPart, setLookColor, setLook, ownsPart } = useGame();
  const showToast = useUI((s) => s.showToast);
  const [group, setGroup] = useState('body');
  const [onlyNew, setOnlyNew] = useState(false); // ✨ 새로 나온 것만 보기
  const look = normalizeLook(profile.planet.character);
  const owned = (slot, p) => ownsCharPart(profile, slot, p);
  const winterOpen = seasonOpen(todayKey());
  const myLevel = levelOf(profile);
  const levels = growthOn(); // 선생님이 레벨을 꺼 두면 레벨 보상은 보이지 않는다
  const tryWear = (slot, p) => {
    if (p.level && !owned(slot, p)) return showToast(`🌱 레벨 ${p.level}이 되면 열려요 (지금 Lv.${myLevel})`);
    if (p.gacha && !owned(slot, p)) return showToast('⭐ 별 뽑기에서만 나와요');
    if (!p.season && !owned(slot, p) && profile.stardust < p.price) return showToast(`별가루가 ${p.price - profile.stardust}개 더 필요해요`);
    const bought = !owned(slot, p);
    if (wearPart(slot, p.id)) {
      sfx(bought ? 'buy' : 'rotate');
      if (bought) showToast(p.season ? `❄️ ${p.name}을(를) 받았어요! 이제 계속 내 것이에요` : `${p.name}을(를) 얻었어요!`);
    }
  };
  // 🎲 가진 것·무료 중에서 무작위로 조합
  const randomize = () => {
    const patch = {};
    for (const [slot, def] of Object.entries(OPTION_SLOTS)) {
      const mine = def.options.filter((p) => ownsPart(slot, p.id));
      patch[slot] = mine[Math.floor(Math.random() * mine.length)].id;
    }
    for (const slot of Object.keys(COLOR_SLOTS)) patch[slot] = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    setLook(patch);
    sfx('star');
  };
  const slots = LOOK_GROUPS.find((g) => g.id === group).slots.filter((s) => s !== 'hairStyle' && s !== 'hair' ? true : SPECIES_WITH_HAIR.has(look.species));

  return (
    <div className="looks" data-nosfx>
      <div className="seg">
        {LOOK_GROUPS.map((g) => (
          <button key={g.id} className={`seg-btn ${group === g.id ? 'on' : ''}`} onClick={() => setGroup(g.id)}>
            {g.label}
          </button>
        ))}
        <button className="seg-btn dice" onClick={randomize} title="가진 것 중에서 무작위로 꾸미기" aria-label="랜덤으로 꾸미기">🎲<span className="wide-only"> 랜덤</span></button>
      </div>
      <button className={`new-filter ${onlyNew ? 'on' : ''}`} onClick={() => setOnlyNew((v) => !v)} aria-pressed={onlyNew}>
        ✨ 새로 나온 것만 보기 <b>{NEW_COUNT}</b>
      </button>
      {!SPECIES_WITH_HAIR.has(look.species) && group === 'head' && <p className="empty small">이 종족은 머리카락이 없어요. 머리 장식은 쓸 수 있어요!</p>}
      {slots.map((slot) =>
        COLOR_SLOTS[slot] ? (
          <div key={slot} className="look-row">
            <span className="look-label">{COLOR_SLOTS[slot].label}</span>
            <div className="palette">
              {PALETTE.map((hex) => (
                <button
                  key={hex}
                  className={`dot ${look[slot] === hex ? 'on' : ''}`}
                  style={{ background: hex }}
                  onClick={() => (sfx('key'), setLookColor(slot, hex))}
                  aria-label={`${COLOR_SLOTS[slot].label} ${hex}`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div key={slot} className="look-row">
            <span className="look-label">{OPTION_SLOTS[slot].label}</span>
            <div className="opt-grid">
              {OPTION_SLOTS[slot].options
                .filter((p) => !p.season || winterOpen || owned(slot, p)) // 철 지난 한정 꾸미기는 받아 둔 것만 보인다
                .filter((p) => !p.level || levels)
                .filter((p) => !onlyNew || p.fresh || look[slot] === p.id)
                .map((p) => (
                  <OptCard key={p.id} kind="char" k={`${slot}:${p.id}`} name={p.name} price={p.price} owned={owned(slot, p)} on={look[slot] === p.id} onClick={() => tryWear(slot, p)} gacha={!!p.gacha} badge={p.season ? '❄️ 무료' : p.level ? `🌱 Lv.${p.level}` : undefined} fresh={p.fresh} />
                ))}
            </div>
          </div>
        ),
      )}
    </div>
  );
}

export default function DecorPanel({ onDone }) {
  const [tab, setTab] = useState('bag');
  const [folded, setFolded] = useState(false); // 휴대폰: 창을 접어 별을 크게 본다
  // 소품 도구 막대를 꾸미기 창 바로 위에 붙이려고 창의 실제 높이를 CSS 변수로 알려 준다
  const panelRef = useRef(null);
  useEffect(() => {
    const el = panelRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty('--decor-h', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => (ro.disconnect(), root.style.removeProperty('--decor-h'));
  }, []);
  const { rotateItem, storeItem, recolorItem, resizeItem, profile } = useGame();
  const [colorOpen, setColorOpen] = useState(false);
  const { heldItem, selectedUid, movingUid, hold, startMove, clearDecor, setLookFocus } = useUI();
  useEffect(() => {
    setLookFocus(tab === 'me');
    if (tab === 'me') clearDecor(); // 내 모습을 볼 때 소품 도구가 캐릭터를 가리지 않게
    return () => setLookFocus(false);
  }, [tab, setLookFocus, clearDecor]);

  const selItem = selectedUid ? profile.planet.items.find((i) => i.uid === selectedUid) : null;
  useEffect(() => setColorOpen(false), [selectedUid]);
  // 크롬북 단축키: R 돌리기 · C 색 · Delete 가방에 넣기
  useEffect(() => {
    if (!selectedUid || movingUid) return;
    const onKey = (e) => {
      if (e.target?.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'r') (sfx('rotate'), rotateItem(selectedUid, 45));
      else if (k === 'c') (sfx('star'), recolorItem(selectedUid));
      else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        sfx('store');
        storeItem(selectedUid);
        clearDecor();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedUid, movingUid, rotateItem, recolorItem, storeItem, clearDecor]);
  // Esc: 들고 있던 소품·고른 소품을 내려놓는다
  useEscape(clearDecor, !!(heldItem || selectedUid || movingUid));

  const hint = movingUid
    ? '옮길 곳을 별 위에서 눌러요'
    : heldItem
      ? `별의 원하는 곳을 눌러 ${ITEM_BY_ID[heldItem]?.name}을(를) 놓아요`
      : selectedUid
        ? '고른 소품을 끌어서 옮기거나, 버튼으로 돌리고 꾸며요 (키보드 R 돌리기 · C 색 · Delete 넣기)'
        : tab === 'bag' || tab === 'shop'
          ? '소품을 별로 끌어다 놓거나, 눌러서 고른 뒤 별을 눌러요 · 별 위 소품을 누르면 고칠 수 있어요'
          : null;

  return (
    <>
      {selectedUid && !movingUid && (
        <div className="item-tools panel rise">
          <button className="btn" data-nosfx onClick={() => (sfx('rotate'), rotateItem(selectedUid, 45))}>↻ 돌리기</button>
          <button className={`btn ${colorOpen ? 'on' : ''}`} data-nosfx onClick={() => setColorOpen((o) => !o)} aria-expanded={colorOpen}>🎨 색</button>
          <button className="btn" data-nosfx onClick={() => (sfx('rotate'), resizeItem(selectedUid))}>⤢ 크기</button>
          <button className="btn" onClick={() => startMove(selectedUid)}>✥ 옮기기</button>
          <button
            className="btn"
            data-nosfx
            onClick={() => {
              sfx('store');
              storeItem(selectedUid);
              clearDecor();
            }}
          >
            ⤓ 가방에 넣기
          </button>
          <button className="btn btn-icon btn-ghost" onClick={clearDecor} aria-label="선택 해제">✕</button>
          {colorOpen && (
            <div className="hue-row" role="group" aria-label="색 고르기">
              {Array.from({ length: 8 }, (_, h) => (
                <button
                  key={h}
                  className={`hue-dot ${(selItem?.hue ?? 0) === h ? 'on' : ''}`}
                  style={{ '--h': h }}
                  data-nosfx
                  onClick={() => (sfx('star'), recolorItem(selectedUid, h))}
                  aria-label={h ? `색 ${h + 1}` : '원래 색'}
                >
                  {h === 0 ? '원래' : ''}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <DragGhost />
      <section ref={panelRef} className={`decor panel rise ${folded ? 'is-folded' : ''}`} aria-label="별 꾸미기">
        <header className="decor-head">
          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={`tab ${tab === t.id ? 'on' : ''}`} onClick={() => (setTab(t.id), setFolded(false))}>
                {t.label}
              </button>
            ))}
          </div>
          <button className="fold-btn" onClick={() => setFolded((f) => !f)} aria-label={folded ? '꾸미기 창 펼치기' : '꾸미기 창 접기'} aria-expanded={!folded}>
            {folded ? '▴ 펼치기' : '▾ 접기'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={onDone}>완료</button>
        </header>
        {hint && !folded && <p className={`decor-hint ${heldItem || movingUid ? 'is-active' : ''}`}>{hint}</p>}
        <div className="decor-body" hidden={folded}>
          {freeDecorOn() && tab !== 'bag' && (
            <p className="season-note free-note">
              🎁 <b>{dayLabelOf(getSettings().freeDecorUntil)}까지 꾸미기 무료!</b> <span className="wide-only">다음 날부터는 별가루로 사요. (⭐ 뽑기 전용은 별 뽑기에서 나와요)</span>
            </p>
          )}
          {tab === 'bag' && <Bag />}
          {tab === 'shop' && (
            <Shop
              onBought={(id) => {
                setTab('bag');
                hold(id);
              }}
            />
          )}
          {tab === 'tint' && <Tints />}
          {tab === 'me' && <Looks />}
        </div>
      </section>
    </>
  );
}
