// 🌱 성장(레벨·배움 포인트) 규칙표. 숫자를 바꾸려면 여기만 고치면 된다 (계산은 engine/growth.js, 설명은 docs/레벨규칙.md)
//
// 생각한 것
//  - 배움 포인트는 '맞힌 수'만이 아니라 끝까지 풀기·틀린 문제를 다시 맞히기·꾸준함에 준다 (잘하는 학생만 오르지 않게)
//  - 별가루는 쓰면 줄지만 배움 포인트는 줄지 않는다. 레벨은 배움 포인트로만 정해진다
//  - 같은 문제를 계속 눌러 올리지 못하게 하루 상한을 둔다 (아침 미션·오답·다시 보기는 넉넉히, 연습은 조금만)

/** 가장 높은 레벨 */
export const MAX_LEVEL = 50;

/** 레벨 L 에서 다음 레벨까지 필요한 배움 포인트 (처음엔 빨리, 갈수록 천천히) */
export const xpToNext = (L) => Math.round(60 + 72 * (L - 1) + 0.5 * (L - 1) ** 2);

/** 배움 포인트 값 */
export const XP = {
  // 아침 미션에서 맞힌 문제 (난이도 1·2·3). 어려운 문제는 조금 더
  correct: { 1: 10, 2: 11, 3: 13 },
  tried: 3, // 틀렸어도 풀어 본 값
  reviewBonus: 5, // 예전에 틀린 문제(다시 보기)를 미션에서 맞힘
  graduate: 15, // 다시 보기 문제를 3번째 맞혀 졸업
  combo: 5, // 미션에서 5문제 이어 맞힐 때마다
  // 미션을 끝까지
  missionDone: 50,
  perfect: 30, // 모두 맞힘
  streakPerDay: 4, // 연속 출석 하루마다 (STREAK_MAX 일까지)
  week5: 100, // 이번 주 5일 모두
  // 오답 노트·다시 보기
  noteFix: 12, // 아침 미션에서 틀린 문제를 오답 노트에서 정복
  noteFixPractice: 6, // 연습에서 틀린 문제를 정복 (일부러 틀렸다가 맞히는 것을 막으려고 적게)
  noteTry: 2, // 오답 노트에서 또 틀림 (다시 도전한 값)
  queueFix: 8, // '다시 볼 문제'를 미리 풀어 맞힘
  queueTry: 2,
  // 연습
  practice: 4,
  practiceTry: 1,
  // 그 밖에
  honest: 2, // '사실 헷갈렸어요'를 솔직하게 표시
  prince: 40, // 어린 왕자의 부탁
  princeCorrect: 10,
};
export const STREAK_MAX = 10;

/** 하루 상한 */
export const CAPS = {
  day: 600, // 하루에 받을 수 있는 배움 포인트 (배지·오늘의 도전 보너스는 따로)
  extra: 120, // 그 가운데 연습·연습 오답으로 받을 수 있는 양
  dailyAnswers: 24, // 아침 미션 값으로 쳐 주는 문제 수 (다른 기기에서 미션을 처음부터 다시 풀어도 두 번 받지 못하게)
  honest: 5, // '헷갈렸어요' 포인트를 받는 횟수
};

/** 레벨이 오를 때 받는 별가루 (별가루 하루 상한 안에서) */
export const levelStardust = (L) => (L % 10 === 0 ? 80 : L % 5 === 0 ? 50 : 15);

/** 칭호: 레벨이 from 이상이면 */
export const TITLES = [
  { from: 1, id: 'sprout', icon: '🌱', name: '새싹 별지기' },
  { from: 5, id: 'explorer', icon: '🔭', name: '꼬마 탐험가' },
  { from: 10, id: 'sailor', icon: '⛵', name: '별빛 항해사' },
  { from: 15, id: 'researcher', icon: '🧪', name: '은하 연구원' },
  { from: 20, id: 'pilot', icon: '☄️', name: '혜성 조종사' },
  { from: 25, id: 'wizard', icon: '🌌', name: '성운 마법사' },
  { from: 30, id: 'doctor', icon: '🎓', name: '우주 박사' },
  { from: 40, id: 'guardian', icon: '🛡️', name: '은하 수호자' },
  { from: 50, id: 'legend', icon: '👑', name: '전설의 별지기' },
];

/** 과목별 레벨: 그 과목 문제로 받은 배움 포인트로 */
export const SUBJECT_MAX_LEVEL = 30;
export const subjectXpToNext = (L) => 50 + 25 * (L - 1);
export const GROWTH_SUBJECTS = ['math', 'english', 'korean', 'social', 'science'];

/** 배지 단계 */
export const TIERS = [
  { id: 'bronze', name: '동별', icon: '🥉', xp: 20 },
  { id: 'silver', name: '은별', icon: '🥈', xp: 40 },
  { id: 'gold', name: '금별', icon: '🥇', xp: 80 },
  { id: 'gem', name: '보석별', icon: '💎', xp: 150 },
];

