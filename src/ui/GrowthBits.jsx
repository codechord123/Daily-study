// 🌱 성장(레벨·배움 포인트)을 보여 주는 작은 조각들: 레벨 막대, 집 화면의 레벨 칩, 결과 화면의 포인트 내역
import { useEffect, useMemo, useState } from 'react';
import { useGame, growthOn } from '../store/useGame';
import { useUI } from '../store/useUI';
import { getSettings, onSettings } from '../store/classSettings';
import { growthView, levelInfo, kstDay, PART_LABEL, PART_ORDER, subjectLevel, weekXp, todayRoom } from '../engine/growth';
import { BADGES, TIERS, QUESTS, GROWTH_SUBJECTS } from '../data/growth';
import { SUBJECT_META } from '../data/missions/grade5';

/** 선생님이 레벨을 켜 두었는지 (설정이 바뀌면 다시 그린다) */
export function useLevelOpen() {
  const [open, setOpen] = useState(growthOn);
  useEffect(() => onSettings(() => setOpen(growthOn())), []);
  return open;
}
/** 이름표에 레벨을 보여 주는지 */
export function useLevelTags() {
  const read = () => growthOn() && getSettings().levelTags !== false;
  const [on, setOn] = useState(read);
  useEffect(() => onSettings(() => setOn(read())), []);
  return on;
}

/**
 * 내 성장 기록. 레벨 기록이 아직 없거나(업데이트 뒤 처음) 날짜가 바뀌었으면 준비해 둔다.
 */
export function useGrowth() {
  const profile = useGame((s) => s.profile);
  const day = kstDay();
  const stale = !!profile && (!profile.growth || profile.growth.quest?.day !== day);
  useEffect(() => {
    if (stale) useGame.getState().touchGrowth();
  }, [stale, profile?.sid]);
  return useMemo(() => growthView(profile), [profile]);
}

/** 오늘의 도전 한 줄의 글 */
export const questText = (q) => QUESTS[q.kind]?.text(q, SUBJECT_META[q.subject]?.label) ?? '';

/** 문제를 풀 때마다 받은 결과를 이번 판의 합계에 더한다 */
export function mergeGain(run, res) {
  const parts = { ...run.parts };
  for (const [k, v] of Object.entries(res.parts ?? {})) parts[k] = (parts[k] ?? 0) + v;
  return {
    ...run,
    xp: run.xp + (res.xp ?? 0),
    parts,
    levelUps: [...run.levelUps, ...(res.levelUps ?? [])],
    badges: [...run.badges, ...(res.badges ?? [])],
    quests: [...run.quests, ...(res.quests ?? [])],
    questBonus: run.questBonus || !!res.questBonus,
    capped: run.capped || !!res.capped,
  };
}

/** 레벨 막대: Lv.N [▓▓▓░░] 다음까지 */
export function LevelBar({ info, from, small }) {
  // from: 막대가 여기(%)에서부터 차오른다 (결과 화면)
  const [pct, setPct] = useState(from ?? info.pct);
  useEffect(() => {
    const t = setTimeout(() => setPct(info.pct), 60);
    return () => clearTimeout(t);
  }, [info.pct]);
  return (
    <div className={`lv-bar ${small ? 'is-small' : ''}`}>
      <b className="lv-badge">Lv.{info.level}</b>
      <span className="lv-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={info.pct}>
        <i style={{ width: `${pct}%` }} />
      </span>
      <span className="lv-next">{info.max ? '최고 레벨!' : `다음까지 ${info.left}`}</span>
    </div>
  );
}

/** 집 화면 위쪽: 내 레벨과 칭호. 누르면 성장 기록 창 */
export function LevelChip() {
  const open = useLevelOpen();
  const g = useGrowth();
  if (!open) return null;
  const info = levelInfo(g.xp);
  const quests = g.quest?.day === kstDay() ? g.quest.list : [];
  const done = quests.filter((q) => q.done).length;
  return (
    <button className="lv-chip" onClick={() => useUI.getState().openSheet('grow')} aria-label={`레벨 ${info.level} ${info.title.name}. 성장 기록 보기`}>
      <b className="lv-badge">Lv.{info.level}</b>
      <span className="lv-chip-title">
        {info.title.icon} {info.title.name}
      </span>
      <span className="lv-track">
        <i style={{ width: `${info.pct}%` }} />
      </span>
      {quests.length > 0 && (
        <span className={`lv-chip-quest ${done === quests.length ? 'done' : ''}`} title="오늘의 도전">
          🎯 {done}/{quests.length}
        </span>
      )}
    </button>
  );
}

