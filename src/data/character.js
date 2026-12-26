// 캐릭터 꾸미기 데이터. 색은 팔레트에서 자유롭게, 모양은 별가루로 모은다.
import { WINTER_UNTIL } from './items';

// 모든 색 칸이 함께 쓰는 팔레트 (무료)
export const PALETTE = [
  '#f8e3cf', '#f2c6a5', '#d9a07b', '#a46f50', '#7a4e36', '#3b2a22',
  '#ffffff', '#e8ecf5', '#b9b3c9', '#6b6386', '#3b437e', '#2b2338',
  '#ffd76a', '#ffb84a', '#f58f7c', '#ef6b6b', '#d9506f', '#ff8fb1',
  '#c3b2ec', '#a98bf0', '#7fa9ff', '#6ff3ff', '#7fcbb1', '#8fd18a',
];

export const COLOR_SLOTS = {
  skin: { label: '피부·털', def: '#f8e3cf' },
  hair: { label: '머리 색', def: '#f5cf6a' },
  coat: { label: '옷 색', def: '#7fcbb1' },
  accent: { label: '포인트 색', def: '#ffd76a' },
  scarf: { label: '목도리 색', def: '#ffd76a' },
  capeColor: { label: '망토 색', def: '#4a5bd6' },
  petColor: { label: '펫 색', def: '#f7efe1' },
};

const o = (id, name, price = 0, extra) => ({ id, name, price, ...extra });
// ❄️ 겨울 한정(season): WINTER_UNTIL 까지 무료로 받을 수 있고, 한 번 입어 받아 둔 것은 그 뒤에도 계속 내 것 (profile.seasonParts)
const w = (id, name) => o(id, name, 0, { season: 'winter' });
// 겨울 대규모 업데이트(2026-12)에 새로 나온 것: 꾸미기 창에 NEW 표시 (fresh)
const n = (id, name, price, extra) => o(id, name, price, { fresh: true, ...extra });
const wn = (id, name, extra) => o(id, name, 0, { season: 'winter', fresh: true, ...extra });
// 🌱 레벨 보상: 그 레벨이 되면 열린다 (engine/growthRewards.js). 값이 없고, 사지도 뽑지도 못한다
const lv = (id, name, level, extra) => o(id, name, 0, { level, ...extra });
// ⭐ 별 뽑기에서만 나오는 것 (engine/gacha.js). 값이 없고 뽑은 학생만 쓴다
const g = (id, name, rarity, extra) => o(id, name, 0, { gacha: rarity, fresh: true, ...extra });
/** 철 한정 꾸미기를 지금 새로 받을 수 있는지 */
export const seasonOpen = (dateKey) => dateKey <= WINTER_UNTIL;

