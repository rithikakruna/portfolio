(function () {
  var L = window.PORTFOLIO_LINKS || {};
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var k = a.dataset.link, url = k.indexOf("repo:") === 0 ? (L.repos || {})[k.slice(5)] : L[k];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    a.hidden = !url;
  });
  var nav = document.getElementById("nav"), btn = document.getElementById("menu");
  if (btn) {
    btn.addEventListener("click", function () {
      var o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o); document.body.classList.toggle("navopen", o);
    });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") { nav.classList.remove("open"); document.body.classList.remove("navopen"); btn.setAttribute("aria-expanded", false); } });
  }
  var io = "IntersectionObserver" in window && new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12 });
  document.querySelectorAll(".rv").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });
  var links = document.querySelectorAll("nav a[href^='#']");
  if (links.length && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); }); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) so.observe(s); });
  }
})();
