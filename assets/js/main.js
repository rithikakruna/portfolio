(function () {
  var L = window.PORTFOLIO_LINKS || {};
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var k = a.dataset.link, url = k.indexOf("repo:") === 0 ? (L.repos || {})[k.slice(5)] : L[k];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    a.hidden = !url;
  });
  var nav = document.getElementById("nav"), btn = document.getElementById("menu");
  if (btn) {
    var setOpen = function (o) { nav.classList.toggle("open", o); document.body.classList.toggle("navopen", o); btn.setAttribute("aria-expanded", o); btn.textContent = o ? "Close" : "Menu"; };
    btn.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 900) setOpen(false); });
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
  // progress bar and back-to-top
  var bar = document.querySelector(".progress i"), top = document.getElementById("totop"), tick = false;
  function onScroll() {
    tick = false;
    var h = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    if (bar) bar.style.width = (h > 0 ? Math.min(100, y / h * 100) : 0) + "%";
    if (top) top.hidden = y < 700;
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (top) top.addEventListener("click", function () { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); });
  // copy email
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.dataset.copy, out = document.getElementById("copied");
      function done(ok) { if (out) out.textContent = ok ? "Email address copied: " + t : "Copy failed. Please select the address above."; }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); return; }
      } catch (e) {}
      try { var ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); var ok = document.execCommand("copy"); document.body.removeChild(ta); done(ok); } catch (e) { done(false); }
    });
  });
  // hero text leans toward the cursor
  var hin = document.querySelector(".hin");
  if (hin && !matchMedia("(prefers-reduced-motion:reduce)").matches && matchMedia("(hover:hover)").matches) {
    addEventListener("pointermove", function (e) { if (scrollY > innerHeight) return; hin.style.transform = "perspective(1100px) rotateY(" + ((e.clientX / innerWidth - .5) * 5).toFixed(2) + "deg) rotateX(" + ((.5 - e.clientY / innerHeight) * 3).toFixed(2) + "deg)"; }, { passive: true });
  }
  // cursor spotlight on glass cards
  document.querySelectorAll(".fact,.role,.lg,.cert,.cta2,.lab-info").forEach(function (c) {
    c.classList.add("spot");
    c.addEventListener("pointermove", function (e) { var b = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - b.left + "px"); c.style.setProperty("--my", e.clientY - b.top + "px"); });
  });
  // 3D tilt on project cards (skipped for reduced motion and touch)
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches && matchMedia("(hover:hover)").matches) {
    document.querySelectorAll(".card,.frame").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 8).toFixed(2) + "deg) rotateX(" + (-y * 8).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
  }
})();