export const OPTION_SLOTS = {
  species: {
    label: '종족',
    options: [
      o('human', '사람'), o('cat', '고양이', 0), o('dog', '강아지', 0), o('bunny', '토끼', 0),
      o('bear', '곰', 40), o('fox', '여우', 40), o('penguin', '펭귄', 60), o('robot', '로봇', 80),
      o('alien', '외계인', 80), o('ghost', '꼬마 유령', 100),
      // skin: 그 종족을 처음 고를 때 어울리게 바꿔 주는 피부·털 색 (그 뒤에는 마음대로 바꿀 수 있다)
      n('panda', '판다', 60, { skin: '#ffffff' }), n('tiger', '호랑이', 60, { skin: '#ffb84a' }), n('koala', '코알라', 60, { skin: '#b9b3c9' }),
      n('pig', '돼지', 40, { skin: '#ffc6d5' }), n('lion', '사자', 80, { skin: '#ffd76a' }), n('dragon', '아기 용', 100, { skin: '#8fd18a' }),
      n('mouse', '생쥐', 40, { skin: '#b9b3c9' }), n('monkey', '원숭이', 60, { skin: '#a46f50' }), n('duck', '오리', 40, { skin: '#ffd76a' }),
      n('axolotl', '우파루파', 80, { skin: '#ffc6d5' }),
      wn('snowman', '눈사람', { skin: '#ffffff' }), wn('gingerbread', '진저브레드 쿠키', { skin: '#b9733f' }), wn('reindeer', '루돌프', { skin: '#a46f50' }),
      g('unicorn', '유니콘', 'epic', { skin: '#ffffff' }),
    ],
  },
  eyes: {
    label: '눈',
    options: [
      o('dot', '동글'), o('sparkle', '반짝', 20), o('smile', '웃음', 20), o('sleepy', '졸린', 20), o('wink', '윙크', 30), o('star', '별눈', 40),
      n('heart', '하트눈', 40), n('big', '왕눈이', 30), n('dizzy', '빙글빙글', 30),
    ],
  },
  hairStyle: {
    label: '머리 모양',
    options: [
      o('spiky', '삐죽'), o('bob', '단발'), o('pigtails', '양갈래', 30), o('curly', '곱슬', 30),
      o('long', '긴 머리', 30), o('bun', '똥머리', 30), o('mohawk', '닭벼슬', 40), o('none', '민머리'),
      n('ponytail', '포니테일', 30), n('braids', '땋은 머리', 40), n('afro', '뽀글머리', 40),
    ],
  },
  hat: {
    label: '머리 장식',
    options: [
      o('none', '없음'), o('crown', '왕관', 80), o('star', '별 머리핀', 50), o('beanie', '털모자', 40),
      o('sprout', '새싹', 30), o('wizard', '마법사 모자', 90), o('ribbon', '리본', 35), o('catEars', '고양이 귀', 45),
      o('flowers', '꽃 화관', 55), o('helmet', '우주 헬멧', 120), o('headband', '머리띠', 25), o('cap', '야구 모자', 40),
      o('pirate', '해적 모자', 70), o('santa', '산타 모자', 60), o('bunnyBand', '토끼 머리띠', 45), o('halo', '천사 고리', 90),
      o('unicorn', '유니콘 뿔', 100), o('gat', '선비 갓', 90), o('jokduri', '족두리', 80), o('graduation', '학사모', 70),
      o('frog', '개구리 모자', 50), o('chef', '요리사 모자', 45),
      w('rudolph', '루돌프 머리띠'), w('treeHat', '트리 모자'), w('earmuffs', '귀마개'),
      n('straw', '밀짚모자', 45), n('tiara', '티아라', 90), n('explorer', '탐험가 모자', 60), n('bearEars', '곰돌이 머리띠', 45),
      n('dinoHood', '공룡 모자', 70), n('propeller', '프로펠러 모자', 60),
      wn('elfHat', '요정 모자'), wn('snowPin', '눈꽃 머리핀'), g('starCrown', '별 왕관', 'rare'),
      lv('cloverPin', '네잎클로버 핀', 3), lv('pilotGoggles', '조종사 고글', 20), lv('keeperCrown', '별지기 왕관', 40),
    ],
  },
  outfit: {
    label: '옷',
    options: [
      o('coat', '어린왕자 코트'), o('overalls', '멜빵바지', 40), o('dress', '원피스', 40), o('hoodie', '후드티', 40),
      o('hanbok', '한복', 80), o('tuxedo', '턱시도', 80), o('spacesuit', '우주복', 120), o('raincoat', '노란 우비', 50),
      o('labcoat', '과학자 가운', 70), w('santa', '산타 옷'), w('elf', '요정 옷'),
      n('taekwondo', '태권도복', 70), n('soccer', '축구복', 60), n('pajamas', '잠옷', 50), n('princess', '공주 드레스', 90),
      n('knight', '기사 갑옷', 110), n('ninja', '닌자 옷', 80), wn('puffer', '패딩 점퍼'), wn('xmasSweater', '크리스마스 스웨터'),
    ],
  },
  cape: {
    label: '망토',
    options: [o('none', '없음'), o('plain', '망토', 60), o('stars', '별무늬 망토', 90), w('xmas', '크리스마스 망토'), w('snow', '눈꽃 망토'), n('galaxy', '은하수 망토', 120), g('rainbow', '무지개 망토', 'rare'), lv('keeper', '별지기 망토', 12), lv('aurora', '오로라 망토', 35)],
  },
  acc: {
    label: '소품',
    options: [
      o('none', '없음'), o('glasses', '동그란 안경', 30), o('sunglasses', '선글라스', 40), o('heartGlasses', '하트 안경', 50),
      o('backpack', '책가방', 40), o('wand', '별 지팡이', 70), o('bouquet', '꽃다발', 50), o('balloon', '풍선', 30),
      o('angelWings', '천사 날개', 120), o('butterflyWings', '나비 날개', 110), o('fairyWings', '요정 날개', 130),
      o('magnifier', '돋보기', 40), o('umbrella', '우산', 45), o('headphones', '헤드폰', 50), o('book', '책 한 권', 25),
      w('giftBag', '선물 자루'), w('candyCane', '지팡이 사탕'),
      n('sword', '장난감 검', 60), n('shield', '방패', 60), n('guitar', '기타', 70), n('soccerBall', '축구공', 40),
      n('iceCream', '아이스크림', 35), n('cottonCandy', '솜사탕', 35), n('camera', '카메라', 55),
      wn('hotChoco', '핫초코'), wn('snowball', '눈덩이'), wn('bell', '크리스마스 종'),
    ],
  },
  // 탈것: 타고 있으면 걷는 대신 미끄러지듯 움직인다 (three/CharacterExtra.jsx 의 RIDES)
  ride: {
    label: '탈것',
    options: [
      o('none', '없음'), n('skateboard', '스케이트보드', 70), n('cloud', '구름', 120), n('broom', '마법 빗자루', 100), n('car', '꼬마 자동차', 150),
      wn('sled', '썰매'), wn('snowboard', '스노보드'), lv('starBoard', '별똥별 보드', 16), lv('meteor', '전설의 유성', 50),
    ],
  },
  pet: {
    label: '펫',
    options: [
      o('none', '없음'), o('puppy', '강아지', 60), o('kitty', '고양이', 60), o('bunny', '토끼', 60), o('chick', '병아리', 40),
      o('hamster', '햄스터', 50), o('sheep', '아기 양', 70), o('penguin', '펭귄', 80), o('fox', '아기 여우', 90),
      o('owl', '부엉이', 90), o('dragon', '아기 용', 150), o('jellyfish', '우주 해파리', 120), o('spirit', '별의 정령', 140),
      o('drone', '꼬마 드론', 110), o('turtle', '아기 거북', 70), o('cloud', '뭉게구름', 90), o('whale', '아기 고래', 130),
      w('snowman', '꼬마 눈사람'), w('reindeer', '루돌프'),
      n('panda', '판다', 80), n('squirrel', '다람쥐', 70), n('hedgehog', '고슴도치', 70), n('dino', '아기 공룡', 110),
      n('duck', '아기 오리', 50), n('frog', '개구리', 50), n('bee', '꿀벌', 80), n('butterfly', '나비', 80),
      n('ghost', '꼬마 유령', 100), n('slime', '말랑 슬라임', 60),
      wn('polarBear', '아기 북극곰'), wn('arcticFox', '북극여우'), g('phoenix', '아기 불사조', 'epic'), lv('starBaby', '아기 별', 25),
    ],
  },
};

