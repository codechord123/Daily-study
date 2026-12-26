import { useEffect, useMemo, useState } from 'react';
import { useGame, todayKey } from '../store/useGame';
import { ROSTER, samplePlanet } from '../data/classroom';
import { loadProfile, saveProfile, newProfile } from '../store/profileStore';
import { getSettings, setSettings, onSettings, freeDecorOn, defaultFreeUntil, dayLabelOf } from '../store/classSettings';
import { cloudEnabled, onCloudStatus, getCloudStatus } from '../services/cloud';
import ClassPanel from './ClassPanel';
import LearnPanel, { questionOf } from './LearnPanel';
import StudentDetail from './StudentDetail';
import StatsPanel from './StatsPanel';
import { useClassWeek, PraiseBoard, goalTarget } from './ClassGoal';
import YearEnd from './YearEnd';
import { PRINCE_QUESTS, QUEST_BY_ID } from '../data/prince';
import { recordMany, clearLearn, dayNum, REPORT_REASONS, qId as qIdOf, getLearn } from '../store/learnStore';
import { BANK_SOCIAL, BANK_KOREAN, BANK_SCIENCE, BANK_ENGLISH, BANK_MATH } from '../data/missions/bank';

// 단원마다 문항이 몇 개 있는지 (수학은 계산 문제를 자동으로 더 만든다)
const BANK_OF = { social: BANK_SOCIAL, korean: BANK_KOREAN, science: BANK_SCIENCE, english: BANK_ENGLISH, math: BANK_MATH };
function unitCount(subject, unit) {
  const n = BANK_OF[subject].filter((q) => q.unit === unit).length;
  if (subject === 'math') return n ? `${n}+계산` : '계산 문제';
  return n ? `${n}문항` : '준비 중';
}
import { useAccount } from './CloudLogin';
import { onPlanetChange } from '../store/profileStore';
import { SUBJECT_META } from '../data/missions/grade5';
import { curriculumPosition, unitTitles, buildDailyMission, UNIT_TITLES, MISSION_COUNTS } from '../engine/dailyMission';

import { openNotes } from '../engine/blocking';
import { growthView, levelInfo, weekXp } from '../engine/growth';
const SUBJECTS = ['math', 'english', 'korean', 'social', 'science'];
const TAB_KEY = 'ds:teacher-tab';
const T_TABS = [
  ['today', '📋 오늘'],
  ['week', '🌌 이번 주'],
  ['stats', '📊 통계'],
  ['learn', '📈 학습 분석'],
  ['units', '📚 출제 단원'],
  ['class', '⚙︎ 우리 반·설정'],
];
const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);

function useSettings() {
  const [s, set] = useState(getSettings);
  useEffect(() => onSettings(set), []);
  return s;
}

