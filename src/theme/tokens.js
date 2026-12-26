// 3D와 UI가 함께 쓰는 색 토큰. CSS 변수(styles.css)와 값을 맞춰 둔다.
export const SPACE = {
  deep: '#070a22',
  mid: '#141a45',
  nebulaA: '#b44fc9',
  nebulaB: '#3fb6e0',
  nebulaC: '#f08aa8',
};

// 수채화 파스텔: 별 표면과 소품의 기본색
export const PASTEL = {
  rose: '#f2a7b8',
  peach: '#f6c89f',
  butter: '#f3e3a1',
  mint: '#a8dcc4',
  sky: '#9cc8ee',
  lavender: '#c3b2ec',
  cream: '#f7efe1',
  moss: '#8fbf8a',
  bark: '#a77b5b',
  stone: '#b9b3c9',
};

// 네온: 보상·상호작용 순간에만 쓴다
export const NEON = {
  gold: '#ffd76a',
  cyan: '#6ff3ff',
  pink: '#ff7ad9',
};

// 별 표면 색 선택지 (꾸미기에서 고름)
export const PLANET_TINTS = [
  { id: 'rose', base: PASTEL.rose, shade: '#a8607f' },
  { id: 'mint', base: PASTEL.mint, shade: '#4f8d86' },
  { id: 'sky', base: PASTEL.sky, shade: '#5571a8' },
  { id: 'butter', base: PASTEL.butter, shade: '#b48b5a' },
  { id: 'lavender', base: PASTEL.lavender, shade: '#6e5ca3' },
  { id: 'peach', base: PASTEL.peach, shade: '#b0705e' },
  { id: 'coral', base: '#f59a8b', shade: '#a8505a' },
  { id: 'lime', base: '#c8e68f', shade: '#6d9a4e' },
  { id: 'ice', base: '#dff1ff', shade: '#7f9cc8' },
  { id: 'sunset', base: '#ffc27a', shade: '#c0567a' },
  { id: 'midnight', base: '#7c83d6', shade: '#2e2f6e' },
  { id: 'aurora', base: '#9ff0d8', shade: '#7a5cc8' },
  { id: 'cocoa', base: '#e2bf98', shade: '#8a5a3c' },
  { id: 'cherry', base: '#ffb8cc', shade: '#c0507a' },
  { id: 'ocean', base: '#7fd0e0', shade: '#2f6e8e' },
  { id: 'galaxy', base: '#a99af0', shade: '#2f2470' },
  // ⭐ 별 뽑기에서만 나오는 색 (gacha: 등급). 뽑은 학생만 고를 수 있다
  { id: 'aurum', name: '황금빛 별', base: '#ffdc52', shade: '#d9741c', gacha: 'epic' },
  { id: 'cosmos', name: '우주빛 별', base: '#ff9ad5', shade: '#3a2a8c', gacha: 'epic' },
  // 🌱 레벨 보상 색 (level: 그 레벨부터 고를 수 있다)
  { id: 'dawn', name: '새벽 하늘 별', base: '#ffd9c2', shade: '#5b6fd6', level: 8 },
  { id: 'deepSpace', name: '깊은 우주 별', base: '#6f7cff', shade: '#140c40', level: 30 },
];

