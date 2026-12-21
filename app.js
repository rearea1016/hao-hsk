(() => {
'use strict';

const D = window.HSK_DATA;
const W = {}, G = {}, SH = {}, BYHZ = {};
D.words.forEach(w => { W[w.id] = w; BYHZ[w.hz] = w; });
D.grammar.forEach(g => (G[g.id] = g));
D.shorts.forEach(s => (SH[s.id] = s));

const KEY = 'hsk-badtz.v1';
const DAY = 86400000;
const HSK_NEW = { 2: 0, 3: 0, 4: 0 };       // 급수별 신규 단어 수 (데이터에서 셈)
D.words.forEach(w => { if (w.lv >= 2) HSK_NEW[w.lv]++; });
const TO_HSK4 = HSK_NEW[2] + HSK_NEW[3] + HSK_NEW[4]; // 1급 이후 4급까지 새로 익힐 단어
const G_BY_LV = { 2: 0, 3: 0, 4: 0 };
D.grammar.forEach(g => G_BY_LV[g.lv]++);
// 에빙하우스식 복습 단계(일). 맞히면 한 단계 위로, 틀리면 두 단계 아래로.
const LADDER = [1, 2, 3, 5, 8, 14, 30];
// 단계가 오를수록 문제 유형이 바뀐다 (말해보카 방식): 듣기 → 빈칸 → 쓰기 → 말하기 → 뜻
const STAGES = ['listen', 'cloze', 'write', 'speak', 'recog'];
const EST = { review: 9, write: 25, newWord: 26, grammar: 60, short: 55 }; // 예상 소요(초)
const app = document.getElementById('app');
const phone = document.getElementById('phone');

// ---------- utils ----------
let st = null;
const tzo = () => new Date().getTimezoneOffset() * 60000;
const today = () => Math.floor((Date.now() + st.offset * DAY - tzo()) / DAY);
const dayDate = d => new Date(d * DAY + tzo());
const fmtDay = d => { const x = dayDate(d); return `${x.getMonth() + 1}월 ${x.getDate()}일 ${'일월화수목금토'[x.getDay()]}요일`; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const parts = hz => hz.split(/…+|\.\.\./).filter(Boolean);
// 예문에서 단어(짝 표현이면 각 부분)를 표시하거나 바꾼다
const markWord = (s, hz, fn) => parts(hz).reduce((acc, p) => acc.split(p).join(fn(p)), s);
const hl = (s, word) => markWord(s, word, p => `<em>${p}</em>`);
const hasWriter = () => !!window.HanziWriter;

const ICONS = {
  lib: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" fill="currentColor"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/>',
  prog: '<path d="M4 20V11h4v9zm6 0V4h4v16zm6 0v-7h4v7z" fill="currentColor"/>',
  me: '<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" fill="currentColor"/>',
  star: '<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor"/>',
  spk: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a4.5 4.5 0 0 1 0 7M19 6a8 8 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  x: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  check: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  oops: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M9 9l6 6M15 9l-6 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
};
const icon = (n, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ICONS[n]}</svg>`;
const SWIRL = '<svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 20m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0a11 11 0 1 1-22 0a14 14 0 1 1 28 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const FLAME = cls => `<svg class="${cls}" viewBox="0 0 60 100" aria-hidden="true"><path d="M30 100C8 96 2 74 12 56c4 10 10 12 12 10C18 50 22 30 34 18c-4 14 4 22 8 26 2-8 0-14-2-20 14 10 22 34 14 54-4 12-12 20-24 22z" fill="#F5C842"/></svg>`;

// 내 스티커: 사용자가 고른 이미지를 이 기기에만 저장해 화면 곳곳에 붙인다
const SKEY = 'hsk-badtz.stickers';
const SLOTS = [['home', '홈'], ['ok', '정답'], ['no', '오답'], ['done', '완료']];
let stickers = {};
try { stickers = JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) {}
const stickerImg = (slot, cls) => (stickers[slot] ? `<img class="${cls}" src="${stickers[slot]}" alt="">` : '');
function saveSticker(file, slot) {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const s = Math.min(1, 360 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    stickers[slot] = c.toDataURL('image/webp', 0.85);
    try { localStorage.setItem(SKEY, JSON.stringify(stickers)); toast('스티커를 붙였어요'); syncWidget(); }
    catch (e) { delete stickers[slot]; toast('저장 공간이 부족해요 · 더 작은 이미지를 골라주세요'); }
    render();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('이미지를 열 수 없어요'); };
  img.src = url;
}

function toast(msg) {
  phone.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg; phone.appendChild(t);
  setTimeout(() => t.remove(), 1800);
}
// 안드로이드 뒤로가기: 세션·시트를 열 때 기록을 하나 쌓아 두고, 뒤로가기는 그걸 닫게 한다 (앱이 꺼지지 않게)
function pushNav(kind) { try { history.pushState({ hsk: kind }, ''); } catch (e) {} }
function popNav(kind) { try { if (history.state?.hsk === kind) history.back(); } catch (e) {} }
function openSheet(html) {
  pushNav('sheet');
  closeSheet();
  const w = document.createElement('div');
  w.id = 'sheetWrap';
  w.innerHTML = `<div class="dim-bg" data-act="closeSheet"></div><div class="sheet">${html}</div>`;
  phone.appendChild(w);
}
function closeSheet(fromNav) {
  const el = document.getElementById('sheetWrap');
  if (!el) return;
  el.remove();
  if (!fromNav) popNav('sheet');
}

// 숏폼 대사를 단어 단위로 자르기 (사전 기준 최장 일치)
const DICT = {};
// 같은 글자가 여러 단어면(还 hái/huán) 먼저 나오는 낮은 급수 뜻을 쓴다
D.words.forEach(w => { if (!DICT[w.hz]) DICT[w.hz] = { py: w.py, ko: w.ko, wid: w.id }; });
Object.entries(D.gloss).forEach(([hz, [py, ko]]) => { if (!DICT[hz]) DICT[hz] = { py, ko }; });
function tokens(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    let m = null;
    for (let L = Math.min(4, s.length - i); L > 0; L--) if (DICT[s.substr(i, L)]) { m = s.substr(i, L); break; }
    if (m) { out.push({ w: m }); i += m.length; } else { out.push({ t: s[i] }); i++; }
  }
  return out;
}

// ---------- audio (TTS / 음성 인식) ----------
let voice = null, audioTok = 0;
function pickVoice() {
  try { const vs = speechSynthesis.getVoices(); voice = vs.find(v => /zh[-_]CN/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang)) || null; } catch (e) {}
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
// 안드로이드 앱(WebView)에는 speechSynthesis가 없어 기기 TTS로 읽는다. 끝나면 네이티브가 __hskTtsDone(id)를 부른다
const NATIVE = window.HSKAndroid || null;
let ttsSeq = 0;
const ttsWait = {};
window.__hskTtsDone = id => ttsWait[id]?.();
function sayNative(text, rate) {
  return new Promise(res => {
    const id = String(++ttsSeq);
    let done = false; const fin = () => { if (!done) { done = true; delete ttsWait[id]; res(); } };
    ttsWait[id] = fin; setTimeout(fin, 1500 + text.length * 450);
    try { if (!NATIVE.speak(text, rate, id)) fin(); } catch (e) { fin(); }
  });
}
function say(text, rate = 0.9) {
  if (NATIVE) return sayNative(text, rate);
  return new Promise(res => {
    if (!('speechSynthesis' in window)) return res();
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN'; u.rate = rate; if (voice) u.voice = voice;
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, 1500 + text.length * 450);
      speechSynthesis.speak(u);
    } catch (e) { res(); }
  });
}
function stopAudio() { audioTok++; try { NATIVE ? NATIVE.stopSpeak() : speechSynthesis.cancel(); } catch (e) {} }
// 빈칸 문장 듣기: 정답 전에는 빈칸 자리를 쉬고 읽는다
async function sayCloze(w, reveal) {
  stopAudio();
  if (reveal) return say(w.ex.hz);
  const tok = audioTok;
  const segs = markWord(w.ex.hz, w.hz, () => ' ').split(' ');
  for (let i = 0; i < segs.length; i++) {
    if (tok !== audioTok) return;
    if (segs[i]) await say(segs[i]);
    if (i < segs.length - 1) { if (tok !== audioTok) return; await sleep(700); }
  }
}

// 안드로이드 앱(WebView)의 웹 음성 인식은 늘 not-allowed로 실패해서, 앱에서는 기기 음성 인식만 쓴다
const SR = NATIVE ? null : window.SpeechRecognition || window.webkitSpeechRecognition;
// claude.ai 아티팩트 안에서는 브라우저 마이크가 막혀 있어 플랫폼 받아쓰기(dictation)를 쓴다
let DICTATION = null;
try { window.claude?.use?.('dictation').then(d => { DICTATION = d; }, () => {}); } catch (e) {}
const canHear = () => !!(DICTATION || NATIVE?.listen || SR);
// 클릭 핸들러에서 await 없이 바로 호출해야 한다 (dictation.start는 사용자 제스처 필요)
function hear() {
  if (DICTATION) return hearDictation(DICTATION);
  if (NATIVE?.listen) return hearNative();
  return askMic().then(() => new Promise((res, rej) => {
    if (!SR) return rej(new Error('unsupported'));
    const r = new SR();
    r.lang = 'zh-CN'; r.maxAlternatives = 3; r.interimResults = false;
    let got = [];
    r.onresult = e => { got = Array.from(e.results[0]).map(a => a.transcript); };
    r.onerror = e => rej(new Error(e.error));
    r.onend = () => res(got);
    try { r.start(); } catch (e) { rej(e); }
  }));
}
// 앱: HSKAndroid.listen(id) → 네이티브가 __hskHeard(id, {err, alts})를 부른다
let hearSeq = 0;
const hearWait = {};
window.__hskHeard = (id, r) => hearWait[id]?.(r);
function hearNative() {
  return new Promise((res, rej) => {
    const id = 'h' + (++hearSeq);
    const t = setTimeout(() => hearWait[id]?.({ err: 'error' }), 20000);
    hearWait[id] = r => { clearTimeout(t); delete hearWait[id]; r.err ? rej(new Error(r.err)) : res(r.alts || []); };
    try { NATIVE.listen(id); } catch (e) { hearWait[id]({ err: 'error' }); }
  });
}
// 크롬은 음성 인식만으로는 허용 창을 안 띄울 때가 있어, 처음 한 번은 getUserMedia로 마이크 허용을 받는다
let micOk = false;
async function askMic() {
  if (micOk || !navigator.mediaDevices?.getUserMedia) return;
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    s.getTracks().forEach(t => t.stop());
    micOk = true;
  } catch (e) {
    throw new Error(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'not-allowed' : 'no-mic');
  }
}
// 말을 멈추고 1.2초 지나면 자동으로 끝낸다 (최대 10초)
function hearDictation(d) {
  return new Promise((res, rej) => {
    let text = '', pause = 0;
    const cap = setTimeout(() => d.stop(), 10000);
    const subs = [];
    const done = () => { subs.forEach(u => u()); clearTimeout(pause); clearTimeout(cap); };
    subs.push(d.onFinal(e => { text += e.text; clearTimeout(pause); pause = setTimeout(() => d.stop(), 1200); }));
    subs.push(d.onPartial(e => { if (e.text) clearTimeout(pause); }));
    subs.push(d.onState(e => {
      if (e.state !== 'idle') return;
      done();
      if (!text.trim() && ['not_granted', 'unavailable', 'dismissed'].includes(e.reason)) rej(new Error(e.reason === 'not_granted' ? 'not-allowed' : e.reason));
      else res(text.trim() ? [text.trim()] : []);
    }));
    d.start({ language: 'zh' }).catch(err => { done(); rej(new Error(err.code === 'not_granted' ? 'not-allowed' : err.code)); });
  });
}
function micError(e) {
  const m = e?.message;
  if (m === 'not-allowed' && NATIVE) return '마이크가 막혀 있어요 · 휴대폰 설정 → 애플리케이션 → HSK badtz → 권한에서 마이크를 허용해 주세요';
  if (m === 'no-zh') return '휴대폰 음성 인식에 중국어가 없어요 · Google 앱 → 설정 → 음성 → 언어에 중국어(중국 대륙)를 추가해 주세요';
  if (m === 'unavailable' && NATIVE) return '이 폰에서 음성 인식 서비스를 찾지 못했어요 · Google 앱이 켜져 있는지 확인해 주세요';
  if (m === 'not-allowed') return DICTATION ? '마이크 권한이 꺼져 있어요 · 페이지 권한 메뉴에서 받아쓰기를 허용해 주세요'
    : matchMedia('(display-mode: standalone)').matches ? '마이크가 막혀 있어요 · 앱 아이콘 길게 누르기 → 앱 정보 → 권한에서 마이크를 허용해 주세요'
    : '마이크가 막혀 있어요 · 주소창 왼쪽 아이콘 → 권한에서 마이크를 허용해 주세요';
  if (m === 'no-mic') return '마이크를 찾지 못했어요 · 다른 앱이 마이크를 쓰고 있는지 확인해 주세요';
  if (m === 'no-speech') return '잘 안 들렸어요 · 조금 더 크게 말해 볼까요?';
  if (m === 'network') return '음성 인식은 인터넷이 필요해요 · 연결을 확인해 주세요';
  if (m === 'unavailable') return '이 환경에서는 중국어 받아쓰기가 안 돼요 · 정답 보기로 확인해요';
  if (m === 'dismissed') return '마이크 버튼을 한 번 더 눌러 허용해 주세요';
  if (m === 'rate_limited') return '잠시 뒤에 다시 눌러주세요';
  return '음성 인식을 못 했어요 · 정답 보기로 확인해요';
}
// 인식 결과가 번체로 올 수 있어 학습 범위 글자는 간체로 맞춘다
const T2S = Object.fromEntries([...'認认時时間间準准備备經经覺觉們们紹绍問问題题訴诉幫帮開开機机場场遊游歡欢飛飞東东醫医會会這这個个錢钱塊块點点兒儿貴贵興兴來来嗎吗麼么飯饭見见號号電电話话謝谢學学習习試试對对說说識识'.match(/../g)].map(p => [p[0], p[1]]));
const norm = s => s.replace(/[\s，。！？、,.!?]/g, '').replace(/./g, c => T2S[c] || c);
function score(target, heard) {
  const t = [...norm(target)], h = norm(heard);
  if (!t.length) return 0;
  return Math.round(t.filter(c => h.includes(c)).length / t.length * 100);
}

// ---------- state ----------
function fresh() { return { cards: {}, intro: {}, stars: {}, wrong: {}, days: {}, offset: 0, newPerDay: 3, shortSeen: {} }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} syncWidget(); }
// 안드로이드 홈 위젯에 공부한 날 목록과 홈 스티커를 넘긴다 (연속 일수·오늘 여부는 위젯이 직접 계산)
function syncWidget() {
  if (!NATIVE?.updateWidget || !st) return;
  const done = Object.keys(st.days).filter(d => st.days[d]?.done).map(Number);
  try { NATIVE.updateWidget(JSON.stringify({ done, sticker: stickers.home || null })); } catch (e) {}
}
// 데이터가 바뀌어 없어진 단어·문법 기록은 지운다 (없는 id를 만나면 화면이 멈춘다)
function prune() {
  const ok = k => { const [kind, ref] = k.split(':'); return kind === 'w' ? !!W[ref] : kind === 'g' ? !!G[ref] : false; };
  for (const m of [st.cards, st.intro, st.stars, st.wrong]) for (const k of Object.keys(m)) if (!ok(k)) delete m[k];
}
function load() {
  try { const raw = JSON.parse(localStorage.getItem(KEY)); if (raw && raw.cards) { st = Object.assign(fresh(), raw); prune(); return; } } catch (e) {}
  st = fresh(); seed(); save();
}

// 카드 = 단어/문법 하나당 1장. step = 지금 몇 번째 복습 단계인지, miss = 최근 오답 누적(맞히면 조금씩 줄어듦)
function mkCard(kind, ref, due) {
  const id = `${kind}:${ref}`;
  if (!st.cards[id]) st.cards[id] = { id, kind, ref, step: 0, due, s: null, d: null, last: null, reps: 0, lapses: 0, miss: 0, lg: null };
  return st.cards[id];
}
// HSK 1급은 이미 아는 상태로 시작 — 150개를 앞으로 7주에 고르게 나눠 하루 3~4개씩 가볍게 복습
function seed() {
  const td = today();
  shuffle(D.words.filter(w => w.lv === 1)).forEach((w, i) => {
    st.intro['w:' + w.id] = td - 30;
    Object.assign(mkCard('w', w.id, 0), { step: 4 + (i % 2), s: 10, d: 5, last: td - 10, reps: 4, lg: 3, due: td + Math.floor(i / 3) });
  });
}
function introWord(id) {
  const k = 'w:' + id;
  if (st.intro[k] != null) return false;
  st.intro[k] = today();
  mkCard('w', id, today() + LADDER[0]);
  save();
  return true;
}
function introGrammar(id) {
  const k = 'g:' + id;
  if (st.intro[k] != null) return;
  st.intro[k] = today();
  mkCard('g', id, today() + LADDER[0]);
  save();
}
// 자주 틀린 카드일수록 간격을 줄인다 (최대 절반까지)
const missFactor = c => clamp(1 - 0.15 * (c.miss || 0), 0.5, 1);
function typeFor(c) {
  if (c.kind === 'g') return 'order';
  if (c.lg === 1) return 'recog'; // 어제 틀린 건 쉬운 유형부터 다시
  const t = STAGES[c.step % STAGES.length];
  return t === 'write' && !hasWriter() ? 'cloze' : t;
}
function gradeCard(id, g) {
  const c = st.cards[id];
  if (!c) return;
  const td = today();
  // FSRS 기억 안정도는 계속 추적 (단계를 다 오른 뒤의 간격 계산에 사용)
  if (c.s == null) { c.s = FSRS.initS(g); c.d = FSRS.initD(g); }
  else {
    const r = FSRS.R(Math.max(0, td - c.last), c.s), d0 = c.d;
    c.s = g === 1 ? FSRS.failS(d0, c.s, r) : FSRS.succS(d0, c.s, r, g);
    c.d = FSRS.nextD(d0, g);
  }
  if (g === 1) {
    c.step = Math.max(0, c.step - 2); c.lapses++; c.miss++;
    c.due = td + 1;
  } else {
    if (g >= 3 || c.lg === 2) c.step++;       // 어렵게 맞히면(느림) 같은 단계 한 번 더, 두 번 연속이면 넘어감
    c.miss = Math.max(0, (c.miss || 0) - 0.34);
    const base = c.step < LADDER.length ? LADDER[c.step] : Math.max(LADDER[LADDER.length - 1], FSRS.interval(c.s));
    c.due = td + Math.max(1, Math.round(base * missFactor(c)));
  }
  c.last = td; c.reps++; c.lg = g;
}
function maturity(c) {
  if (!c) return ['l0', '학습중'];
  return c.step < 3 ? ['l0', '학습중'] : c.step < 6 ? ['l1', '익숙'] : ['l2', '마스터'];
}
const weakList = () => Object.keys(st.wrong).filter(k => st.wrong[k] >= 2 && st.intro[k] != null).sort((a, b) => st.wrong[b] - st.wrong[a]);
function streak() {
  const td = today();
  let d = st.days[td]?.done ? td : td - 1, n = 0;
  while (st.days[d]?.done) { n++; d--; }
  return n;
}
// 지금 배우는 급수 = 다음에 배울 단어의 급수 (최소 2급)
function curLevel() {
  const next = D.words.find(w => st.intro['w:' + w.id] == null);
  return next ? Math.max(2, next.lv) : 4;
}
const dueCards = () => Object.values(st.cards).filter(c => c.due <= today())
  .sort((a, b) => (a.lg === 1 ? 0 : 1) - (b.lg === 1 ? 0 : 1) || a.due - b.due);

// ---------- 오늘의 세션 구성 ----------
function plan() {
  const td = today(), due = dueCards();
  // 복습이 밀리면 새 단어를 줄인다
  const nNew = due.length > 45 ? 0 : due.length > 30 ? 1 : st.newPerDay;
  const newWords = D.words.filter(w => st.intro['w:' + w.id] == null).slice(0, nNew);
  const lv = curLevel();
  // 문법은 단어 진도에 맞춰: 지금 급수의 단어를 배운 비율만큼 그 급수 문법을 연다 (하루 최대 1개)
  const gDays = Object.entries(st.intro).filter(([k]) => k.startsWith('g:')).map(([, d]) => d);
  let gTarget = 0;
  for (let l = 2; l < lv; l++) gTarget += G_BY_LV[l];
  const lvLearned = D.words.filter(w => w.lv === lv && st.intro['w:' + w.id] != null).length;
  gTarget += Math.ceil((lvLearned + newWords.length) / Math.max(1, HSK_NEW[lv]) * G_BY_LV[lv]);
  const grammar = gDays.length < gTarget && !gDays.includes(td)
    ? D.grammar.find(g => st.intro['g:' + g.id] == null) || null : null;
  // 숏폼은 지금 급수 이하에서 덜 본 것부터
  const shorts = D.shorts.filter(s => s.lv <= lv)
    .map(s => ({ s, k: (st.shortSeen[s.id] || 0) + Math.random() * 0.5 + (s.lv === lv ? 0 : 0.3) }))
    .sort((a, b) => a.k - b.k).slice(0, 2).map(x => x.s);
  const fixed = newWords.length * (EST.newWord + EST.write) + (grammar ? EST.grammar : 0) + shorts.length * EST.short;
  // 남은 시간만큼 복습을 채운다 (최소 3분)
  let budget = Math.max(180, 600 - fixed);
  const reviews = [];
  for (const c of due) {
    const cost = typeFor(c) === 'write' ? EST.write : EST.review;
    if (reviews.length && budget < cost) break;
    reviews.push(c); budget -= cost;
  }
  const sec = 600 - Math.max(0, budget);
  return { reviews, backlog: due.length, newWords, grammar, shorts, min: Math.max(1, Math.round(sec / 60)) };
}
// 같은 단어가 연달아 나오지 않게 섞기
function spread(items) {
  const out = [], pool = items.slice();
  while (pool.length) {
    const last = out[out.length - 1];
    let k = pool.findIndex(c => !last || c.id !== last.id);
    if (k < 0) k = 0;
    out.push(pool.splice(k, 1)[0]);
  }
  return out;
}
const reviewStep = (c, ph) => ({ t: 'quiz', ph, id: c.id, type: typeFor(c), rev: true });
function buildSteps(p, reviewOnly) {
  const steps = [];
  const list = reviewOnly ? dueCards().slice(0, 60) : p.reviews;
  list.filter(c => c.lg === 1).forEach(c => steps.push(reviewStep(c, '어제 틀린 것')));
  shuffle(list.filter(c => c.lg !== 1)).forEach(c => steps.push(reviewStep(c, '복습')));
  if (reviewOnly) return steps;
  // 새 단어: 2개씩 소개 → 바로 뜻 확인 → 마지막에 문맥(빈칸) → 한자 모양 쓰기
  for (let i = 0; i < p.newWords.length; i += 2) {
    const pair = p.newWords.slice(i, i + 2);
    pair.forEach(w => steps.push({ t: 'intro', ph: '새 단어', wid: w.id }));
    pair.forEach(w => steps.push({ t: 'quiz', ph: '새 단어', id: 'w:' + w.id, type: 'recog', fresh: true }));
  }
  shuffle(p.newWords).forEach(w => steps.push({ t: 'quiz', ph: '새 단어', id: 'w:' + w.id, type: 'cloze', fresh: true }));
  if (hasWriter()) p.newWords.forEach(w => steps.push({ t: 'quiz', ph: '한자 쓰기', id: 'w:' + w.id, type: 'write', fresh: true, guided: true }));
  if (p.grammar) {
    steps.push({ t: 'gintro', ph: '문법', gid: p.grammar.id });
    steps.push({ t: 'quiz', ph: '문법', id: 'g:' + p.grammar.id, type: 'order', fresh: true });
  }
  p.shorts.forEach(s => steps.push({ t: 'short', ph: '숏폼', sid: s.id }));
  return steps;
}
function practiceSteps(keys, types, ph) {
  const items = [];
  keys.forEach(k => {
    if (k.startsWith('g:')) items.push({ id: k, type: 'order' });
    else types.forEach(type => items.push({ id: k, type }));
  });
  return spread(shuffle(items)).slice(0, 30).map(x => ({ t: 'quiz', ph, id: x.id, type: x.type }));
}

// ---------- 세션 진행 ----------
let S = null;
function startSession(steps, practice) {
  if (!steps.length) return toast('지금은 복습할 게 없어요');
  closeSheet(true);
  pushNav('session');
  S = { steps, i: 0, start: Date.now(), mark: Date.now(), ok: 0, n: 0, recOk: 0, recN: 0, newN: 0, practice: !!practice, q: null, done: null };
  S.hadRev = steps.some(s => s.rev);
  S.day = today(); // 자정을 넘겨 끝나도 시작한 날의 공부로 기록
  enterStep();
}
// 학습 시간·정답 기록. 복습을 다 끝냈으면 그날은 공부한 걸로 친다.
function recordDay(markDone) {
  if (!S || S.practice) return;
  const td = S.day ?? today(), now = Date.now();
  const d = st.days[td] || { sec: 0, ok: 0, n: 0, done: false };
  d.sec += Math.min(900, Math.round((now - S.mark) / 1000));
  d.ok += S.ok - S.recOk; d.n += S.n - S.recN;
  S.mark = now; S.recOk = S.ok; S.recN = S.n;
  const wasDone = d.done;
  if (markDone) d.done = true;
  st.days[td] = d;
  save();
  return !wasDone && d.done;
}
function enterStep() {
  stopAudio();
  const step = S.steps[S.i];
  if (!step) return finish();
  // 남은 복습이 없으면 오늘 공부 완료 처리
  if (S.hadRev && !S.reviewDone && !S.steps.slice(S.i).some(s => s.rev)) {
    S.reviewDone = true;
    if (recordDay(true)) toast('오늘 복습 완료! 🔥 스트릭 유지');
  }
  S.q = { t0: Date.now() };
  if (step.t === 'intro' && introWord(step.wid)) S.newN++;
  if (step.t === 'gintro') introGrammar(step.gid);
  if (step.t === 'quiz') prepQuiz(step);
  if (step.t === 'short') { S.q.sel = 0; S.q.on = -1; }
  render();
  if (step.t === 'intro') say(W[step.wid].hz);
  else if (step.t === 'quiz' && S.q.type === 'listen') say(W[S.q.ref].hz);
  else if (step.t === 'short') playShort();
}
// 오답 보기: 비슷한 급수·길이의 단어, 이미 배운 단어 우선. 뜻이 겹치는 단어는 빼서 정답이 둘이 되지 않게
const senses = x => x.ko.split(/[,，/]/).map(s => s.replace(/[()~·\s]/g, '')).filter(Boolean);
// listen: 소리만 듣고 고르므로 발음이 같은 단어(他/她/它)는 빼고, 같은 글자의 다른 단어(还 hái/huán)는 모든 유형에서 뺀다
const pyKey = x => x.py.toLowerCase().replace(/[\s']/g, '');
function options(w, mode) {
  const f = x => (mode === 'ko' ? x.ko : x.hz);
  const mine = new Set(senses(w));
  const seenLabel = new Set([f(w)]);
  const pool = shuffle(D.words.filter(x => x.id !== w.id && x.hz !== w.hz && f(x) !== f(w) && Math.abs(x.lv - w.lv) <= 1
      && !senses(x).some(s => mine.has(s)) && !(mode !== 'ko' && (w.hz.includes(x.hz) || x.hz.includes(w.hz)))
      && !(mode === 'listen' && pyKey(x) === pyKey(w))))
    .sort((a, b) => (st.intro['w:' + b.id] != null) - (st.intro['w:' + a.id] != null)
      || Math.abs(f(a).length - f(w).length) - Math.abs(f(b).length - f(w).length));
  // 뜻이 같은 오답(洗手间/厕所)이 둘 나오지 않게
  const picks = pool.filter(x => !seenLabel.has(f(x)) && seenLabel.add(f(x))).slice(0, 3);
  return shuffle([w, ...picks]).map(x => ({
    id: x.id, hz: x.hz, label: f(x),
    sub: mode === 'ko' ? `${x.hz} · ${x.py}` : `${x.py} · ${x.ko}`,
  }));
}
function prepQuiz(step) {
  const [kind, ref] = step.id.split(':');
  Object.assign(S.q, { kind, ref, type: step.type });
  if (step.type === 'recog') S.q.opts = options(W[ref], 'ko');
  if (step.type === 'listen' || step.type === 'cloze') S.q.opts = options(W[ref], step.type === 'listen' ? 'listen' : 'hz');
  if (step.type === 'order') {
    const n = G[ref].order.tiles.length;
    let idx;
    do { idx = shuffle([...Array(n).keys()]); } while (idx.every((v, i) => v === i));
    S.q.tiles = idx; S.q.placed = [];
  }
  if (step.type === 'write') { S.q.guided = !!step.guided; S.q.miss = 0; S.q.ci = 0; }
}
function resolve(correct) {
  const step = S.steps[S.i], q = S.q;
  if (q.done) return;
  q.done = true; q.correct = correct;
  q.praise = correct ? ['정답이에요!', '좋아요!', '완벽해요!'][Math.floor(Math.random() * 3)] : '다시 나올 거예요';
  const card = st.cards[step.id];
  if (!step.practice) { S.n++; if (correct) S.ok++; }
  try { navigator.vibrate?.(correct ? 12 : [30, 50, 30]); } catch (e) {}
  // 오늘 처음 배운 카드는 채점하지 않음(내일 1단계 복습), 복습 카드만 단계 이동
  if (!S.practice && !step.practice && !step.fresh) {
    const ms = Date.now() - q.t0;
    const slow = q.type === 'write' ? 40000 : q.type === 'speak' ? 25000 : q.type === 'order' ? 15000 : q.type === 'cloze' ? 12000 : 9000;
    gradeCard(step.id, q.force ?? (!correct ? 1 : ms > slow ? 2 : 3));
  }
  if (!correct) {
    st.wrong[step.id] = (st.wrong[step.id] || 0) + 1;
    if (card && (step.fresh || S.practice)) { card.miss = (card.miss || 0) + 1; if (step.fresh) card.lg = 1; }
  }
  // 틀린 문제는 몇 문제 뒤에 한 번만 더 (문법 설명→퀴즈 사이나 숏폼 뒤로는 안 들어가게)
  if (!correct && !step.practice) {
    let pos = Math.min(S.i + 4, S.steps.length);
    const block = S.steps.findIndex((s, i) => i > S.i && (s.t === 'short' || s.t === 'gintro'));
    if (block > -1) pos = Math.min(pos, block);
    const again = { ...step, practice: true, fresh: false };
    if (again.type === 'write') again.guided = true;
    S.steps.splice(pos, 0, again);
  }
  save();
  render();
  stopAudio();
  if (q.kind === 'w') { const w = W[q.ref]; say(q.type === 'cloze' || q.type === 'speak' ? w.ex.hz : w.hz); }
  else say(G[q.ref].order.tiles.join(''));
}
function finish() {
  stopAudio();
  const sec = Math.round((Date.now() - S.start) / 1000);
  recordDay(true);
  if (!S.practice) { S.steps.filter(s => s.t === 'short').forEach(s => { st.shortSeen[s.sid] = (st.shortSeen[s.sid] || 0) + 1; }); save(); }
  S.done = { sec: Math.min(sec, 900), acc: S.n ? Math.round(S.ok / S.n * 100) : 100, newN: S.newN, streak: streak() };
  render();
}

// ---------- 한자 쓰기 (Hanzi Writer) ----------
function mountWriter() {
  const q = S.q, row = app.querySelector('.hw-row');
  if (!row || !hasWriter()) return;
  // 칸 크기는 화면 너비에 맞춘다 (S24 같은 360px 폭에서도 한 줄에 들어가게)
  const chars = [...parts(W[q.ref].hz).join('')], gap = 10;
  // 3글자 이상은 한 줄에 2칸씩 두 줄로 (4칸을 한 줄에 넣으면 73px라 손으로 쓰기 어렵다)
  const per = Math.min(chars.length, 2);
  const size = Math.floor(Math.min(220, (row.clientWidth - gap * (per - 1)) / per));
  [...row.children].forEach(b => { b.style.width = b.style.height = size + 'px'; });
  q.writers = chars.map((ch, i) => HanziWriter.create(row.children[i], ch, {
    width: size - 4, height: size - 4, padding: 8,
    showCharacter: false, showOutline: q.guided,
    strokeColor: '#111', radicalColor: '#D9A400', outlineColor: '#E3E3E3',
    drawingColor: '#111', drawingWidth: 9, highlightColor: '#F5C842',
    strokeAnimationSpeed: 1.2, delayBetweenStrokes: 120,
    showHintAfterMisses: q.guided ? 2 : 3,
    onLoadCharDataError: () => { if (S?.q === q) toast('한자 데이터를 못 불러왔어요 · 건너뛰기를 눌러주세요'); },
    // 배포판은 획 데이터를 페이지에 내장 (외부 요청이 막힌 환경용)
    ...(window.HANZI_DATA ? { charDataLoader: (c, done) => done(window.HANZI_DATA[c]) } : {}),
  }));
  if (q.guided) {
    // 처음엔 획순을 한 번 보여주고 바로 따라 쓰기
    const tok = q;
    (async () => {
      for (const wr of q.writers) {
        if (S?.q !== tok) return;
        await new Promise(res => wr.animateCharacter({ onComplete: res }));
      }
      if (S?.q !== tok) return;
      q.writers.forEach(wr => wr.hideCharacter());
      startWriteQuiz(0);
    })();
  } else startWriteQuiz(0);
}
function startWriteQuiz(i) {
  const q = S.q;
  q.ci = i;
  app.querySelectorAll('.hw-box').forEach((b, k) => b.classList.toggle('on', k === i));
  q.writers[i].quiz({
    // 손글씨 인식을 넉넉하게: 모양 오차 허용↑, 거꾸로 그은 획도 인정,
    // 꺾임·갈고리 획(月의 𠃌 등)은 2번 틀리면 맞은 걸로 넘어감
    leniency: 2,
    acceptBackwardsStrokes: true,
    markStrokeCorrectAfterMisses: 2,
    onComplete: s => {
      if (S?.q !== q) return;
      q.miss += s.totalMistakes;
      if (i + 1 < q.writers.length) return startWriteQuiz(i + 1);
      const n = q.writers.length;
      const ok = q.miss <= n * 3;
      q.force = !ok ? 1 : q.miss === 0 && !q.hinted ? 3 : 2;
      setTimeout(() => resolve(ok), 400);
    },
  });
}

// ---------- 숏폼 ----------
async function playShort() {
  const tok = ++audioTok;
  const s = SH[S.steps[S.i].sid];
  await sleep(400);
  for (let i = 0; i < s.lines.length; i++) {
    if (tok !== audioTok) return;
    S.q.on = i; S.q.sel = i; paintShort();
    await say(s.lines[i].hz, 0.85);
    if (tok !== audioTok) return;
    await sleep(350);
  }
  if (tok === audioTok) { S.q.on = -1; paintShort(); }
}
function paintShort() {
  app.querySelectorAll('.bub').forEach((b, i) => { b.classList.toggle('on', i === S.q.on); b.classList.toggle('sel', i === S.q.sel); });
}
let lastSwipe = 0, popTimer = 0;
function bindSwipe() {
  const el = app.querySelector('.short');
  if (!el) return;
  // 위로 밀면 다음, 아래로 밀면 이전 숏폼. 마지막 숏폼은 실수로 끝나지 않게 버튼으로만 완료
  const go = d => {
    if (Date.now() - lastSwipe < 900) return;
    if (d > 0 && S.steps[S.i + 1]?.t !== 'short') return;
    if (d < 0 && S.steps[S.i - 1]?.t !== 'short') return;
    lastSwipe = Date.now(); d > 0 ? ACT.next() : ACT.prev();
  };
  let y0 = null;
  el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => { if (y0 != null) { const dy = y0 - e.changedTouches[0].clientY; if (dy > 70) go(1); else if (dy < -70) go(-1); } y0 = null; });
  el.addEventListener('wheel', e => { if (e.deltaY > 40) go(1); else if (e.deltaY < -40) go(-1); }, { passive: true });
}

// ---------- views: 탭 ----------
let tab = 'home', libSeg = 'star', libKeys = [];
function render() {
  if (S) return renderSession();
  const v = { home: vHome, lib: vLib, prog: vProg, me: vMe }[tab]();
  app.innerHTML = `<div class="scroll">${v}</div>${tabbar()}`;
}
function tabbar() {
  return `<nav class="tabbar">${[['home', '오늘'], ['lib', '보관함'], ['prog', '진도'], ['me', '설정']]
    .map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${icon(k, 24)}<span>${l}</span></button>`).join('')}</nav>`;
}
function vHome() {
  const td = today(), p = plan(), day = st.days[td], done = !!day?.done;
  const mins = day ? Math.round(day.sec / 60) : 0;
  const pct = Math.min(1, mins / 10), C = 2 * Math.PI * 50;
  const week = [6, 5, 4, 3, 2, 1, 0].map(k => {
    const d = td - k, on = st.days[d]?.done;
    return `<div class="${on ? 'on' : ''} ${k === 0 ? 'today' : ''}"><span>${on ? '🔥' : ''}</span>${'일월화수목금토'[dayDate(d).getDay()]}</div>`;
  }).join('');
  const learned = Object.keys(st.intro).filter(k => k.startsWith('w:')).length;
  return `
  <div class="hd"><span class="swirl">${SWIRL}</span><div class="pill">♥ ${streak()}</div></div>
  <div class="h1">${done ? '오늘 공부 완료!<br>내일도 이어가요' : '오늘도 10분만<br>중국어 해볼까요?'}</div>
  <div class="card hero-card">
    ${stickerImg('home', 'st-home') || `<span class="st-home deco">${icon('star', 34)}</span>`}
    <div class="cap">${fmtDay(td)}</div>
    <div class="hero">
      <div class="ring">
        <svg width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="50" fill="none" stroke="#F2F4F6" stroke-width="10"/>
        <circle cx="56" cy="56" r="50" fill="none" stroke="var(--coral)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" opacity="${pct ? 1 : 0}"/></svg>
        <div class="ring-c"><b>${mins}분</b><small>/ 10분</small></div>
      </div>
      <div class="plan">
        <div><span>복습</span><b>${p.reviews.length}개</b></div>
        <div><span>새 단어</span><b>${p.newWords.length}개</b></div>
        <div><span>문법</span><b>${p.grammar ? 1 : 0}개</b></div>
        <div><span>숏폼</span><b>${p.shorts.length}개</b></div>
      </div>
    </div>
    <button class="btn" data-act="start">${done ? '조금 더 하기' : `시작하기 · 약 ${p.min}분`}</button>
    ${p.backlog ? `<button class="btn gray" data-act="startRev" style="margin-top:8px">복습만 하기 · ${Math.min(60, p.backlog)}개</button>` : ''}
    ${p.backlog > p.reviews.length ? `<p class="cap center" style="margin-top:10px">밀린 복습이 ${p.backlog}개라 새 단어를 줄였어요</p>` : ''}
  </div>
  <div class="card"><h3>이번 주</h3><div class="week">${week}</div><p class="cap" style="margin-top:12px">복습만 끝내도 오늘 공부한 걸로 쳐요</p></div>
  <div class="grid2">
    <button class="card sc" data-act="goLib" data-v="star"><span class="sc-ico">⭐</span><b>체크한 것</b><span class="cap">${Object.keys(st.stars).length}개</span></button>
    <button class="card sc" data-act="goLib" data-v="weak"><span class="sc-ico">🎯</span><b>약점 단어</b><span class="cap">${weakList().length}개</span></button>
  </div>
  ${hasWriter() ? `<button class="card sc wide" data-act="writePractice"><span class="sc-ico">✍️</span><div><b>한자 쓰기 연습</b><span class="cap">배운 단어 ${learned}개 중 랜덤 10개 · 획순 따라 쓰기</span></div></button>` : ''}`;
}
function row(k) {
  const [kind, id] = k.split(':');
  const on = st.stars[k] ? 'on' : '';
  const [cls, label] = maturity(st.cards[k]);
  const it = kind === 'w' ? W[id] : G[id];
  const left = kind === 'w' ? `<div class="item-zh zh">${it.hz}</div>` : '';
  const mid = kind === 'w'
    ? `<b>${esc(it.ko)}</b><span>${it.py} · HSK ${it.lv}</span>`
    : `<b class="zh">${it.title}</b><span>${esc(it.name)} · HSK ${it.lv}</span>`;
  return `<div class="item" data-act="detail" data-k="${k}">${left}<div class="item-mid">${mid}</div><span class="lv ${cls}">${label}</span><button class="star ${on}" data-act="star" data-k="${k}">${icon('star')}</button></div>`;
}
function vLib() {
  const segs = [['star', '체크'], ['weak', '자주 틀림'], ['all', '단어'], ['gram', '문법']];
  const byIntro = pre => Object.keys(st.intro).filter(k => k.startsWith(pre)).sort((a, b) => st.intro[b] - st.intro[a]);
  libKeys = libSeg === 'star' ? Object.keys(st.stars).sort((a, b) => st.stars[b] - st.stars[a])
    : libSeg === 'weak' ? weakList() : libSeg === 'all' ? byIntro('w:') : byIntro('g:');
  const empty = {
    star: ['⭐', '학습 중 별을 누르면<br>여기에 모여요'],
    weak: ['🎯', '두 번 이상 틀린 단어가<br>여기에 모여요'],
    all: ['📚', '아직 학습한 단어가 없어요'],
    gram: ['✏️', '아직 배운 문법이 없어요'],
  }[libSeg];
  return `
  <div class="h1">보관함</div>
  <div class="seg">${segs.map(([k, l]) => `<button class="${libSeg === k ? 'on' : ''}" data-act="seg" data-v="${k}">${l}</button>`).join('')}</div>
  ${libKeys.length ? `
    <div class="lib-cta"><button class="btn" data-act="practice">이 목록 복습하기 · ${libKeys.length}개</button></div>
    <div class="card list">${libKeys.map(row).join('')}</div>`
    : `<div class="empty"><div>${empty[0]}</div>${empty[1]}</div>`}`;
}
function memInfo(k) {
  const c = st.cards[k];
  if (!c) return '';
  const nd = c.due - today();
  const lv = Math.min(c.step, LADDER.length);
  return `다음 복습 ${nd <= 0 ? '오늘' : nd + '일 뒤'} · 복습 단계 ${lv}/${LADDER.length} · 틀린 횟수 ${st.wrong[k] || 0}`;
}
function openDetail(k) {
  const [kind, id] = k.split(':');
  const starB = `<button class="icon-btn star ${st.stars[k] ? 'on' : ''}" data-act="star" data-k="${k}">${icon('star')}</button>`;
  let html;
  if (kind === 'w') {
    const w = W[id];
    html = `<div class="ans"><div class="ans-main"><span class="zh ans-zh">${w.hz}</span><span class="ans-py">${w.py}</span><div class="ans-ko">${esc(w.ko)}</div></div>
      <button class="icon-btn" data-act="say" data-t="${w.hz}">${icon('spk')}</button>${starB}</div>
      <div class="sent-box"><div class="sent-zh">${hl(w.ex.hz, w.hz)}</div><div class="sent-py">${w.ex.py}</div><div class="sent-ko">${esc(w.ex.ko)}</div>
      <button class="mini-play" data-act="say" data-t="${w.ex.hz}">${icon('spk', 16)} 예문 듣기</button></div>
      ${w.tip ? `<div class="tip">💡 ${esc(w.tip)}</div>` : ''}`;
  } else {
    const g = G[id];
    html = `<div class="ans"><div class="ans-main"><span class="chip">${esc(g.name)}</span><div class="g-title zh">${g.title}</div></div>${starB}</div>
      <div class="g-rule">${esc(g.rule)}</div><div class="pattern zh">${g.pattern}</div>
      <div class="g-ex">${g.ex.map(e => `<button class="g-row" data-act="say" data-t="${e.hz}"><div><div class="zh">${e.hz}</div><div class="sent-py">${e.py}</div><div class="sent-ko">${esc(e.ko)}</div></div>${icon('spk', 18)}</button>`).join('')}</div>`;
  }
  openSheet(`${html}<p class="cap" style="margin-top:14px">${memInfo(k)}</p><button class="btn gray" data-act="closeSheet" style="margin-top:16px">닫기</button>`);
}
function vProg() {
  const td = today();
  const learned = lv => Object.keys(st.intro).filter(k => k.startsWith('w:') && W[k.slice(2)].lv === lv).length;
  const lvRow = lv => {
    const n = learned(lv), t = HSK_NEW[lv];
    return `<div class="lv-row"><div class="lv-h"><b>HSK ${lv}급</b><span>${n} / ${t}단어</span></div><div class="pbar"><i style="width:${n ? Math.max(2, n / t * 100) : 0}%"></i></div></div>`;
  };
  const cards = Object.values(st.cards);
  const cnt = { a: 0, b: 0, c: 0 };
  cards.forEach(c => { if (c.step < 3) cnt.a++; else if (c.step < 6) cnt.b++; else cnt.c++; });
  const segs = [['a', '#C4C4C4', '학습중 (1~3일 단계)'], ['b', '#F5C842', '익숙 (5~14일)'], ['c', '#111', '마스터 (30일+)']];
  const fc = [...Array(7)].map((_, k) => cards.filter(c => (k === 0 ? c.due <= td : c.due === td + k)).length);
  const mx = Math.max(1, ...fc);
  const learnedNew = Object.keys(st.intro).filter(k => k.startsWith('w:') && W[k.slice(2)].lv >= 2).length;
  const daysLeft = Math.ceil((TO_HSK4 - learnedNew) / st.newPerDay);
  const eta = dayDate(td + daysLeft);
  return `
  <div class="h1">진도</div>
  <div class="card">
    <div class="cap">HSK 4급 단어 완주 예상</div>
    <div class="goal-d">${eta.getFullYear()}년 ${eta.getMonth() + 1}월</div>
    <div class="cap">하루 새 단어 ${st.newPerDay}개 기준 · ${daysLeft}일 남음</div>
    <div class="pbar"><i style="width:${learnedNew ? Math.max(1, learnedNew / TO_HSK4 * 100) : 0}%"></i></div>
    <div class="cap" style="margin-top:8px">${learnedNew} / ${TO_HSK4}단어</div>
  </div>
  <div class="card"><h3>급수별 진도</h3>
    <div class="lv-row done"><div class="lv-h"><b>HSK 1급</b><span>취득 완료 ✓</span></div></div>
    ${[2, 3, 4].map(lvRow).join('')}
    <p class="cap" style="margin-top:14px">지금 ${curLevel()}급 단어를 배우고 있어요 · 문법은 단어 진도에 맞춰 열려요</p>
  </div>
  <div class="card"><h3>기억 상태</h3><div class="cap">복습 단계 1·2·3·5·8·14·30일 · 틀리면 두 단계 내려가요</div>
    <div class="stack">${segs.map(([k, c]) => (cnt[k] ? `<i style="flex:${cnt[k]};background:${c}"></i>` : '')).join('')}</div>
    <div class="legend">${segs.map(([k, c, l]) => `<span><i style="background:${c}"></i>${l} ${cnt[k]}</span>`).join('')}</div>
  </div>
  <div class="card"><h3>앞으로 7일 복습량</h3><div class="cap">잊어버리기 직전에 다시 나와요</div>
    <div class="fc">${fc.map((n, k) => `<div><b>${n}</b><i style="height:${n / mx * 72}px"></i><span>${k === 0 ? '오늘' : '일월화수목금토'[dayDate(td + k).getDay()]}</span></div>`).join('')}</div>
  </div>`;
}
function vMe() {
  return `
  <div class="h1">설정</div>
  <div class="card"><h3>하루 새 단어</h3><div class="cap">적게 배우고 복습을 많이 할수록 오래 기억해요</div>
    <div class="seg in">${[3, 4, 5, 6].map(n => `<button class="${st.newPerDay === n ? 'on' : ''}" data-act="newPer" data-v="${n}">${n}개</button>`).join('')}</div>
    <div class="cap">→ 4급 단어까지 약 ${Math.round(TO_HSK4 / st.newPerDay / 30)}개월</div>
  </div>
  <div class="card"><h3>내 스티커</h3><div class="cap">좋아하는 캐릭터 이미지를 고르면 앱 곳곳에 붙어요. 이 기기에만 저장돼요. 배경이 투명한 PNG면 더 예뻐요.</div>
    <div class="st-grid">${SLOTS.map(([k, l]) => `<div class="st-cell"><label class="st-slot">${stickers[k] ? `<img src="${stickers[k]}" alt="">` : '<span>+</span>'}<b>${l}</b><input type="file" accept="image/*" data-slot="${k}" hidden></label>${stickers[k] ? `<button class="st-x" data-act="rmSticker" data-v="${k}" aria-label="${l} 스티커 빼기">✕</button>` : ''}</div>`).join('')}</div>
  </div>
  <div class="card"><h3>복습 주기</h3>
    <div class="cap" style="margin-top:6px;line-height:1.7">· 단계: 1 → 2 → 3 → 5 → 8 → 14 → 30일, 그 뒤로는 기억률 92% 기준<br>· 단계마다 유형이 바뀌어요: 듣기 → 빈칸 → 쓰기 → 말하기 → 뜻<br>· 틀리면 다음 날 다시, 두 단계 아래로<br>· 자주 틀리는 단어는 간격이 최대 절반까지 줄어요</div>
  </div>
  `;
}

// ---------- views: 세션 ----------
function renderSession() {
  if (S.done) { app.innerHTML = vDone(); return; }
  const step = S.steps[S.i];
  if (step.t === 'short') { app.innerHTML = vShort(step); paintShort(); bindSwipe(); return; }
  const [body, foot] = step.t === 'intro' ? vIntro(step) : step.t === 'gintro' ? vGIntro(step) : vQuiz();
  const pct = S.i / S.steps.length * 100;
  app.innerHTML = `<div class="sess">
    <div class="s-top"><button class="x" data-act="quit" aria-label="닫기">${icon('x')}</button><div class="bar"><i style="width:${pct}%"></i></div>
      <span class="chip ${step.practice ? 'gray' : ''}">${step.practice ? '다시 보기' : step.ph}</span></div>
    <div class="s-body ${S.q.done ? 'has-sheet' : ''}">${body}</div>
    ${S.q.done ? vFeedback() : foot ? `<div class="s-foot">${foot}</div>` : ''}
  </div>`;
  if (S.q.type === 'write' && !S.q.done) mountWriter();
}
const starBtn = k => `<button class="icon-btn star ${st.stars[k] ? 'on' : ''}" data-act="star" data-k="${k}" aria-label="체크">${icon('star')}</button>`;
const spkBtn = (t, s = 22) => `<button class="icon-btn" data-act="say" data-t="${t}" aria-label="듣기">${icon('spk', s)}</button>`;
function vIntro(step) {
  const w = W[step.wid];
  return [`
    <div class="big-zh">${w.hz}</div><div class="py">${w.py}</div><div class="ko-big">${esc(w.ko)}</div>
    <div class="tools">${spkBtn(w.hz)}${starBtn('w:' + w.id)}</div>
    <div class="sent-box" style="margin-top:auto">
      <div class="sent-head"><span class="cap">예문</span><button class="mini-play" data-act="say" data-t="${w.ex.hz}">${icon('spk', 16)} 듣기</button></div>
      <div class="sent-zh">${hl(w.ex.hz, w.hz)}</div><div class="sent-py">${w.ex.py}</div><div class="sent-ko">${esc(w.ex.ko)}</div>
    </div>
    ${w.tip ? `<div class="tip">💡 ${esc(w.tip)}</div>` : ''}`,
    `<button class="btn" data-act="next">외웠어요</button>`];
}
function vGIntro(step) {
  const g = G[step.gid];
  return [`
    <div class="g-name"><span class="chip gray">${esc(g.name)}</span></div>
    <div class="g-title zh">${g.title}</div>
    <div class="g-rule">${esc(g.rule)}</div>
    <div class="pattern zh">${g.pattern}</div>
    <div class="g-ex">${g.ex.map(e => `<button class="g-row" data-act="say" data-t="${e.hz}"><div><div class="zh">${e.hz}</div><div class="sent-py">${e.py}</div><div class="sent-ko">${esc(e.ko)}</div></div>${icon('spk', 18)}</button>`).join('')}</div>
    <div class="tools">${starBtn('g:' + g.id)}</div>`,
    `<button class="btn" data-act="next">이해했어요</button>`];
}
function vQuiz() {
  const q = S.q;
  if (q.type === 'order') return vOrder();
  if (q.type === 'write') return vWrite();
  const w = W[q.ref];
  // 답을 고른 뒤에는 모든 선택지에 병음·뜻이 나오고, 누르면 발음을 들려준다
  const opts = grid => `<div class="opts ${grid ? 'grid' : ''}">${q.opts.map((o, i) => {
    if (!q.done) return `<button class="opt ${grid ? 'zhopt' : ''}" data-act="pick" data-i="${i}">${esc(o.label)}</button>`;
    const c = o.id === q.ref ? 'ok' : i === q.picked ? 'no' : 'dim';
    return `<button class="opt ${grid ? 'zhopt' : ''} ${c} shown" data-act="say" data-t="${o.hz}"><span class="opt-main">${esc(o.label)}</span><span class="opt-sub">${esc(o.sub)}</span>${icon('spk', 14)}</button>`;
  }).join('')}</div>`;
  if (q.type === 'recog') return [`
    <div class="q-label">이 단어의 뜻은?</div>
    <div class="big-zh">${w.hz}</div>
    <div class="py">${q.done ? w.py : ''}</div>
    <div class="tools tight">${spkBtn(w.hz, 20)}</div>${opts(false)}`, ''];
  if (q.type === 'listen') return [`
    <div class="q-label">들리는 단어를 고르세요</div>
    <button class="speaker" data-act="say" data-t="${w.hz}">${icon('spk', 42)}</button><div class="py" style="font-size:14px">눌러서 다시 듣기</div>${opts(true)}`, ''];
  if (q.type === 'cloze') {
    const s = markWord(w.ex.hz, w.hz, p => (q.done ? `<em>${p}</em>` : '<span class="blank"></span>'));
    return [`
    <div class="q-label">빈칸에 들어갈 단어는?</div>
    <div class="sent-box big"><div class="sent-head"><span></span><button class="mini-play" data-act="sayCloze">${icon('spk', 16)} 문장 듣기</button></div>
      <div class="sent-zh">${s}</div>${q.done ? `<div class="sent-py">${w.ex.py}</div>` : ''}<div class="sent-ko">${esc(w.ex.ko)}</div></div>${opts(true)}`, ''];
  }
  // speak: 한국어 문장을 보고 중국어로 말하기
  const shown = q.revealed || q.done;
  const body = `
    <div class="q-label">중국어로 말해보세요</div>
    <div class="ko-prompt">${esc(w.ex.ko)}</div>
    <div class="hint">핵심 단어<b class="zh">${w.hz}</b>${w.py}</div>
    ${shown ? `<div class="sent-box"><div class="sent-zh">${hl(w.ex.hz, w.hz)}</div><div class="sent-py">${w.ex.py}</div><button class="mini-play" data-act="say" data-t="${w.ex.hz}">${icon('spk', 16)} 듣기</button></div>` : `
    <div class="speak-area">
      <button class="mic ${q.live ? 'live' : ''}" data-act="mic" aria-label="말하기">${icon('mic', 34)}</button>
      <div class="heard zh">${q.live ? '듣고 있어요…' : esc(q.heard || '')}</div>
      <div class="cap center">${q.tries ? '핵심 단어가 안 들렸어요. 한 번 더!' : '마이크를 누르고 문장 전체를 말해요'}</div>
    </div>`}`;
  const foot = q.revealed
    ? `<div class="row-btns"><button class="btn gray" data-act="self" data-v="0">아직 어려워요</button><button class="btn" data-act="self" data-v="1">말할 수 있었어요</button></div>`
    : `<button class="btn gray" data-act="reveal">정답 보기</button>`;
  return [body, foot];
}
function vWrite() {
  const q = S.q, w = W[q.ref], chars = [...parts(w.hz).join('')];
  const body = `
    <div class="q-label">${q.guided ? '획순을 보고 따라 써보세요' : '한자로 써보세요'}</div>
    <div class="ko-prompt" style="margin:18px 0 4px">${esc(w.ko)}</div>
    <div class="hint" style="display:flex;align-items:center;gap:8px">${w.py} ${spkBtn(w.hz, 18)}</div>
    ${q.done ? `<div class="big-zh" style="margin-top:12px">${w.hz}</div>` : `
    <div class="hw-row">${chars.map(() => '<div class="hw-box"></div>').join('')}</div>
    <p class="cap center" style="margin-top:12px">노란 획은 부수예요 · 틀리게 그으면 획이 지워져요</p>`}`;
  const foot = `<div class="row-btns"><button class="btn gray" data-act="giveUp">모르겠어요</button><button class="btn gray" data-act="strokeHint">획순 보기</button></div>`;
  return [body, foot];
}
function vOrder() {
  const q = S.q, g = G[q.ref], tiles = g.order.tiles;
  const placed = q.placed.map((ti, pos) => `<button class="tile" data-act="untile" data-p="${pos}" ${q.done ? 'disabled' : ''}>${tiles[ti]}</button>`).join('');
  const pool = q.tiles.map(ti => `<button class="tile ${q.placed.includes(ti) ? 'used' : ''}" data-act="tile" data-i="${ti}" ${q.done ? 'disabled' : ''}>${tiles[ti]}</button>`).join('');
  return [`
    <div class="q-label">순서대로 배열하세요 · <span class="zh">${g.title}</span></div>
    <div class="ko-prompt">${esc(g.order.ko)}</div>
    <div class="ans-line ${q.done ? (q.correct ? 'ok' : 'no') : ''}">${placed}</div>
    <div class="tiles">${pool}</div>`,
    `<button class="btn" data-act="check" ${q.placed.length < tiles.length ? 'disabled' : ''}>확인</button>`];
}
function vFeedback() {
  const q = S.q, ok = q.correct;
  let ans;
  if (q.kind === 'w') {
    const w = W[q.ref];
    ans = `<div class="ans"><div class="ans-main"><span class="zh ans-zh">${w.hz}</span><span class="ans-py">${w.py}</span><div class="ans-ko">${esc(w.ko)}</div></div>
      ${spkBtn(w.hz)}${starBtn('w:' + w.id)}</div>
      <div class="fb-ex"><div class="fb-ex-main"><div class="zh">${hl(w.ex.hz, w.hz)}</div><div class="cap">${esc(w.ex.ko)}</div></div>${spkBtn(w.ex.hz, 18)}</div>`;
  } else {
    const g = G[q.ref], s = g.order.tiles.join('');
    ans = `<div class="ans"><div class="ans-main"><span class="zh ans-zh" style="font-size:24px">${s}</span><div class="ans-ko">${esc(g.order.ko)}</div></div>
      ${spkBtn(s)}${starBtn('g:' + g.id)}</div>
      <div class="fb-ex"><div class="fb-ex-main"><div class="zh">${g.pattern}</div></div></div>`;
  }
  return `<div class="sheet fb">${stickerImg(ok ? 'ok' : 'no', 'fb-st')}<div class="fb-title ${ok ? 'ok' : 'no'}">${icon(ok ? 'check' : 'oops', 26)} ${q.praise}</div>${ans}
    <button class="btn ${ok ? 'green' : 'red'}" data-act="next">계속하기</button></div>`;
}
function vShort(step) {
  const s = SH[step.sid], q = S.q;
  const all = S.steps.filter(x => x.t === 'short'), k = all.indexOf(step);
  const zh = hz => tokens(hz).map(t => (t.w ? `<span class="wd" data-act="shWord" data-w="${t.w}">${t.w}</span>` : t.t)).join('');
  return `<div class="short ${q.ko ? 'ko' : ''}">
    ${FLAME('sh-flame')}
    <div class="sh-top">${all.map((_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div>
    <button class="sh-x" data-act="quit" aria-label="닫기">${icon('x')}</button>
    <div class="sh-scene">${esc(s.scene)}</div>
    <div class="sh-title">${esc(s.title)}</div>
    <div class="sh-lines">${s.lines.map((l, i) => `<div class="bub ${l.who === 'B' ? 'b' : ''}" data-act="shLine" data-i="${i}"><div class="zh">${zh(l.hz)}</div><div class="p">${l.py}</div><div class="k">${esc(l.ko)}</div></div>`).join('')}</div>
    <div class="sh-heard" id="shHeard">단어를 누르면 뜻이 나와요</div>
    <div class="sh-side">
      ${k > 0 ? `<button data-act="prev"><span>↓</span>이전</button>` : ''}
      <button data-act="shReplay"><span>${icon('replay')}</span>다시</button>
      <button data-act="shKo"><span>가</span>해석</button>
      <button data-act="shMic"><span>${icon('mic', 22)}</span>따라하기</button>
    </div>
    <button class="sh-foot" data-act="next">${k === all.length - 1 ? '완료하기 ✓' : '↑ 밀어서 다음 숏폼'}</button>
  </div>`;
}
function vDone() {
  const d = S.done, m = Math.floor(d.sec / 60), s = String(d.sec % 60).padStart(2, '0');
  return `<div class="sess done-dark">
    <div class="done-wrap">
      ${stickerImg('done', 'done-st') || FLAME('done-flame')}
      ${S.practice ? '' : `<div class="done-n">♥ ${d.streak}일 연속</div>`}
      <div class="h1 center">${S.practice ? '연습 완료!' : '오늘 공부 완료!'}</div>
      <div class="stat-row">
        <div class="stat"><b>${m}:${s}</b><span>학습 시간</span></div>
        <div class="stat"><b>${d.acc}%</b><span>정답률</span></div>
        <div class="stat"><b>${d.newN}</b><span>새 단어</span></div>
      </div>
    </div>
    <div class="s-foot"><button class="btn" data-act="home">확인</button></div>
  </div>`;
}

// ---------- actions ----------
const ACT = {
  tab: el => { tab = el.dataset.v; render(); },
  goLib: el => { tab = 'lib'; libSeg = el.dataset.v; render(); },
  seg: el => { libSeg = el.dataset.v; render(); },
  start: () => startSession(buildSteps(plan())),
  startRev: () => startSession(buildSteps(plan(), true)),
  practice: () => startSession(practiceSteps(libKeys, ['recog', 'cloze'], '보관함 복습'), true),
  writePractice: () => {
    const keys = shuffle(Object.keys(st.intro).filter(k => k.startsWith('w:'))).slice(0, 10);
    startSession(practiceSteps(keys, ['write'], '한자 쓰기'), true);
  },
  say: el => { stopAudio(); say(el.dataset.t); },
  sayCloze: () => sayCloze(W[S.q.ref], S.q.done),
  star: el => {
    const k = el.dataset.k;
    if (st.stars[k]) delete st.stars[k]; else st.stars[k] = Date.now();
    save();
    phone.querySelectorAll(`[data-act="star"][data-k="${k}"]`).forEach(b => b.classList.toggle('on', !!st.stars[k]));
    toast(st.stars[k] ? '보관함에 체크했어요' : '체크를 해제했어요');
    if (!S && tab === 'lib' && !document.getElementById('sheetWrap')) render();
  },
  detail: el => openDetail(el.dataset.k),
  closeSheet: () => { closeSheet(); if (!S) render(); },
  next: () => { if (!S) return; S.i++; enterStep(); },
  prev: () => { if (!S || S.steps[S.i - 1]?.t !== 'short') return; S.i--; enterStep(); },
  quit: () => { endSession(); popNav('session'); },
  home: () => { S = null; tab = 'home'; render(); popNav('session'); },
  pick: el => { if (S.q.done) return; S.q.picked = +el.dataset.i; resolve(S.q.opts[S.q.picked].id === S.q.ref); },
  tile: el => { const i = +el.dataset.i; if (S.q.done || S.q.placed.includes(i)) return; S.q.placed.push(i); render(); },
  untile: el => { if (S.q.done) return; S.q.placed.splice(+el.dataset.p, 1); render(); },
  check: () => { const t = G[S.q.ref].order.tiles; resolve(S.q.placed.map(i => t[i]).join('') === t.join('')); },
  reveal: () => { S.q.revealed = true; render(); say(W[S.q.ref].ex.hz); },
  self: el => { const ok = el.dataset.v === '1'; S.q.force = ok ? 3 : 1; resolve(ok); },
  giveUp: () => { S.q.force = 1; resolve(false); },
  strokeHint: () => {
    const q = S.q, wr = q.writers?.[q.ci];
    if (!wr) return;
    q.hinted = true;
    wr.cancelQuiz();
    wr.animateCharacter({ onComplete: () => { if (S?.q !== q) return; wr.hideCharacter(); startWriteQuiz(q.ci); } });
  },
  mic: async () => {
    const q = S.q;
    if (!canHear()) return toast('이 브라우저는 음성 인식이 안 돼요 · 정답 보기로 확인해요');
    if (q.live) return;
    stopAudio(); q.live = true; q.heard = ''; render();
    try {
      const alts = await hear();
      if (S?.q !== q) return;
      q.live = false;
      const w = W[q.ref];
      if (alts.some(a => parts(w.hz).every(p => norm(a).includes(p)))) { q.heard = alts[0]; resolve(true); return; }
      q.heard = alts[0] || '잘 안 들렸어요';
      q.tries = (q.tries || 0) + 1;
      render();
    } catch (e) {
      if (S?.q !== q) return;
      q.live = false; render();
      toast(micError(e));
    }
  },
  shLine: el => {
    const i = +el.dataset.i, tok = ++audioTok;
    S.q.sel = i; S.q.on = i; paintShort();
    say(SH[S.steps[S.i].sid].lines[i].hz, 0.85).then(() => { if (tok === audioTok) { S.q.on = -1; paintShort(); } });
  },
  // 숏폼 속 단어를 누르면 뜻 말풍선이 잠깐 떴다 사라진다
  shWord: el => {
    const hz = el.dataset.w, info = DICT[hz], sh = app.querySelector('.short');
    if (!info || !sh) return;
    stopAudio(); say(hz);
    sh.querySelector('.tip-pop')?.remove();
    sh.querySelectorAll('.wd.hit').forEach(x => x.classList.remove('hit'));
    el.classList.add('hit');
    const k = info.wid ? 'w:' + info.wid : null;
    const pop = document.createElement('div');
    pop.className = 'tip-pop';
    pop.innerHTML = `<div><b class="zh">${hz}</b><span>${esc(info.py)}</span></div><div class="tp-ko">${esc(info.ko)}</div>${k ? `<button class="star ${st.stars[k] ? 'on' : ''}" data-act="star" data-k="${k}">${icon('star', 16)} 체크</button>` : ''}`;
    sh.appendChild(pop);
    const r = el.getBoundingClientRect(), pr = sh.getBoundingClientRect();
    pop.style.left = clamp(r.left - pr.left + r.width / 2, 100, pr.width - 100) + 'px';
    pop.style.top = (r.top - pr.top - 10) + 'px';
    clearTimeout(popTimer);
    popTimer = setTimeout(() => { pop.classList.add('out'); el.classList.remove('hit'); setTimeout(() => pop.remove(), 250); }, 2600);
  },
  shReplay: () => playShort(),
  shKo: () => { S.q.ko = !S.q.ko; app.querySelector('.short')?.classList.toggle('ko', S.q.ko); },
  shMic: async el => {
    if (!canHear()) return toast('이 브라우저는 음성 인식이 안 돼요');
    const q = S.q, line = SH[S.steps[S.i].sid].lines[q.sel || 0];
    const out = document.getElementById('shHeard');
    stopAudio(); el.classList.add('live');
    out.innerHTML = `<span class="zh">“${line.hz}”</span> 따라 말해보세요…`;
    try {
      const alts = await hear();
      const best = alts.reduce((m, a) => Math.max(m, score(line.hz, a)), 0);
      out.innerHTML = alts.length ? `<b>${best}점</b> ${best >= 80 ? '👏 좋아요' : '💪 한 번 더'} · <span class="zh">${esc(alts[0])}</span>` : '잘 안 들렸어요';
    } catch (e) { if (S?.q === q) out.textContent = micError(e); }
    el.classList.remove('live');
  },
  newPer: el => { st.newPerDay = +el.dataset.v; save(); render(); },
  rmSticker: el => {
    delete stickers[el.dataset.v];
    try { localStorage.setItem(SKEY, JSON.stringify(stickers)); } catch (e) {}
    syncWidget(); render(); toast('스티커를 뗐어요');
  },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const f = ACT[el.dataset.act];
  if (f) { e.stopPropagation(); f(el, e); }
});

function endSession() {
  if (!S) return;
  stopAudio(); recordDay(false); S = null; render();
}
window.addEventListener('popstate', () => {
  if (document.getElementById('sheetWrap')) { closeSheet(true); if (!S) render(); }
  else if (S) endSession();
});
document.addEventListener('change', e => {
  const inp = e.target.closest('input[data-slot]');
  if (inp?.files?.[0]) saveSticker(inp.files[0], inp.dataset.slot);
});

load();
syncWidget();
render();
})();
