// 별 술래잡기 화면: 열기·같이 하기 버튼, 놀이 중 안내, 조이스틱, 결과
import { useEffect, useReducer, useRef, useState } from 'react';
import { useGame, todayKey } from '../store/useGame';
import { useUI } from '../store/useUI';
import * as presence from '../services/presence';
import { serverNow } from '../services/cloud';
import { getSettings, onSettings } from '../store/classSettings';
import { useTag, tagLive, nameOf, posOf } from '../store/useTag';
import { TAG, clock, ranking, arc } from '../engine/tagRules';
import { webglAvailable } from './SceneGuard';
import { openNotes, activeReviews } from '../engine/blocking';
import { dueReviews, onLearnChange } from '../store/learnStore';

let gl3d = null;
const has3d = () => (gl3d ??= webglAvailable());
const JOY_R = 52; // 조이스틱이 움직이는 반경(px)
const MEDALS = ['🥇', '🥈', '🥉'];

/**
 * 술래잡기를 아직 못 하는 까닭 (null 이면 할 수 있음). 선생님은 언제나 할 수 있다.
 * 오늘의 미션 → 오답 노트 → 오늘 다시 볼 문제까지 모두 풀어야 한다 (문제 정거장 배지와 같은 기준)
 */
export function tagLock(profile) {
  if (!profile || profile.sid === 'teacher') return null;
  if (profile.lastMissionDate !== todayKey()) return 'mission';
  if (openNotes(profile.wrongNotes).length) return 'notes';
  if (activeReviews(dueReviews(profile.sid, 99)).length) return 'review';
  return null;
}
/** 남은 개수 (잠긴 버튼을 누르면 알려 준다) */
function lockLeft(profile, why) {
  if (why === 'notes') return openNotes(profile.wrongNotes).length;
  if (why === 'review') return activeReviews(dueReviews(profile.sid, 99)).length;
  return 0;
}
export const canTag = (profile) => !tagLock(profile);
const LOCK_TEXT = {
  mission: '오늘의 미션을 끝내면',
  notes: '오답 노트를 모두 풀면',
  review: '오늘 다시 볼 문제까지 풀면',
};

/** 선생님 설정: 술래잡기 켜짐 */
export function useTagOpen() {
  const [open, setOpen] = useState(() => getSettings().tagOpen !== false);
  useEffect(() => onSettings((s) => setOpen(s.tagOpen !== false)), []);
  return open;
}

function useTicker(ms, on = true) {
  const [, tick] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(tick, ms);
    return () => clearInterval(id);
  }, [ms, on]);
}

/** 받침에 따라 이/가 · 을/를 */
export function josa(word, withFinal, withoutFinal) {
  const c = word?.charCodeAt(word.length - 1);
  if (!c || c < 0xac00 || c > 0xd7a3) return `${word ?? ''}${withoutFinal}`;
  return `${word}${(c - 0xac00) % 28 ? withFinal : withoutFinal}`;
}
const iga = (w) => josa(w, '이', '가');
const eulreul = (w) => josa(w, '을', '를');

const LEFT_TEXT = { notes: '오답 노트', review: '오늘 다시 볼 문제' };
const lockedToast = (why, profile) => {
  const n = lockLeft(profile, why);
  const left = n ? ` · ${LEFT_TEXT[why]} ${n}개 남았어요` : '';
  useUI.getState().showToast(`${LOCK_TEXT[why] ?? LOCK_TEXT.mission} 술래잡기를 할 수 있어요 ✦${left} (🛰 문제 정거장)`);
};

/** 다시 보기 문제를 풀면 잠금이 바로 풀리게 학습 기록이 바뀔 때 다시 그린다 */
function useLearnTick() {
  const [, tick] = useReducer((x) => x + 1, 0);
  useEffect(() => onLearnChange(tick), []);
}

/** 별 아래 버튼 줄: 🏃 술래잡기 (친구가 연 판이 있으면 '같이 하기') */
export function TagDock({ ownerId }) {
  const profile = useGame((s) => s.profile);
  const invite = useTag((s) => s.invite);
  const open = useTagOpen();
  useTicker(500, !!invite);
  useLearnTick();
  if (!open || !has3d()) return null;
  const why = tagLock(profile);
  const ok = !why;
  if (invite) {
    const left = invite.s - serverNow();
    return (
      <div className="tag-invite-row">
        <button className="tag-invite" onClick={() => (ok ? useTag.getState().join(ownerId, profile.sid) : lockedToast(why, profile))}>
          <span className="tag-invite-icon" aria-hidden>🏃</span>
          <span>
            <b>{iga(nameOf(invite.by))} 술래잡기를 열었어요!</b>
            <small>
              {ok ? '눌러서 같이 하기' : `🔒 ${LOCK_TEXT[why]} 같이 할 수 있어요`} · {invite.players}명{left > 0 ? ` · ${Math.ceil(left / 1000)}초 뒤 시작` : ' · 하는 중'}
            </small>
          </span>
        </button>
      </div>
    );
  }
  return (
    <button className={`btn btn-tag ${ok ? '' : 'is-locked'}`} onClick={() => (ok ? useTag.getState().start(ownerId, profile.sid) : lockedToast(why, profile))}>
      {ok ? '🏃' : '🔒'} 술래잡기
    </button>
  );
}

