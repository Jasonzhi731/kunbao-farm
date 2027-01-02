// 睏寶農場速查：查詢表、計時器畫面。計算在 timer.js，資料在 data.js，插圖在 art.js。
{
const T = window.FarmTimer, D = window.FARM_DATA, A = window.FarmArt, { MIN, HOUR, DAY } = T;
const $ = s => document.querySelector(s), id = s => document.getElementById(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const n0 = v => Math.round(v).toLocaleString('en-US');
const n1 = v => v >= 100 ? n0(v) : String(+v.toFixed(1));
const big = v => { if (v == null) return '未提供'; if (v < 1e4) return n0(v); const y = Math.floor(v / 1e8), w = +((v % 1e8) / 1e4).toFixed(4); return (y ? `${y} 億` : '') + (w ? `${y ? ' ' : ''}${w} 萬` : ''); };
const cyc = m => m < 60 ? `${m} 分鐘` : `${m / 60} 小時`;
const DOUBT = Object.fromEntries(D.doubts.map(([k, n, why]) => [k + '|' + n, why]));
const doubt = k => DOUBT[k] ? '<span class="doubt" title="原表疑似筆誤">疑</span>' : '';

// ---------- 資料 ----------
const grown = (o) => { const s = T.spec(o.cyc), h = s.fullCycle / HOUR; return Object.assign(o, { total: o.qty * o.price, s, xph: o.exp / h, cph: o.qty * o.price / h }); };
const CROPS = D.crops.map(([lv, name, cyc, buy, exp, qty, price, alias], idx) => grown({ id: `c${lv}-${name}`, idx, kind: 'crop', lv, name, cyc, buy, exp, qty, price, alias }));
const ANIMALS = D.animals.map(([lv, tame, name, product, cyc, buy, exp, qty, price, alias], idx) => grown({ id: `a${lv}`, idx, kind: 'animal', lv, tame, name, product, cyc, buy, exp, qty, price, alias }));
const FISH = D.fish.map(([lv, depth, name, rare, size, p], idx) => ({ id: `f${depth}-${name}`, idx, kind: 'fish', lv, depth, name, rare, size, p }));
const BAITS = D.baits.map(([depth, lv, name, h, n, buy, exp]) => ({ id: `b${depth}-${h}-${name}`, kind: 'bait', lv, depth, name, h, n, buy, exp, total: exp * n, xph: exp * n / h, key: `bait|${depth}|${h}|${name}` }));
const HOUSE = D.house.map(r => ({ lv: r[0], exp: r[1], coin: r[2], land: r[3], landCoin: r[4], landExp: r[5], tame: r[6], pen: r[7], cond: r[8], penCoin: r[9], penExp: r[10], pond: r[11], pondCoin: r[12], pondExp: r[13], stall: r[14], stallExp: r[15], sea: r[16], seaExp: r[17], up: r[18], sum: r[2] + r[4] + r[9] + r[12] + 2 * r[14] + r[16] }));
const DISHES = D.dishes.map(([name, cost, exp, rexp, coin], idx) => ({ id: `d${name}`, idx, kind: 'dish', name, cost, exp, rexp, coin }));
const MAXLV = HOUSE.length, DEPTHS = [...new Set(FISH.map(f => f.depth))];
const byId = Object.fromEntries([...CROPS, ...ANIMALS, ...BAITS].map(x => [x.id, x]));
const WORD = { crop: '澆水', animal: '餵食', bait: '' }, OUT = { crop: '水分用完', animal: '飼料吃完', bait: '' };

// ---------- 狀態（只存在這台裝置） ----------
const KEY = 'kunbao-farm-v1';
const DEFAULT = { lv: '', sky: 'auto', buf: 5, alarm: false, timers: [], said: {}, plan: { kind: 'crop', item: '', mode: 'new', rh: '', rm: '', wh: '', wm: '', by: '', label: '' },
  crops: { c: 'all', open: false, sort: 'lv', dir: 1 }, animals: { sort: 'lv', dir: 1 }, fish: { d: 'all' }, bait: { d: '' }, goal: '' };
let S = DEFAULT;
const merge = o => { const s = { ...DEFAULT, ...o }; for (const k of ['plan', 'crops', 'animals', 'fish', 'bait']) s[k] = { ...DEFAULT[k], ...(o || {})[k] }; s.timers = (s.timers || []).filter(t => t && byId[t.item] && isFinite(t.at) && isFinite(t.r)); return s; };
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function save() { S.said = Object.fromEntries(S.timers.filter(t => S.said[t.id]).map(t => [t.id, S.said[t.id]])); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 無痕模式 */ } }
const level = () => Math.min(MAXLV, Math.max(1, parseInt(S.lv, 10) || MAXLV));

// ---------- 四時天色 ----------
function resolveSky(pref, now = Date.now()) {
  if (pref && pref !== 'auto') return pref;
  const d = new Date(now), m = d.getHours() * 60 + d.getMinutes();
  if (m >= 300 && m < 480) return 'dawn';
  if (m >= 480 && m < 1020) return 'day';
  if (m >= 1020 && m < 1170) return 'dusk';
  return 'night';
}
function applySky() {
  const sky = resolveSky(S.sky);
  document.documentElement.dataset.sky = sky;
  document.querySelectorAll('[data-sky-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.skyPick === (S.sky || 'auto')));
}
document.querySelector('.sky-switch').addEventListener('click', e => {
  const b = e.target.closest('[data-sky-pick]'); if (!b) return;
  S.sky = b.dataset.skyPick; save(); applySky();
});

// ---------- 時間 ----------
const clock = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'), day = x => { const y = new Date(x); return Math.round(new Date(y.getFullYear(), y.getMonth(), y.getDate()) / DAY); };
  const k = day(t) - day(Date.now()), hm = `${p(d.getHours())}:${p(d.getMinutes())}`;
  return k === 0 ? hm : k === 1 ? `明天 ${hm}` : k === -1 ? `昨天 ${hm}` : `${d.getMonth() + 1}/${d.getDate()} 週${'日一二三四五六'[d.getDay()]} ${hm}`; };
const localInput = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

// ---------- 計時器：設定面板與互動成長預覽 ----------
const num = v => v === '' || v == null ? 0 : Math.max(0, parseInt(v, 10) || 0);
const stateOf = (x, at) => x.kind === 'bait' ? { at, cyc: x.h * 60, r: x.h * HOUR, w: null, plain: true } : T.fresh(x.cyc, at);
function options(kind) {
  const lv = level(), g = {};
  const list = kind === 'crop' ? CROPS : kind === 'animal' ? ANIMALS : BAITS;
  const label = x => kind === 'crop' ? `${x.name}（Lv${x.lv}）` : kind === 'animal' ? `${x.name}／${x.product}（Lv${x.lv}）` : `${x.h} 小時 ${x.name}`;
  for (const x of list) if (x.lv <= lv || x.id === S.plan.item) (g[kind === 'bait' ? `${x.depth} 米魚塘` : cyc(x.cyc)] ||= []).push(x);
  const keys = Object.keys(g); if (kind !== 'bait') keys.sort((a, b) => g[a][0].cyc - g[b][0].cyc); else keys.reverse();
  return keys.map(k => `<optgroup label="${k}">${(kind === 'bait' ? g[k] : g[k].slice().reverse()).map(x => `<option value="${esc(x.id)}"${x.id === S.plan.item ? ' selected' : ''}>${esc(label(x))}</option>`).join('')}</optgroup>`).join('');
}
function pickDefault(kind) {
  const lv = level(), pool = (kind === 'crop' ? CROPS : kind === 'animal' ? ANIMALS : BAITS).filter(x => x.lv <= lv);
  if (kind === 'bait') return (pool.filter(x => x.h === 6 && x.name === '商品魚餌').pop() || BAITS[5]).id;
  return (pool.slice().sort((a, b) => b.xph - a.xph)[0] || (kind === 'crop' ? CROPS : ANIMALS)[0]).id;
}

function drawPlanner() {
  const P = S.plan; if (!byId[P.item] || byId[P.item].kind !== P.kind) P.item = pickDefault(P.kind);
  if (P.kind === 'bait') P.mode = 'new';
  const seg = (k, o) => `<div class="seg" data-seg="${k}">${o.map(([v, t, ic]) => `<button type="button" data-v="${v}" aria-pressed="${P[k] === v}">${ic ? A.uiIcon(ic, 'ui-ico-sm') : ''}${t}</button>`).join('')}</div>`;
  const hm = (a, b, t) => `<div class="row"><label for="p-${a}">${t}</label><div class="hm"><input id="p-${a}" data-p="${a}" inputmode="numeric" maxlength="2" value="${esc(P[a])}" placeholder="0" aria-label="${t}，小時"><span>時</span><input id="p-${b}" data-p="${b}" inputmode="numeric" maxlength="2" value="${esc(P[b])}" placeholder="0" aria-label="${t}，分鐘"><span>分</span></div></div>`;
  id('planner').innerHTML = `<h2>${A.uiIcon('alarm', 'ui-ico-hd')}新增計時</h2>${seg('kind', [['crop', '農作物', 'crops'], ['animal', '動物', 'animals'], ['bait', '魚塘', 'fish']])}
    <div class="row"><label for="p-item">${P.kind === 'crop' ? '種什麼' : P.kind === 'animal' ? '養什麼' : '放哪種魚餌'}</label><select id="p-item">${options(P.kind)}</select></div>
    ${P.kind === 'bait' ? '' : seg('mode', [['new', P.kind === 'crop' ? '剛種下' : '剛放養'], ['mid', '已經在長'], ['by', '指定收成']])}
    ${P.mode === 'mid' ? `<div class="two">${hm('rh', 'rm', '多久後成熟')}${hm('wh', 'wm', P.kind === 'crop' ? '水分還能維持' : '飼料還能維持')}</div>` : ''}
    ${P.mode === 'by' ? `<div class="row"><label for="p-by">想在什麼時候收成</label><input id="p-by" data-p="by" type="datetime-local" value="${esc(P.by)}"></div>` : ''}
    <div class="${P.kind === 'bait' ? 'row' : 'two'}"><div class="row"><label for="p-label">備註（可不填）</label><input id="p-label" data-p="label" maxlength="20" value="${esc(P.label)}" placeholder="例如 左邊 6 塊"></div>
    ${P.kind === 'bait' ? '' : `<div class="row"><label for="p-buf">${OUT[P.kind]}前提醒</label><select id="p-buf">${[0, 3, 5, 10, 20, 30].map(m => `<option value="${m}"${m === S.buf ? ' selected' : ''}>${m ? `提早 ${m} 分鐘` : '剛好用完時'}</option>`).join('')}</select></div>`}</div>
    <div id="preview"></div><button class="go" id="start">${P.mode === 'by' ? '排入計時' : '開始計時'}</button>`;
  drawPreview();
}

function planned() {
  const P = S.plan, x = byId[P.item], now = Date.now();
  if (P.mode === 'mid') {
    const s = x.s, r = num(P.rh) * HOUR + num(P.rm) * MIN, w = num(P.wh) * HOUR + num(P.wm) * MIN;
    if (!r) return { hint: `點開${P.kind === 'crop' ? '作物的水分條' : '動物的飼料條'}，把畫面上的兩個剩餘時間填進來。${P.kind === 'crop' ? '水分' : '飼料'}用完了就填 0。` };
    if (r > s.cyc) return { err: `${x.name}的週期是 ${cyc(x.cyc)}，剩餘時間不會超過它。` };
    if (w > s.hold + MIN) return { err: `${cyc(x.cyc)}週期最多維持 ${T.duration(s.hold)}，請再確認。` };
    return { t: { at: now, cyc: x.cyc, r, w: Math.min(w, s.hold) } };
  }
  if (P.mode === 'by') {
    const by = P.by ? new Date(P.by).getTime() : NaN; if (!isFinite(by)) return { hint: '選好收成時間，就會反推幾點要種下。' };
    const at = by - T.plan(T.fresh(x.cyc, 0), S.buf * MIN).fast;
    if (at < now - MIN) return { err: `來不及：現在種下最快 ${clock(now + by - at)} 才能收成。` };
    return { t: T.fresh(x.cyc, Math.max(at, now)) };
  }
  return { t: stateOf(x, now) };
}
const step = (cls, text, small, time) => `<li${cls && ` class="${cls}"`}><span>${text}</span><b>${time}</b>${small && `<small>${small}</small>`}</li>`;
const SEED = { crop: '種下並馬上澆第一次水', animal: '放養並馬上餵第一次', bait: '放下魚餌' };
const runsOut = (kind, at) => at <= Date.now() ? `${OUT[kind]}了，現在${WORD[kind]}就能加速` : `${clock(at)} ${OUT[kind]}，再晚會延後收成`;
function steps(kind, p) {
  const w = WORD[kind], li = [];
  for (const q of p.waters) li.push(step('', w, runsOut(kind, q.latest), clock(q.at)));
  if (p.final) li.push(step('', `最後一次${w}，馬上收成`, `不做也行，${clock(p.natural)} 成熟`, clock(p.final.at)));
  else li.push(step('end', kind === 'bait' ? '收魚' : '自然成熟，收成', '', clock(p.fast)));
  return li.join('');
}
function drawPreview() {
  const P = S.plan, q = planned(), el = id('preview'); if (!el) return;
  id('start').disabled = !q.t;
  if (!q.t) { el.innerHTML = `<p class="${q.err ? 'err' : 'lead'}">${esc(q.err || q.hint)}</p>`; return; }
  const p = T.plan(q.t, S.buf * MIN), mid = P.mode === 'mid';
  el.innerHTML = `<div class="fast"><small>最快收成</small><small class="r">${P.mode === 'by' ? '種下到收成' : '還要'}</small><strong>${clock(p.fast)}</strong><span class="r">${T.duration(p.fast - q.t.at)}</span></div>` +
    `<ol class="steps">${mid ? '' : step('seed', SEED[P.kind], '', clock(q.t.at))}${steps(P.kind, p)}</ol>`;
}

// ---------- 計時器：田地 ----------
const planOf = t => T.plan(t, S.buf * MIN);
const phaseOf = (t, p, now) => t.wait ? (now < t.at ? 'wait' : 'plant') : T.phase(t, p, now);
const SAY = {
  wait: t => `距離${t.kind === 'crop' ? '種下' : '放養'}時間`,
  plant: t => t.kind === 'crop' ? '種下並澆第一次水，再按下面的按鈕' : '放養並餵第一次，再按下面的按鈕',
  ok: (t, p) => p.waters.length ? `距離下次${WORD[t.kind]}` : p.final ? `距離最後一次${WORD[t.kind]}` : t.kind === 'bait' ? '距離收魚' : `不用再${WORD[t.kind]}，等成熟就好`,
  water: (t, p) => `可以${WORD[t.kind]}了，<b>${clock(p.waters[0].latest)}</b> ${OUT[t.kind]}`,
  final: t => `現在${WORD[t.kind]}就能馬上收成`,
  dry: t => `${OUT[t.kind]}了，照樣會長；現在${WORD[t.kind]}可加速`,
  ripe: t => t.kind === 'bait' ? '可以收魚了' : '成熟了，快去收成',
};
const nextAt = (t, p, ph) => ph === 'wait' ? t.at : ph === 'water' ? p.waters[0].latest : ph === 'ok' ? (p.waters[0] || p.final || { at: p.fast }).at : null;
const redoOf = (t, ph, now) => ph === 'plant' ? stateOf(byId[t.item], now) : /water|dry/.test(ph) ? T.water(t, now) : null;
function logOf(t) {
  if (t.log) return t.log;
  const f = stateOf(byId[t.item], t.at);
  return t.r === f.r && t.w === f.w ? [['seed', t.at]] : [];
}
function schedule(t, p, ph, now) {
  const k = t.kind, w = WORD[k], redo = redoOf(t, ph, now), rest = steps(k, redo ? planOf(redo) : p);
  if (/wait|plant/.test(ph)) return step('seed' + (redo ? ' now' : ''), SEED[k], redo ? `原本預計 ${clock(t.at)}` : '', redo ? '現在' : clock(t.at)) + rest;
  const L = logOf(t), seed = L.find(x => x[0] === 'seed'), done = L.filter(x => x[0] === 'water');
  const past = (seed ? step('seed done', SEED[k], '', clock(seed[1])) : '') + (done.length ? step('done', `已${w} ${done.length} 次`, '', (done.length > 1 ? '最近 ' : '') + clock(done[done.length - 1][1])) : '');
  if (ph === 'ripe') return past + step('end now', k === 'bait' ? '可以收魚' : '成熟，可以收成', '', clock(t.at + t.r));
  if (ph === 'final') return past + step('now', `最後一次${w}，馬上收成`, `不做也行，${clock(t.at + t.r)} 成熟`, '現在');
  if (ph === 'dry') return past + step('now', w, `${OUT[k].slice(0, 2)} ${clock(t.at + t.w)} 就${OUT[k].slice(2)}了，越晚${w}越晚收成`, '現在') + rest;
  return past + (ph === 'water' && redo ? step('now', w, runsOut(k, p.waters[0].latest), '現在') : '') + rest;
}
const pair = (l, v, c = '') => `<dt>${l}</dt><dd${c && ` class="${c}"`}>${v}</dd>`;
const hours = ms => { const m = Math.round(ms / MIN); return ms < DAY ? T.duration(ms) : `${Math.floor(m / 60)} 小時${m % 60 ? ` ${m % 60} 分` : ''}`; };
function mature(t, p, ph, now) {
  const w = WORD[t.kind], at = t.at + t.r;
  if (t.kind === 'bait') return pair('可收魚時間', clock(ph === 'plant' ? now + t.r : at)) + (ph === 'ripe' ? pair('已經可收', T.duration(now - at), 'sub') : '');
  if (ph === 'ripe') return pair('成熟時間', clock(at)) + pair('已經成熟', T.duration(now - at), 'sub');
  const idle = /wait|plant/.test(ph);
  return pair(idle ? `${t.kind === 'crop' ? '種下' : '放養'}後還要` : '還要多久', hours(idle ? t.r : T.live(t, now).r)) + pair(`不${w}成熟時間`, clock(ph === 'plant' ? now + t.r : at), 'sub');
}
function fastest(t, p, ph, now) {
  if (t.kind === 'bait' || ph === 'ripe' || (ph === 'ok' && !p.waters.length && !p.final)) return '';
  const w = WORD[t.kind]; if (ph === 'final') return pair('最快可採收', `${w}後馬上收`);
  const redo = redoOf(t, ph, now);
  return pair(ph === 'dry' ? `現在${w}，最快可採收` : '最快可採收', clock((redo ? planOf(redo) : p).fast));
}

let editing = null, splashPlot = null;
const openSchedules = new Set();
const previewStage = new Map();

function stageTrackHtml(kind, liveIdx, pvIdx) {
  const list = A.stagesOf(kind);
  return `<div class="stage-track" role="group" aria-label="成長階段（點擊預覽）">` +
    list.map(s => {
      const cls = [
        'st-pip',
        s.idx < liveIdx ? 'passed' : '',
        s.idx === liveIdx ? 'live' : '',
        pvIdx === s.idx ? 'viewing' : ''
      ].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-do="preview-stage" data-idx="${s.idx}" title="${esc(s.name)}（點擊預覽）" aria-label="${esc(s.name)}預覽" aria-pressed="${pvIdx === s.idx}"><span class="st-dot" aria-hidden="true"></span><span class="st-lbl">${esc(s.name.split('／')[0])}</span></button>`;
    }).join('') +
    `</div>`;
}

function face(t, now) {
  const p = planOf(t), ph = phaseOf(t, p, now), v = T.live(t, now), base = t.kind === 'bait' ? t.cyc * MIN : T.spec(t.cyc).cyc;
  const grow = /wait|plant/.test(ph) ? 0 : ph === 'ripe' ? 1 : Math.min(.99, 1 - v.r / base), wet = t.plain ? 1 : /wait|plant/.test(ph) ? 0 : v.w / T.spec(t.cyc).hold, nx = nextAt(t, p, ph);
  return { p, ph, v, grow, wet, cd: nx == null ? (ph === 'ripe' ? (t.kind === 'bait' ? '收魚囉' : '可以收成') : ph === 'final' ? '最後一次' : ph === 'dry' ? `該${WORD[t.kind]}了` : ph === 'plant' ? (t.kind === 'crop' ? '該種下了' : '該放養了') : '') : T.countdown(nx - now) };
}
function card(t) {
  const now = Date.now(), f = face(t, now), x = byId[t.item], w = WORD[t.kind], ready = t.plain ? 0 : T.readyAt(t);
  const edit = editing === t.id, st = A.stageOf(t.kind, f.grow, f.ph), openS = openSchedules.has(t.id);
  const pv = previewStage.get(t.id);
  const viewG = pv ? pv.g : f.grow;
  const viewPh = pv ? (pv.idx === A.stagesOf(t.kind).slice(-1)[0].idx ? 'ripe' : 'ok') : f.ph;
  const viewSt = pv ? A.stageOf(t.kind, viewG, viewPh) : st;
  const statusText = { water: `該${w}`, dry: '缺水', final: '最後一澆', ripe: '可收成', plant: '待種下' }[f.ph] || '';
  const hm = (k, ms, l) => `<div class="row"><label for="e-${k}h">${l}</label><div class="hm"><input id="e-${k}h" inputmode="numeric" maxlength="2" value="${Math.floor(ms / HOUR)}" aria-label="${l}，小時"><span>時</span><input id="e-${k}m" inputmode="numeric" maxlength="2" value="${Math.floor(ms / MIN) % 60}" aria-label="${l}，分鐘"><span>分</span></div></div>`;
  const urgent = /water|final|dry|plant/.test(f.ph), main = /wait|plant/.test(f.ph) ? `<button class="go wide" data-do="plant">${t.kind === 'crop' ? '已經種下' : '已經放養'}</button>` : f.ph === 'ripe' ? `<button class="go wide" data-do="again">${{ crop: '收成，再種一次', animal: '收成，再養一次', bait: '收魚，再放一次' }[t.kind]}</button>` : t.plain ? '' : `<button class="${/ok/.test(f.ph) ? '' : 'wet '}wide" data-do="water" data-ready="${ready}"${now < ready ? ' disabled' : ''}>${now < ready ? `水壺 ${clock(ready)} 出水` : f.ph === 'final' ? `${w}並收成` : `${w}了`}</button>`;
  const gKey = `${st.idx}-${Math.floor(f.grow * 24)}-${Math.floor(f.wet * 8)}-${f.ph}`;
  const pctG = Math.round(f.grow * 100), pctW = Math.round(f.wet * 100);
  return `<article class="plot ${f.ph}${splashPlot === t.id ? ' just-watered' : ''}${pv ? ' is-preview' : ''}" data-id="${t.id}" data-ph="${f.ph}" data-g="${gKey}">` +
    `<div class="plot-art">${A.scene(x, viewG, f.wet, viewPh)}<span class="stage-pill" data-stage>${viewSt.icon} ${viewSt.name}</span>${pv ? `<button type="button" class="preview-badge" data-do="preview-reset" title="回到即時進度">預覽中 · 回即時</button>` : (statusText ? `<span class="status-pill">${statusText}</span>` : '')}</div>` +
    stageTrackHtml(t.kind, st.idx, pv ? pv.idx : null) +
    `<div class="in"><h3 class="plot-title"><span class="plot-nm">${A.icon(x)}<span>${esc(x.name)}</span></span><small>${esc(t.label || cyc(t.cyc))}</small></h3>` +
    (edit ? `<div class="two">${hm('r', f.v.r, '多久後成熟')}${hm('w', f.v.w, t.kind === 'crop' ? '水分維持' : '飼料維持')}</div><div id="e-err"></div><div class="btns"><button class="go" data-do="fix">套用</button><button data-do="cancel">取消</button></div>`
      : `<div class="cd-box"><div class="big" data-cd>${f.cd}</div><p class="say">${SAY[f.ph](t, f.p)}</p></div>${urgent ? main : ''}
        <div class="meter"><span class="m-lbl">${A.uiIcon('sparkle', 'ui-ico-xs')}成長</span><i style="--v:${pctG};--c:#4fa834" data-mg></i><b data-pg-txt>${pctG}%</b>${t.plain ? '' : `<span class="m-lbl">${A.uiIcon(t.kind === 'crop' ? 'drop' : 'feed', 'ui-ico-xs')}${t.kind === 'crop' ? '水分' : '飼料'}</span><i style="--v:${pctW};--c:${t.kind === 'crop' ? 'var(--waterbg)' : '#e8a800'}" data-mw></i><b data-pw-txt>${pctW}%</b>`}</div>
        <dl class="harvest">${mature(t, f.p, f.ph, now)}${fastest(t, f.p, f.ph, now)}</dl>
        ${t.plain ? '' : `<div class="sched-box"><button type="button" class="sched-toggle" data-do="toggle-sched" aria-expanded="${openS}"><span>完整${w}時刻表</span><span>${openS ? '收起 ▲' : '展開 ▼'}</span></button>
          <ol class="steps"${openS ? '' : ' hidden'}>${schedule(t, f.p, f.ph, now)}</ol></div>`}
        <div class="btns">${urgent ? '' : main}
          ${/wait|plant|ripe/.test(f.ph) || t.plain ? '' : '<button data-do="edit">校正</button>'}<button data-do="drop"${/wait|plant|ripe/.test(f.ph) || t.plain ? ' class="wide"' : ''}>${f.ph === 'ripe' ? (t.kind === 'bait' ? '收魚，移除' : '收成，移除') : '移除'}</button></div>`) +
    `</div></article>`;
}
function drawPlots() {
  const now = Date.now(), L = S.timers.map(t => { const p = planOf(t), ph = phaseOf(t, p, now); return [({ dry: 1, final: 1, water: 1, plant: 1, ripe: 2 })[ph] ?? 3, nextAt(t, p, ph) || 0, t]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(a => a[2]);
  id('v-timer').classList.toggle('has', !!L.length);
  id('plots').innerHTML = L.length ? L.map(card).join('') : `<div class="empty">${A.emptyScene()}<h3>還沒有計時中的田地</h3><p>在左邊選好作物、動物或魚餌按「開始計時」，就能看著手繪場景一步步長大！還能直接點卡片上的「成長階段條」預覽每個階段的模樣。</p></div>`;
  for (const k of ['ics', 'copy']) id(k).hidden = !L.length || (k === 'ics' && framed);
  badge();
}
function badge() {
  const now = Date.now(), n = S.timers.filter(t => /dry|water|final|ripe|plant/.test(phaseOf(t, planOf(t), now))).length, a = document.querySelector('.tabs a[href="#timer"]');
  if (a) a.innerHTML = `${A.uiIcon('timer', 'ui-ico-tab')}<span>澆水計時</span>${n ? `<i>${n}</i>` : ''}`;
  document.title = (n ? `(${n}) ` : '') + '睏寶農場速查';
}
function tick() {
  const now = Date.now(), today = new Date(now).getDate(); let redraw = today !== tick.day; tick.day = today;
  for (const el of document.querySelectorAll('.plot')) {
    const t = S.timers.find(t => t.id === el.dataset.id); if (!t || editing === t.id) continue;
    const f = face(t, now), x = byId[t.item], st = A.stageOf(t.kind, f.grow, f.ph), b = el.querySelector('[data-ready]');
    if (f.ph !== el.dataset.ph || (b && b.disabled && now >= +b.dataset.ready)) { redraw = true; continue; }
    const gKey = `${st.idx}-${Math.floor(f.grow * 24)}-${Math.floor(f.wet * 8)}-${f.ph}`;
    if (gKey !== el.dataset.g) {
      el.dataset.g = gKey;
      if (!previewStage.has(t.id)) {
        el.querySelector('.plot-art > svg').outerHTML = A.scene(x, f.grow, f.wet, f.ph);
        el.querySelector('[data-stage]').textContent = `${st.icon} ${st.name}`;
      }
      const tr = el.querySelector('.stage-track');
      if (tr) {
        const pv = previewStage.get(t.id);
        tr.outerHTML = stageTrackHtml(t.kind, st.idx, pv ? pv.idx : null);
      }
    }
    el.querySelector('[data-cd]').textContent = f.cd;
    const box = el.querySelector('.harvest'), hHtml = mature(t, f.p, f.ph, now) + fastest(t, f.p, f.ph, now);
    if (box && box.last !== hHtml) box.innerHTML = box.last = hHtml;
    const sBox = el.querySelector('.steps'), sHtml = schedule(t, f.p, f.ph, now);
    if (sBox && sBox.last !== sHtml) sBox.innerHTML = sBox.last = sHtml;
    const pctG = Math.round(f.grow * 100), pctW = Math.round(f.wet * 100);
    el.querySelector('[data-mg]').style.setProperty('--v', pctG);
    el.querySelector('[data-pg-txt]').textContent = `${pctG}%`;
    const mw = el.querySelector('[data-mw]'); if (mw) { mw.style.setProperty('--v', pctW); el.querySelector('[data-pw-txt]').textContent = `${pctW}%`; }
  }
  if (redraw && !editing) drawPlots();
  alarms(now);
  if (now - tick.last > 20e3) { tick.last = now; applySky(); if (!id('v-timer').hidden) drawPreview(); badge(); }
}
tick.last = Date.now(); tick.day = new Date().getDate();

// ---------- 提醒 ----------
const framed = (() => { try { return self !== top; } catch (e) { return true; } })();
let audio = null;
function beep() {
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); [0, .22, .44].forEach((d, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = [660, 880, 1180][i]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .22); }); } catch (e) { /* 靜音 */ }
}
function alarms(now) {
  let hit = [];
  for (const t of S.timers) { const ph = phaseOf(t, planOf(t), now), k = `${t.at}|${ph}`; if (/water|final|dry|ripe|plant/.test(ph) && S.said[t.id] !== k) { S.said[t.id] = k; hit.push(`${byId[t.item].name}${t.label ? `（${t.label}）` : ''}：${{ water: '該' + WORD[t.kind] + '了', final: WORD[t.kind] + '就能收成', dry: OUT[t.kind] + '了', ripe: t.kind === 'bait' ? '可以收魚' : '成熟了', plant: '該' + (t.kind === 'crop' ? '種下' : '放養') + '了' }[ph]}`); } }
  if (!hit.length) return;
  save(); toast(hit.slice(0, 3).join('；') + (hit.length > 3 ? `，還有 ${hit.length - 3} 塊` : ''));
  if (!S.alarm) return;
  beep(); try { if (window.Notification && Notification.permission === 'granted') new Notification('睏寶農場', { body: hit.join('\n'), tag: 'kunbao' }); } catch (e) { /* ignore */ }
}
const alarmBtn = () => { const b = id('alarm'); b.setAttribute('aria-pressed', S.alarm); b.textContent = S.alarm ? '提醒聲：開' : '提醒聲：關'; };
let toastTimer;
function toast(msg, undo) {
  const el = id('toast'); el.textContent = ''; el.append(Object.assign(document.createElement('span'), { textContent: msg }));
  if (undo) el.append(Object.assign(document.createElement('button'), { textContent: '復原', type: 'button', onclick: () => { undo(); el.textContent = ''; } }));
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.textContent = ''; }, 7000);
}
function change(msg, fn) { const old = JSON.stringify(S.timers); fn(); save(); drawPlots(); toast(msg, () => { S.timers = JSON.parse(old); save(); drawPlots(); }); }

id('planner').addEventListener('click', e => {
  const b = e.target.closest('.seg button'); if (!b) return;
  const k = b.parentNode.dataset.seg; S.plan[k] = b.dataset.v;
  if (k === 'kind') S.plan.item = '';
  if (S.plan.mode === 'by' && !S.plan.by && S.plan.kind !== 'bait') { const d = new Date(Date.now() + 30 * HOUR); d.setMinutes(0); S.plan.by = localInput(d); }
  save(); drawPlanner(); id('planner').querySelector(`[data-seg="${k}"] [data-v="${S.plan[k]}"]`).focus();
});
id('planner').addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'p-item') S.plan.item = el.value;
  else if (el.id === 'p-buf') { S.buf = +el.value; drawPlots(); }
  else if (el.dataset.p) S.plan[el.dataset.p] = el.value;
  save(); drawPreview();
});
id('planner').addEventListener('submit', e => {
  e.preventDefault(); const q = planned(); if (!q.t) return; const P = S.plan, x = byId[P.item];
  change(`開始計時：${x.name}`, () => S.timers.push({ ...q.t, id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), kind: P.kind, item: x.id, label: P.label.trim(), wait: q.t.at > Date.now() + 1000 }));
  P.label = ''; id('p-label').value = ''; save(); if (innerWidth < 861) $('.field').scrollIntoView({ block: 'start' });
});
id('plots').addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  const cardEl = b.closest('.plot'), t = S.timers.find(t => t.id === cardEl.dataset.id), x = byId[t.item], now = Date.now(), a = b.dataset.do;
  const put = o => { S.timers = S.timers.map(y => y.id === t.id ? { ...y, ...o } : y); };
  if (a === 'preview-stage') {
    const idx = +b.dataset.idx, cur = previewStage.get(t.id);
    if (cur && cur.idx === idx) previewStage.delete(t.id);
    else previewStage.set(t.id, { idx, g: A.stagePreviewG(t.kind, idx) });
    drawPlots();
    return;
  }
  if (a === 'preview-reset') { previewStage.delete(t.id); drawPlots(); return; }
  if (a === 'toggle-sched') {
    const isOpen = openSchedules.has(t.id);
    if (isOpen) openSchedules.delete(t.id); else openSchedules.add(t.id);
    const ol = cardEl.querySelector('.steps');
    if (ol) ol.hidden = isOpen;
    b.setAttribute('aria-expanded', !isOpen);
    b.lastElementChild.textContent = isOpen ? '展開 ▼' : '收起 ▲';
    return;
  }
  if (a === 'edit' || a === 'cancel') { editing = a === 'edit' ? t.id : null; drawPlots(); if (editing) id('e-rh').focus(); return; }
  if (a === 'fix') {
    const g = k => num(id(k).value), r = g('e-rh') * HOUR + g('e-rm') * MIN, w = g('e-wh') * HOUR + g('e-wm') * MIN, s = T.spec(t.cyc);
    if (r > s.cyc || w > s.hold + MIN) { id('e-err').innerHTML = `<p class="err">${cyc(t.cyc)}週期：成熟時間最多 ${cyc(t.cyc)}，維持時間最多 ${T.duration(s.hold)}。</p>`; return; }
    editing = null; return change(`已校正：${x.name}`, () => put({ at: now, r, w: Math.min(w, s.hold), log: logOf(t) }));
  }
  if (a === 'water') {
    const q = T.water(t, now); if (!q) return toast('水壺還沒出水，再等一下');
    splashPlot = t.id;
    setTimeout(() => { if (splashPlot === t.id) { splashPlot = null; document.querySelector(`.plot[data-id="${t.id}"]`)?.classList.remove('just-watered'); } }, 1300);
    return change(q.r <= 0 ? `${x.name}可以收成了` : `已${WORD[t.kind]}：${x.name}`, () => { put({ ...q, log: [...logOf(t), ['water', now]] }); if (q.r <= 0) S.said[t.id] = `${now}|ripe`; });
  }
  if (a === 'plant') { previewStage.delete(t.id); return change(`已種下：${x.name}`, () => put({ ...stateOf(x, now), wait: false, log: null })); }
  if (a === 'again') { previewStage.delete(t.id); return change(`重新計時：${x.name}`, () => put({ ...stateOf(x, now), wait: false, log: null })); }
  if (a === 'drop') { openSchedules.delete(t.id); previewStage.delete(t.id); return change(`已移除：${x.name}`, () => { S.timers = S.timers.filter(y => y.id !== t.id); }); }
});
id('alarm').addEventListener('click', () => { S.alarm = !S.alarm; save(); alarmBtn(); if (S.alarm) { beep(); toast('網頁開著時會響鈴提醒'); try { if (window.Notification && Notification.permission === 'default') Promise.resolve(Notification.requestPermission()).catch(() => {}); } catch (e) { /* ignore */ } } });

const dated = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
function agenda() {
  const now = Date.now(), out = [];
  for (const t of S.timers) { const x = byId[t.item], n = x.name + (t.label ? `（${t.label}）` : ''), w = WORD[t.kind], p0 = planOf(t), ph = phaseOf(t, p0, now), redo = redoOf(t, ph, now), p = redo ? planOf(redo) : p0;
    if (ph === 'ripe') continue;
    if (ph === 'final') { out.push([now, `${w}並收成 ${n}`]); continue; }
    if (t.wait) out.push([Math.max(now, t.at), `${t.kind === 'crop' ? '種下' : '放養'} ${n}`]);
    else if (redo) out.push([now, `${w} ${n}，${ph === 'dry' ? OUT[t.kind] + '了' : `${dated(p0.waters[0].latest)} ${OUT[t.kind]}`}`]);
    for (const q of p.waters) out.push([Math.max(now, q.at), `${w} ${n}，${dated(q.latest)} ${OUT[t.kind]}`]);
    out.push([Math.max(now, p.fast), p.final ? `${w}並收成 ${n}` : t.kind === 'bait' ? `收魚 ${n}` : `收成 ${n}`]); }
  return out.sort((a, b) => a[0] - b[0]);
}
id('copy').addEventListener('click', () => { const text = agenda().map(([t, s]) => `${dated(t)} ${s}`).join('\n'); const ok = () => toast('已複製時刻表'), no = () => toast('這個瀏覽器不允許複製'); try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); } });
id('ics').addEventListener('click', () => { const u = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), txt = s => s.replace(/([,;\\])/g, '\\$1');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kunbao-farm//ZH', ...agenda().flatMap(([t, s], i) => ['BEGIN:VEVENT', `UID:${t}-${i}@kunbao-farm`, `DTSTAMP:${u(Date.now())}`, `DTSTART:${u(t)}`, `DTEND:${u(t + 5 * MIN)}`, `SUMMARY:${txt(s)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${txt(s)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([body], { type: 'text/calendar' })), download: '睏寶農場.ics' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('已匯出，打開檔案就能加入行事曆'); });

// ---------- 查詢表與圖鑑 ----------
const th = (v, k, t, c = '') => `<th scope="col" class="${c}" ${S[v].sort === k ? `aria-sort="${S[v].dir > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-sort="${k}">${t}</button></th>`;
const sorted = (L, v) => L.slice().sort((a, b) => { const k = S[v].sort, x = k === 'hold' ? a.s.hold - b.s.hold : a[k] - b[k]; return x * S[v].dir || a.lv - b.lv; });
const fact = L => `<dl>${L.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function detail(x) {
  const w = WORD[x.kind], s = x.s, c = x.kind === 'crop', why = DOUBT[`${x.kind}|${x.name}`];
  return fact([['購買價', x.buy ? big(x.buy) : '免費'], ['收穫經驗', n0(x.exp)], ['出售', `${x.qty} × ${n0(x.price)} ＝ ${n0(x.total)}`], [c ? '水分最多維持' : '飼料最多維持', T.duration(s.hold)], [`最短${w}間隔`, T.duration(s.refresh)], [`每次${w}最多加速`, T.duration(s.full)], [`完全不${w}`, `${cyc(x.cyc)}成熟`], ['極限收成', T.duration(s.limit)], [`少${w}一次的收成`, T.duration(s.fullCycle)], ['豐收（2 倍）幣/時', n0(x.cph * 2)], ['大豐收（3 倍）幣/時', n0(x.cph * 3)], ...(x.alias ? [['另一個名稱', esc(x.alias)]] : [])]) +
    (why ? `<p class="note">${esc(why)}</p>` : '') +
    `<button type="button" class="go" data-use="${esc(x.id)}">用${esc(x.name)}開始計時</button>`;
}
const open = new Set();
function growRow(x, cols) { const o = open.has(x.id), lk = x.lv > level(); return `<tr class="it${lk ? ' locked' : ''}" data-row="${esc(x.id)}">${cols}</tr>` + (o ? `<tr class="more"><td colspan="13">${detail(x)}</td></tr>` : ''); }
function bestHtml(L, unit) {
  const lv = level(), cs = [...new Set(L.map(x => x.cyc))].filter(c => c >= 60).sort((a, b) => a - b);
  const col = (k, t, ic, c) => { const R = cs.map(c => L.filter(x => x.cyc === c && x.lv <= lv).sort((a, b) => b[k] - a[k])[0]).filter(Boolean), m = Math.max(...R.map(x => x[k]));
    return `<div><h3>${A.uiIcon(ic, 'ui-ico-hd')}${t}</h3><ol>${R.map(x => `<li class="${x[k] === m ? 'pick' : ''}"><span>${cyc(x.cyc)}</span>${A.icon(x)}<button type="button" class="bar" data-goto="${esc(x.id)}"><u><b>${x[k] === m ? A.uiIcon('trophy', 'ui-ico-xs') : ''}${esc(x.name)}</b><span>${n1(x[k])}／時</span></u><i style="--v:${x[k] / m * 100};--c:var(--${c})"></i></button></li>`).join('')}</ol></div>`; };
  return L.some(x => x.lv <= lv && x.cyc >= 60) ? `<div class="best">${col('xph', '衝經驗選這個', 'xp', 'xp')}${col('cph', '賺農場幣選這個', 'coin', 'coin')}</div>` : `<p class="note">主屋 ${lv} 等還沒有解鎖這一類${unit}。</p>`;
}
const mobSortBar = (v, cols) => `<div class="mob-sort">${cols.map(([k, t]) => `<button type="button" data-sort="${k}" aria-pressed="${S[v].sort === k}">${t}${S[v].sort === k ? (S[v].dir > 0 ? ' ▲' : ' ▼') : ''}</button>`).join('')}</div>`;

function drawCrops() {
  const c = S.crops, lv = level(), L = sorted(CROPS.filter(x => (c.c === 'all' || (c.c === 'short' ? x.cyc < 60 : x.cyc === +c.c)) && (!c.open || x.lv <= lv)), 'crops');
  id('v-crops').innerHTML = `<div class="wrap stack"><h2 class="sec-h">${A.uiIcon('crops', 'ui-ico-hd')}農作物</h2><p class="lead">主屋 ${lv} 等時，每種種植時間最划算的作物。每小時收益照原表以種植時間的 3/4（滿壺澆水的週期）計算，不含祈福與攤位加成。</p>${bestHtml(CROPS, '作物')}
    <div class="bar2"><div class="chips" data-chips="crops">${[['all', '全部'], ['short', '20 分內'], [60, '1 小時'], [120, '2 小時'], [360, '6 小時'], [720, '12 小時'], [960, '16 小時'], [1920, '32 小時']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(c.c) === String(v)}">${t}</button>`).join('')}</div>
    <label class="tog"><input type="checkbox" id="only"${c.open ? ' checked' : ''}>只看已解鎖</label></div>
    ${mobSortBar('crops', [['lv', '等級'], ['xph', '經驗/時'], ['cph', '幣/時'], ['cyc', '週期']])}
    <p class="count">${L.length} 種作物。點一列看完整數字，點欄名排序。</p>
    <div class="table-card mob-cards"><table><thead><tr>${th('crops', 'lv', '等級', 'l')}<th scope="col" class="l"><span>作物</span></th>${th('crops', 'cyc', '種植時間', 'w1')}${th('crops', 'hold', '澆水間隔')}<th scope="col" class="w2"><span>極限收成</span></th>${th('crops', 'buy', '購買價', 'w2')}${th('crops', 'exp', '經驗', 'w2')}${th('crops', 'price', '單價', 'w3')}${th('crops', 'total', '總價', 'w1')}${th('crops', 'xph', '經驗/時')}${th('crops', 'cph', '幣/時')}<th class="w1"><span class="sr">計時</span></th></tr></thead>
    <tbody>${L.map(x => growRow(x, `<td class="l mob-lv">Lv${x.lv}</td><td class="l nm"><div class="nm-wrap">${A.icon(x)}<div><button type="button" class="lk" aria-expanded="${open.has(x.id)}">${esc(x.name)}</button>${doubt('crop|' + x.name)}<small>${x.alias ? `又名 ${esc(x.alias)}，` : ''}${cyc(x.cyc)}</small></div></div></td><td class="w1">${cyc(x.cyc)}</td><td data-label="澆水間隔">${T.duration(x.s.hold)}</td><td class="w2">${T.duration(x.s.limit)}</td><td class="w2">${x.buy ? n0(x.buy) : '免費'}</td><td class="w2">${n0(x.exp)}</td><td class="w3">${n0(x.price)}</td><td class="w1">${n0(x.total)}</td><td class="xp" data-label="經驗/時">${n1(x.xph)}</td><td class="coin" data-label="幣/時">${n0(x.cph)}</td><td class="w1 mob-act"><button type="button" class="mini" data-use="${esc(x.id)}">計時</button></td>`)).join('')}</tbody></table></div></div>`;
}
function drawAnimals() {
  const L = sorted(ANIMALS, 'animals');
  id('v-animals').innerHTML = `<div class="wrap stack"><h2 class="sec-h">${A.uiIcon('animals', 'ui-ico-hd')}動物</h2><p class="lead">買一次就永久擁有，可以反覆放養。主屋等級和馴養等級都要達到才會解鎖。</p>${bestHtml(ANIMALS, '動物')}
    ${mobSortBar('animals', [['lv', '等級'], ['xph', '經驗/時'], ['cph', '幣/時'], ['cyc', '週期']])}
    <p class="count">${L.length} 種動物。點一列看完整數字，點欄名排序。</p>
    <div class="table-card mob-cards"><table><thead><tr>${th('animals', 'lv', '等級', 'l')}${th('animals', 'tame', '馴養', 'w1')}<th scope="col" class="l"><span>動物</span></th>${th('animals', 'cyc', '生產時間', 'w1')}${th('animals', 'hold', '餵食間隔')}<th scope="col" class="w2"><span>極限收成</span></th>${th('animals', 'buy', '購買價', 'w2')}${th('animals', 'exp', '經驗', 'w2')}${th('animals', 'price', '單價', 'w3')}${th('animals', 'total', '總價', 'w1')}${th('animals', 'xph', '經驗/時')}${th('animals', 'cph', '幣/時')}<th class="w1"><span class="sr">計時</span></th></tr></thead>
    <tbody>${L.map(x => growRow(x, `<td class="l mob-lv">Lv${x.lv}</td><td class="w1">${x.tame}</td><td class="l nm"><div class="nm-wrap">${A.icon(x)}<div><button type="button" class="lk" aria-expanded="${open.has(x.id)}">${esc(x.name)}</button><small>${esc(x.product)}，${cyc(x.cyc)}</small></div></div></td><td class="w1">${cyc(x.cyc)}</td><td data-label="餵食間隔">${T.duration(x.s.hold)}</td><td class="w2">${T.duration(x.s.limit)}</td><td class="w2">${big(x.buy)}</td><td class="w2">${n0(x.exp)}</td><td class="w3">${n0(x.price)}</td><td class="w1">${n0(x.total)}</td><td class="xp" data-label="經驗/時">${n1(x.xph)}</td><td class="coin" data-label="幣/時">${n0(x.cph)}</td><td class="w1 mob-act"><button type="button" class="mini" data-use="${esc(x.id)}">計時</button></td>`)).join('')}</tbody></table></div></div>`;
}
const RARE = { 普通: 0, 稀有: 1, 奇珍: 2, 皇冠: 3 };
function drawFish() {
  const lv = level(), mine = DEPTHS.filter(d => FISH.find(f => f.depth === d).lv <= lv).pop() || DEPTHS[0], d = S.fish.d, bd = +S.bait.d || mine, L = FISH.filter(f => d === 'all' || f.depth === +d);
  let last, B = BAITS.filter(b => b.depth === bd), m = Math.max(...B.map(b => b.xph));
  const chips = (k, on, all) => `<div class="chips" data-chips="${k}">${all ? `<button type="button" data-v="all" aria-pressed="${on === 'all'}">全部</button>` : ''}${DEPTHS.map(x => `<button type="button" data-v="${x}" aria-pressed="${String(on) === String(x)}">${x} 米</button>`).join('')}</div>`;
  id('v-fish').innerHTML = `<div class="wrap stack"><h2 class="sec-h">${A.uiIcon('fish', 'ui-ico-hd')}魚塘的魚</h2><p class="lead">魚塘在主屋 35 等開放。你目前 ${lv} 等，${lv < 35 ? '還沒有解鎖' : `最深可到 ${mine} 米`}。售價單位是萬農場幣，依評級 SS 到 C 遞減。</p>${chips('fish', d, true)}
    <div class="table-card"><table class="fishes"><thead><tr><th class="l" scope="col"><span>魚</span></th>${['SS', 'S', 'A', 'B', 'C'].map(x => `<th scope="col"><span>${x}</span></th>`).join('')}</tr></thead><tbody>${L.map(f => (f.depth !== last ? (last = f.depth, `<tr class="grp"><td colspan="6">${f.depth} 米，主屋 ${f.lv} 等</td></tr>`) : '') + `<tr data-row="${esc(f.id)}"${f.lv > lv ? ' class="locked"' : ''}><td class="l nm"><div class="nm-wrap">${A.icon(f)}<div><b>${esc(f.name)}</b> <span class="rare r${RARE[f.rare]}">${f.rare}</span><small>${f.size}</small></div></div></td>${f.p.map(p => `<td>${p}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <h2 style="margin-top:42px">魚餌</h2><p class="lead">時間越長，每小時經驗越低。自然活餌提高稀有魚機率，商品魚餌同時提高稀有與皇冠魚機率。</p>${chips('bait', bd, false)}
    <div class="table-card"><table><thead><tr><th class="l" scope="col"><span>魚餌</span></th><th scope="col"><span>次數</span></th><th scope="col"><span>購買價</span></th><th scope="col" class="w1"><span>每次經驗</span></th><th scope="col" class="w1"><span>總經驗</span></th><th scope="col"><span>經驗/時</span></th><th><span class="sr">計時</span></th></tr></thead><tbody>${B.map(b => `<tr><td class="l nm"><b>${b.h} 小時</b> ${b.name}${doubt(b.key)}${DOUBT[b.key] ? `<small>${esc(DOUBT[b.key])}</small>` : ''}</td><td>${b.n}</td><td>${n0(b.buy)}</td><td class="w1">${n0(b.exp)}</td><td class="w1">${n0(b.total)}</td><td class="xp">${b.xph === m ? '<b>' : ''}${n0(b.xph)}${b.xph === m ? '</b>' : ''}</td><td><button type="button" class="mini" data-use="${esc(b.id)}">計時</button></td></tr>`).join('')}</tbody></table></div></div>`;
}
function drawHouse() {
  const lv = S.lv ? level() : 1, to = Math.min(MAXLV, Math.max(lv + 1, parseInt(S.goal, 10) || lv + 5));
  const R = HOUSE.filter(h => h.lv > lv && h.lv <= to), sum = k => R.reduce((a, h) => a + h[k], 0), un = R.flatMap(h => unlocks(h.lv));
  id('v-house').innerHTML = `<div class="wrap stack"><h2 class="sec-h">${A.uiIcon('house', 'ui-ico-hd')}主屋升級</h2><div class="upto"><span>從 ${lv} 等升到</span><label class="sr" for="goal">目標等級</label><input id="goal" inputmode="numeric" maxlength="3" value="${to}"><span>等${S.lv ? '' : '。在上方填主屋等級，就會從你的等級開始算'}</span></div>
    <div id="house-sum">${houseSum(R, sum, un)}</div>
    <h2 style="margin-top:42px">每一級的需求</h2><p class="lead">蔬菜攤與畜牧攤價格相同，合計已算兩份。合計由各項相加，62、84、92、105 等與原表寫的合計略有出入。</p>
    <div class="table-card scroll"><table><thead><tr>${['等級', '升級經驗', '升級農場幣', '農田', '農田費用', '馴養', '牧田', '馴養升級條件', '牧田費用', '魚塘', '魚塘費用', '蔬菜攤、畜牧攤各', '水產攤', '售價提升', '本級合計'].map((t, i) => `<th scope="col" class="${i ? (i === 7 ? 'l' : '') : 'l name'}"><span>${t}</span></th>`).join('')}</tr></thead><tbody>${HOUSE.map(h => `<tr${h.lv === level() && S.lv ? ' class="hit"' : ''}><td class="l name">${h.lv}</td>${[h.exp, h.coin].map(v => `<td>${v ? big(v) : ''}</td>`).join('')}<td>${esc(h.land)}</td><td>${h.landCoin ? big(h.landCoin) : ''}</td><td>${esc(h.tame)}</td><td>${esc(h.pen)}</td><td class="l">${esc(h.cond)}</td><td>${h.penCoin ? big(h.penCoin) : ''}</td><td>${esc(h.pond)}</td><td>${h.pondCoin ? big(h.pondCoin) : ''}</td><td>${h.stall ? big(h.stall) : ''}</td><td>${h.sea ? big(h.sea) : ''}</td><td>${esc(h.up === '-' ? '' : h.up)}</td><td class="coin">${h.sum ? big(h.sum) : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
}
const houseSum = (R, sum, un) => R.length ? `<div class="sum"><div><small>需要經驗</small><strong>${big(sum('exp'))}</strong></div><div><small>只升主屋的農場幣</small><strong>${big(sum('coin'))}</strong></div><div><small>田地、魚塘、攤位全升</small><strong>${big(sum('sum'))}</strong></div></div><p style="margin-top:14px"><b>途中解鎖：</b>${un.map(esc).join('、')}</p>` : '<p class="note">已經是收錄的最高等級。</p>';
function unlocks(lv) {
  const h = HOUSE[lv - 1], r = D.restaurant.filter(r => r[0] === lv).map(r => `餐廳 ${r[1]} 等`);
  return [...CROPS.filter(x => x.lv === lv).map(x => x.name), ...ANIMALS.filter(x => x.lv === lv).map(x => `${x.name}（${x.product}）`), ...(h.land ? [/土/.test(h.land) ? h.land : `農田第 ${h.land} 塊`] : []), ...(h.pond ? [`魚塘 ${h.pond}`] : []), ...r];
}
function drawRestaurant() {
  const lv = level(), best = k => Math.max(...DISHES.map(d => d[k] || 0)), m = { exp: best('exp'), rexp: best('rexp'), coin: best('coin') }, v = (x, k) => x[k] == null ? '未提供' : x[k] === m[k] ? `<b>${n0(x[k])}</b>` : n0(x[k]);
  id('v-restaurant').innerHTML = `<div class="wrap stack"><h2 class="sec-h">${A.uiIcon('restaurant', 'ui-ico-hd')}餐廳菜單</h2><p class="lead">國際服數據，順序照原表。高價菜需要更快的廚師，員工速度跟不上時，低價菜的收益可能更高。</p>
    <div class="table-card"><table><thead><tr><th class="l" scope="col"><span>菜名</span></th><th scope="col"><span>備菜/時</span></th><th scope="col"><span>農場經驗</span></th><th scope="col"><span>餐廳經驗</span></th><th scope="col"><span>農場幣</span></th></tr></thead><tbody>${DISHES.map(d => `<tr data-row="${esc(d.id)}"><td class="l nm"><div class="nm-wrap">${A.icon(d)}<b>${esc(d.name)}</b></div></td><td>${d.cost == null ? '未提供' : n0(d.cost)}</td><td class="xp">${v(d, 'exp')}</td><td>${v(d, 'rexp')}</td><td class="coin">${v(d, 'coin')}</td></tr>`).join('')}</tbody></table></div>
    <h2 style="margin-top:42px">餐廳等級</h2><div class="table-card scroll"><table><thead><tr>${['餐廳', '主屋', '升級經驗', '升級農場幣', '獲得農場經驗', '菜單欄', '餐桌', '爐具', '廚師', '服務員', '備註'].map((t, i) => `<th scope="col" class="${i ? (i === 10 ? 'l' : '') : 'l name'}"><span>${t}</span></th>`).join('')}</tr></thead><tbody>${D.restaurant.map(r => `<tr${r[0] > lv ? ' class="locked"' : ''}><td class="l name">${r[1]}</td><td>${r[0]}</td>${r.slice(2, 5).map(x => `<td>${x === 0 ? '' : big(x)}</td>`).join('')}${r.slice(5, 10).map(x => `<td>${x}</td>`).join('')}<td class="l">${esc(r[10])}${DOUBT['restaurant|' + r[1]] ? `${doubt('restaurant|' + r[1])} ${esc(DOUBT['restaurant|' + r[1]])}` : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function drawAquarium() {
  const stage = l => l < 10 ? '幼年期' : l < 20 ? '成長期' : l < 30 ? '成熟期' : '成年期', AQ = D.aquarium; let last;
  id('v-aquarium').innerHTML = `<div class="wrap stack"><h2 class="sec-h">${A.uiIcon('aquarium', 'ui-ico-hd')}水族箱</h2><p class="lead">每小時產出的農場幣。養到 30 級進入成年期後成長趨緩，原作者建議餵到 30 級就夠。空白是原表還沒有的數字。</p>
    <div class="table-card"><table><thead><tr><th class="l" scope="col"><span>等級</span></th>${AQ.map(a => `<th scope="col"><span>${esc(a.name)}</span></th>`).join('')}</tr></thead><tbody><tr><td class="l">解鎖</td>${AQ.map(a => `<td style="white-space:normal">${esc(a.unlock)}</td>`).join('')}</tr>${Array.from({ length: 41 }, (_, i) => { const s = stage(i + 1), g = s !== last ? (last = s, `<tr class="grp"><td colspan="5">${s}</td></tr>`) : ''; return g + `<tr><td class="l">${i + 1}</td>${AQ.map(a => `<td>${a.coin[i] == null ? '' : n0(a.coin[i])}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div></div>`;
}
const TIPS = [
  ['drop', '澆水與餵食', ['水分或飼料用完，作物和動物還是會繼續長；澆水和餵食只是加速，不做也會成熟。', '水分用完前，什麼時候澆都不影響最快收成時間；關鍵是最後一澆剛好成熟。', '水分用完後加速就不再累積，每晚 5 分鐘澆，收成大約晚 1 分鐘。', '水分維持時間已經比成熟時間長，就不必再澆。', '水壺要等一段時間才會再出水，最後一澆前至少隔一次出水時間。', '動物餵飼料的算法和澆水完全相同。']],
  ['crops', '選作物', ['剛開始種玉米、生菜，能常上線就靠短週期衝經驗。', '能種蘑菇之後以 32 小時作物為主；缺農場幣再種 16 小時作物。', '豌豆收益低，前期不推薦。', '週五到週日有活動加成，可以用「指定收成」把收成排到週五。']],
  ['animals', '偷菜與防偷', ['每天可偷 100 次，每塊最多被偷走總量的 40%。', '優先偷 16 小時動物，其次 16 小時作物。偷菜只有農場幣，沒有經驗。', '家裡最多 8 人，進入農場 1 小時內容易被陌生人刷到。', '最怕被偷的作物，用最後一澆直接收成。']],
  ['sparkle', '祈福', ['金色是豐收 2 倍，彩色是大豐收 3 倍；有月卡時是 3 倍和 5 倍。', '同一作物最多祈福 11 次，失敗後或變彩色後就不能再祈福。', '祈福只加數量，不加經驗，優先給售價高的作物。', '祈福成功會把數量補滿，可以先偷菜、祈福、再偷一次。']],
  ['fish', '魚塘', ['主屋 35 等且身上有 1000 萬農場幣才能開啟。', '魚塘不會被偷，1 小時和 6 小時魚餌的每小時收益較高。', '晚上 6 點放 6 小時魚餌，可以剛好接到活動日。', '祈福次數每天 0 點重置，成功後更容易出高評級。']],
  ['house', '餐廳與土地', ['餐廳 30 等開放，離開後仍會營業，食材每天要補。', '餐廳建議 9 等存到能升 11 等、13 等存到能升 15 等再升，避免員工跟不上。', '廚師先看速度，服務員先看服務。', '黑土地提升 50% 產量：農田要 60 級，牧田要馴養 29 級。', '至尊月卡有建築升級 8 折，要先買再升級。']],
];
id('v-tips').innerHTML = `<div class="wrap stack"><h2 class="sec-h">${A.uiIcon('tips', 'ui-ico-hd')}攻略重點</h2><p class="lead">摘自原文，水分用完後的規則依遊戲實際情況更正；完整內容請看頁尾的巴哈姆特連結。</p><div class="tips">${TIPS.map(([ico, t, L]) => `<section><h3>${A.uiIcon(ico, 'ui-ico-hd')}${t}</h3><ul>${L.map(x => `<li>${x}</li>`).join('')}</ul></section>`).join('')}</div></div>`;

// ---------- 分頁、搜尋、共用操作 ----------
const VIEWS = { timer: ['澆水計時', () => { drawPlanner(); drawPlots(); }], crops: ['農作物', drawCrops], animals: ['動物', drawAnimals], fish: ['魚塘', drawFish], house: ['主屋', drawHouse], restaurant: ['餐廳', drawRestaurant], aquarium: ['水族箱', drawAquarium], tips: ['攻略', () => {}] };
id('tabs').innerHTML = Object.entries(VIEWS).map(([k, [t]]) => `<a href="#${k}">${A.uiIcon(k, 'ui-ico-tab')}<span>${t}</span></a>`).join('');
let view = 'timer';
function show(k, jump) {
  view = VIEWS[k] ? k : 'timer';
  for (const v in VIEWS) { id('v-' + v).hidden = v !== view; const a = document.querySelector(`.tabs a[href="#${v}"]`); v === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (v === view) { const box = id('tabs'); box.scrollLeft = Math.max(0, a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2); } }
  VIEWS[view][1](); badge();
  if (jump && $('.tabs').getBoundingClientRect().top <= 0) scrollTo(0, $('.scene').offsetHeight);
}
addEventListener('hashchange', () => { if (location.hash.slice(1) !== view) show(location.hash.slice(1), true); });
const go = k => { if (location.hash.slice(1) === k) show(k); else { view = ''; location.hash = k; show(k); } };
function reveal(xid) {
  const k = { c: 'crops', a: 'animals', f: 'fish', d: 'restaurant' }[xid[0]];
  if (k === 'crops') Object.assign(S.crops, { c: 'all', open: false }); if (k === 'fish') S.fish.d = 'all'; if (k === 'crops' || k === 'animals') { open.clear(); open.add(xid); }
  go(k); const r = [...document.querySelectorAll(`#v-${k} [data-row]`)].find(r => r.dataset.row === xid);
  if (r) { document.querySelectorAll('tr.hit').forEach(x => x.classList.remove('hit')); r.classList.add('hit'); r.scrollIntoView({ block: 'center' }); }
}
function use(xid) { const x = byId[xid]; Object.assign(S.plan, { kind: x.kind, item: xid, mode: 'new' }); save(); go('timer'); id('planner').scrollIntoView({ block: 'start' }); id('start').focus({ preventScroll: true }); }
$('main').addEventListener('click', e => {
  const u = e.target.closest('[data-use]'); if (u) return use(u.dataset.use);
  const g = e.target.closest('[data-goto]'); if (g) return reveal(g.dataset.goto);
  const s = e.target.closest('[data-sort]'); if (s) { const o = S[view], k = s.dataset.sort; o.dir = o.sort === k ? -o.dir : /lv|cyc|hold|tame/.test(k) ? 1 : -1; o.sort = k; save(); VIEWS[view][1](); document.querySelector(`#v-${view} [data-sort="${k}"]`)?.focus(); return; }
  const c = e.target.closest('[data-chips] button'); if (c) { const k = c.parentNode.dataset.chips; S[k][k === 'crops' ? 'c' : 'd'] = c.dataset.v; save(); VIEWS[view][1](); document.querySelector(`[data-chips="${k}"] [data-v="${c.dataset.v}"]`)?.focus({ preventScroll: true }); return; }
  const r = e.target.closest('tr.it'); if (r) { const k = r.dataset.row, b = !!e.target.closest('.lk'); open.has(k) ? open.delete(k) : open.add(k); VIEWS[view][1](); if (b) [...document.querySelectorAll(`#v-${view} tr.it`)].find(x => x.dataset.row === k)?.querySelector('.lk')?.focus({ preventScroll: true }); }
});
$('main').addEventListener('change', e => { if (e.target.id === 'only') { S.crops.open = e.target.checked; save(); drawCrops(); id('only').focus(); } });
$('main').addEventListener('input', e => { if (e.target.id !== 'goal') return; S.goal = e.target.value; save(); const lv = S.lv ? level() : 1, to = parseInt(S.goal, 10) || 0, R = HOUSE.filter(h => h.lv > lv && h.lv <= to);
  id('house-sum').innerHTML = R.length ? houseSum(R, k => R.reduce((a, h) => a + h[k], 0), R.flatMap(h => unlocks(h.lv))) : `<p class="note">請填 ${Math.min(MAXLV, lv + 1)} 到 ${MAXLV} 之間的等級。</p>`; });
const setLv = v => { S.lv = v === '' ? '' : String(Math.min(MAXLV, Math.max(1, parseInt(v, 10) || 1))); S.bait.d = ''; if (!S.timers.length || !byId[S.plan.item] || byId[S.plan.item].lv > level()) S.plan.item = ''; save(); VIEWS[view][1](); };
id('lv').addEventListener('input', e => { const v = e.target.value.replace(/\D/g, ''); setLv(v); e.target.value = S.lv; });
id('lv-').addEventListener('click', () => { setLv(level() - 1); id('lv').value = S.lv; });
id('lv+').addEventListener('click', () => { setLv(S.lv ? level() + 1 : 1); id('lv').value = S.lv; });

const q = id('q'), hits = id('hits'); let sel = -1;
const norm = s => s.normalize('NFKC').toLowerCase().replace(/\s/g, '');
function search() {
  const v = norm(q.value); sel = -1; if (!v) { hits.hidden = true; q.setAttribute('aria-expanded', false); return; }
  const R = [], lv = /^(?:lv|等級)?(\d+)(?:等|級)?$/.exec(v), n = lv && +lv[1];
  const add = (x, tag, sub, rank) => R.push([rank, `<button type="button" role="option" aria-selected="false" data-hit="${esc(x.id)}">${A.icon(x)}<span class="tag">${tag}</span><b>${esc(x.name)}${x.product ? `／${esc(x.product)}` : ''}</b><small>${sub}</small></button>`]);
  const rank = (...s) => { let b = 9; for (const t of s) if (t) { const k = norm(t); b = Math.min(b, k === v ? 0 : k.startsWith(v) ? 1 : k.includes(v) ? 2 : 9); } return b; };
  for (const x of CROPS) { const r = n ? (x.lv === n ? 1 : 9) : rank(x.name, x.alias); if (r < 9) add(x, `作物 Lv${x.lv}`, `${x.alias ? `又名 ${esc(x.alias)}，` : ''}${cyc(x.cyc)}，每 ${T.duration(x.s.hold)}澆一次水，總價 ${n0(x.total)}，經驗 ${n0(x.exp)}`, r); }
  for (const x of ANIMALS) { const r = n ? (x.lv === n ? 1 : 9) : rank(x.name, x.product, x.alias); if (r < 9) add(x, `動物 Lv${x.lv}`, `${cyc(x.cyc)}，每 ${T.duration(x.s.hold)}餵一次，總價 ${n0(x.total)}，經驗 ${n0(x.exp)}`, r); }
  for (const x of FISH) { const r = n ? (x.lv === n ? 2 : 9) : rank(x.name); if (r < 9) add(x, `魚 ${x.depth} 米`, `${x.rare}${x.size}，SS ${x.p[0]} 萬，C ${x.p[4]} 萬`, r); }
  if (!n) for (const x of DISHES) { const r = rank(x.name); if (r < 9) add(x, '菜單', x.coin == null ? '原表尚無數字' : `農場幣 ${n0(x.coin)}，農場經驗 ${x.exp}`, r); }
  R.sort((a, b) => a[0] - b[0]);
  const head = n && n <= MAXLV ? `<div class="none">主屋 ${n} 等解鎖：${unlocks(n).map(esc).join('、') || '沒有新內容'}</div>` : '';
  hits.innerHTML = head + R.slice(0, 30).map(r => r[1]).join('') || `<div class="none">找不到「${esc(q.value)}」，換個名稱或輸入等級試試。</div>`;
  hits.hidden = false; q.setAttribute('aria-expanded', true); hits.scrollTop = 0;
}
const shut = () => { hits.hidden = true; q.setAttribute('aria-expanded', false); };
q.addEventListener('input', search); q.addEventListener('focus', search);
q.addEventListener('keydown', e => { const B = [...hits.querySelectorAll('button')]; if (e.key === 'Escape') return shut(); if (e.key === 'Enter') { e.preventDefault(); if (B.length) { shut(); reveal(B[Math.max(0, sel)].dataset.hit); } return; }
  if (!/^Arrow(Up|Down)$/.test(e.key) || !B.length) return; e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + B.length) % B.length; B.forEach((b, i) => b.setAttribute('aria-selected', i === sel)); B[sel].scrollIntoView({ block: 'nearest' }); });
hits.addEventListener('click', e => { const b = e.target.closest('[data-hit]'); if (b) { shut(); reveal(b.dataset.hit); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.find')) shut(); });

addEventListener('storage', e => { if (e.key === KEY && !editing) { S = merge(load()); applySky(); if (view === 'timer') drawPlots(); badge(); } });
addEventListener('visibilitychange', () => { if (!document.hidden) { applySky(); tick(); if (view === 'timer') drawPreview(); } });
function start(d) { S = merge(d && d.S ? d.S : load()); id('lv').value = S.lv; applySky(); alarmBtn(); show(location.hash.slice(1) || 'timer'); tick(); setInterval(tick, 1000); }
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ S }));
if (hot && hot.ready) hot.ready(d => start(d)); else start();
}
