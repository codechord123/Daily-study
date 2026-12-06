// 별 술래잡기 진행: 같은 별에 모인 친구들과 실시간으로, 혼자면 로봇 친구들과.
//  - 3D 장면(three/TagLayer)이 매 프레임 tick 을 부르고, 화면(ui/TagHud)은 이 store 를 본다
//  - 판 상태는 presence 의 내 칸(tag)에 올린다. 규칙은 engine/tagRules.js
import { create } from 'zustand';
import * as THREE from 'three';
import * as presence from '../services/presence';
import { serverNow } from '../services/cloud';
import { sfx } from '../services/sound';
import { studentById } from '../data/classroom';
import { TAG, newer, gameId, starterOf, hostOf, arc } from '../engine/tagRules';
import { makeBots, stepBot } from '../engine/tagBots';

// 프레임마다 바뀌는 값은 화면을 다시 그리지 않게 store 밖에 둔다
export const tagLive = {
  joy: { active: false, x: 0, y: 0 }, // 화면 조이스틱 (x 오른쪽 +, y 위쪽 +)
  myPos: null, // 내 캐릭터 자리(단위 벡터): three/PlanetScene 의 Player 가 매 프레임 넣는다
  bots: [], // 로봇 친구 (혼자 할 때)
  itAt: 0, // 지금 술래가 정해진 때 (performance.now): 세는 중 표시
  frozenUntil: 0, // 새 술래가 세는 동안은 못 움직인다 (performance.now)
  itSince: 0, // 지금 술래가 술래가 된 때 (serverNow): 술래였던 시간
  stats: {}, // id -> { ms, c }  친구와 할 때는 내 것만, 혼자면 로봇 것까지
  aloneSince: 0,
  t: 0, // 흐른 시간(초): 로봇이 흔들리며 달아나게
};

const pnow = () => performance.now();
const IDLE = { phase: 'idle', solo: false, soloReason: null, planet: null, me: null, g: null, n: 0, it: null, by: null, s: 0, e: 0, roles: {}, botIds: [], results: null, endReason: null, event: null };

const rolesOf = (ids, it) => Object.fromEntries(ids.map((id) => [id, id === it ? 'it' : 'run']));
function sameRoles(a, b) {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
}

/** 이름: 친구 별명 또는 로봇 이름 */
export function nameOf(id) {
  if (!id) return '';
  const b = tagLive.bots.find((x) => x.id === id);
  return b ? b.name : (studentById(id)?.nickname ?? '친구');
}

/** 참가자의 지금 자리 (단위 벡터) */
export function posOf(id) {
  if (!id) return null;
  if (id === useTag.getState().me) return tagLive.myPos;
  const b = tagLive.bots.find((x) => x.id === id);
  if (b) return b.pos;
  const p = presence.getPeer(id)?.pos;
  return p ? new THREE.Vector3().fromArray(p).normalize() : null;
}

/** 내 걷기 빠르기 배수: 0이면 술래가 되어 세는 중 */
export function mySpeed() {
  const s = useTag.getState();
  if (s.phase !== 'play') return s.phase === 'result' ? 0 : 1;
  if (s.it === s.me) return pnow() < tagLive.frozenUntil ? 0 : TAG.IT_SPEED;
  return TAG.RUN_SPEED;
}

