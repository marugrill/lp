// アクセス解析（Google アナリティクス 4・無料。ミセワンの ga.js と同じ形）。動くのは公式サイト（kefugoto.marugrill.com）だけ。アプリでは動かさない
//   名前・メール・お問い合わせの中身は送らない。広告の個人向けの出し分けにも使わない
//   成果（キーイベント）：app_store_click＝App Store へ／google_play_click＝Google Play へ／contact_request＝お問い合わせが送れた時
//   button で、どこのボタンか分かる：header＝上の帯／hero＝最初の画面／end＝いちばん下／footer／body＝記事の中
(() => {
  const id = document.currentScript?.dataset.id ?? ''; if (!/^G-[A-Z0-9]{6,}$/.test(id) || location.hostname !== 'kefugoto.marugrill.com') return;
  const dl = (window.dataLayer = window.dataLayer || []); function gtag() { dl.push(arguments); }
  gtag('js', new Date()); gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`; document.head.append(s);
  const where = (a) => (a.closest('header') ? 'header' : a.closest('.top') ? 'hero' : a.closest('.last') ? 'end' : a.closest('footer') ? 'footer' : 'body');
  document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (!a) return; const n = /^https:\/\/apps\.apple\.com\//.test(a.href) ? 'app_store_click' : /^https:\/\/play\.google\.com\/store\//.test(a.href) ? 'google_play_click' : ''; if (n) gtag('event', n, { button: where(a) }); });
  // お問い合わせは、送れた後の「送信完了」で1回だけ数える（読み直しや、直接開いた時は数えない）
  try { if (/^\/thanks/.test(location.pathname) && sessionStorage.getItem('sent')) { sessionStorage.removeItem('sent'); gtag('event', 'contact_request'); } } catch {}
})();