/** 왼쪽 아래 조이스틱: 민 쪽으로 달린다 (화면에 보이는 방향 그대로) */
function TagJoystick() {
  const base = useRef();
  const knob = useRef();
  const pid = useRef(null);
  useEffect(() => () => Object.assign(tagLive.joy, { active: false, x: 0, y: 0 }), []);
  const move = (e) => {
    const r = base.current.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > JOY_R) {
      dx = (dx / len) * JOY_R;
      dy = (dy / len) * JOY_R;
    }
    knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
    Object.assign(tagLive.joy, { active: true, x: dx / JOY_R, y: -dy / JOY_R });
  };
  const end = () => {
    pid.current = null;
    knob.current.style.transform = '';
    Object.assign(tagLive.joy, { active: false, x: 0, y: 0 });
  };
  return (
    <div
      ref={base}
      className="joy tag-joy"
      onPointerDown={(e) => {
        pid.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.pointerId === pid.current && move(e)}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label="조이스틱"
    >
      <div ref={knob} className="joy-knob" />
    </div>
  );
}

/** 왼쪽 위: 남은 시간 · 내 할 일 · 술래 */
function TagStatus({ s }) {
  const t = serverNow();
  if (s.phase === 'lobby') {
    const left = Math.max(0, Math.ceil((s.s - t) / 1000));
    const ids = Object.keys(s.roles);
    return (
      <div className="tag-status panel">
        <p className="tag-kicker">{s.solo ? '🤖 로봇 친구들과 술래잡기' : '🏃 술래잡기 · 같이 할 친구를 기다려요'}</p>
        <p className="tag-big">{left > 0 ? `${left}초 뒤에 시작해요` : '술래를 뽑고 있어요…'}</p>
        {s.solo ? (
          <p className="tag-sub">{s.soloReason === 'nobody' ? '같이 하기를 누른 친구가 없어서 로봇 친구들과 해요' : '친구가 이 별에 오면 같이 할 수 있어요'}</p>
        ) : (
          <p className="tag-sub">
            {ids.length}명 · {ids.map(nameOf).join(', ')}
          </p>
        )}
      </div>
    );
  }
  if (s.phase !== 'play') return null;
  const left = s.e - t;
  const meIt = s.it === s.me;
  const counting = meIt && performance.now() < tagLive.frozenUntil;
  const near = !meIt && arc(tagLive.myPos, posOf(s.it)) < TAG.NEAR_DIST;
  return (
    <div className={`tag-status panel ${meIt ? 'is-it' : ''} ${near ? 'is-near' : ''}`} aria-live="polite">
      <p className="tag-kicker">
        ⏱ <b className={left < 10000 ? 'tag-hurry' : ''}>{clock(left)}</b> · {Object.keys(s.roles).length}명
      </p>
      <p className="tag-big">{meIt ? (counting ? '내가 술래! 셋 세는 중' : '내가 술래! 친구를 잡아요') : near ? '술래가 가까워요! 도망쳐요' : '술래를 피해 도망쳐요!'}</p>
      {!meIt && (
        <p className="tag-sub">
          <span className="tag-it-dot" /> 술래: {nameOf(s.it)}
        </p>
      )}
    </div>
  );
}

