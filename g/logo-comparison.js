// URL-scoped logo previews; the default G page retains its existing logo.
(() => {
  const variant = new URLSearchParams(location.search).get('logo');
  if (!['1-a', '7-b'].includes(variant)) return;
  const logo = document.querySelector('.hg-fv__logo');
  if (!logo) return;
  const frame = document.createElement('span');
  frame.className = `logo-candidate logo-candidate--${variant}`;
  const image = new Image();
  image.src = 'assets/logo-comparison/candidates.png';
  image.alt = `迅速対応まもりや駆除（ロゴ${variant.toUpperCase()}）`;
  image.width = 1898;
  image.height = 1456;
  frame.append(image);
  logo.replaceChildren(frame);
  document.title = `ロゴ${variant.toUpperCase()}｜まもりや駆除 G案`;
})();
