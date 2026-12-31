// 公開の前に必ず回す：本名・メールアドレス・電話番号が1つでもあれば止める。node scripts/check_private.mjs [フォルダ]
import { readdirSync, readFileSync, statSync } from 'node:fs';
const root = process.argv[2] ?? '.', walk = (d) => readdirSync(d).flatMap((x) => { const p = `${d}/${x}`; return /^(\.git|\.wrangler|node_modules|scripts)$/.test(x) ? [] : statSync(p).isDirectory() ? walk(p) : /\.(html|txt|xml|js|json|css|md)$/.test(x) ? [p] : []; });
const RULES = [['メールアドレス', /[\w.+-]+@(?!example\.com|email\.com)[\w-]+\.[a-z]{2,}/i], ['メールの送り先', /mailto:|formsubmit/i], ['本名', /takasugi|高杉|髙杉/i], ['電話番号', /\b0\d{1,3}-\d{2,4}-\d{4}\b/], ['住所', /〒\s?\d{3}/]];
const bad = walk(root).flatMap((p) => { const s = readFileSync(p, 'utf8'); return RULES.filter(([, r]) => r.test(s)).map(([n]) => `${p}：${n}`); }); // 中身は表示しない
console.log(bad.length ? bad.join('\n') : 'OK 個人の情報は無し'); process.exit(bad.length ? 1 : 0);
