import { useState } from 'react';
import { useGame } from '../store/useGame';

// 공부를 돕는 기능 안내 (처음 안내에도, 이미 쓰던 학생의 '새로워졌어요'에도)
const STUDY_STEPS = [
  { icon: '🛰', title: '문제 정거장에서 내 공부 보기', body: '위쪽 🛰 정거장 버튼이나 별 궤도를 도는 정거장을 누르면 기록, 과목별 연습, 오답, 다시 볼 문제를 한 번에 볼 수 있어요.' },
  { icon: '🔁', title: '틀려도 괜찮아요, 다시 나와요', body: '틀린 문제는 1일·3일·7일 뒤 아침 미션에 다시 나와요. 맞혔지만 헷갈렸다면 🤔, 문제가 이상하면 🚩를 눌러 선생님께 알려요.' },
  { icon: '🌌', title: '우리 반이 함께 채우는 목표', body: '반 친구들이 아침 미션을 할 때마다 우리 반 막대가 차요. 목표를 채우면 선생님이 정한 선물이 있어요!' },
];
const TAG_STEP = { icon: '🏃', title: '별 위에서 술래잡기!', body: '오늘의 미션과 오답 노트(오늘 다시 볼 문제까지)를 모두 풀면 🏃 술래잡기를 할 수 있어요. 친구 별에 함께 모여 한 명이 열고, 다른 친구들은 같이 하기를 눌러요. 혼자면 로봇 친구들과 놀아요. 🦘 버튼이나 스페이스 키로 점프도 할 수 있어요!' };
const GACHA_STEPS = [
  { icon: '⭐', title: '별 뽑기가 생겼어요!', body: '내 별 아래 ⭐ 별 뽑기를 눌러 보세요. 별가루 50개로 한 번, 하루에 3번까지 뽑을 수 있어요. 황금빛 별, 은하수 무늬, 꼬마 유니콘처럼 뽑기에서만 나오는 별 꾸미기와 소품이 있어요.' },
  { icon: '❄️', title: '겨울 한정 소품이 무료!', body: '🎨 꾸미기 → 상점의 ❄️ 겨울 한정에서 크리스마스 트리, 이글루, 빨간 코 순록 같은 소품을 1월 8일까지 무료로 받을 수 있어요. 받아 둔 소품은 그 뒤에도 내 것이에요.' },
];
// 이 숫자를 올리면 이미 쓰던 학생에게도 '새로워졌어요'를 한 번 보여 준다 (store/useGame.js NEWS_VERSION 과 같게)
export const NEWS_VERSION = 3;
// 지난번에 본 안내 판 다음 것만: 3 별 뽑기·겨울 소품, 2 술래잡기, 1 공부 돕는 기능
export const newsSteps = (seen = 0) => [...(seen < 3 ? GACHA_STEPS : []), ...(seen < 2 ? [TAG_STEP] : []), ...(seen < 1 ? STUDY_STEPS : [])];

// 처음 들어온 학생에게 한 번만 보여 주는 안내
const FIRST_STEPS = [
  { icon: '🌟', title: '여기가 너의 작은 별이야!', body: '매일 아침 미션을 풀고, 별가루를 모아 나만의 별을 꾸며요.' },
  { icon: '👆', title: '별을 누르면 걸어가요', body: '한 손가락으로 끌거나 두 손가락으로 비틀면 별이 돌아가요. 벌리면 가까이 봐요. 크롬북은 화살표 키로도 걸어요.' },
  { icon: '✦', title: '오늘의 미션으로 별가루 받기', body: '수학·영어·국어·사회·과학 20문제! 맞힐수록, 매일 할수록 별가루가 늘어나요.' },
  ...STUDY_STEPS.slice(0, 2),
  { icon: '🚀', title: '꾸미고, 친구 별로 날아가요', body: '소품은 끌어서 옮겨요. 친구 별은 ⚡ 바로 가거나 🛸 자동 비행으로 날아가 하트를 남겨요.' },
  TAG_STEP,
  GACHA_STEPS[0],
];

export default function Onboarding({ news = false }) {
  const finishOnboarding = useGame((s) => s.finishOnboarding);
  const seeNews = useGame((s) => s.seeNews);
  const seen = useGame((s) => s.profile?.newsSeen ?? 0);
  const finish = () => (news ? seeNews(NEWS_VERSION) : finishOnboarding());
  const [STEPS] = useState(() => (news ? newsSteps(seen) : FIRST_STEPS));
  const [i, setI] = useState(0);
  const s = STEPS[i];
  const last = i === STEPS.length - 1;
  return (
    <div className="sheet-backdrop onboard-backdrop">
      <div className="onboard panel rise" key={i} role="dialog" aria-label="처음 안내">
        {news && i === 0 && <p className="onboard-kicker">✨ 새로워졌어요</p>}
        <div className="onboard-icon">{s.icon}</div>
        <h2 className="title">{s.title}</h2>
        <p>{s.body}</p>
        <div className="onboard-dots" aria-hidden>
          {STEPS.map((_, k) => (
            <span key={k} className={k === i ? 'on' : ''} />
          ))}
        </div>
        <div className="onboard-actions">
          {!last && (
            <button className="btn btn-ghost" onClick={finish}>
              건너뛰기
            </button>
          )}
          <button className="btn btn-primary" onClick={() => (last ? finish() : setI(i + 1))}>
            {last ? '시작하기 ✦' : '다음'}
          </button>
        </div>
      </div>
    </div>
  );
}