// 시연용: 기록이 없는 학생에게 지난 3주 가상 기록을 만든다 (demo 표시)
export function fillDemo() {
  const today = new Date();
  for (const st of ROSTER) {
    if (loadProfile(st.id)) continue;
    const p = newProfile(st.id);
    p.demo = true;
    p.planet = samplePlanet(st.id);
    p.history = {};
    p.wrongNotes = [];
    const skill = 0.45 + Math.random() * 0.5;
    let streak = 0;
    const answers = [];
    for (let back = 20; back >= 0; back--) {
      const d = new Date(today);
      d.setDate(today.getDate() - back);
      if (d.getDay() === 0 || d.getDay() === 6) continue;
      if (Math.random() > 0.85 && back > 0) {
        streak = 0;
        continue;
      }
      if (back === 0 && Math.random() < 0.35) continue; // 오늘 아직 안 한 학생
      const key = todayKey(d);
      const qs = buildDailyMission(st.id, key);
      const subjects = {};
      let correct = 0;
      qs.forEach((q) => {
        const ok = Math.random() < skill + (q.subject === 'english' ? 0.1 : 0) - (q.level ?? 1) * 0.08;
        // 틀린 학생은 그럴듯한 오답(대개 둘째 보기)을 더 자주 고른 것처럼
        const wrongPick = q.kind === 'choice' ? (q.answer + (Math.random() < 0.6 ? 1 : 2)) % q.choices.length : q.kind === 'ox' ? !q.answer : Number(q.answer) + 1;
        answers.push([q, ok, dayNum(d.getTime()), ok ? undefined : wrongPick]);
        const t = (subjects[q.subject] ??= [0, 0]);
        t[1] += 1;
        if (ok) {
          t[0] += 1;
          correct += 1;
        } else if (back < 6) {
          const { id, ...rest } = q; // eslint-disable-line no-unused-vars
          const cleared = Math.random() < 0.4;
          p.wrongNotes.push({ q: rest, date: key, source: 'daily', cleared, ...(cleared && { clearedAt: todayKey() }) });
        }
      });
      p.history[key] = { correct, total: qs.length, subjects };
      p.lastMissionDate = key;
      streak += 1;
    }
    p.streak = streak;
    p.stardust = 40 + Math.floor(Math.random() * 300);
    saveProfile(p);
    // 샘플 신고: 몇몇 학생이 아무 문제나 '이상해요'를 보낸 것처럼
    const reports = Math.random() < 0.15 ? [answers[Math.floor(Math.random() * answers.length)][0]].filter((q) => q.std).map((q) => ({ id: qIdOf(q), subject: q.subject, unit: q.unit, prompt: String(q.prompt).slice(0, 160), reason: REPORT_REASONS[Math.floor(Math.random() * 3)], at: Date.now() })) : [];
    recordMany(st.id, answers, reports);
  }
}
function clearDemo() {
  for (const st of ROSTER) {
    const p = loadProfile(st.id);
    if (p?.demo) {
      localStorage.removeItem(`ds:profile:${st.id}`);
      clearLearn(st.id);
    }
  }
}

function toCSV(rows) {
  const head = ['번호', '별명', '오늘 미션', '오늘 점수', '연속 출석', '미션한 날', '최근 정답률', ...SUBJECTS.map((s) => SUBJECT_META[s].label), '남은 오답', '별가루', '레벨', '이번 주 배움 포인트'];
  const lines = rows.map((r) => [r.number, r.nickname, r.today ? 'O' : 'X', r.todayScore ?? '', r.streak, r.days, r.rate ?? '', ...SUBJECTS.map((s) => r.sub[s] ?? ''), r.notes, r.stardust, r.has ? r.level : '', r.has ? r.weekXp : ''].join(','));
  return '﻿' + [head.join(','), ...lines].join('\n');
}

