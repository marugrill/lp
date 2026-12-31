import { add, all, dow, ics, num } from './gomi.js';
const $ = (id) => document.getElementById(id), W = ['日', '月', '火', '水', '木', '金', '土'], KEY = 'gomi', el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const n = new Date(), today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
const PATTERN = [['', '毎週'], ['1,3', '第1・第3'], ['2,4', '第2・第4'], ['1', '第1'], ['2', '第2'], ['3', '第3'], ['4', '第4'], ['5', '第5'], ['every2', '隔週']];
let s = { kinds: [{ name: '燃えるゴミ', days: [], how: '' }, { name: '燃えないゴミ', days: [], how: '2,4' }, { name: '資源ゴミ', days: [], how: '' }], off: [] };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.kinds?.length) s = o; } catch {}
const rules = () => s.kinds.filter((k) => k.days.length && (k.how !== 'every2' || k.from)).map((k) => ({ name: k.name.trim() || 'ゴミの日', days: k.days, ...(k.how === 'every2' ? { every2: k.from } : k.how ? { weeks: k.how.split(',').map(Number) } : {}) }));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} $('msg').textContent = ''; months(); };
function form() {
  $('kinds').replaceChildren(...s.kinds.map((k, i) => {
    const b = el(`<div class="kind"><input type="text" maxlength="20" aria-label="ゴミの種類"><div class="days">${W.map((w, d) => `<label class="${d === 0 ? 'sun' : d === 6 ? 'sat' : ''}">${w}<input type="checkbox" value="${d}" aria-label="${w}曜日"></label>`).join('')}</div><div class="row"><select aria-label="集める週">${PATTERN.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select><label class="from"><span class="note">次に集める日</span><input type="date"></label></div><button class="line" type="button">この種類を消す</button></div>`);
    const name = b.querySelector('input[type=text]'), how = b.querySelector('select'), from = b.querySelector('input[type=date]'), show = () => { b.querySelector('.from').hidden = k.how !== 'every2'; };
    name.value = k.name; name.oninput = () => { k.name = name.value; save(); }; how.value = k.how; how.onchange = () => { k.how = how.value; show(); save(); }; from.value = k.from ?? ''; from.onchange = () => { k.from = from.value; if (from.value && !k.days.includes(dow(from.value))) { k.days = [dow(from.value)]; form(); } save(); }; show();
    b.querySelectorAll('.days input').forEach((c) => { c.checked = k.days.includes(+c.value); c.onchange = () => { k.days = [...b.querySelectorAll('.days input:checked')].map((x) => +x.value); save(); }; });
    b.querySelector('.line').onclick = () => { s.kinds.splice(i, 1); form(); save(); }; return b;
  }));
  $('offs').replaceChildren(...s.off.map((d, i) => { const b = el('<div style="display:flex;gap:16px;margin-bottom:8px"><input type="date" aria-label="休みの日" style="max-width:220px"><button class="line" type="button">消す</button></div>'); const x = b.firstChild; x.value = d; x.onchange = () => { s.off[i] = x.value; save(); }; b.lastChild.onclick = () => { s.off.splice(i, 1); form(); save(); }; return b; }));
}
function months() {
  const r = rules(); if (!r.length) { $('months').replaceChildren(el('<p class="noprint">曜日を選ぶと、ここに1年分のカレンダーが出ます。</p>')); return; }
  const [y, m] = today.split('-').map(Number);
  $('months').replaceChildren(...Array.from({ length: 12 }, (_, i) => {
    const Y = y + Math.floor((m - 1 + i) / 12), M = (m - 1 + i) % 12 + 1, first = `${Y}-${String(M).padStart(2, '0')}-01`, len = num(M === 12 ? `${Y + 1}-01-01` : `${Y}-${String(M + 1).padStart(2, '0')}-01`) - num(first), t = el(`<table><caption>${Y}年${M}月</caption><thead><tr>${W.map((w, d) => `<th scope="col" class="${d === 0 ? 'sun' : d === 6 ? 'sat' : ''}">${w}</th>`).join('')}</tr></thead><tbody></tbody></table>`);
    for (let c = -dow(first); c < len;) { const tr = document.createElement('tr'); for (let d = 0; d < 7; d++, c++) { const td = document.createElement('td'); if (c >= 0 && c < len) { const day = add(first, c), b = document.createElement('b'); b.textContent = c + 1; b.className = d === 0 ? 'sun' : d === 6 ? 'sat' : ''; td.append(b); for (const k of all(r, day, s.off)) { const x = document.createElement('div'); x.textContent = k.name.replace(/(ゴミ|ごみ)$/, '') || k.name; td.append(x); } if (s.off.includes(day)) td.append('休み'); } tr.append(td); } t.tBodies[0].append(tr); }
    return t;
  }));
}
$('more').onclick = () => { s.kinds.push({ name: '', days: [], how: '' }); form(); save(); $('kinds').lastChild.querySelector('input').focus(); };
$('offadd').onclick = () => { s.off.push(''); form(); $('offs').lastChild.firstChild.focus(); };
$('print').onclick = () => { if (!rules().length) $('msg').textContent = '先に曜日を選んでください'; else window.print(); };
$('ics').onclick = () => { const r = rules(); if (!r.length) { $('msg').textContent = '先に曜日を選んでください'; return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(r, today, s.off.filter(Boolean), $('alarm').value)], { type: 'text/calendar' })); a.download = 'gomi.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); $('msg').textContent = 'ファイルを作りました'; };
form(); months();