// 별 꾸미기: 고리 · 위성 · 빛 무리
export const PLANET_DECO = {
  ring: [
    { id: 'none', name: '없음', price: 0 },
    { id: 'gold', name: '금빛 고리', color: '#ffd76a', price: 70 },
    { id: 'ice', name: '얼음 고리', color: '#c8f6ff', price: 70 },
    { id: 'rainbow', name: '무지개 고리', color: 'rainbow', price: 120 },
    { id: 'double', name: '두 겹 고리', color: '#c3b2ec', price: 100 },
    { id: 'pearl', name: '진주 고리', color: '#fff1e2', price: 80 },
    { id: 'neon', name: '네온 고리', color: '#ff7ad9', price: 90 },
    // ⭐ 별 뽑기 전용 (값이 없고 gacha 등급이 있다): colors 는 얇은 고리 여러 겹, belt 는 반짝이는 별 띠
    { id: 'aurora', name: '오로라 고리', color: '#8fffc8', colors: ['#8fffc8', '#7fe8e0', '#7fbcff', '#9a8cff', '#c88cff'], gacha: 'rare' },
    { id: 'candy', name: '사탕 고리', color: '#ff8fa8', colors: ['#ff6f8f', '#ffffff', '#ff6f8f', '#ffffff', '#ff6f8f'], gacha: 'rare' },
    { id: 'starBelt', name: '별 띠 고리', color: '#ffe08a', belt: true, gacha: 'epic' },
  ],
  moon: [
    { id: 'none', name: '없음', price: 0 },
    { id: 'small', name: '꼬마 달', color: '#f7efe1', price: 50 },
    { id: 'rocky', name: '바위 위성', color: '#b9b3c9', price: 50 },
    { id: 'heart', name: '하트 위성', color: '#ff8fb1', price: 80 },
    { id: 'twins', name: '쌍둥이 달', color: '#ffe08a', price: 100 },
    { id: 'ringed', name: '고리 달린 달', color: '#f6c89f', gacha: 'rare' },
    { id: 'star', name: '꼬마 별 위성', color: '#ffe08a', gacha: 'rare' },
  ],
  pattern: [
    { id: 'none', name: '민무늬', price: 0 },
    { id: 'dots', name: '물방울', price: 40 },
    { id: 'stripes', name: '줄무늬', price: 40 },
    { id: 'craters', name: '분화구', price: 50 },
    { id: 'swirl', name: '소용돌이', price: 60 },
    { id: 'stars', name: '반짝 별무늬', price: 80 },
    { id: 'waves', name: '물결', price: 50 },
    { id: 'checks', name: '체크무늬', price: 50 },
    { id: 'continents', name: '대륙과 바다', price: 90 },
    { id: 'marble', name: '구슬 무늬', gacha: 'rare' },
    { id: 'frost', name: '얼음 조각', gacha: 'rare' },
    { id: 'galaxy', name: '은하수', gacha: 'epic' },
  ],
  ambient: [
    { id: 'none', name: '없음', price: 0 },
    { id: 'fireflies', name: '반딧불', color: '#ffd76a', price: 60 },
    { id: 'snow', name: '눈송이', color: '#ffffff', price: 60 },
    { id: 'petals', name: '꽃잎', color: '#ffb3d0', price: 60 },
    { id: 'bubbles', name: '비눗방울', color: '#9fe9ff', price: 60 },
    { id: 'leaves', name: '단풍잎', color: '#ff9a4a', price: 60 },
    { id: 'rain', name: '보슬비', color: '#8ec9ff', price: 50 },
    { id: 'stardust', name: '반짝 별가루', color: '#ffe08a', price: 80 },
    { id: 'gems', name: '보석 가루', color: '#c79bff', gacha: 'common' },
    { id: 'meteor', name: '별똥별 비', color: '#ffd76a', gacha: 'rare' },
  ],
  aura: [
    { id: 'cyan', name: '하늘빛', color: '#7fdcff', price: 0 },
    { id: 'gold', name: '금빛', color: '#ffd76a', price: 30 },
    { id: 'pink', name: '분홍빛', color: '#ff8fd0', price: 30 },
    { id: 'green', name: '오로라', color: '#8fffc8', price: 30 },
    { id: 'violet', name: '보랏빛', color: '#b48cff', price: 30 },
    { id: 'sunset', name: '노을빛', color: '#ffb070', price: 30 },
    { id: 'moon', name: '달빛', color: '#e8ecff', price: 30 },
    { id: 'lime', name: '라임빛', color: '#c8ff6a', gacha: 'common' },
    { id: 'coral', name: '산호빛', color: '#ff8a70', gacha: 'common' },
    { id: 'royal', name: '바닷속 파랑', color: '#6f8cff', gacha: 'common' },
    { id: 'starlight', name: '별지기의 빛', color: '#fff0a8', level: 22 }, // 🌱 레벨 보상
  ],
};

export const PLANET_RADIUS = 2;
