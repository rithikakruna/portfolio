/* Original procedural 3D models, one per project. Conceptual illustrations built from the project descriptions, not output of the apps. */
(function () {
  if (!window.THREE) return;
  var T = THREE, RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var C = { teal: 0x0F766E, mint: 0x14B8A6, cyan: 0x0E7490, ink: 0x16212B, coral: 0xE8743B, sand: 0xD9D2C3, white: 0xffffff };
  function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .38, metalness: .12 }, o || {})); }
  function box(w, h, d, m) { return new T.Mesh(new T.BoxGeometry(w, h, d), m); }
  function ball(r, m) { return new T.Mesh(new T.SphereGeometry(r, 24, 16), m); }
  function line(a, b, c, op) {
    var g = new T.BufferGeometry().setFromPoints([a, b]);
    return new T.Line(g, new T.LineBasicMaterial({ color: c, transparent: true, opacity: op == null ? .55 : op }));
  }
  function label(txt, col) {
    var cv = document.createElement("canvas"); cv.width = Math.max(256, txt.length * 17 + 24); cv.height = 64;
    var x = cv.getContext("2d"); x.font = "700 28px 'Plus Jakarta Sans',Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = col || "#16212B"; x.fillText(txt, cv.width / 2, 34);
    var s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthTest: false }));
    s.scale.set(2.4 * cv.width / 256, .6, 1); s.renderOrder = 5; return s;
  }
  function chip(txt, col, k) {
    var cv = document.createElement("canvas"); cv.width = Math.max(256, txt.length * 26 + 70); cv.height = 96;
    var x = cv.getContext("2d"), w = cv.width, r = 44; x.beginPath(); x.moveTo(r, 6); x.arcTo(w - 6, 6, w - 6, 90, r); x.arcTo(w - 6, 90, 6, 90, r); x.arcTo(6, 90, 6, 6, r); x.arcTo(6, 6, w - 6, 6, r); x.closePath();
    x.fillStyle = "rgba(255,255,255,.94)"; x.fill(); x.lineWidth = 6; x.strokeStyle = col; x.stroke();
    x.font = "700 38px 'Plus Jakarta Sans',Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#16212B"; x.fillText(txt, w / 2, 51);
    var s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), transparent: true })); k = k || .62; s.scale.set(cv.width / 96 * k, k, 1); return s;
  }
  var MODELS = {};

  // Merkle tree: click a data block to simulate tampering; the path to the root turns coral (FAIL).
  MODELS.merkle = function (g, ctx) {
    var leaves = [], lv = [[], [], []], root, edges = [], bad = -1, pick = [];
    var ys = [-1.9, -.65, .6, 1.85], i, j;
    for (i = 0; i < 8; i++) { var b = box(.78, .52, .78, mat(C.teal)); b.position.set(i - 3.5, ys[0], 0); b.userData.i = i; g.add(b); leaves.push(b); pick.push(b); }
    [4, 2].forEach(function (n, k) { for (j = 0; j < n; j++) { var s = ball(.28, mat(C.mint)); s.position.set(((j + .5) * 8 / n) - 4, ys[k + 1], 0); g.add(s); lv[k].push(s); } });
    root = new T.Mesh(new T.OctahedronGeometry(.5), mat(C.cyan)); root.position.set(0, ys[3], 0); g.add(root);
    var tiers = [leaves, lv[0], lv[1], [root]];
    for (var t = 0; t < 3; t++) tiers[t].forEach(function (n, k) { var p = tiers[t + 1][t === 2 ? 0 : k >> 1], e = line(n.position, p.position, C.ink, .5); g.add(e); edges.push({ e: e, t: t, k: k }); });
    var lab = label("Merkle root", "#0E7490"); lab.position.set(0, 2.75, 0); g.add(lab);
    function paint() {
      var path = [[bad], [bad >> 1], [bad >> 2], [0]];
      tiers.forEach(function (arr, t) { arr.forEach(function (n, k) { var hit = bad >= 0 && path[t][0] === k; n.material.color.setHex(hit ? C.coral : (t === 0 ? C.teal : t === 3 ? C.cyan : C.mint)); n.material.emissive.setHex(hit ? 0x5a1d08 : 0); }); });
      edges.forEach(function (o) { var hit = bad >= 0 && path[o.t][0] === o.k; o.e.material.color.setHex(hit ? C.coral : C.ink); o.e.material.opacity = hit ? 1 : .45; });
      ctx.say(bad < 0 ? "PASS \u2013 every block hashes to the stored root." : "FAIL \u2013 block " + (bad + 1) + " changed, so its hashes up to the root no longer match.");
    }
    paint();
    return { pick: pick, onPick: function (o) { bad = bad === o.userData.i ? -1 : o.userData.i; paint(); }, update: function (t) { root.rotation.y = t * .8; } };
  };

  // Hybrid network: input -> BP hidden layer -> RBF layer -> output. Click the output to switch the verdict.
  MODELS.parthenium = function (g, ctx) {
    var cols = [5, 6, 5, 2], xs = [-3.6, -1.2, 1.2, 3.6], layers = [], edges = [], pulses = [], pick = [], out = 0, i, j, k;
    cols.forEach(function (n, L) {
      var arr = []; for (i = 0; i < n; i++) {
        var m = L === 2 ? new T.Mesh(new T.OctahedronGeometry(.3), mat(C.cyan)) : ball(L === 3 ? .42 : .26, mat(L === 1 ? C.teal : L === 0 ? C.ink : C.mint));
        m.position.set(xs[L], (i - (n - 1) / 2) * (L === 3 ? 1.5 : 0.82), 0); g.add(m); arr.push(m);
      } layers.push(arr);
    });
    for (L = 0; L < 3; L++) layers[L].forEach(function (a) { layers[L + 1].forEach(function (b) { g.add(line(a.position, b.position, C.ink, .16)); edges.push([a, b]); }); });
    var L; for (i = 0; i < 14; i++) { var p = ball(.07, mat(C.coral, { emissive: 0x5a1d08 })); g.add(p); pulses.push({ m: p, e: edges[(i * 7) % edges.length], t: i / 14 }); }
    layers[3].forEach(function (o, i) { o.userData.i = i; pick.push(o); });
    [["Input image", 0, -3.6], ["BP", 1, -1.2], ["RBF", 2, 1.2], ["Output", 3, 3.6]].forEach(function (a) { var s = label(a[0], "#16212B"); s.position.set(a[2], -2.7, 0); g.add(s); });
    function paint() { layers[3].forEach(function (o, i) { o.material.color.setHex(i === out ? C.teal : C.sand); o.material.emissive.setHex(i === out ? 0x083b37 : 0); }); ctx.say(out === 0 ? "Output: parthenium leaf." : "Output: not a parthenium leaf."); }
    paint();
    return { pick: pick, onPick: function (o) { out = o.userData.i; paint(); }, update: function (t, dt) { pulses.forEach(function (p) { p.t += dt * .5; if (p.t >= 1) { p.t = 0; p.e = edges[Math.floor(Math.random() * edges.length)]; } p.m.position.lerpVectors(p.e[0].position, p.e[1].position, p.t); }); } };
  };

  // Phishing: URL characters -> n-gram tokens -> four classifiers -> verdict. Click the verdict ball.
  MODELS.phishing = function (g, ctx) {
    var names = ["Logistic Regression", "Random Forest", "SVM", "Naive Bayes"], pil = [], tok = [], pick = [], bad = false, i;
    for (i = 0; i < 12; i++) { var c = box(.46, .46, .46, mat(i % 3 === 0 ? C.mint : C.teal)); c.position.set((i - 5.5) * .56, 2.2, 0); g.add(c); }
    var url = label("URL characters", "#0E7490"); url.position.set(0, 2.95, 0); g.add(url);
    names.forEach(function (n, k) { var p = box(1.2, 1.4, 1.2, mat(C.ink, { transparent: true, opacity: .92 })); p.position.set((k - 1.5) * 2.1, -.9, 0); g.add(p); pil.push(p); var s = label(["Logistic Reg.", "Random Forest", "SVM", "Naive Bayes"][k], "#16212B"); s.position.set(p.position.x, -2.1, 0); g.add(s); });
    for (i = 0; i < 40; i++) { var m = box(.15, .15, .15, mat(C.coral, { emissive: 0x3a1204 })); g.add(m); tok.push({ m: m, t: Math.random(), k: i % 4, dx: (Math.random() - .5) * 3.4 }); }
    var v = ball(.5, mat(C.teal)); v.position.set(0, -3.0, 0); v.userData.v = 1; g.add(v); pick.push(v);
    var vl = label("Verdict (click)", "#16212B"); vl.position.set(0, -3.75, 0); g.add(vl);
    function paint() { v.material.color.setHex(bad ? C.coral : C.teal); ctx.say(bad ? "Verdict: phishing." : "Verdict: legitimate."); }
    paint();
    return { pick: pick, onPick: function () { bad = !bad; paint(); }, update: function (t, dt) { tok.forEach(function (o) { o.t += dt * .35; if (o.t > 1) { o.t = 0; o.dx = (Math.random() - .5) * 3.4; } var tx = pil[o.k].position.x, e = o.t * o.t * (3 - 2 * o.t); o.m.position.set(o.dx * (1 - e) + tx * e, 2.0 - e * 2.6, 0); o.m.rotation.y = t * 3; }); } };
  };

  // Learning OS: separate institution slabs on one shared database slab. Click a slab to focus it.
  MODELS.learning = function (g, ctx) {
    var slabs = [], pick = [], sel = -1, i, j, base = box(6.4, .5, 3.6, mat(C.ink)); base.position.y = -1.6; g.add(base);
    var bl = label("PostgreSQL 16 + row-level security", "#16212B"); bl.position.set(0, -2.45, 0); g.add(bl);
    [0, 1, 2].forEach(function (k) {
      var s = new T.Group(), m = box(4.6, .42, 2.6, mat([C.teal, C.mint, C.cyan][k], { transparent: true, opacity: .9 }));
      s.add(m); for (j = 0; j < 4; j++) { var q = box(.7, .7, .7, mat(C.white, { transparent: true, emissive: 0x2a3a3a })); q.position.set((j - 1.5) * 1.0, .56, 0); s.add(q); }
      s.position.y = -.5 + k * 1.15; m.userData.i = k; pick.push(m); g.add(s); slabs.push(s);
      var t = label("Institution " + "ABC"[k], "#16212B"); t.scale.multiplyScalar(.75); t.position.set(3.3, 0, 0); s.add(t);
    });
    function paint() { slabs.forEach(function (s, k) { s.userData.ty = (-.5 + k * 1.15) + (sel === k ? .35 : 0); s.children.forEach(function (c) { if (c.material && c.material.opacity !== undefined && !c.isSprite) c.material.opacity = (sel < 0 || sel === k) ? .9 : .22; }); }); ctx.say(sel < 0 ? "Click an institution to focus it." : "Institution " + "ABC"[sel] + " in focus: row-level security keeps each institution's rows apart."); }
    paint();
    return { pick: pick, onPick: function (o) { sel = sel === o.userData.i ? -1 : o.userData.i; paint(); }, update: function () { slabs.forEach(function (s) { s.position.y += (s.userData.ty - s.position.y) * .1; }); } };
  };

  // DOJO DESK: belt levels as rings; a passed grading moves the student up one level.
  MODELS.dojo = function (g, ctx) {
    var rings = [], lvl = 0, pick = [], N = 6, i, ys = function (k) { return -1.9 + k * .75; };
    for (i = 0; i < N; i++) { var r = new T.Mesh(new T.TorusGeometry(1.9, .22, 14, 48), mat(new T.Color().setHSL(.5, .45, .88 - i * .13))); r.rotation.x = Math.PI / 2; r.position.y = ys(i); r.userData.i = i; g.add(r); rings.push(r); pick.push(r); }
    var s = ball(.34, mat(C.coral, { emissive: 0x3a1204 })); g.add(s);
    var l = label("Belt levels", "#0E7490"); l.position.set(0, 3.2, 0); g.add(l);
    function paint() { ctx.say("Student at belt level " + (lvl + 1) + ". A passed grading moves the current belt up. Click a ring to try another level."); }
    paint();
    return { pick: pick, onPick: function (o) { lvl = o.userData.i; paint(); }, update: function (t) { var a = t * 1.2; s.position.set(Math.cos(a) * 1.9, ys(lvl) + .5 + Math.sin(t * 3) * .06, Math.sin(a) * 1.9); } };
  };


  // Front page: skill chips orbit the portrait on two tilted rings and follow the cursor.
  MODELS.hero = function (g, ctx) {
    var rings = [{ r: 3.3, tilt: .35, s: .32, w: ["Python", "Machine Learning", "UI/UX Design", "NLP", "Deep Learning", "Cloud Computing"], c: "#0F766E" }, { r: 4.1, tilt: -.3, s: -.22, w: ["Java", "C++", "PHP", "Front-end Development", "Problem Solving"], c: "#0E7490" }], items = [], deco = [], tx = 0, ty = 0, i;
    rings.forEach(function (R) {
      var pg = new T.Group(); pg.rotation.z = R.tilt; pg.position.y = -.35; g.add(pg);
      var c = new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 96 }, function (_, k) { var a = k / 96 * 6.2832; return new T.Vector3(Math.cos(a) * R.r, 0, Math.sin(a) * R.r); })), new T.LineBasicMaterial({ color: R.c, transparent: true, opacity: .25 })); pg.add(c);
      R.w.forEach(function (w, k) { var s = chip(w, R.c, .5); pg.add(s); items.push({ s: s, a: k / R.w.length * 6.2832, R: R }); });
    });
    var shapes = [[new T.IcosahedronGeometry(.45), 1.6, 2.6], [new T.OctahedronGeometry(.38), -3.1, -1.8], [new T.TorusGeometry(.4, .09, 10, 28), 2.9, -2.9], [new T.TetrahedronGeometry(.36), -2.4, 3.2]];
    shapes.forEach(function (a, k) { var m = new T.Mesh(a[0], mat(k % 2 ? C.coral : C.teal, { transparent: true, opacity: .85 })); m.position.set(a[1], a[2], k - 1.5); g.add(m); deco.push(m); });
    return { pick: [], onPick: function () {}, still: true,
      mouse: function (nx, ny) { tx = nx; ty = ny; },
      update: function (t) {
        g.rotation.y += (tx * .35 - g.rotation.y) * .05; g.rotation.x += (.25 + ty * .2 - g.rotation.x) * .05;
        items.forEach(function (o) { var a = o.a + t * o.R.s, x = Math.cos(a) * o.R.r, z = Math.sin(a) * o.R.r; o.s.position.set(x, 0, z); o.s.material.opacity = .4 + .6 * (z + o.R.r) / (2 * o.R.r); });
        deco.forEach(function (m, k) { m.rotation.x = t * .6 + k; m.rotation.y = t * .8; m.position.y += Math.sin(t * 1.2 + k) * .004; });
      } };
  };

  // Skills: every skill on a sphere you can spin. Click a chip to see its group.
  MODELS.skills = function (g, ctx) {
    var G = [["Programming", "#0F766E", ["Python", "C++", "Java", "PHP", "C (Basic)"]], ["Technology", "#0E7490", ["UI/UX Design", "Front-end Development", "Cloud Computing", "Machine Learning", "NLP", "Deep Learning"]], ["Professional", "#E8743B", ["Problem Solving", "Analytical Thinking", "Communication", "Teamwork", "Adaptability", "Creative Thinking"]]], all = [], pick = [], n = 0, i;
    G.forEach(function (gr) { gr[2].forEach(function (w) { all.push([w, gr]); }); });
    all.forEach(function (a, k) { var y = 1 - (k + .5) / all.length * 2, rr = Math.sqrt(1 - y * y), th = k * 2.39996, s = chip(a[0], a[1][1]); s.position.set(Math.cos(th) * rr * 4.2, y * 3.4, Math.sin(th) * rr * 4.2); s.scale.multiplyScalar(.85); s.userData.g = a; g.add(s); pick.push(s); });
    g.add(new T.Mesh(new T.IcosahedronGeometry(1.6, 1), new T.MeshBasicMaterial({ color: C.teal, wireframe: true, transparent: true, opacity: .25 })));
    ctx.say("Drag to spin. Click a skill to see its group.");
    return { pick: pick, onPick: function (o) { ctx.say(o.userData.g[0] + " \u00b7 " + o.userData.g[1][0]); }, update: function (t) { var v = new T.Vector3(); g.children[g.children.length - 1].rotation.y = t * .5; pick.forEach(function (s) { s.getWorldPosition(v); s.material.opacity = .35 + .65 * (v.z / 4.4 + 1) / 2; }); } };
  };

  function mount(el) {
    var cv = el.querySelector("canvas"), say = el.querySelector(".m3d-status"), cur = null, built = null, on = false, drag = null, last = performance.now(), clock = 0, dirty = true;
    var r; try { r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { el.classList.add("nogl"); return; }
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 60), root = new T.Group(), ray = new T.Raycaster(), mp = new T.Vector2();
    cam.position.set(0, .4, 13); root.position.y = .75; sc.add(root);
    sc.add(new T.HemisphereLight(0xffffff, 0xcfe3df, 1.05)); var d = new T.DirectionalLight(0xffffff, 1.5); d.position.set(4, 7, 6); sc.add(d);
    var ctx = { say: function (t) { if (say) say.textContent = t; } };
    function size() { var w = el.clientWidth, h = el.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = el.classList.contains('hero3d') ? 17 : (w < 520 ? 18 : 14); cam.updateProjectionMatrix(); dirty = true; }
    function load(name) {
      if (name === cur || !MODELS[name]) return; cur = name;
      while (root.children.length) { var c = root.children.pop(); c.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
      root.rotation.set(.18, -.5, 0); built = MODELS[name](root, ctx); if (built.mouse) { root.rotation.set(0, 0, 0); root.position.y = 0; addEventListener('pointermove', function (e) { built.mouse(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true }); } dirty = true;
    }
    el.load = load; load(el.dataset.model); size();
    new ResizeObserver(size).observe(el);
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) { last = performance.now(); loop(); } }, { threshold: .05 }).observe(el);
    cv.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, mx: 0 }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", function (e) { if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.mx += Math.abs(dx) + Math.abs(dy); root.rotation.y += dx * .008; root.rotation.x = Math.max(-.6, Math.min(.9, root.rotation.x + dy * .006)); dirty = true; });
    cv.addEventListener("pointercancel", function () { drag = null; });
    cv.addEventListener("pointerup", function (e) {
      var moved = drag && drag.mx > 5; drag = null; if (moved || !built) return;
      var b = cv.getBoundingClientRect(); mp.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(mp, cam);
      var h = ray.intersectObjects(built.pick, false)[0]; if (h) { built.onPick(h.object); dirty = true; }
    });
    function loop() {
      if (!on || document.hidden) return; requestAnimationFrame(loop);
      var n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; if (RM && !dirty) return;
      if (!RM) { clock += dt; if (!drag && !(built && built.still)) root.rotation.y += dt * .22; if (built) built.update(clock, dt); }
      else if (built) built.update(clock, 0);
      r.render(sc, cam); dirty = false;
    }
  }
  document.querySelectorAll(".m3d").forEach(mount);
  var tabs = document.querySelectorAll(".lab .tabs button"), info = document.querySelector(".lab-info");
  tabs.forEach(function (b) {
    b.addEventListener("click", function () {
      tabs.forEach(function (o) { o.setAttribute("aria-selected", o === b); });
      document.querySelector(".lab .m3d").load(b.dataset.model);
      info.querySelector("h3").textContent = b.dataset.title; info.querySelector("p").textContent = b.dataset.text; info.querySelector("a").href = b.dataset.href;
    });
  });
})();
