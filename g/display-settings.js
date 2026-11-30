// true = ON (表示), false = OFF (非表示)。変更後は再公開してください。
const G_DISPLAY_SETTINGS = Object.freeze({
  reviewBanner: false,
  reviewRatings: false,
  reviewGoogleLogo: false,
  reviewSource: false,
});
document.documentElement.dataset.reviewBanner = G_DISPLAY_SETTINGS.reviewBanner ? 'on' : 'off';
document.documentElement.dataset.reviewRatings = G_DISPLAY_SETTINGS.reviewRatings ? 'on' : 'off';
document.documentElement.dataset.reviewGoogleLogo = G_DISPLAY_SETTINGS.reviewGoogleLogo ? 'on' : 'off';
document.documentElement.dataset.reviewSource = G_DISPLAY_SETTINGS.reviewSource ? 'on' : 'off';
// Hide the rating from image descriptions too, while preserving its original value for restoration.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.mk-voice__card').forEach(card => {
    const mask = document.createElement('span');
    mask.className = 'g-review-source-mask';
    mask.setAttribute('aria-hidden', 'true');
    card.append(mask);
  });
  if (G_DISPLAY_SETTINGS.reviewRatings) return;
  document.querySelectorAll('.mk-voice__img').forEach(image => {
    image.dataset.originalAlt = image.alt;
    image.alt = image.alt.replace(/(?:と|し|して)?Google口コミで5\.0評価/g, '');
  });
});
