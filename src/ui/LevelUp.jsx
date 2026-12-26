// 🎉 레벨 업 축하: 내 별에 돌아왔을 때 오른 레벨을 알려 주고 보상(별가루·칭호·전용 꾸미기)을 준다
import { useEffect, useMemo } from 'react';
import { useGame } from '../store/useGame';
import { useUI } from '../store/useUI';
import { pendingLevels, levelInfo, titleOf } from '../engine/growth';
import { unlocksBetween } from '../engine/growthRewards';
import { useLevelOpen } from './GrowthBits';
import { RewardLine } from './GrowthSheet';
import { sfx } from '../services/sound';

export default function LevelUp() {
  const profile = useGame((s) => s.profile);
  const open = useLevelOpen();
  const pend = useMemo(() => (profile?.growth ? pendingLevels(profile.growth) : null), [profile?.growth]);
  const show = open && !!pend?.levels.length;
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => sfx('complete'), 150);
    return () => clearTimeout(t);
  }, [show, pend?.level]);
  if (!show) return null;
  const seen = profile.growth.seen ?? 1;
  const unlocks = unlocksBetween(seen, pend.level);
  const info = levelInfo(profile.growth.xp);
  const newTitle = titleOf(pend.level).id !== titleOf(seen).id ? titleOf(pend.level) : null;
  const claim = (decorate) => {
    const out = useGame.getState().claimLevels();
    if (!out) return;
    sfx('buy');
    const { showToast } = useUI.getState();
    if (out.gain > 0) showToast(out.gain < out.stardust ? `✦ 별가루 ${out.gain}개를 받았어요 (오늘 받을 수 있는 만큼)` : `✦ 별가루 ${out.gain}개를 받았어요`);
    else showToast('오늘 받을 수 있는 별가루는 다 받았어요. 꾸미기 보상은 열렸어요!');
    if (decorate) useGame.getState().setMode('decorate');
  };
  return (
    <div className="sheet-backdrop onboard-backdrop levelup-backdrop">
      <div className="onboard panel rise levelup" role="dialog" aria-label={`레벨 ${pend.level} 달성`}>
        <p className="onboard-kicker">🎉 레벨 업!</p>
        <div className="levelup-num" aria-hidden>
          <small>Lv.</small>
          {pend.level}
          <i />
          <i />
          <i />
        </div>
        <h2 className="title">
          {info.title.icon} {info.title.name}
        </h2>
        <p>
          {pend.levels.length > 1 ? `레벨이 ${pend.levels.length}단계나 올랐어요! ` : ''}
          꾸준히 공부한 만큼 내 별도 자랐어요.
        </p>
        <div className="levelup-rewards">
          <span className="rw-item">
            <span className="rw-ico">✦</span>
            <span>
              <b>별가루 {pend.stardust}개</b>
              <small>레벨 보상</small>
            </span>
          </span>
          <RewardLine r={{ title: newTitle, unlocks }} />
        </div>
        <div className="onboard-actions">
          {unlocks.length > 0 && <button className="btn" onClick={() => claim(true)}>받고 꾸미러 가기</button>}
          <button className="btn btn-primary" onClick={() => claim(false)}>보상 받기 ✦</button>
        </div>
      </div>
    </div>
  );
}