/** 가운데 큰 글자: 3·2·1, 잡았다!, 누가 술래 */
function TagMessage({ s }) {
  const now = performance.now();
  let big = null;
  let sub = null;
  let key = null;
  if (s.phase === 'lobby') {
    const left = Math.ceil((s.s - serverNow()) / 1000);
    if (left >= 1 && left <= 3) {
      big = String(left);
      key = `l${left}`;
      sub = '준비!';
    }
  } else if (s.it === s.me && now < tagLive.frozenUntil) {
    const left = Math.ceil((tagLive.frozenUntil - now) / 1000);
    big = String(left);
    key = `f${s.n}-${left}`;
    sub = s.n === 1 ? '내가 술래예요! 셋 세고 잡으러 가요' : '잡혔어요! 이제 내가 술래 · 셋 세고 잡으러 가요';
  } else if (s.it === s.me && now - tagLive.frozenUntil < 900) {
    big = '잡으러 가요!';
    key = `go${s.n}`;
  } else if (s.event && now - s.event.at < 1800) {
    const { it, by, n } = s.event;
    key = `e${n}`;
    if (by && by === s.me) {
      big = '잡았다! 🎉';
      sub = `이제 ${iga(nameOf(it))} 술래예요`;
    } else if (n === 1) {
      big = `술래는 ${nameOf(it)}!`;
      sub = '3초 안에 멀리 도망쳐요';
    } else if (by) {
      big = `${iga(nameOf(it))} 술래!`;
      sub = `${iga(nameOf(by))} ${eulreul(nameOf(it))} 잡았어요`;
    } else if (it) {
      big = `${iga(nameOf(it))} 새 술래!`;
      sub = '술래가 나가서 새로 뽑았어요';
    }
  }
  if (!big) return null;
  return (
    <div className="tag-msg" aria-live="polite">
      <div className="tag-msg-in" key={key}>
        <b>{big}</b>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

/** 끝: 술래였던 시간이 짧은 순 */
function TagResults({ s }) {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => presence.subscribe(force), []); // 친구들의 마지막 기록이 들어오면 다시
  // 한 번 본 친구 기록은 남겨 둔다 (친구가 '한 판 더'를 눌러 다음 판으로 가도 이 판 결과에서 빠지지 않게)
  const seen = useRef(new Map());
  const me = s.me;
  let list;
  if (s.solo) list = ranking(s.results ?? []);
  else {
    const mine = tagLive.stats[me] ?? { ms: 0, c: 0 };
    for (const p of presence.peersOn(s.planet)) if (!p.bot && p.tag?.g === s.g) seen.current.set(p.sid, { id: p.sid, ms: p.tag.ms ?? 0, c: p.tag.c ?? 0 });
    list = ranking([{ id: me, ms: mine.ms, c: mine.c }, ...seen.current.values()]);
  }
  const inv = s.invite;
  const tag = useTag.getState();
  return (
    <div className="sheet-backdrop tag-result-wrap">
      <div className="tag-result panel rise" role="dialog" aria-label="술래잡기 결과">
        <div className="tag-result-icon" aria-hidden>🏁</div>
        <h2 className="title">술래잡기 끝!</h2>
        <p className="tag-sub tag-result-sub">
          {s.endReason === 'alone' && '친구들이 모두 나가서 끝났어요. '}술래였던 시간이 짧을수록 잘 도망친 거예요
        </p>
        <ol className="tag-rank">
          {list.map((r, i) => (
            <li key={r.id} className={r.id === me ? 'is-me' : ''}>
              <span className="tag-rank-n">{MEDALS[i] ?? i + 1}</span>
              <span className="tag-rank-name">
                {nameOf(r.id)}
                {r.id === me && ' (나)'}
              </span>
              <span className="tag-rank-stat">
                술래 {Math.round(r.ms / 1000)}초 · 잡은 수 {r.c}
              </span>
            </li>
          ))}
        </ol>
        <div className="tag-result-actions">
          <button className="btn" onClick={() => tag.quit()}>
            그만하기
          </button>
          {inv ? (
            <button className="btn btn-primary" onClick={() => tag.join(s.planet, me)}>
              🏃 {iga(nameOf(inv.by))} 연 판에 같이 하기
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => tag.start(s.planet, me)}>
              🏃 한 판 더
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** 술래잡기 중 화면 (PlanetHud 가 아래 버튼 줄 대신 보여 준다) */
export default function TagPlay() {
  const s = useTag();
  const open = useTagOpen();
  useTicker(150, s.phase !== 'result');
  useEffect(() => {
    if (open || useTag.getState().phase === 'idle') return;
    useTag.getState().quit();
    useUI.getState().showToast('선생님이 지금은 술래잡기를 잠갔어요');
  }, [open]);
  if (s.phase === 'idle') return null;
  return (
    <>
      <TagStatus s={s} />
      {s.phase !== 'result' && (
        <>
          <TagMessage s={s} />
          <TagJoystick />
          <button className="btn tag-quit" onClick={() => useTag.getState().quit()}>
            그만하기
          </button>
          <p className="walk-hint">조이스틱이나 화살표 키로 달려요 · 스페이스나 🦘로 점프 · 별을 눌러도 걸어가요</p>
        </>
      )}
      {s.phase === 'result' && <TagResults s={s} />}
    </>
  );
}