/**
 * 배지. stat: 세는 값의 이름 (engine/growth.js 의 badgeStat), goals: 단계별 목표, what: 무엇을 세는지 (n 은 목표)
 */
export const BADGES = [
  { id: 'days', icon: '🗓️', name: '꾸준한 별지기', stat: 'mis', goals: [5, 20, 60, 120], what: (n) => `아침 미션을 ${n}일 끝내기` },
  { id: 'streak', icon: '🔥', name: '불꽃 출석', stat: 'strk', goals: [3, 7, 15, 30], what: (n) => `${n}일 이어서 출석하기` },
  { id: 'correct', icon: '⭐', name: '별 조각 수집가', stat: 'ok', goals: [50, 300, 1000, 2500], what: (n) => `문제 ${n}개 맞히기` },
  { id: 'perfect', icon: '💯', name: '완벽한 아침', stat: 'perf', goals: [1, 5, 15, 40], what: (n) => `아침 미션을 ${n}번 모두 맞히기` },
  { id: 'fix', icon: '📕', name: '오답 정복자', stat: 'fix', goals: [5, 25, 60, 150], what: (n) => `틀린 문제 ${n}개를 다시 맞혀 정복하기` },
  { id: 'grad', icon: '🔁', name: '끈기의 달인', stat: 'grad', goals: [3, 12, 30, 80], what: (n) => `다시 볼 문제 ${n}개를 세 번 이어 맞혀 졸업시키기` },
  { id: 'combo', icon: '⚡', name: '번개 연속 정답', stat: 'combo', goals: [5, 10, 15, 20], what: (n) => `${n}문제 이어서 맞히기` },
  { id: 'practice', icon: '✏️', name: '연습 벌레', stat: 'prac', goals: [30, 150, 400, 1000], what: (n) => `연습 문제 ${n}개 풀기` },
  { id: 'quest', icon: '🎯', name: '도전 해결사', stat: 'quest', goals: [5, 30, 90, 200], what: (n) => `오늘의 도전 ${n}개 해내기` },
  { id: 'prince', icon: '🌹', name: '어린 왕자의 친구', stat: 'prince', goals: [1, 3, 6, 8], what: (n) => `어린 왕자의 부탁 ${n}번 들어주기` },
  { id: 'honest', icon: '🤔', name: '솔직한 탐험가', stat: 'hon', goals: [3, 10, 25, 50], what: (n) => `헷갈린 문제 ${n}개를 솔직하게 표시하기` },
  { id: 'level', icon: '🚀', name: '쑥쑥 자라는 별', stat: 'level', goals: [5, 15, 30, 50], what: (n) => `레벨 ${n} 되기` },
  { id: 'math', icon: '🔢', name: '수학 달인', stat: 'sub:math', goals: [3, 7, 12, 20], what: (n) => `수학 레벨 ${n} 되기` },
  { id: 'english', icon: '🔤', name: '영어 달인', stat: 'sub:english', goals: [3, 7, 12, 20], what: (n) => `영어 레벨 ${n} 되기` },
  { id: 'korean', icon: '📖', name: '국어 달인', stat: 'sub:korean', goals: [3, 7, 12, 20], what: (n) => `국어 레벨 ${n} 되기` },
  { id: 'social', icon: '🌏', name: '사회 달인', stat: 'sub:social', goals: [3, 7, 12, 20], what: (n) => `사회 레벨 ${n} 되기` },
  { id: 'science', icon: '🔬', name: '과학 달인', stat: 'sub:science', goals: [3, 7, 12, 20], what: (n) => `과학 레벨 ${n} 되기` },
];

/**
 * 오늘의 도전 (하루 3개). goal 은 만들 때 정한다.
 * kind: 무엇을 세는지 — mission(미션 끝내기) · notes(오답 정복) · queue(다시 볼 문제 맞히기) · practice(연습 풀기) · combo(이어 맞히기) · subject(한 과목 연습에서 맞히기)
 */
export const QUESTS = {
  mission: { icon: '✦', xp: 20, text: () => '오늘의 미션 끝내기' },
  notes: { icon: '📕', xp: 6, perGoal: true, text: (q) => `오답 노트에서 ${q.goal}문제 정복하기` },
  queue: { icon: '🔁', xp: 6, perGoal: true, text: (q) => `다시 볼 문제 ${q.goal}개 맞히기` },
  practice: { icon: '✏️', xp: 15, text: (q) => `연습 문제 ${q.goal}개 풀기` },
  combo: { icon: '⚡', xp: 15, text: (q) => `${q.goal}문제 이어서 맞히기` },
  subject: { icon: '📚', xp: 15, text: (q, label) => `${label ?? '과목'} 연습에서 ${q.goal}문제 맞히기` },
};
/** 오늘의 도전을 모두 해내면 */
export const QUEST_BONUS = { xp: 25, stardust: 10 };
