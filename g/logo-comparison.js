// 7-B is the standard logo; 1-A remains available for comparison.
(() => {
  const variant = new URLSearchParams(location.search).get('logo') || '7-b';
  if (!['1-a', '7-b'].includes(variant)) return;
  const logo = document.querySelector('.mk-fv__logo');
  if (!logo) return;
  const frame = document.createElement('span');
  frame.className = `logo-candidate logo-candidate--${variant}`;
  const image = new Image();
  image.src = variant === '7-b' ? 'assets/logo-comparison/logo-7b-transparent.png' : 'assets/logo-comparison/candidates.png';
  image.alt = `迅速対応まもりや駆除（ロゴ${variant.toUpperCase()}）`;
  image.width = variant === '7-b' ? 2022 : 1898;
  image.height = variant === '7-b' ? 778 : 1456;
  frame.append(image);
  logo.replaceChildren(frame);
  document.title = `ロゴ${variant.toUpperCase()}｜まもりや駆除 G案`;
})();
