// 2問ガイド：動物と住まいを選ぶと、電話で伝える文を表示（ページ内に2か所）
document.querySelectorAll('.q').forEach((box) => {
  const pick = { a: '', h: '' };
  const out = box.querySelector('.out');
  const set = (key) => box.querySelectorAll(`[data-${key}]`).forEach((btn) => btn.addEventListener('click', () => {
    box.querySelectorAll(`[data-${key}]`).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    pick[key] = btn.dataset[key];
    if (!pick.a || !pick.h) return;
    document.getElementById(box.id + '-offer-status').hidden = true;
    const request = pick.a === 'わからない' ? '動物はわかりませんが、調査をお願いします。' : `${pick.a}のことで調査をお願いします。`;
    out.querySelector('small').hidden = true;
    out.querySelector('span').textContent = `「${pick.h}に住んでいます。${request}」`;
    out.classList.add('ok');
  }));
  set('a');
  set('h');
});
// 特別オファーのポップアップ
(() => {
  const box = document.getElementById('offerBox');
  if (!box) return;
  document.querySelectorAll('[data-offer]').forEach((button) => button.addEventListener('click', () => {
    const guide = document.getElementById(button.dataset.guide);
    const animal = guide.querySelector('[data-a][aria-pressed="true"]');
    const home = guide.querySelector('[data-h][aria-pressed="true"]');
    const status = document.getElementById(guide.id + '-offer-status');
    if (!animal || !home) {
      status.hidden = false;
      const target = guide.querySelector(animal ? '[data-h]' : '[data-a]');
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      target.focus({ preventScroll: true });
      return;
    }
    status.hidden = true;
    box.showModal();
  }));
  box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => box.close()));
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
})();
// お客様の声：最初は一部だけ表示し、ボタンで残りを開く
(() => {
  const list = document.getElementById('voiceList');
  const btn = document.querySelector('.vm');
  if (!list || !btn) return;
  list.classList.add('few');
  btn.hidden = false;
  btn.addEventListener('click', () => {
    const open = list.classList.toggle('few') === false;
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('span').textContent = open ? '閉じる' : 'ほかのお客様の声を見る';
    if (!open) list.scrollIntoView({ block: 'start' });
  });
})();
