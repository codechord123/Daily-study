// 🌱 성장 기록 창: 내 레벨 · 오늘의 도전 · 배지 · 과목별 레벨
import { useState } from 'react';
import { useGame } from '../store/useGame';
import { useUI } from '../store/useUI';
import { useEscape } from './useEscape';
import { Thumb } from './ItemThumb';
import { useGrowth, LevelBar, questText } from './GrowthBits';
import { levelInfo, subjectLevel, badgeProgress, recentLog, todayRoom, weekXp, kstDay, nextTitle } from '../engine/growth';
import { upcomingRewards, unlockCount } from '../engine/growthRewards';
import { XP, CAPS, TIERS, QUESTS, QUEST_BONUS, GROWTH_SUBJECTS, STREAK_MAX, levelStardust } from '../data/growth';
import { SUBJECT_META } from '../data/missions/grade5';

const TABS = [
  ['level', '🌱 레벨'],
  ['quest', '🎯 도전'],
  ['badge', '🏅 배지'],
  ['subject', '📚 과목'],
];
const DOW = ['월', '화', '수', '목', '금', '토', '일'];
const num = (n) => n.toLocaleString('ko-KR');

/** 보상 한 줄: 칭호나 전용 꾸미기 */
export function RewardLine({ r }) {
  return (
    <>
      {r.title && (
        <span className="rw-item">
          <span className="rw-ico">{r.title.icon}</span>
          <span>
            <b>{r.title.name}</b>
            <small>새 칭호</small>
          </span>
        </span>
      )}
      {r.unlocks.map((u) => (
        <span key={`${u.slot}:${u.id}`} className="rw-item">
          {u.kind === 'tint' ? (
            <span className="rw-swatch" style={{ background: `radial-gradient(circle at 35% 30%, ${u.tint.base}, ${u.tint.shade})` }} />
          ) : (
            <Thumb kind={u.thumb.kind} k={u.thumb.k} size={44} />
          )}
          <span>
            <b>{u.name}</b>
            <small>{u.label}</small>
          </span>
        </span>
      ))}
    </>
  );
}