/** 친구 별에 놀러 갔을 때: 그 친구의 레벨과 칭호 */
export function FriendLevel({ profile }) {
  const open = useLevelTags();
  if (!open || !profile) return null;
  const info = levelInfo(growthView(profile).xp);
  return (
    <span className="friend-lv">
      <b className="lv-badge">Lv.{info.level}</b> {info.title.icon} {info.title.name}
    </span>
  );
}

/** 결과 화면: 이번에 받은 배움 포인트 내역과 레벨 막대 */
export function GrowthGain({ run, delay = 0 }) {
  const before = levelInfo(run.xp0);
  const after = levelInfo(run.xp0 + run.xp);
  const up = after.level > before.level;
  const rows = PART_ORDER.filter((k) => run.parts[k] > 0);
  const badges = run.badges.map((b) => ({ ...BADGES.find((x) => x.id === b.id), tier: TIERS[b.tier - 1] })).filter((b) => b.id);
  const [show, setShow] = useState(delay === 0);
  useEffect(() => {
    if (show) return;
    const t = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!show) return <div className="grow-gain panel is-wait" aria-hidden />;
  return (
    <div className="grow-gain panel rise">
      <div className="grow-gain-head">
        <span>🌱 배움 포인트</span>
        <b>+{run.xp}</b>
      </div>
      <LevelBar info={after} from={up ? 0 : before.pct} />
      {/* 내역은 접어 둔다 (결과 화면이 길어져 '내 별로' 단추가 밀리지 않게) */}
      <details className="grow-detail">
        <summary>어떻게 받았을까?</summary>
        <p className="grow-parts">
          {rows.map((k) => (
            <span key={k}>
              {PART_LABEL[k]} <b>+{run.parts[k]}</b>
            </span>
          ))}
        </p>
      </details>
      {up && (
        <p className="grow-up">
          🎉 레벨 업! <b>Lv.{before.level} → Lv.{after.level}</b>
          {after.title.id !== before.title.id && (
            <>
              {' '}
              · 새 칭호 <b>{after.title.icon} {after.title.name}</b>
            </>
          )}
          <small>내 별로 가면 보상을 받아요</small>
        </p>
      )}
      {badges.map((b, i) => (
        <p key={i} className="grow-badge">
          🏅 새 배지 <b>{b.icon} {b.name}</b> <span className={`tier t-${b.tier.id}`}>{b.tier.icon} {b.tier.name}</span>
        </p>
      ))}
      {run.quests.map((q, i) => (
        <p key={`q${i}`} className="grow-badge">
          🎯 오늘의 도전 해냄 <b>{questText(q)}</b>
        </p>
      ))}
      {run.questBonus && <p className="grow-badge">🎁 오늘의 도전을 모두 해냈어요!</p>}
      {run.capped && <p className="result-note small">오늘 받을 수 있는 배움 포인트를 거의 다 받았어요. 내일 또 만나요!</p>}
    </div>
  );
}

/** 선생님 화면의 학생 자세히 보기: 그 학생의 레벨·배움 포인트 한눈에 */
export function GrowthCard({ profile }) {
  const open = useLevelOpen();
  if (!open || !profile) return null;
  const g = growthView(profile);
  const info = levelInfo(g.xp);
  const room = todayRoom(g);
  const tiers = Object.values(g.badges).reduce((a, b) => a + b, 0);
  const quests = g.quest?.day === kstDay() ? g.quest.list : [];
  return (
    <div className="rec-card grow-card">
      <h3>
        🌱 레벨 <small>{info.title.icon} {info.title.name}{!profile.growth && ' · 남은 기록으로 어림한 값 (업데이트 뒤 아직 들어오지 않았어요)'}</small>
      </h3>
      <LevelBar info={info} />
      <p className="grow-card-line">
        모은 배움 포인트 <b>{g.xp.toLocaleString('ko-KR')}</b> · 이번 주 <b>+{weekXp(g)}</b> · 오늘 <b>+{room.xp}</b> · 배지 단계 <b>{tiers}</b>/{BADGES.length * TIERS.length}
        {quests.length > 0 && (
          <>
            {' '}
            · 오늘의 도전 <b>{quests.filter((q) => q.done).length}</b>/{quests.length}
          </>
        )}
      </p>
      <p className="grow-card-line">
        {GROWTH_SUBJECTS.map((s) => (
          <span key={s} className="grow-card-subj">
            {SUBJECT_META[s].label} <b>Lv.{subjectLevel(g.sub[s] ?? 0).level}</b>
          </span>
        ))}
      </p>
      <p className="grow-card-line muted">
        맞힌 문제 {g.c.ok} · 정복한 오답 {g.c.fix} · 졸업시킨 다시 보기 {g.c.grad} · 연습 {g.c.prac}문제 · 해낸 도전 {g.c.quest} · 최고 연속 정답 {g.c.combo}
      </p>
    </div>
  );
}
