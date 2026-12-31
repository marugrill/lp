import assert from 'node:assert/strict'; import test from 'node:test';
import { all, add, ics, on } from '../assets/gomi.js';
import { trashOn } from '/Users/mt/kefugoto/lib/today/trash.ts';
const K = [{ name: '燃えるゴミ', days: [1, 4] }, { name: '燃えないゴミ', days: [4], weeks: [2, 4] }, { name: '資源', days: [3], every2: '2027-01-06' }];
test('アプリと同じ答え（2年分）', () => { for (let d = '2027-01-01', i = 0; i < 730; i++, d = add(d, 1)) assert.deepEqual(all(K, d).map((k) => k.name), trashOn(K.map((k) => ({ id: k.name, label: k.name, days: k.days, weeks: k.weeks, every2From: k.every2 })), d).map((r) => r.label), d); });
test('第2・第4木曜', () => { assert.deepEqual(['2027-04-01', '2027-04-08', '2027-04-15', '2027-04-22', '2027-04-29'].map((d) => on(K[1], d)), [false, true, false, true, false]); });
test('休みの日は外れる', () => { assert.equal(on(K[0], '2027-01-04', ['2027-01-04']), false); const x = ics(K, '2026-12-28', ['2026-12-31', '2027-01-01']); assert.match(x, /EXDATE;VALUE=DATE:20261231/); assert.ok(!x.includes('20270101')); });
test('カレンダーの形', () => { const x = ics(K, '2027-01-01', [], 'eve', new Date('2027-01-01T00:00:00Z')); assert.match(x, /RRULE:FREQ=MONTHLY;BYDAY=2TH,4TH\r\n/); assert.match(x, /DTSTART;VALUE=DATE:20270114/); assert.match(x, /INTERVAL=2;WKST=SU;BYDAY=WE/); assert.match(x, /TRIGGER:-PT4H/); for (const l of x.split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75); assert.equal((x.match(/BEGIN:VEVENT/g) ?? []).length, 3); });
test('曜日を選んでいない種類は入れない', () => assert.ok(!ics([{ name: 'x', days: [] }], '2027-01-01').includes('VEVENT')));
