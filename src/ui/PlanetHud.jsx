import { useEffect, useState } from 'react';
import { useGame, todayKey } from '../store/useGame';
import { useUI } from '../store/useUI';
import { studentById } from '../data/classroom';
import { getHearts, addHeart, onPlanetChange, loadProfile } from '../store/profileStore';
import * as presence from '../services/presence';
import DecorPanel from './DecorPanel';
import TopBar from './TopBar';
import TravelSheet from './TravelSheet';
import { loadProgress, PrinceFace } from './MissionView';
import ZoomButtons from './ZoomButtons';
import { getSettings, onSettings } from '../store/classSettings';
import { ClassGoalChip } from './ClassGoal';
import { princeToday } from '../engine/princeQuest';
import TagPlay, { TagDock } from './TagHud';
import { useTag } from '../store/useTag';
import { requestJump } from '../three/jump';
import { GachaDock } from './GachaSheet';
import { LevelChip, FriendLevel } from './GrowthBits';

const EMOTES = ['👋', '❤️', '⭐', '😄', '🎉'];

function useHereCount(planetId) {
  const [n, setN] = useState(() => presence.peersOn(planetId).length);
  useEffect(() => presence.subscribe(() => setN(presence.peersOn(planetId).length)), [planetId]);
  return n;
}

function useHearts(sid) {
  const [h, setH] = useState(() => getHearts(sid));
  useEffect(() => {
    setH(getHearts(sid));
    return onPlanetChange((x) => x === sid && setH(getHearts(sid)));
  }, [sid]);
  return h;
}

function EmoteBar({ onEmote }) {
  const [cool, setCool] = useState(false);
  const send = (e) => {
    if (cool) return;
    onEmote(e);
    setCool(true);
    setTimeout(() => setCool(false), 1200); // 연타 방지
  };
  return (
    <div className="emote-bar panel" role="group" aria-label="이모트" data-nosfx>
      {EMOTES.map((e) => (
        <button key={e} className="emote-btn" onClick={() => send(e)} disabled={cool} aria-label={`이모트 ${e}`}>
          {e}
        </button>
      ))}
      {/* 점프는 이모트와 달리 연타해도 된다 (땅에 닿아야 다시 뛴다) */}
      <button className="emote-btn jump-btn" onClick={requestJump} aria-label="점프" title="점프 (스페이스 키)">
        🦘
      </button>
    </div>
  );
}

export default function PlanetHud({ ownerId, onEmote }) {
  const { profile, mode, setMode, startMission, canGiveHeart, markHeartGiven, missionDoneToday } = useGame();
  const { clearDecor, showToast, startWarp } = useUI();
  const isMine = ownerId === profile.sid;
  const owner = studentById(ownerId);
  const here = useHereCount(ownerId);
  const hearts = useHearts(ownerId);
  const done = missionDoneToday();
  const progress = !done && profile ? (loadProgress(profile.sid)?.results.length ?? 0) : 0;
  const decorating = isMine && mode === 'decorate';
  const [picking, setPicking] = useState(false);
  const playing = useTag((s) => s.phase !== 'idle'); // 술래잡기 중
  // 내 별에 돌아오면 그사이 받은 하트를 알려 준다
  useEffect(() => {
    if (!isMine) return;
    const seen = profile.heartsSeen ?? hearts;
    if (hearts > seen) showToast(`친구들이 내 별에 하트 ${hearts - seen}개를 남겼어요 ❤️`);
    useGame.getState().setHeartsSeen(hearts);
  }, [isMine, hearts]); // eslint-disable-line react-hooks/exhaustive-deps
  const [travelOpen, setTravelOpen] = useState(() => getSettings().travelOpen);
  useEffect(() => onSettings((s) => setTravelOpen(s.travelOpen)), []);

  const giveHeart = () => {
    if (!canGiveHeart(ownerId)) return showToast('오늘은 이미 하트를 보냈어요');
    addHeart(ownerId);
    markHeartGiven(ownerId);
    onEmote('❤️');
    showToast(`${owner.nickname}의 별에 하트를 남겼어요`);
  };

  return (
    <>
      <TopBar />
      {!playing && (
      <div className="hud-top">
        <div className="hud-title rise" key={ownerId}>
          <p className="hud-kicker">{isMine ? '나의 작은 별' : '놀러 온 별'}</p>
          <h2 className="title">{owner?.nickname}의 별</h2>
          <div className="hud-meta">
            <span>❤️ {hearts}</span>
            {here > 0 && <span className="here-dot">지금 {here}명이 함께 있어요</span>}
          </div>
          {!isMine && <FriendLevel profile={loadProfile(ownerId)} />}
          {isMine && (
            <div className="hud-chips">
              <LevelChip />
              <ClassGoalChip />
            </div>
          )}
        </div>
      </div>
      )}

      {decorating ? (
        <DecorPanel
          onDone={() => {
            clearDecor();
            setMode('walk');
          }}
        />
      ) : playing ? (
        <>
          <EmoteBar onEmote={onEmote} />
          <ZoomButtons wheel />
          <TagPlay />
        </>
      ) : (
        <>
          <EmoteBar onEmote={onEmote} />
          <ZoomButtons wheel />
          <div className="dock">
            {isMine && princeToday(profile, todayKey()) && (
              <div className="prince-row">
                <button className="prince-call" onClick={() => useUI.getState().openSheet('prince')}>
                  <span className="prince-face" aria-hidden><PrinceFace /></span>
                  <span><b>어린 왕자</b>가 찾아왔어요! 부탁 들어 보기</span>
                </button>
              </div>
            )}
            {isMine ? (
              <>
                {!done ? (
                  <button className="mission-cta" onClick={() => startMission({ type: 'daily', at: Date.now() })}>
                    <span className="mission-cta-star">✦</span>
                    <span>
                      {progress ? (
                        <>
                          <b>이어서 풀기</b>
                          <small>{progress}/20문제 풀었어요 · 별가루 받기</small>
                        </>
                      ) : (
                        <>
                          <b>오늘의 미션</b>
                          <small>20문제 · 약 15분 · 별가루 받기</small>
                        </>
                      )}
                    </span>
                  </button>
                ) : (
                  <button className="btn btn-done" onClick={() => startMission({ type: 'daily', at: Date.now() })}>✓ 오늘 미션 완료 · 연습하기</button>
                )}
                <button className="btn" onClick={() => setMode('decorate')}>🎨 꾸미기</button>
                <GachaDock />
                {travelOpen ? (
                  <button className="btn" onClick={() => setPicking(true)}>🚀 여행</button>
                ) : (
                  <span className="chip locked">🔒 지금은 여행 시간이 아니에요</span>
                )}
                <TagDock ownerId={ownerId} />
              </>
            ) : (
              <>
                <button className="btn btn-heart" data-nosfx onClick={giveHeart} disabled={!canGiveHeart(ownerId)}>
                  {canGiveHeart(ownerId) ? '❤️ 하트 남기기' : '❤️ 하트 보냄'}
                </button>
                {travelOpen && <button className="btn" onClick={() => setPicking(true)}>🚀 여행</button>}
                <TagDock ownerId={ownerId} />
                <button className="btn" onClick={() => startWarp(profile.sid)}>🏠 내 별로</button>
              </>
            )}
          </div>
          {picking && <TravelSheet here={ownerId} onClose={() => setPicking(false)} />}
          <p className="walk-hint">별을 누르면 그곳으로 걸어가요 · 스페이스나 🦘로 점프 · 끌어서 별을 돌려 봐요</p>
        </>
      )}
    </>
  );
}
