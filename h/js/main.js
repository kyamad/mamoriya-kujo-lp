// 2問ガイド：動物 → 住まい → 電話で伝える文を表示
const steps = [...document.querySelectorAll('.qs')];
const show = (n) => steps.forEach((el) => { el.hidden = el.dataset.s !== String(n); });
let animal = '';

document.querySelectorAll('[data-a]').forEach((btn) => {
  btn.addEventListener('click', () => { animal = btn.dataset.a; show(2); });
});

document.querySelectorAll('[data-h]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const request = animal === 'わからない'
      ? '動物はわかりませんが、調査をお願いします。'
      : `${animal}のことで調査をお願いします。`;
    document.querySelector('.out').textContent = `「${btn.dataset.h}に住んでいます。${request}」`;
    show(3);
  });
});

document.querySelectorAll('.bk0').forEach((btn) => btn.addEventListener('click', () => show(1)));