export default function TeacherView() {
  const go = useGame((s) => s.go);
  const logout = useGame((s) => s.logout);
  const login = useGame((s) => s.login);
  const account = useAccount();
  const settings = useSettings();
  const [tick, setTick] = useState(0);
  const [csv, setCsv] = useState(null);
  const [detail, setDetail] = useState(null); // 자세히 볼 학생 sid
  const [tab, setTab] = useState(() => {
    try {
      return localStorage.getItem(TAB_KEY) || 'today';
    } catch {
      return 'today';
    }
  });
  // 탭을 바꾸고, 그 탭 안의 칸(anchor)이 있으면 그리로 내려간다
  const pickTab = (id, anchor) => {
    setTab(id);
    try {
      localStorage.setItem(TAB_KEY, id);
    } catch {
      /* noop */
    }
    setTimeout(() => (anchor ? document.getElementById(anchor) : document.querySelector('.t-tabs'))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };
  const [cloud, setCloud] = useState(getCloudStatus);
  useEffect(() => onCloudStatus(setCloud), []);
  // 다른 기기에서 기록이 들어오면 표를 다시 계산
  useEffect(() => onPlanetChange(() => setTick((x) => x + 1)), []);
  const today = todayKey();
  const pos = curriculumPosition(today);
  const titles = unitTitles(pos);

  const rows = useMemo(() => {
    return ROSTER.map((st) => {
      const p = loadProfile(st.id);
      const h = p?.history ?? {};
      const days = Object.keys(h).sort().slice(-20);
      let c = 0;
      let t = 0;
      const sub = {};
      for (const d of days) {
        c += h[d].correct;
        t += h[d].total;
        for (const [s, [a, b]] of Object.entries(h[d].subjects ?? {})) {
          sub[s] ??= [0, 0];
          sub[s][0] += a;
          sub[s][1] += b;
        }
      }
      return {
        ...st,
        has: !!p,
        demo: !!p?.demo,
        today: p?.lastMissionDate === today,
        todayScore: h[today] ? `${h[today].correct}/${h[today].total}` : null,
        streak: p?.streak ?? 0,
        days: Object.keys(h).length,
        rate: pct(c, t),
        subRaw: sub,
        sub: Object.fromEntries(Object.entries(sub).map(([k, [a, b]]) => [k, pct(a, b)])),
        notes: openNotes(p?.wrongNotes).length,
        noteUnits: openNotes(p?.wrongNotes).map((n) => `${SUBJECT_META[n.q.subject]?.label} · ${n.q.unit ?? '기본'}`),
        stardust: p?.stardust ?? 0,
        // 🌱 레벨: 레벨 기록이 아직 없는 학생(업데이트 뒤 들어오지 않음)은 남은 기록으로 어림한다
        level: p ? levelInfo(growthView(p).xp).level : 0,
        weekXp: p ? weekXp(growthView(p)) : 0,
      };
    });
  }, [today, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const summary = useMemo(() => {
    const done = rows.filter((r) => r.today).length;
    const subj = {};
    let c = 0;
    let t = 0;
    const units = {};
    for (const r of rows) {
      for (const [s, [a, b]] of Object.entries(r.subRaw)) {
        subj[s] ??= [0, 0];
        subj[s][0] += a;
        subj[s][1] += b;
        c += a;
        t += b;
      }
      for (const u of r.noteUnits) units[u] = (units[u] ?? 0) + 1;
    }
    const weak = Object.entries(units).sort((a, b) => b[1] - a[1]).slice(0, 4);
    return { done, rate: pct(c, t), subj, weak, active: rows.filter((r) => r.has).length };
  }, [rows]);

  const download = () => {
    const text = toCSV(rows);
    setCsv(text.replace('\ufeff', '')); // 파일 저장이 막힌 곳(미리보기 등)을 위해 복사 창도 띄운다
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `나의작은별_학습기록_${today}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  // 과목별 단원 고르기: 아무것도 안 고르면 날짜로 자동, 고르면 그 단원(들)에서만 출제
  const toggleUnit = (subject, i) => {
    const cur = Array.isArray(settings.override[subject]) ? settings.override[subject] : settings.override[subject] == null ? [] : [settings.override[subject]];
    const next = cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort((a, b) => a - b);
    if (!next.length) return; // 적어도 한 단원은 골라 둔다
    setSettings({ override: { [subject]: next } });
  };
  const chosen = (subject) => {
    const v = settings.override[subject];
    return v == null ? [] : Array.isArray(v) ? v : [v];
  };

  return (
    <div className="teacher">
      <header className="teacher-head">
        <div>
          <p className="hud-kicker">선생님 화면 · {cloudEnabled ? account.className : '5학년 별빛반'}</p>
          <h1 className="title">오늘의 학급 현황</h1>
        </div>
        <div className="t-head-actions">
          {/* 선생님도 반 별들 한가운데에 자기 별이 있다 */}
          <button className="btn btn-primary" onClick={() => login('teacher')}>🌟 선생님 별로 가기</button>
          {cloudEnabled ? (
            <button className="btn" onClick={logout}>로그아웃</button>
          ) : (
            <button className="btn" onClick={() => go('login')}>← 학생 화면으로</button>
          )}
        </div>
      </header>
      {/* 한 번에 한 화면만: 위쪽 탭으로 바꾼다 */}
      <nav className="t-tabs" role="tablist" aria-label="선생님 화면">
        {T_TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`t-tab ${tab === id ? 'on' : ''}`} onClick={() => pickTab(id)}>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'today' && (
        <>
          <TodoPanel rows={rows} settings={settings} go={pickTab} />

      <section className="t-cards">
        <div className="t-card"><b>{summary.done}<small>/{ROSTER.length}</small></b><span>오늘 미션 완료</span></div>
        <div className="t-card"><b>{summary.rate ?? '–'}{summary.rate !== null && <small>%</small>}</b><span>반 평균 정답률 (최근 20일)</span></div>
        <div className="t-card wide">
          <span className="t-label">과목별 정답률</span>
          <div className="t-subj">
            {SUBJECTS.map((s) => {
              const [a, b] = summary.subj[s] ?? [0, 0];
              const v = pct(a, b);
              return (
                <div key={s} className="t-subj-item">
                  <span>{SUBJECT_META[s].label}</span>
                  <span className="bar-track"><span className="bar-fill" style={{ width: `${v ?? 0}%`, background: SUBJECT_META[s].color }} /></span>
                  <em>{v ?? '–'}{v !== null && '%'}</em>
                </div>
              );
            })}
          </div>
        </div>
        <div className="t-card wide">
          <span className="t-label">많이 틀린 단원 (남은 오답 기준)</span>
          {summary.weak.length ? (
            <ol className="t-weak">
              {summary.weak.map(([u, n]) => (
                <li key={u}>
                  {u} <em>{n}문제</em>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">아직 기록이 없어요.</p>
          )}
        </div>
      </section>

      <section className="t-panel" id="t-students">
        <div className="t-panel-head">
          <h2>학생별 현황</h2>
          <div className="t-actions">
            <button className="btn btn-sm" onClick={download}>CSV 내보내기</button>
            {!cloudEnabled && (
              <>
                <button className="btn btn-sm" onClick={() => (fillDemo(), setTick((x) => x + 1))}>샘플 기록 채우기</button>
                <button className="btn btn-sm" onClick={() => (clearDemo(), setTick((x) => x + 1))}>샘플 지우기</button>
              </>
            )}
          </div>
        </div>
        <div className="t-table-wrap">
          <table className="t-table">
            <thead>
              <tr>
                <th>번호</th>
                <th>별명</th>
                <th>오늘</th>
                <th>연속</th>
                {settings.levelOpen !== false && <th title="배움 포인트로 오르는 레벨 · 이번 주에 받은 배움 포인트">레벨 <small>이번 주</small></th>}
                <th>정답률</th>
                {SUBJECTS.map((s) => (
                  <th key={s}>{SUBJECT_META[s].label}</th>
                ))}
                <th>남은 오답</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={r.has ? 'clickable' : 'none'} onClick={() => r.has && setDetail(r.id)} title={r.has ? '눌러서 자세히 보기' : ''}>
                  <td>{r.number}</td>
                  <td>
                    {r.nickname}
                    {r.demo && <span className="demo-tag">샘플</span>}
                  </td>
                  <td>{r.today ? <span className="ok-pill">{r.todayScore}</span> : r.has ? <span className="no-pill">아직</span> : '–'}</td>
                  <td>{r.has ? `🔥${r.streak}` : '–'}</td>
                  {settings.levelOpen !== false && (
                    <td className="t-level">
                      {r.has ? (
                        <>
                          <b className="lv-badge">Lv.{r.level}</b> <small>+{r.weekXp}</small>
                        </>
                      ) : (
                        '–'
                      )}
                    </td>
                  )}
                  <td className={r.rate !== null && r.rate < 60 ? 'low' : ''}>{r.rate ?? '–'}{r.rate !== null && '%'}</td>
                  {SUBJECTS.map((s) => (
                    <td key={s} className={r.sub[s] !== undefined && r.sub[s] < 50 ? 'low' : ''}>{r.sub[s] ?? '–'}</td>
                  ))}
                  <td>{r.has ? r.notes : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small-note">
          {cloudEnabled
            ? cloud.connected
              ? '☁︎ 학급 서버에 연결되어 반 전체 기기의 기록이 실시간으로 모이고 있어요.'
              : '☁︎ 학급 서버에 연결하는 중이에요…'
            : '지금은 이 기기에 저장된 기록만 보여요. Firebase를 연결하면 반 전체 기기의 기록이 모여요.'}
        </p>
      </section>
        </>
      )}

      {tab === 'week' && <ClassWeekPanel settings={settings} />}

      {tab === 'stats' && <StatsPanel onStudent={setDetail} />}
      {tab === 'learn' && <LearnPanel />}
      {detail && <StudentDetail sid={detail} questionOf={questionOf} onClose={() => setDetail(null)} />}

      {csv && (
        <div className="sheet-backdrop" style={{ position: 'fixed' }} onClick={() => setCsv(null)}>
          <section className="records panel" onClick={(e) => e.stopPropagation()} aria-label="학습 기록 CSV">
            <header className="records-head">
              <h2 className="title">학습 기록 (CSV)</h2>
              <button className="btn btn-icon btn-ghost" onClick={() => setCsv(null)} aria-label="닫기">✕</button>
            </header>
            <p className="muted">파일이 저장되지 않았다면 아래 내용을 복사해 엑셀이나 구글 시트에 붙여 넣으세요.</p>
            <textarea id="csv-text" className="csv-box" readOnly value={csv} onFocus={(e) => e.target.select()} />
            <button
              className="btn btn-primary"
              onClick={(e) => {
                const ta = document.getElementById('csv-text');
                navigator.clipboard?.writeText(csv).then(
                  () => (e.target.textContent = '복사했어요 ✓'),
                  () => ta.select(),
                ) ?? ta.select();
              }}
            >
              전체 복사
            </button>
          </section>
        </div>
      )}

      {tab === 'units' && (
      <section className="t-panel" id="t-units">
        <div className="t-panel-head">
          <h2>출제 단원</h2>
          <span className="muted">매일 {Object.values(MISSION_COUNTS).reduce((a, b) => a + b, 0)}문제 = {SUBJECTS.map((s) => `${SUBJECT_META[s].label} ${MISSION_COUNTS[s]}`).join(' · ')}</span>
        </div>
        <p className="muted"><b>고른 단원 안에서만</b> 문제가 무작위로 나와요(여러 개 고르면 섞어서). 진도에 맞춰 단원을 바꿔 주세요. 칩의 숫자는 그 단원에 있는 문항 수예요.</p>
        <div className="unit-picker">
          {SUBJECTS.map((s) => (
            <div key={s} className="unit-row">
              <span className="unit-subj" style={{ '--c': SUBJECT_META[s].color }}>{SUBJECT_META[s].icon} {SUBJECT_META[s].label}</span>
              <div className="unit-chips">
                {UNIT_TITLES[s].map((t, i) => (
                  <button key={t} className={`unit-chip ${chosen(s).includes(i) ? 'on' : ''}`} onClick={() => toggleUnit(s, i)} aria-pressed={chosen(s).includes(i)}>
                    {i + 1}. {t}
                    <small className="unit-count">{unitCount(s, i)}</small>
                  </button>
                ))}
              </div>
              <span className="unit-now">{chosen(s).length > 1 ? `${chosen(s).length}개 단원 섞어서` : '이 단원만'}</span>
            </div>
          ))}
        </div>
      </section>
      )}

      {tab === 'class' && (
        <>
      {cloudEnabled && <ClassPanel />}

      <section className="t-panel" id="t-settings">
        <h2>설정</h2>
        <div className="t-settings">
          <label htmlFor="travel">친구 별 여행</label>
          <button id="travel" className={`toggle ${settings.travelOpen ? 'on' : ''}`} onClick={() => setSettings({ travelOpen: !settings.travelOpen })} aria-pressed={settings.travelOpen}>
            <span />
          </button>
          <span className="muted">{settings.travelOpen ? '학생들이 친구 별로 여행할 수 있어요' : '여행·바로 가기가 잠겨 있어요 (수업 시간 등)'}</span>

          <label htmlFor="tag-open">별 술래잡기</label>
          <button id="tag-open" className={`toggle ${settings.tagOpen !== false ? 'on' : ''}`} onClick={() => setSettings({ tagOpen: settings.tagOpen === false })} aria-pressed={settings.tagOpen !== false}>
            <span />
          </button>
          <span className="muted">{settings.tagOpen !== false ? '오늘 미션과 오답 노트(오늘 다시 볼 문제까지)를 모두 푼 학생은 같은 별에 모인 친구들과 술래잡기를 할 수 있어요' : '술래잡기가 잠겨 있어요 (하던 판도 바로 끝나요)'}</span>

          <label htmlFor="level-open">🌱 레벨·배움 포인트</label>
          <button id="level-open" className={`toggle ${settings.levelOpen !== false ? 'on' : ''}`} onClick={() => setSettings({ levelOpen: settings.levelOpen === false })} aria-pressed={settings.levelOpen !== false}>
            <span />
          </button>
          <span className="muted">
            {settings.levelOpen !== false
              ? '문제를 풀면 배움 포인트가 쌓여 레벨이 올라요. 맞힌 수뿐 아니라 끝까지 풀기·오답 정복·꾸준한 출석에도 줘요 (오늘의 도전·배지·레벨 보상 꾸미기)'
              : '레벨이 꺼져 있어요. 그동안의 기록은 남아 있고, 다시 켜면 이어져요'}
          </span>

          {settings.levelOpen !== false && (
            <>
              <label htmlFor="level-tags">이름표에 레벨</label>
              <button id="level-tags" className={`toggle ${settings.levelTags !== false ? 'on' : ''}`} onClick={() => setSettings({ levelTags: settings.levelTags === false })} aria-pressed={settings.levelTags !== false}>
                <span />
              </button>
              <span className="muted">{settings.levelTags !== false ? '별 위 이름표와 친구 별에서 서로의 레벨·칭호가 보여요' : '레벨은 나만 보여요 (친구에게는 보이지 않아요)'}</span>
            </>
          )}

          <label htmlFor="gacha-open">⭐ 별 뽑기</label>
          <button id="gacha-open" className={`toggle ${settings.gachaOpen !== false ? 'on' : ''}`} onClick={() => setSettings({ gachaOpen: settings.gachaOpen === false })} aria-pressed={settings.gachaOpen !== false}>
            <span />
          </button>
          <span className="muted">{settings.gachaOpen !== false ? '별가루 50개로 한 번, 하루 3번까지 한정 별 꾸미기·소품을 뽑아요 (무료 꾸미기를 켜도 뽑기 값은 들어요)' : '별 뽑기가 잠겨 있어요'}</span>

          <label htmlFor="free-decor">무료 꾸미기</label>
          <button
            id="free-decor"
            className={`toggle ${freeDecorOn(settings) ? 'on' : ''}`}
            onClick={() => {
              const until = freeDecorOn(settings) ? null : defaultFreeUntil();
              setSettings({ freeDecorUntil: until, freeDecor: !!until });
            }}
            aria-pressed={freeDecorOn(settings)}
          >
            <span />
          </button>
          <span className="muted">
            {freeDecorOn(settings) ? (
              <>
                <input type="date" className="free-until" value={settings.freeDecorUntil} min={todayKey()} onChange={(e) => e.target.value && setSettings({ freeDecorUntil: e.target.value, freeDecor: true })} aria-label="무료 꾸미기 끝나는 날" />{' '}
                {dayLabelOf(settings.freeDecorUntil)}까지 소품·옷·별 장식에 별가루가 들지 않아요. 다음 날부터 저절로 꺼져요 (⭐ 별 뽑기 값은 늘 들어요)
              </>
            ) : settings.freeDecorUntil ? (
              `${dayLabelOf(settings.freeDecorUntil)}에 끝났어요. 소품·옷·별 장식을 별가루로 사요`
            ) : (
              '소품·옷·별 장식을 별가루로 사요'
            )}
          </span>

          {!cloudEnabled && <PinSetting pin={settings.teacherPin} />}
        </div>
      </section>

      <YearEnd />
        </>
      )}
    </div>
  );
}

/* '오늘' 첫 화면: 선생님이 바로 확인할 일 (누르면 그 화면으로) */
function TodoPanel({ rows, settings, go }) {
  const todo = useMemo(() => {
    let seen = new Set();
    try {
      seen = new Set(JSON.parse(localStorage.getItem('ds:reports-seen') ?? '[]'));
    } catch {
      /* noop */
    }
    const reports = new Set();
    const std = {};
    const items = {};
    for (const st of ROSTER) {
      const l = getLearn(st.id);
      l.reports.forEach((r) => !seen.has(r.id) && reports.add(r.id));
      for (const [code, [c, t]] of Object.entries(l.std)) {
        const e = (std[code] ??= [0, 0]);
        e[0] += c;
        e[1] += t;
      }
      for (const [id, [w, t]] of Object.entries(l.items)) {
        const e = (items[id] ??= [0, 0]);
        e[0] += w;
        e[1] += t;
      }
    }
    const weakStd = Object.entries(std).filter(([, [c, t]]) => t >= 10 && c / t < 0.6).map(([code]) => code);
    const hard = Object.values(items).filter(([w, t]) => t >= 3 && w / t >= 0.5).length;
    const notYet = rows.filter((r) => r.has && !r.today);
    const never = rows.filter((r) => !r.has);
    return { reports: reports.size, weakStd, hard, notYet, never };
  }, [rows]);
  const list = [
    freeDecorOn(settings) && { icon: '🎁', text: `${dayLabelOf(settings.freeDecorUntil)}까지 꾸미기 무료예요 (다음 날부터 저절로 꺼져요)`, go: () => go('class', 't-settings') },
    todo.reports > 0 && { icon: '🚩', text: `학생이 알려 준 새 문제 ${todo.reports}개`, go: () => go('learn', 't-reports') },
    todo.weakStd.length > 0 && { icon: '📌', text: `반 정답률 60% 아래 성취기준 ${todo.weakStd.length}개 (${todo.weakStd.slice(0, 3).join(' ')})`, go: () => go('learn', 't-std') },
    todo.hard > 0 && { icon: '❗', text: `반 절반 넘게 틀린 문제 ${todo.hard}개 — 수업 화면에 띄우거나 아침 미션에 넣어 보세요`, go: () => go('learn', 't-missed') },
    todo.notYet.length > 0 && { icon: '⏰', text: `오늘 미션 아직: ${todo.notYet.slice(0, 8).map((r) => r.nickname).join(', ')}${todo.notYet.length > 8 ? ` 외 ${todo.notYet.length - 8}명` : ''}`, go: () => document.getElementById('t-students')?.scrollIntoView({ behavior: 'smooth' }) },
    todo.never.length > 0 && todo.never.length < ROSTER.length && { icon: '👋', text: `아직 한 번도 안 들어온 학생 ${todo.never.length}명`, go: () => (cloudEnabled ? go('class', 't-class') : document.getElementById('t-students')?.scrollIntoView({ behavior: 'smooth' })) },
  ].filter(Boolean);
  return (
    <section className="t-panel t-todo">
      <h2>오늘 확인할 일</h2>
      {list.length ? (
        <ul className="t-todo-list">
          {list.map((x, i) => (
            <li key={i}>
              <button className={`t-todo-item ${x.warn ? 'warn' : ''}`} onClick={x.go}>
                <span className="t-todo-icon">{x.icon}</span>
                <span>{x.text}</span>
                <span className="t-todo-go">›</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">지금은 따로 확인할 일이 없어요 ✨</p>
      )}
    </section>
  );
}

/* 반 모두에게 오늘 어린 왕자 보내기 (평소엔 학생마다 가끔 무작위로 찾아온다) */
function PrinceSend({ settings }) {
  const today = todayKey();
  const [qid, setQid] = useState(PRINCE_QUESTS[0].id);
  const on = settings.princeDay?.date === today ? QUEST_BY_ID[settings.princeDay.questId] : null;
  const done = ROSTER.filter((st) => loadProfile(st.id)?.prince?.last === today).length;
  return (
    <div className="prince-send">
      <h3 className="t-sub">🌹 어린 왕자 보내기</h3>
      <p className="muted">평소에는 아침 미션을 마친 학생에게 가끔(일주일에 한두 번) 찾아와요. 오늘 반 모두에게 같은 부탁을 보낼 수도 있어요. 문제는 학생마다 자기 다시 볼 문제·약한 과목에서 나와요.</p>
      {on ? (
        <p>
          오늘 <b>「{on.title}」</b> 부탁을 보냈어요 · {done}/{ROSTER.length}명이 들어줬어요{' '}
          <button className="btn btn-sm" onClick={() => setSettings({ princeDay: null })}>보내기 취소</button>
        </p>
      ) : (
        <div className="t-actions">
          <select className="t-input" value={qid} onChange={(e) => setQid(e.target.value)} aria-label="부탁 고르기">
            {PRINCE_QUESTS.map((q) => (
              <option key={q.id} value={q.id}>{q.title}</option>
            ))}
          </select>
          <button className="btn btn-sm btn-primary" onClick={() => setSettings({ princeDay: { date: today, questId: qid } })}>오늘 반 모두에게 보내기</button>
        </div>
      )}
    </div>
  );
}

/* 우리 반 이번 주: 공동 목표(미션 횟수)와 반짝 친구 */
function ClassWeekPanel({ settings }) {
  const w = useClassWeek();
  const [reward, setReward] = useState(settings.classGoal?.reward ?? '');
  const pct = Math.min(100, Math.round((w.done / w.target) * 100));
  const save = (patch) => setSettings({ classGoal: { target: goalTarget(settings), reward: settings.classGoal?.reward ?? '', ...patch } });
  return (
    <section className="t-panel" id="t-goal">
      <div className="t-panel-head">
        <h2>우리 반 이번 주</h2>
        <span className="muted">학생 화면 위쪽 '🌌 우리 반' 막대로 보여요</span>
      </div>
      <div className="goal-big"><i style={{ width: `${pct}%` }} /></div>
      <p className="muted">아침 미션 {w.done} / {w.target}번 {pct >= 100 && '— 달성! 🎉'}</p>
      <div className="t-settings">
        <label htmlFor="goal-n">목표 (주당 미션 수)</label>
        <input id="goal-n" className="t-input" type="number" min={1} max={400} value={w.target} onChange={(e) => save({ target: Math.max(1, Math.min(400, Number(e.target.value) || 1)) })} />
        <span className="muted">처음 값: 학생 수 × 4</span>
        <label htmlFor="goal-r">달성하면</label>
        <input id="goal-r" className="t-input" value={reward} maxLength={30} placeholder="예) 금요일 5분 자유 시간" onChange={(e) => setReward(e.target.value)} onBlur={() => save({ reward: reward.trim() })} />
        <span className="muted">학생들에게 보여 줄 학급 보상</span>
      </div>
      <PrinceSend settings={settings} />
      <h3 className="t-sub">✨ 이번 주 반짝 친구 <small className="muted">점수가 아니라 꾸준함과 다시 도전한 것을 칭찬해요</small></h3>
      <PraiseBoard w={w} />
    </section>
  );
}

/* 선생님 비밀번호 바꾸기: 샘플 0000 그대로면 경고 (로그인 화면에 힌트가 보여 학생도 들어올 수 있음) */
function PinSetting({ pin }) {
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState('');
  const sample = pin === '0000';
  const save = (e) => {
    e.preventDefault();
    if (!/^\d{4,8}$/.test(next)) return setMsg('숫자 4~8자리로 정해 주세요');
    setSettings({ teacherPin: next });
    setNext('');
    setMsg('바꿨어요. 다음부터 새 비밀번호로 들어와요');
  };
  return (
    <>
      <label htmlFor="pin-new">선생님 비밀번호</label>
      <form className="pin-form" onSubmit={save}>
        <input id="pin-new" type="password" inputMode="numeric" autoComplete="new-password" placeholder="새 비밀번호" value={next} maxLength={8} onChange={(e) => (setNext(e.target.value.replace(/\D/g, '')), setMsg(''))} />
        <button className="btn btn-sm" type="submit" disabled={!next}>바꾸기</button>
      </form>
      <span className={sample && !msg ? 'warn' : 'muted'}>{msg || (sample ? '⚠︎ 아직 샘플 비밀번호(0000)예요. 학생들이 들어오지 못하게 바꿔 주세요' : '비밀번호가 설정되어 있어요')}</span>
    </>
  );
}
