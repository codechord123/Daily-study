// 수학 6단원 초안 검수 페이지: node scripts/drafts/math6-review.mjs → review/수학6단원_검수.html
import { mkdirSync, writeFileSync } from 'node:fs';
import list from './math6.mjs';

const STD = {
  '[6수04-01]': '평균의 의미를 알고, 자료를 수집하여 평균을 구하고 해석할 수 있다.',
  '[6수04-04]': '사건이 일어날 가능성을 말로 표현하고 비교할 수 있다.',
  '[6수04-05]': '사건이 일어날 가능성을 수로 나타낼 수 있다.',
  '[6수04-06]': '자료를 이용하여 가능성을 예상하고, 가능성에 근거하여 적절한 판단을 내릴 수 있다.',
};
const KIND = { choice: '고르기', ox: 'O/X', number: '수 쓰기' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rich = (s) => esc(s).replace(/\{(\d+)\/(\d+)\}/g, '<span class="fr"><i>$1</i><i>$2</i></span>').replace(/\n/g, '<br>');

let html = '';
let n = 0;
for (const [code, title] of Object.entries(STD)) {
  const qs = list.filter((q) => q.std === code);
  html += `<h2>${code} ${esc(title)} <small>${qs.length}문제</small></h2><div class="grid">`;
  for (const q of qs) {
    n++;
    const ans =
      q.kind === 'choice'
        ? `<ol>${q.choices.map((c, i) => `<li class="${i === q.answer ? 'ok' : ''}">${rich(c)}</li>`).join('')}</ol>`
        : `<p class="ans">정답: <b>${q.kind === 'ox' ? (q.answer ? 'O' : 'X') : q.answer}</b></p>`;
    html += `<div class="c"><div class="tag"><b>${n}</b> · ${KIND[q.kind]} · ${'★'.repeat(q.level)}</div>${q.svg ?? ''}${q.passage ? `<div class="psg">${rich(q.passage)}</div>` : ''}<p class="pr">${rich(q.prompt)}</p>${ans}${q.hint ? `<p class="hint">💡 ${rich(q.hint)}</p>` : ''}<p class="ex">풀이: ${rich(q.explain)}</p></div>`;
  }
  html += '</div>';
}

mkdirSync('review', { recursive: true });
writeFileSync(
  'review/수학6단원_검수.html',
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>수학 6단원 평균과 가능성 — 문제 검수</title>
<style>
body{margin:0;padding:16px;background:#f1f5f9;font:15px/1.5 system-ui,sans-serif;color:#1f2937}
h1{font-size:22px;margin:4px 0}h2{font-size:17px;margin:28px 0 10px;border-left:5px solid #6366f1;padding-left:8px}h2 small{color:#64748b;font-weight:normal}
.note{background:#fff;border-radius:10px;padding:10px 14px;max-width:900px}
.grid{display:flex;flex-wrap:wrap;gap:12px}
.c{background:#fff;border-radius:10px;padding:10px 12px;width:380px;box-shadow:0 1px 2px #0001}
.c svg{max-width:100%;height:auto;display:block;margin:6px 0}
.tag{font-size:13px;color:#64748b}.tag b{font-size:16px;color:#4338ca}
.pr{font-weight:600;margin:6px 0}.psg{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:6px 8px;font-size:14px}
ol{margin:4px 0;padding-left:22px}li.ok{color:#15803d;font-weight:700}li.ok::after{content:' ✔'}
.ans{margin:4px 0}.ans b{color:#15803d}.hint{color:#92400e;font-size:14px;margin:4px 0}.ex{font-size:14px;color:#334155;margin:4px 0;border-top:1px dashed #cbd5e1;padding-top:4px}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.8em;line-height:1.05;margin:0 2px}.fr i{font-style:normal}.fr i:first-child{border-bottom:1.5px solid currentColor}
</style>
<h1>수학 6단원 「평균과 가능성」 문제 초안 — 검수용</h1>
<div class="note">모두 <b>${list.length}문제</b>예요. 고르기 문제는 첫 번째 보기가 정답(초록 ✔)이고, 앱에서는 보기 순서를 섞어서 내요. 별(★)은 난이도예요.<br>
바꾸거나 뺄 문제는 <b>번호</b>로 알려 주세요. 검수가 끝나면 앱의 문항 은행에 넣을게요.</div>
${html}`,
);
console.log(`review/수학6단원_검수.html (${n}문제)`);
