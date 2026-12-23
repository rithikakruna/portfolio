/* Scroll-driven 3D background (original scene, Three.js r160, self-hosted).
   A neural-style lattice orbits the page; scroll moves, turns and recolours it. */
(function () {
  var cv = document.getElementById("gl");
  if (!cv || !window.THREE) return fail();
  var T = THREE, reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var small = innerWidth < 900, renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: !small, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { return fail(); }
  function fail() { document.documentElement.classList.add("no-gl"); }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);

  var scene = new T.Scene(), cam = new T.PerspectiveCamera(48, 1, 0.1, 100);
  cam.position.set(0, 0, 9);
  var amber = new T.Color("#0F766E"), teal = new T.Color("#14B8A6"), copper = new T.Color("#0E7490"), blue = new T.Color("#2F6F9F");
  var palette = [amber, teal, blue, copper, amber];
  var col = new T.Color(amber);

  var rig = new T.Group(); scene.add(rig);

  // outer lattice: icosahedron wireframe + glowing nodes at its vertices
  var ico = new T.IcosahedronGeometry(2.6, 2);
  var wire = new T.LineSegments(new T.WireframeGeometry(ico), new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0.34 }));
  rig.add(wire);
  var vp = ico.attributes.position, seen = {}, pts = [];
  for (var v = 0; v < vp.count; v++) { var k = vp.getX(v).toFixed(3) + "," + vp.getY(v).toFixed(3) + "," + vp.getZ(v).toFixed(3); if (!seen[k]) { seen[k] = 1; pts.push([vp.getX(v), vp.getY(v), vp.getZ(v)]); } }
  var nodeMat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95 });
  var nodes = new T.InstancedMesh(new T.SphereGeometry(small ? 0.065 : 0.05, 8, 8), nodeMat, pts.length), m4 = new T.Matrix4();
  pts.forEach(function (p, i) { m4.setPosition(p[0], p[1], p[2]); nodes.setMatrixAt(i, m4); });
  rig.add(nodes);

  // inner core: counter-rotating octahedron
  var core = new T.LineSegments(new T.EdgesGeometry(new T.OctahedronGeometry(1.25, 0)), new T.LineBasicMaterial({ color: 0x16212B, transparent: true, opacity: 0.8 }));
  rig.add(core);
  var glow = new T.Mesh(new T.SphereGeometry(0.42, 24, 24), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 }));
  rig.add(glow);

  // two orbit rings
  var ringMat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45 });
  var r1 = new T.Mesh(new T.TorusGeometry(3.7, 0.012, 8, 160), ringMat), r2 = new T.Mesh(new T.TorusGeometry(4.3, 0.01, 8, 160), ringMat);
  r1.rotation.x = 1.2; r2.rotation.set(0.5, 0.9, 0); rig.add(r1, r2);
  var moon = new T.Mesh(new T.SphereGeometry(0.06, 12, 12), new T.MeshBasicMaterial({ color: 0x16212B })); rig.add(moon);

  // starfield
  var N = small ? 700 : 1800, pos = new Float32Array(N * 3);
  for (var i = 0; i < N; i++) {
    var r = 11 + Math.random() * 30, a = Math.random() * 6.2832, b = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(b) * Math.cos(a); pos[i * 3 + 1] = (Math.random() - 0.5) * 60; pos[i * 3 + 2] = r * Math.cos(b) - 8;
  }
  var sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(pos, 3));
  var stars = new T.Points(sg, new T.PointsMaterial({ color: 0x6FA9A2, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(stars);

  var W = 0, H = 0, prog = 0, tProg = 0, mx = 0, my = 0, tmx = 0, tmy = 0, clock = new T.Clock(), run = true, aspect = 1;
  function size() {
    W = innerWidth; H = innerHeight; small = W < 900;
    renderer.setSize(W, H, false); if (typeof calm === "function") calm(); cam.aspect = W / H; aspect = W / H; cam.updateProjectionMatrix();
  }
  function onScroll() { var h = document.documentElement.scrollHeight - innerHeight; tProg = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0; }
  addEventListener("resize", function () { size(); draw(0); }, { passive: true });
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("pointermove", function (e) { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });
  document.addEventListener("visibilitychange", function () { run = !document.hidden; if (run) loop(); });
  size(); onScroll(); prog = tProg;
  function calm() { var base = small ? 0.5 : (document.body.classList.contains('pp') ? 0.35 : 1), o = base * (1 - 0.62 * Math.min(1, prog * 9)); wire.material.opacity = 0.42 * o; nodeMat.opacity = 0.95 * o; core.material.opacity = 0.8 * o; glow.material.opacity = 0.6 * o; ringMat.opacity = 0.5 * o; }
  calm();

  function mix(a, b, t) { return a + (b - a) * t; }
  function draw(dt) {
    var t = clock.getElapsedTime();
    prog += (tProg - prog) * (reduce ? 1 : 0.07); mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
    // colour follows scroll through the palette
    calm();
    var f = prog * (palette.length - 1), i0 = Math.min(palette.length - 2, Math.floor(f));
    col.copy(palette[i0]).lerp(palette[i0 + 1], f - i0);
    wire.material.color.copy(col); nodeMat.color.copy(col); glow.material.color.copy(col); ringMat.color.copy(col);
    // the lattice drifts right -> left -> right as sections change; centred on small screens
    var side = small ? 0 : Math.cos(prog * Math.PI * 4) * 2.3;
    var yoff = small ? 1.6 - prog * 0.8 : 0;
    rig.position.set(mix(rig.position.x, side, 0.06), mix(rig.position.y, yoff, 0.06), -prog * 3);
    var s = small ? 0.62 : 1 + Math.sin(prog * Math.PI) * 0.18; rig.scale.setScalar(s);
    rig.rotation.y = t * 0.12 + prog * 9 + mx * 0.9; rig.rotation.x = Math.sin(t * 0.2) * 0.12 + prog * 2.2 - my * 0.6;
    core.rotation.y = -t * 0.5; core.rotation.x = t * 0.3;
    glow.scale.setScalar(1 + Math.sin(t * 2) * 0.08);
    r1.rotation.z = t * 0.15; r2.rotation.z = -t * 0.1; r2.rotation.x = 0.5 + prog * 3;
    moon.position.set(Math.cos(t * 0.7) * 3.7, Math.sin(t * 0.7) * Math.sin(1.2) * 3.7, Math.sin(t * 0.7) * Math.cos(1.2) * 3.7);
    stars.rotation.y = t * 0.012 + prog * 0.6; stars.position.y = prog * 6;
    cam.position.x = mx * 0.6; cam.position.y = -my * 0.4; cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
  }
  function loop() { if (!run) return; draw(); if (!reduce) requestAnimationFrame(loop); }
  if (reduce) { draw(); addEventListener("scroll", function () { draw(); }, { passive: true }); } else loop();
  window.__sceneReady = true;
})();
