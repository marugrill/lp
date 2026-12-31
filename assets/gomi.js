// ゴミの日カレンダーの計算。アプリの lib/today/trash.ts と同じ決まり：第2木曜＝その月の2回目の木曜
export const num = (d) => { const [y, m, k] = d.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, k) / 86400000); };
export const dow = (d) => (num(d) + 4) % 7;
export const add = (d, n) => new Date((num(d) + n) * 86400000).toISOString().slice(0, 10);
const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
// 種類 = { name, days:[0-6], weeks:[1-5]（空＝毎週）, every2:'その日のある週から1週おき' }
export function on(k, date, off = []) {
  if (off.includes(date) || !k.days.includes(dow(date))) return false;
  if (k.every2) { const s = (d) => num(d) - dow(d), w = (s(date) - s(k.every2)) / 7; return w >= 0 && w % 2 === 0; }
  return !k.weeks?.length || k.weeks.includes(Math.ceil(Number(date.slice(8)) / 7));
}
export const all = (kinds, date, off) => kinds.filter((k) => on(k, date, off));
const esc = (s) => s.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, ' ');
// 1行は75バイトまで（RFC 5545）。日本語の途中で切らない
const fold = (l) => { let out = '', n = 0; for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
export function ics(kinds, from, off = [], alarm = 'eve', stamp = new Date()) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KEFUGOTO//gomi//JA', 'CALSCALE:GREGORIAN'], until = add(from, 365), t = stamp.toISOString().replace(/[-:]|\.\d+/g, '');
  kinds.forEach((k, i) => {
    let first = from; while (first < until && !on(k, first)) first = add(first, 1); if (first >= until) return;
    const days = [...k.days].sort(), rule = k.every2 ? `FREQ=WEEKLY;INTERVAL=2;WKST=SU;BYDAY=${days.map((d) => BY[d])}` : k.weeks?.length ? `FREQ=MONTHLY;BYDAY=${k.weeks.flatMap((w) => days.map((d) => w + BY[d]))}` : `FREQ=WEEKLY;BYDAY=${days.map((d) => BY[d])}`;
    const d8 = (d) => d.replaceAll('-', ''), ex = off.filter((d) => d >= first && on(k, d));
    L.push('BEGIN:VEVENT', `UID:${t}-${i}@kefugoto`, `DTSTAMP:${t}`, `DTSTART;VALUE=DATE:${d8(first)}`, `DTEND;VALUE=DATE:${d8(add(first, 1))}`, `RRULE:${rule}`, ...(ex.length ? [`EXDATE;VALUE=DATE:${ex.map(d8)}`] : []), `SUMMARY:${esc(k.name)}`, 'TRANSP:TRANSPARENT');
    if (alarm) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(k.name)}`, `TRIGGER:${alarm === 'eve' ? '-PT4H' : 'PT7H'}`, 'END:VALARM');
    L.push('END:VEVENT');
  });
  return [...L, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