export const useTag = create((set, get) => {
  const stat = (id) => (tagLive.stats[id] ??= { ms: 0, c: 0 });
  const tracks = (id) => get().solo || id === get().me; // 친구 기록은 친구 기기가 잰다

  function reset() {
    tagLive.bots = [];
    tagLive.stats = {};
    tagLive.frozenUntil = 0;
    tagLive.itAt = 0;
    tagLive.aloneSince = 0;
  }

  // 내 칸에 판 상태를 올린다 (혼자 할 때·안 할 때는 비운다)
  function publish() {
    const s = get();
    const mine = tagLive.stats[s.me] ?? { ms: 0, c: 0 };
    const tag =
      s.phase === 'idle' || s.solo
        ? null
        : { g: s.g, n: s.n, it: s.it, b: s.by, s: s.s, e: s.e, ms: Math.round(mine.ms), c: mine.c, ...(s.phase === 'result' && { done: 1 }) };
    presence.update({ tag });
  }

  // 술래가 바뀜 (by: 잡은 사람, 없으면 판이 시작됐거나 술래가 나가서 새로 뽑음)
  function setIt(it, n, by) {
    const s = get();
    const t = serverNow();
    if (s.it && s.it !== it && s.n >= 1 && tracks(s.it)) stat(s.it).ms += Math.max(0, t - tagLive.itSince);
    if (by && tracks(by)) stat(by).c += 1;
    if (s.it !== it) {
      tagLive.itSince = t;
      tagLive.itAt = pnow();
      tagLive.frozenUntil = pnow() + TAG.FREEZE_MS;
    }
    const ids = Object.keys(s.roles);
    if (it && !ids.includes(it)) ids.push(it);
    set({ it, n, by, roles: rolesOf(ids, it), event: { it, by, n, at: pnow() } });
    if (by && by === s.me) sfx('correct');
    else if (it === s.me) sfx(n === 1 ? 'near' : 'wrong');
    else sfx('star');
  }

  function finish(reason) {
    const s = get();
    const t = Math.min(serverNow(), s.e);
    if (s.it && s.n >= 1 && tracks(s.it)) stat(s.it).ms += Math.max(0, t - tagLive.itSince);
    const results = s.solo ? Object.keys(s.roles).map((id) => ({ id, ms: stat(id).ms, c: stat(id).c })) : null;
    Object.assign(tagLive.joy, { active: false, x: 0, y: 0 });
    set({ phase: 'result', endReason: reason, results, event: null });
    publish();
    presence.setFast(false);
    sfx('complete');
  }

  // 이 별에서 열린 판 중 내가 아직 안 낀 판 (같이 하기)
  function findInvite(planet) {
    const s = get();
    const t = serverNow();
    let inv = null;
    const count = {};
    for (const p of presence.peersOn(planet)) {
      const x = p.tag;
      if (p.bot || !x?.g || x.done || !(x.e > t)) continue;
      if (s.phase === 'result' && x.g === s.g) continue;
      count[x.g] = (count[x.g] ?? 0) + 1;
      if (!inv || x.g < inv.g) inv = { g: x.g, by: starterOf(x.g), s: x.s, e: x.e };
    }
    if (inv) inv.players = count[inv.g];
    const cur = s.invite;
    if (inv?.g !== cur?.g || inv?.players !== cur?.players || inv?.s !== cur?.s) set({ invite: inv });
  }

  function multiTick() {
    const s = get();
    const t = serverNow();
    const me = s.me;
    const peers = presence.peersOn(s.planet).filter((p) => !p.bot && p.tag?.g && !p.tag.done);
    // 둘이 거의 동시에 판을 열었으면 먼저 연 판으로 모인다
    if (s.phase === 'lobby') {
      const other = peers.map((p) => p.tag).filter((x) => x.g < s.g && x.e > t).sort((a, b) => (a.g < b.g ? -1 : 1))[0];
      if (other) {
        tagLive.stats = {};
        set({ g: other.g, n: other.n ?? 0, it: other.it ?? null, by: other.b ?? null, s: other.s, e: other.e, event: null });
        publish();
        return;
      }
    }
    // 같은 판에서 가장 새 소식을 따른다
    let best = { n: s.n, it: s.it, b: s.by };
    for (const p of peers) if (p.tag.g === s.g && newer(p.tag, best)) best = p.tag;
    if ((best.n ?? 0) !== s.n || (best.it ?? null) !== s.it) {
      setIt(best.it ?? null, best.n ?? 0, best.b ?? null);
      publish();
    }
    const st = get();
    const part = [me, ...peers.filter((p) => p.tag.g === st.g).map((p) => p.sid)];
    const roles = rolesOf(part, st.n >= 1 ? st.it : null);
    if (!sameRoles(roles, st.roles)) set({ roles });

    if (st.phase === 'lobby') {
      if (t < st.s) return;
      if (st.n >= 1) return set({ phase: 'play' });
      if (hostOf(part) !== me) return; // 판 주인이 술래를 뽑을 때까지 기다린다
      if (part.length < 2) {
        if (t > st.s + 1500) toSolo('nobody'); // 막 같이 하기를 누른 친구가 보일 때까지 조금 기다린다
        return;
      }
      setIt(part[Math.floor(Math.random() * part.length)], 1, null);
      set({ phase: 'play' });
      publish();
      return;
    }

    // 놀이 중
    if (part.length < 2) {
      tagLive.aloneSince ||= pnow();
      if (pnow() - tagLive.aloneSince > TAG.ALONE_MS) return finish('alone');
    } else tagLive.aloneSince = 0;
    // 술래가 나갔으면 판 주인이 새로 뽑는다
    if (st.it && !part.includes(st.it) && part.length >= 2 && hostOf(part) === me) {
      setIt(part[Math.floor(Math.random() * part.length)], st.n + 1, null);
      publish();
      return;
    }
    // 내가 술래: 가까이 간 친구를 잡는다 (내 화면에서 닿으면 잡힌 것)
    if (st.it === me && pnow() >= tagLive.frozenUntil && tagLive.myPos) {
      for (const p of peers) {
        if (p.tag.g !== st.g || !p.pos) continue;
        if (arc(tagLive.myPos, p.pos) < TAG.TAG_DIST) {
          setIt(p.sid, st.n + 1, me);
          publish();
          break;
        }
      }
    }
    if (t >= st.e) finish('time');
  }

  function soloTick(dt) {
    const s = get();
    const t = serverNow();
    const ids = Object.keys(s.roles);
    if (s.phase === 'lobby') {
      for (const b of tagLive.bots) stepBot(b, dt, { isIt: false, t: tagLive.t }); // 시작 전에도 어슬렁
      if (t < s.s) return;
      setIt(ids[Math.floor(Math.random() * ids.length)], 1, null);
      set({ phase: 'play' });
      return;
    }
    const frozen = pnow() < tagLive.frozenUntil;
    const itPos = posOf(s.it);
    for (const b of tagLive.bots) {
      const isIt = b.id === s.it;
      const runners = isIt ? ids.filter((id) => id !== b.id).map((id) => ({ id, pos: posOf(id) })).filter((r) => r.pos) : null;
      stepBot(b, dt, { isIt, frozen: isIt && frozen, itPos: isIt ? null : itPos, runners, t: tagLive.t });
    }
    if (!frozen) {
      const catcher = posOf(s.it);
      for (const id of ids) {
        if (id === s.it) continue;
        if (arc(catcher, posOf(id)) < TAG.TAG_DIST) {
          setIt(id, s.n + 1, s.it);
          break;
        }
      }
    }
    if (t >= s.e) finish('time');
  }

  function toSolo(reason) {
    const { planet, me } = get();
    get().startSolo(planet, me);
    set({ soloReason: reason });
  }

  return {
    ...IDLE,
    invite: null, // { g, by, s, e, players }

    /** 술래잡기 열기: 이 별에 친구가 있으면 같이 할 친구를 기다리고, 없으면 로봇 친구들과 */
    start(planet, me) {
      const friends = presence.peersOn(planet).filter((p) => !p.bot);
      if (!friends.length) return get().startSolo(planet, me);
      reset();
      const t = serverNow();
      set({ ...IDLE, phase: 'lobby', planet, me, g: gameId(t, me), s: t + TAG.LOBBY_MS, e: t + TAG.LOBBY_MS + TAG.ROUND_MS, roles: { [me]: 'run' } });
      presence.setFast(true);
      publish();
      sfx('emote');
    },

    startSolo(planet, me) {
      reset();
      tagLive.bots = makeBots(TAG.BOTS, tagLive.myPos);
      const ids = [me, ...tagLive.bots.map((b) => b.id)];
      const t = serverNow();
      set({ ...IDLE, phase: 'lobby', solo: true, planet, me, g: 'solo', s: t + TAG.SOLO_READY_MS, e: t + TAG.SOLO_READY_MS + TAG.ROUND_MS, roles: rolesOf(ids, null), botIds: ids.slice(1) });
      presence.setFast(false);
      publish();
      sfx('emote');
    },

    /** 친구가 연 판에 같이 하기 */
    join(planet, me) {
      const inv = get().invite;
      if (!inv) return;
      let best = null;
      for (const p of presence.peersOn(planet)) if (!p.bot && p.tag?.g === inv.g && !p.tag.done && newer(p.tag, best)) best = p.tag;
      if (!best) return;
      reset();
      const t = serverNow();
      const n = best.n ?? 0;
      set({ ...IDLE, phase: n >= 1 && t >= best.s ? 'play' : 'lobby', planet, me, g: best.g, n, it: best.it ?? null, by: best.b ?? null, s: best.s, e: best.e, invite: null });
      tagLive.itSince = t;
      presence.setFast(true);
      publish();
      sfx('emote');
    },

    /** 그만하기 (결과 닫기도) */
    quit() {
      if (get().phase === 'idle') return;
      reset();
      set({ ...IDLE });
      Object.assign(tagLive.joy, { active: false, x: 0, y: 0 });
      publish();
      presence.setFast(false);
    },

    /** 3D 장면이 매 프레임 부른다 */
    tick(planet, me, dt) {
      tagLive.t += dt;
      const s = get();
      if (s.phase === 'idle' || s.phase === 'result') return findInvite(planet);
      if (s.planet !== planet || s.me !== me) return get().quit();
      if (s.solo) soloTick(dt);
      else multiTick();
    },
  };
});

if (import.meta.env?.DEV && typeof window !== 'undefined') window.__tag = { useTag, tagLive }; // 시험용