function LevelTab({ g }) {
  const info = levelInfo(g.xp);
  const room = todayRoom(g);
  const log = recentLog(g, 14);
  const peak = Math.max(60, ...log.map((d) => d.xp));
  const badges = Object.values(g.badges).reduce((a, b) => a + b, 0);
  const unlock = unlockCount(info.level);
  const next = upcomingRewards(info.level, 4);
  const nt = nextTitle(info.level);
  return (
    <>
      <div className="grow-hero">
        <div className="grow-ring" style={{ '--p': `${info.pct}%` }}>
          <span>
            <small>Lv.</small>
            {info.level}
          </span>
        </div>
        <div className="grow-hero-txt">
          <p className="grow-title">
            {info.title.icon} {info.title.name}
          </p>
          <LevelBar info={info} />
          <p className="muted small-note">
            모은 배움 포인트 <b>{num(g.xp)}</b>
            {nt && ` · Lv.${nt.from}이 되면 ${nt.icon} ${nt.name}`}
          </p>
        </div>
      </div>
      <div className="stat-row compact">
        <div className="stat"><b>+{num(room.xp)}</b><span>오늘</span></div>
        <div className="stat"><b>+{num(weekXp(g))}</b><span>이번 주</span></div>
        <div className="stat"><b>{badges}</b><span>배지 단계</span></div>
        <div className="stat"><b>{unlock.got}/{unlock.all}</b><span>연 레벨 꾸미기</span></div>
      </div>
      <div className="records-grid">
        <div className="rec-card">
          <h3>최근 2주 <small>날마다 받은 배움 포인트</small></h3>
          <div className="xp-chart" role="img" aria-label="최근 14일 배움 포인트">
            {log.map((d) => (
              <span key={d.day} className={`xp-col ${d.dow >= 5 ? 'weekend' : ''} ${d.day === kstDay() ? 'today' : ''}`} title={`${d.xp}`}>
                <i style={{ height: `${Math.round((d.xp / peak) * 100)}%` }} />
                <small>{DOW[d.dow]}</small>
              </span>
            ))}
          </div>
          <p className="muted small-note">하루에 {CAPS.day}까지 받을 수 있어요 (배지·오늘의 도전 보너스는 따로).</p>
        </div>
        <div className="rec-card">
          <h3>다음 보상</h3>
          {next.length ? (
            <div className="rw-list">
              {next.map((r) => (
                <div key={r.level} className="rw-row">
                  <b className="lv-badge">Lv.{r.level}</b>
                  <RewardLine r={r} />
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">모든 레벨 보상을 받았어요. 대단해요!</p>
          )}
          <p className="muted small-note">레벨이 오를 때마다 별가루 ✦{levelStardust(1)} (5레벨마다 ✦{levelStardust(5)}, 10레벨마다 ✦{levelStardust(10)})도 받아요.</p>
        </div>
      </div>
      <details className="rec-card xp-rules">
        <summary>배움 포인트는 이렇게 받아요</summary>
        <ul>
          <li>아침 미션에서 맞힌 문제 <b>+{XP.correct[1]}~{XP.correct[3]}</b> (어려운 문제는 조금 더), 틀렸어도 풀어 본 문제 <b>+{XP.tried}</b></li>
          <li>예전에 틀린 문제를 미션에서 다시 맞히면 <b>+{XP.reviewBonus}</b> 더, 세 번 이어 맞혀 졸업시키면 <b>+{XP.graduate}</b></li>
          <li>미션을 끝까지 풀면 <b>+{XP.missionDone}</b>, 모두 맞히면 <b>+{XP.perfect}</b>, 5문제 이어 맞힐 때마다 <b>+{XP.combo}</b></li>
          <li>연속 출석 하루마다 <b>+{XP.streakPerDay}</b> (최대 {STREAK_MAX}일 치), 한 주 5일 모두 하면 <b>+{XP.week5}</b></li>
          <li>오답 노트에서 틀린 문제를 정복하면 <b>+{XP.noteFix}</b>, 다시 볼 문제를 미리 맞히면 <b>+{XP.queueFix}</b></li>
          <li>연습은 맞히면 <b>+{XP.practice}</b>, 풀어 보면 <b>+{XP.practiceTry}</b> (하루 {CAPS.extra}까지)</li>
          <li>헷갈린 문제를 솔직하게 표시하면 <b>+{XP.honest}</b>, 어린 왕자의 부탁 <b>+{XP.prince}</b></li>
        </ul>
        <p className="muted small-note">배움 포인트는 줄지 않아요. 별가루를 써도 레벨은 그대로예요.</p>
      </details>
    </>
  );
}

function QuestTab({ g, go }) {
  const today = g.quest?.day === kstDay() ? g.quest : null;
  if (!today?.list.length) return <p className="empty">오늘의 도전을 준비하고 있어요.</p>;
  const act = {
    mission: ['미션 풀기', { type: 'daily' }],
    notes: ['오답 풀기', { type: 'review' }],
    queue: ['다시 보기', { type: 'review', source: 'queue' }],
  };
  const all = today.list.every((q) => q.done);
  return (
    <div className="quest-list">
      {today.list.map((q, i) => {
        const a = q.kind === 'subject' ? ['연습하기', { type: 'practice', subject: q.subject }] : act[q.kind];
        return (
          <div key={i} className={`quest ${q.done ? 'done' : ''}`}>
            <span className="quest-ico" aria-hidden>{q.done ? '✓' : QUESTS[q.kind].icon}</span>
            <div className="quest-body">
              <b>{questText(q)}</b>
              <span className="bar-track"><span className="bar-fill" style={{ width: `${Math.round((q.n / q.goal) * 100)}%` }} /></span>
              <small className="muted">{q.done ? '해냈어요!' : `${q.n} / ${q.goal}`}</small>
            </div>
            <span className="quest-xp">🌱 +{q.xp}</span>
            {!q.done && a && <button className="btn btn-sm" onClick={() => go(a[1])}>{a[0]}</button>}
            {!q.done && q.kind === 'practice' && <button className="btn btn-sm" onClick={() => go(null)}>연습하기</button>}
          </div>
        );
      })}
      <p className={`quest-bonus ${all ? 'done' : ''}`}>
        {all ? '🎁 오늘의 도전을 모두 해냈어요!' : '🎁 세 가지를 모두 해내면'} <b>🌱 +{QUEST_BONUS.xp}</b> · <b>✦ +{QUEST_BONUS.stardust}</b>
      </p>
      <p className="muted small-note">오늘의 도전은 날마다 새로 생겨요. 남은 오답과 다시 볼 문제에 맞춰 골라 줘요.</p>
    </div>
  );
}

function BadgeTab({ g }) {
  const list = badgeProgress(g);
  const got = list.reduce((s, b) => s + b.tier, 0);
  return (
    <>
      <p className="muted small-note">
        배지 단계 <b>{got}</b> / {list.length * TIERS.length} · 단계를 채울 때마다 배움 포인트를 받아요 ({TIERS.map((t) => `${t.icon} +${t.xp}`).join(' · ')})
      </p>
      <div className="badge-grid">
        {list.map((b) => (
          <div key={b.id} className={`badge-card ${b.tier ? 'has' : ''} ${b.done ? 'done' : ''}`}>
            <span className={`badge-ico ${b.tierInfo ? `t-${b.tierInfo.id}` : ''}`} aria-hidden>{b.icon}</span>
            <b>{b.name}</b>
            <span className="badge-tiers" aria-label={`${b.tier}단계`}>
              {TIERS.map((t, i) => (
                <i key={t.id} className={i < b.tier ? `on t-${t.id}` : ''} title={t.name} />
              ))}
            </span>
            {b.done ? (
              <small className="muted">모든 단계 완성!</small>
            ) : (
              <>
                <small className="muted">{b.what(b.goal)}</small>
                <span className="bar-track"><span className="bar-fill" style={{ width: `${b.pct}%` }} /></span>
                <small className="badge-num">{Math.min(b.value, b.goal)} / {b.goal} → {b.nextTier.icon} {b.nextTier.name}</small>
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function SubjectTab({ g }) {
  return (
    <div className="subj-levels">
      {GROWTH_SUBJECTS.map((s) => {
        const xp = g.sub[s] ?? 0;
        const lv = subjectLevel(xp);
        const meta = SUBJECT_META[s];
        return (
          <div key={s} className="subj-level" style={{ '--c': meta.color }}>
            <span className="q-icon">{meta.icon}</span>
            <b>{meta.label}</b>
            <b className="lv-badge">Lv.{lv.level}</b>
            <span className="bar-track"><span className="bar-fill" style={{ width: `${lv.pct}%`, background: meta.color }} /></span>
            <small className="muted">{lv.max ? '최고 레벨!' : `${lv.into} / ${lv.need}`}</small>
          </div>
        );
      })}
      <p className="muted small-note">과목 레벨은 그 과목 문제로 받은 배움 포인트로 올라요. 약한 과목을 연습하면 그 과목이 쑥쑥 자라요.</p>
    </div>
  );
}

export default function GrowthSheet() {
  const { startMission } = useGame();
  const openSheet = useUI((s) => s.openSheet);
  const g = useGrowth();
  const [tab, setTab] = useState('level');
  const close = () => openSheet(null);
  useEscape(close);
  // 도전하러 가기: 미션·오답·다시 보기는 바로, 연습은 문제 정거장에서 과목을 고른다
  const go = (mode) => {
    if (!mode) return openSheet('station');
    close();
    startMission({ ...mode, at: Date.now() });
  };
  const quests = g.quest?.day === kstDay() ? g.quest.list : [];
  const left = quests.filter((q) => !q.done).length;
  return (
    <div className="sheet-backdrop" onClick={close}>
      <section className="records station grow panel rise" onClick={(e) => e.stopPropagation()} aria-label="성장 기록">
        <header className="records-head">
          <h2 className="title">🌱 성장 기록</h2>
          <button className="btn btn-icon btn-ghost" onClick={close} aria-label="닫기">✕</button>
        </header>
        <nav className="st-tabs" role="tablist">
          {TABS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={`st-tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>
              <span className="st-tab-label">{label}</span>
              {id === 'quest' && left > 0 && <b>{left}</b>}
            </button>
          ))}
        </nav>
        {tab === 'level' && <LevelTab g={g} />}
        {tab === 'quest' && <QuestTab g={g} go={go} />}
        {tab === 'badge' && <BadgeTab g={g} />}
        {tab === 'subject' && <SubjectTab g={g} />}
      </section>
    </div>
  );
}
