(function () {
  var d = MAMORIYA_REVIEWS;
  if (!d.score || !d.list.length) return;
  var all = function (s, f) { document.querySelectorAll(s).forEach(f); };
  var add = function (p, tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; p.appendChild(e); return e; };
  all("[data-g]", function (e) { e.dataset.displayReady = "true"; });
  all("[data-score]", function (e) { e.textContent = d.score; });
  all("[data-star]", function (e) { e.style.setProperty("--s", parseFloat(d.score)); });
  all("[data-meta]", function (e) { e.textContent = "Googleクチコミ " + d.count + "件（" + d.date + "時点・5点満点）"; });
  all("[data-link]", function (e) { if (d.url) e.href = d.url; else e.hidden = true; });
  all("[data-list]", function (ul) {
    d.list.forEach(function (r) { var li = add(ul, "li"); add(li, "span", "", "st").style.setProperty("--s", r.star); add(li, "h3", r.title); add(li, "p", r.text); add(li, "footer", r.who); });
  });
  document.dispatchEvent(new Event("mamoriya:content-ready"));
})();
