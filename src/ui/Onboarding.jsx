import { useEffect, useState } from 'react';
import { useGame, todayKey, growthOn } from '../store/useGame';
import { levelInfo } from '../engine/growth';
import { LEVEL_UNLOCKS } from '../engine/growthRewards';
import { QUEST_BONUS } from '../data/growth';
import { freeDecorOn, getSettings, dayLabelOf } from '../store/classSettings';
import { seasonOpen, OPTION_SLOTS } from '../data/character';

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
// 5판: 겨울 대규모 업데이트 (캐릭터·펫·탈것·옷이 크게 늘었다). 숫자는 data/character.js 에서 센다
const freshOf = (slot) => OPTION_SLOTS[slot].options.filter((o) => o.fresh).length;
const updateSteps = (seen) => [
  {
    icon: '🎉',
    title: '겨울 대규모 업데이트!',
    body: `새 캐릭터 ${freshOf('species')}종(판다·호랑이·아기 용…), 새 펫 ${freshOf('pet')}종(다람쥐·고슴도치·아기 공룡…), 새 옷·머리 장식·소품이 한꺼번에 왔어요. 🎨 꾸미기 → 내 모습에서 NEW 표시를 찾아보세요. '✨ 새로 나온 것만 보기'를 누르면 한눈에 보여요.${
      seasonOpen(todayKey()) ? ' ❄️ 겨울 한정(눈사람·루돌프·크리스마스 망토·산타 옷…)은 1월 8일까지 한 번 입어 보면 계속 내 것이에요.' : ''
    }`,
  },
  {
    icon: '🛷',
    title: '이제 탈것을 타고 달려요!',
    body: `내 모습 → 소품·탈것·펫에 '탈것'이 생겼어요. ${seasonOpen(todayKey()) ? '썰매, 스노보드, ' : ''}스케이트보드, 구름, 마법 빗자루, 꼬마 자동차를 타면 걷는 대신 미끄러지듯 별 위를 다녀요. 상점에는 회전목마, 관람차, 나무 위 집 같은 새 소품도 들어왔어요.`,
  },
  // 별 뽑기를 이미 아는 학생에게만 (처음 보는 학생은 아래 별 뽑기 안내에서)
  ...(seen >= 3
    ? [{ icon: '⭐', title: '별 뽑기에 전설 친구가!', body: '⭐ 별 뽑기에서 유니콘(캐릭터), 아기 불사조(펫), 별 왕관, 무지개 망토가 새로 나와요. 뽑은 것은 꾸미기 → 내 모습에서 입을 수 있어요.' }]
    : []),
];
// 4판: 무료 꾸미기 기간 (기간이 지난 뒤 처음 들어온 학생에게는 보여 주지 않는다)
const freeSteps = () =>
  freeDecorOn()
    ? [{ icon: '🎁', title: `${dayLabelOf(getSettings().freeDecorUntil)}까지 꾸미기가 무료!`, body: '소품, 옷, 별 장식을 별가루 없이 마음껏 써 볼 수 있어요. 다음 날부터는 별가루로 사니까, 그때를 위해 별가루를 모아 두세요. ⭐ 별 뽑기는 지금도 별가루가 들어요.' }]
    : [];
// 6판: 🌱 레벨·배움 포인트 (선생님이 꺼 두었으면 보여 주지 않는다). growth: 그 학생의 성장 기록
const levelSteps = (growth) => {
  if (!growthOn()) return [];
  const info = levelInfo(growth?.xp ?? 0);
  const some = LEVEL_UNLOCKS.slice(0, 4).map((u) => `${u.name}(Lv.${u.level})`).join(', ');
  return [
    {
      icon: '🌱',
      title: '레벨이 생겼어요!',
      body: `문제를 풀면 배움 포인트가 쌓이고 레벨이 올라요. 맞힌 문제뿐 아니라 끝까지 풀어 본 것, 틀린 문제를 다시 맞힌 것, 날마다 출석한 것도 모두 포인트가 돼요.${
        growth?.back && info.level > 1 ? ` 지금까지 공부한 기록으로 Lv.${info.level} ${info.title.icon} ${info.title.name}에서 시작해요!` : ''
      } 내 별 위쪽의 Lv. 칩을 눌러 보세요.`,
    },
    {
      icon: '🎯',
      title: '오늘의 도전과 배지',
      body: `날마다 오늘의 도전 3가지가 생겨요. 남은 오답이나 다시 볼 문제에 맞춰 골라 주고, 모두 해내면 배움 포인트와 별가루 ${QUEST_BONUS.stardust}개를 더 받아요. 꾸준히 하면 🏅 배지도 한 단계씩 채워져요.`,
    },
    {
      icon: '🎁',
      title: '레벨이 오르면 받는 것',
      body: `레벨이 오를 때마다 별가루를 받고, 새 칭호와 레벨로만 열리는 꾸미기도 생겨요: ${some} … 별가루를 써도 레벨은 줄지 않아요.`,
    },
  ];
};
// 이 숫자를 올리면 이미 쓰던 학생에게도 '새로워졌어요'를 한 번 보여 준다 (store/useGame.js NEWS_VERSION 과 같게)
export const NEWS_VERSION = 6;
// 지난번에 본 안내 판 다음 것만: 6 레벨, 5 겨울 대규모 업데이트, 4 무료 꾸미기 기간, 3 별 뽑기·겨울 소품, 2 술래잡기, 1 공부 돕는 기능
export const newsSteps = (seen = 0, growth = null) => [
  ...(seen < 6 ? levelSteps(growth) : []),
  ...(seen < 5 ? updateSteps(seen) : []),
  ...(seen < 4 ? freeSteps() : []),
  ...(seen < 3 ? GACHA_STEPS : []),
  ...(seen < 2 ? [TAG_STEP] : []),
  ...(seen < 1 ? STUDY_STEPS : []),
];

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
// 처음 온 학생에게는 레벨 안내 한 장을 미션 안내 뒤에 넣는다
const firstSteps = () => {
  const lv = levelSteps(null)[0];
  return lv ? [...FIRST_STEPS.slice(0, 3), { ...lv, title: '풀수록 레벨이 올라요' }, ...FIRST_STEPS.slice(3)] : FIRST_STEPS;
};

export default function Onboarding({ news = false }) {
  const finishOnboarding = useGame((s) => s.finishOnboarding);
  const seeNews = useGame((s) => s.seeNews);
  const seen = useGame((s) => s.profile?.newsSeen ?? 0);
  const finish = () => (news ? seeNews(NEWS_VERSION) : finishOnboarding());
  const growth = useGame((s) => s.profile?.growth);
  const [STEPS] = useState(() => (news ? newsSteps(seen, growth) : firstSteps()));
  const [i, setI] = useState(0);
  // 보여 줄 새 소식이 없으면(기간이 지난 행사뿐이면) 본 것으로만 적고 넘어간다
  const empty = STEPS.length === 0;
  useEffect(() => {
    if (empty) finish();
  }, [empty]); // eslint-disable-line react-hooks/exhaustive-deps
  if (empty) return null;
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
