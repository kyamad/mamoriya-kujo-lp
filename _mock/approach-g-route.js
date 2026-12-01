/* Route standalone designs independently from the A–F application. */
(function () {
  var query = new URLSearchParams(location.search);
  var approach = (query.get('approach') || '').toLowerCase();
  if (!['g', 'h', 'i', 'j'].includes(approach)) return;
  var destination = new URL(approach + '/', location.href);
  destination.hash = location.hash;
  location.replace(destination.href);
})();