export const DEFAULT_CHARACTER = {
  species: 'human',
  eyes: 'dot',
  hairStyle: 'spiky',
  hat: 'none',
  outfit: 'coat',
  cape: 'none',
  acc: 'none',
  ride: 'none',
  pet: 'none',
  ...Object.fromEntries(Object.entries(COLOR_SLOTS).map(([k, v]) => [k, v.def])),
};

// 예전 저장 데이터(색 이름)를 색 값으로 바꿔 읽는다
const LEGACY = {
  skin: { cream: '#f8e3cf', peach: '#f2c6a5', tan: '#d9a07b', cocoa: '#a46f50', deep: '#7a4e36', moon: '#dfe6ff' },
  hair: { gold: '#f5cf6a', brown: '#7a5034', black: '#2b2338', red: '#d9653b', pink: '#f39ac2', mint: '#8fe3cf', blue: '#7fa9ff', purple: '#a98bf0', silver: '#e8ecf5' },
  coat: { mint: '#7fcbb1', sky: '#7fa9e6', rose: '#e98aa6', butter: '#f3d77a', navy: '#3b437e', lavender: '#a995e0', coral: '#f58f7c', forest: '#4f8d6e', white: '#f4f1fa' },
  scarf: { gold: '#ffd76a', red: '#ef6b6b', white: '#ffffff', cyan: '#6ff3ff', pink: '#ff7ad9', green: '#7fe08a' },
};
const LEGACY_CAPE = { royal: ['plain', '#4a5bd6'], rose: ['plain', '#d9506f'], night: ['stars', '#2b2f6e'], sun: ['plain', '#ffb84a'] };

export function normalizeLook(raw = {}) {
  const look = { ...DEFAULT_CHARACTER, ...raw };
  for (const slot of Object.keys(LEGACY)) {
    const v = look[slot];
    if (v && !String(v).startsWith('#')) look[slot] = LEGACY[slot][v] ?? COLOR_SLOTS[slot].def;
  }
  if (LEGACY_CAPE[look.cape]) {
    const [style, color] = LEGACY_CAPE[look.cape];
    look.cape = style;
    if (!raw.capeColor) look.capeColor = color;
  }
  for (const [slot, def] of Object.entries(OPTION_SLOTS)) {
    if (!def.options.some((x) => x.id === look[slot])) look[slot] = DEFAULT_CHARACTER[slot];
  }
  return look;
}

// 꾸미기 탭 묶음
export const LOOK_GROUPS = [
  { id: 'body', label: '몸', slots: ['species', 'skin', 'eyes'] },
  { id: 'head', label: '머리', slots: ['hairStyle', 'hair', 'hat'] },
  { id: 'wear', label: '옷', slots: ['outfit', 'coat', 'accent', 'scarf', 'cape', 'capeColor'] },
  { id: 'extra', label: '소품·탈것·펫', slots: ['acc', 'ride', 'pet', 'petColor'] },
];

export const SPECIES_WITH_HAIR = new Set(['human', 'alien']);
