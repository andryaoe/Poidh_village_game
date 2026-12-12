(() => {
  const { T, M, B, BOX, CYL, SPH, CONE, put, ctex, label } = PV;
  const WW = 1400, WH = 1800, U = .1, BS = .68, RY0 = 1120, RY1 = 1200;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rngf = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  const POI = {
    board: { x: 540, y: 860, n: "Bounty Board" },
    hall: { x: 700, y: 730, n: "Village Hall" },
    well: { x: 240, y: 360, n: "Old Well" },
    market: { x: 1120, y: 460, n: "Market" },
    windmill: { x: 1160, y: 190, n: "Windmill Hill" },
    bridge: { x: 700, y: 1160, n: "River Bridge" },
    grove: { x: 240, y: 1460, n: "Fairy Grove" },
    ruins: { x: 640, y: 1600, n: "Ancient Ruins" },
    shrine: { x: 1150, y: 1560, n: "Torii Shrine" }
  };

  const WAYPOINTS = [
    { id: "plaza", x: 700, y: 900, n: "Lantern Plaza" },
    { id: "north", x: 700, y: 310, n: "Highland Road" },
    { id: "south", x: 690, y: 1350, n: "South Ruins Gate" }
  ];

  const PATHS = [
    [[700, 850], [450, 620], [240, 360]],
    [[240, 360], [520, 300], [880, 300], [1160, 190]],
    [[700, 850], [950, 650], [1120, 460], [1160, 190]],
    [[700, 850], [700, 1160], [700, 1360], [1150, 1560]],
    [[700, 1360], [640, 1600], [240, 1460]],
    [[240, 1460], [280, 1160], [280, 840], [540, 860]],
    [[700, 850], [540, 860]],
    [[700, 850], [700, 730]]
  ];

  const HOUSES = [
    [360, 820, 92, 62, "#f0dfc0", "#b34338"], [1030, 830, 96, 64, "#dce7cb", "#3f6f8f"],
    [350, 1010, 92, 60, "#f2d2a8", "#7d4996"], [1040, 1005, 96, 62, "#f0dfc0", "#b34338"],
    [520, 470, 90, 60, "#dce7cb", "#7d4996"], [880, 480, 90, 60, "#f2d2a8", "#3f6f8f"]
  ];

  const LAMPS = [
    [620, 800], [780, 800], [700, 1000], [662, 1130], [738, 1190],
    [450, 620], [950, 650], [700, 310], [1095, 1520], [1205, 1520],
    [310, 1430], [640, 1510], [1100, 270]
  ];

  const MUDS = [
    { x: 280, y: 1280, r: 52 }, { x: 480, y: 1480, r: 55 },
    { x: 890, y: 1450, r: 50 }, { x: 420, y: 420, r: 46 }
  ];

  function dseg(px, py, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
  }

  const TREES = (() => {
    const r = rngf(108), out = [];
    for (let i = 0; i < 800 && out.length < 145; i++) {
      const x = 40 + r() * (WW - 80), y = 55 + r() * (WH - 110);
      if (y > RY0 - 55 && y < RY1 + 55) continue;
      if (Object.values(POI).some(p => Math.hypot(p.x - x, p.y - y) < 105)) continue;
      if (WAYPOINTS.some(w => Math.hypot(w.x - x, w.y - y) < 75)) continue;
      if (Math.hypot(700 - x, 850 - y) < 145) continue;
      if (HOUSES.some(h => Math.hypot(h[0] - x, h[1] - y) < 82)) continue;
      if (PATHS.some(p => p.slice(1).some((q, k) => dseg(x, y, p[k], q) < 42))) continue;
      out.push({ x, y, s: .6 + r() * .45, kind: i % 3 });
    }
    return out;
  })();

  const QV = {
    well: { p: [24, 1.8, 46], c: [24, 1.7, 36], ax: 3.8, ay: .9, fx: 1.4, fy: 2.6, jump: 1 },
    market: { p: [112, 1.8, 57], c: [112, 2.9, 46], ax: 5.2, ay: 1.3, fx: 1.8, fy: 2.8 },
    windmill: { p: [116, 2.0, 31], c: [116, 4.4, 19], ax: 5.2, ay: 1.6, fx: 1.2, fy: 2.1 },
    bridge: { p: [70, 2.0, 116], c: [79, .9, 116], ax: 2.5, ay: 3.8, fx: 1.0, fy: 2.3, jump: 1, lz: 1 },
    grove: { p: [24, 1.7, 156], c: [24, .75, 146], ax: 4.0, ay: 1.7, fx: 1.3, fy: 2.9, jump: 1 },
    ruins: { p: [64, 2.0, 171], c: [64, 3.2, 160], ax: 5.0, ay: 1.5, fx: 1.5, fy: 2.4 },
    shrine: { p: [115, 1.8, 167], c: [115, 2.2, 156], ax: 4.5, ay: 1.2, fx: 1.0, fy: 1.8 }
  };

  function buildWorld(scene) {
    const hemi = new T.HemisphereLight(0xfff8eb, 0x3b593e, 1.0); scene.add(hemi);
    const sunL = new T.DirectionalLight(0xfff1d6, 1.45); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024);
    Object.assign(sunL.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 170 }); sunL.shadow.bias = -.0005;
    scene.add(sunL, sunL.target);
    const moonL = new T.DirectionalLight(0x7fa2ff, 0); moonL.position.set(-30, 36, 15); scene.add(moonL);

    const skyU = { uTop: { value: new T.Color("#3a7bd5") }, uHoriz: { value: new T.Color("#a8e0ff") }, uBot: { value: new T.Color("#5c8a72") } };
    scene.add(new T.Mesh(new T.SphereGeometry(240, 24, 16), new T.ShaderMaterial({
      uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false,
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec3 uTop,uHoriz,uBot; varying vec3 vP; void main(){ float h=vP.y; vec3 col = h>0.0 ? mix(uHoriz,uTop,pow(clamp(h,0.0,1.0),0.55)) : mix(uHoriz,uBot,clamp(-h*3.0,0.0,1.0)); gl_FragColor = vec4(col,1.0); #include <encodings_fragment> }"
    })));

    /* Ground Texture: 4 Bioma + Jalanan + Lumpur */
    const gtex = ctex(WW, WH, g => {
      const r = rngf(27);
      g.fillStyle = "#3e824c"; g.fillRect(0, 0, WW, WH);
      // Bioma Utara (Highland lebih cerah) & Selatan (Hutan mistis lebih gelap)
      g.fillStyle = "rgba(116,178,94,0.28)"; g.fillRect(0, 0, WW, 520);
      g.fillStyle = "rgba(25,74,62,0.34)"; g.fillRect(0, RY1, WW, WH - RY1);
      for (let i = 0; i < 650; i++) {
        const x = r() * WW, y = r() * WH, rad = 14 + r() * 34;
        g.fillStyle = r() > .5 ? "rgba(92,168,94,0.14)" : "rgba(32,76,48,0.16)";
        g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
      }
      g.fillStyle = "rgba(46,128,108,0.52)"; g.beginPath(); g.arc(240, 1460, 80, 0, 7); g.fill();
      g.fillStyle = "rgba(110,104,96,0.45)"; g.beginPath(); g.arc(640, 1600, 95, 0, 7); g.fill();

      g.lineCap = g.lineJoin = "round";
      PATHS.forEach(p => {
        [[30, "#917242"], [22, "#d4b476"], [11, "#e5c98f"]].forEach(([w, c]) => {
          g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...p[0]); p.slice(1).forEach(q => g.lineTo(...q)); g.stroke();
        });
      });

      // Plaza Utama
      g.fillStyle = "#b79f78"; g.beginPath(); g.arc(700, 850, 110, 0, 7); g.fill();
      g.strokeStyle = "#87714e"; g.lineWidth = 4; g.stroke();
      g.strokeStyle = "rgba(110,88,56,0.45)"; g.lineWidth = 2;
      for (let rad = 26; rad <= 96; rad += 22) { g.beginPath(); g.arc(700, 850, rad, 0, 7); g.stroke(); }
      g.fillStyle = "#ffb347"; g.beginPath(); g.arc(700, 850, 10, 0, 7); g.fill();

      // Lumpur pelambat
      MUDS.forEach(m => {
        g.fillStyle = "rgba(74,52,32,0.8)"; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 7); g.fill();
        g.strokeStyle = "rgba(52,35,20,0.85)"; g.lineWidth = 4; g.stroke();
      });
    });
    gtex.anisotropy = 4;
    const ground = new T.Mesh(new T.PlaneGeometry(140, 180), new T.MeshStandardMaterial({ map: gtex, roughness: .96 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(70, 0, 90); ground.receiveShadow = true; scene.add(ground);
    const outer = new T.Mesh(new T.PlaneGeometry(520, 520), M("#2c623d", { roughness: 1 }));
    outer.rotation.x = -Math.PI / 2; outer.position.set(70, -.08, 90); scene.add(outer);

    /* Sungai + Jembatan Utama + Jalan Pintas Batu Pijakan (Barat) */
    const wtex = ctex(256, 64, (g, w, h) => {
      g.fillStyle = "#2b67b5"; g.fillRect(0, 0, w, h); g.fillStyle = "#397dd4"; g.fillRect(0, 12, w, 40);
      g.strokeStyle = "rgba(255,255,255,.42)"; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const x = i * 44, y = 14 + (i % 3) * 16; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 11, y - 6, x + 22, y); g.stroke(); }
    });
    wtex.wrapS = wtex.wrapT = T.RepeatWrapping; wtex.repeat.set(16, 1);
    const water = new T.Mesh(new T.PlaneGeometry(140, 8.0), new T.MeshStandardMaterial({ map: wtex, roughness: .22, metalness: .15, emissive: 0x16396b, emissiveIntensity: .4 }));
    water.rotation.x = -Math.PI / 2; water.position.set(70, .07, 116); water.receiveShadow = true; scene.add(water);
    [112, 120].forEach(z => put(scene, BOX(140, .24, .85), M("#9c835c"), 70, .05, z));

    // Stepping Stones (Western Ford x=28)
    for (let z = 112.5; z <= 119.5; z += 1.4) {
      put(scene, CYL(1.3, 1.5, .28, 8), M("#8e949c"), 28 + Math.sin(z) * .6, .12, z);
    }
    // Jembatan Utama (x=70)
    (function () {
      const g = new T.Group(); g.position.set(70, 0, 116); scene.add(g);
      for (let i = -5; i <= 5; i++) {
        const z = i * 1.0, arch = (1 - (i / 5.5) * (i / 5.5)) * .6;
        put(g, BOX(6.2, .25, .94), M(i % 2 ? "#a87a43" : "#9c6f3b"), 0, .24 + arch, z);
      }
      [-3.0, 3.0].forEach(x => {
        put(g, BOX(.28, .22, 11.2), M("#6e4319"), x, 1.3, 0);
        for (let z = -4.8; z <= 4.9; z += 2.4) {
          const a = (1 - (z / 5.4) * (z / 5.4)) * .6;
          put(g, BOX(.36, 1.3, .36), M("#5a3512"), x, .74 + a, z);
          if (Math.abs(z) > 4) put(g, SPH(.19, 8, 6), B(0xffd97d), x, 1.5 + a, z, true);
        }
      });
    })();

    /* Bangunan & Landmark (Skala 0.68) */
    const winM = [], wDay = new T.Color("#b8a982"), wNight = new T.Color("#ffd870");
    function house(x, z, w, d, h, wall, roof) {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(BS); scene.add(g);
      put(g, BOX(w + .6, .4, d + .6), M("#7a7872"), 0, .2, 0);
      put(g, BOX(w, h, d), M(wall), 0, h / 2 + .3, 0);
      [-w / 2, w / 2].forEach(cx => [-d / 2, d / 2].forEach(cz => put(g, BOX(.35, h, .35), M("#5b3a1b"), cx, h / 2 + .3, cz)));
      const rg = CONE(1, h * .78, 4); rg.rotateY(Math.PI / 4);
      const r = put(g, rg, M(roof), 0, h + .3 + h * .38, 0); r.scale.set(w * .8, 1, d * .8);
      put(g, BOX(.75, 1.8, .75), M("#80756b"), w * .26, h + 1.1, -d * .18);
      put(g, BOX(1.3, 2.2, .15), M("#5a3a18"), 0, 1.4, d / 2 + .06);
      [-1, 1].forEach(s => {
        const m = B(wDay); winM.push(m);
        put(g, BOX(1.35, 1.3, .14), m, s * w * .28, h * .6 + .3, d / 2 + .06, true);
      });
    }
    HOUSES.forEach(h => house(h[0] * U, h[1] * U, h[2] * U, 6, 3.5, h[4], h[5]));

    // Village Hall (70, 67.5)
    (function () {
      const g = new T.Group(); g.position.set(70, 0, 67.5); g.scale.setScalar(BS); scene.add(g);
      put(g, BOX(18.5, .5, 11.2), M("#9b9488"), 0, .25, 0);
      put(g, BOX(16, 5.2, 9), M("#f2e3bc"), 0, 3.1, 0);
      [-7.2, -3.6, 3.6, 7.2].forEach(x => put(g, CYL(.35, .4, 5.2, 8), M("#704218"), x, 3.1, 4.7));
      const rg1 = CONE(1, 3.4, 4); rg1.rotateY(Math.PI / 4);
      put(g, rg1, M("#b33d32"), 0, 7.3, 0).scale.set(13.5, 1, 8.2);
      put(g, BOX(8.5, 2.2, 5), M("#f6ebd0"), 0, 7.5, 0);
      const rg2 = CONE(1, 2.5, 4); rg2.rotateY(Math.PI / 4);
      put(g, rg2, M("#b33d32"), 0, 9.8, 0).scale.set(7.5, 1, 4.8);
      put(g, BOX(2.6, 3.1, .2), M("#5a3614"), 0, 2.0, 4.55);
      [-5.4, 5.4].forEach(x => {
        const m = B(wDay); winM.push(m);
        put(g, BOX(2.1, 1.8, .15), m, x, 3.3, 4.55, true);
        put(g, BOX(1.2, 2.4, .08), M("#231955"), x, 3.3, 4.95);
        put(g, BOX(.8, .8, .1), M("#ffb347"), x, 3.5, 5.0);
      });
      const hl = label("🏛 Village Hall", "#ffe9a6"); hl.position.set(0, 12.2, 0); hl.scale.set(7.2, 1.8, 1); g.add(hl);
    })();

    // Old Well (24, 35)
    (function () {
      const g = new T.Group(); g.position.set(24, 0, 35); g.scale.setScalar(BS); scene.add(g);
      put(g, CYL(3.6, 3.9, .3, 14), M("#8b8d94"), 0, .15, 0);
      put(g, CYL(2.9, 3.1, 1.5, 12), M("#7d838d"), 0, .9, 0);
      put(g, CYL(2.2, 2.2, .12, 12), M("#142b42", { emissive: 0x114466, emissiveIntensity: .6 }), 0, 1.66, 0, true);
      put(g, BOX(.45, 5, .45), M("#6b4a2b"), -2.7, 2.7, 0); put(g, BOX(.45, 5, .45), M("#6b4a2b"), 2.7, 2.7, 0);
      put(g, CONE(4.3, 2.4, 4), M("#b33d32"), 0, 6.2, 0).rotation.y = Math.PI / 4;
    })();

    // Market (112, 44.5)
    (function () {
      const grp = new T.Group(); grp.position.set(112, 0, 44.5); grp.scale.setScalar(BS); scene.add(grp);
      const st = c => ctex(64, 64, g => { g.fillStyle = "#fff8e8"; g.fillRect(0, 0, 64, 64); g.fillStyle = c; for (let i = 0; i < 64; i += 16) g.fillRect(i, 0, 8, 64); });
      [["#e0483e", -4.5], ["#4aa3df", 0], ["#f2c230", 4.5]].forEach(([c, x]) => {
        const g = new T.Group(); g.position.set(x, 0, 0); grp.add(g);
        put(g, BOX(3.6, 1.55, 2.2), M("#7a4b12"), 0, .78, 0);
        [-1.65, 1.65].forEach(s => put(g, BOX(.22, 3.6, .22), M("#5e3c18"), s, 1.8, -1));
        put(g, BOX(4.2, .22, 3.4), new T.MeshStandardMaterial({ map: st(c), roughness: .85 }), 0, 3.55, -.15).rotation.x = .24;
      });
    })();

    // Windmill (116, 18.5)
    let blades;
    (function () {
      const g = new T.Group(); g.position.set(116, 0, 18.5); g.scale.setScalar(BS); scene.add(g);
      put(g, CYL(4.6, 5.4, .9, 12), M("#5a8c50"), 0, .45, 0);
      put(g, CYL(2.2, 3.0, 7.6, 8), M("#f2e4c4"), 0, 4.5, 0);
      put(g, CONE(2.7, 2.8, 8), M("#3f6f8f"), 0, 9.6, 0);
      blades = new T.Group(); blades.position.set(0, 7.2, 2.45); g.add(blades);
      for (let i = 0; i < 4; i++) {
        const arm = new T.Group(); arm.rotation.z = i * Math.PI / 2;
        put(arm, BOX(.22, 4.6, .14), M("#6e4319"), 0, 2.3, .15);
        put(arm, BOX(1.15, 3.2, .06), M("#fff7e2"), .65, 2.8, .15);
        blades.add(arm);
      }
      const wl = label("Windmill", "#ffe9a6"); wl.position.set(0, 12.2, 0); g.add(wl);
    })();

    // Fairy Grove (24, 146)
    (function () {
      const g = new T.Group(); g.position.set(24, 0, 146); g.scale.setScalar(BS); scene.add(g);
      [[-3.2, -2, 1.3], [3.5, -1.5, 1.1], [0, -3.8, 1.5], [-2.5, 2.2, .85], [2.8, 2.4, .9]].forEach(([x, z, s]) => {
        put(g, CYL(.35 * s, .48 * s, 1.5 * s, 8), M("#f5ebd2"), x, .75 * s, z);
        put(g, new T.SphereGeometry(1.15 * s, 10, 8, 0, 6.283, 0, 1.6), M("#d94350", { emissive: 0x330810, emissiveIntensity: .35 }), x, 1.35 * s, z);
      });
    })();

    // Ancient Ruins (64, 160) — Bioma Baru!
    (function () {
      const g = new T.Group(); g.position.set(64, 0, 160); g.scale.setScalar(BS); scene.add(g);
      put(g, CYL(9.0, 9.4, .28, 8), M("#7c7a74"), 0, .14, 0);
      [[-5.5, -3.5, 5.2], [5.5, -3.5, 4.2], [-5.5, 3.5, 3.0], [5.5, 3.5, 4.8], [0, -5.5, 5.8]].forEach(([x, z, h]) => {
        put(g, CYL(.65, .75, h, 7), M("#98958e"), x, h / 2, z);
      });
      put(g, BOX(12, .7, 1.2), M("#98958e"), 0, 5.4, -3.5);
      put(g, new T.OctahedronGeometry(1.05, 0), M("#7d5cff", { emissive: 0x4422cc, emissiveIntensity: .9 }), 0, 2.1, 0);
      const rl = label("⛩ Ancient Ruins", "#c7b8ff"); rl.position.set(0, 8.2, 0); g.add(rl);
    })();

    // Bounty Board (54, 84)
    (function () {
      const g = new T.Group(); g.position.set(54, 0, 84); g.scale.setScalar(.7); scene.add(g);
      put(g, BOX(.42, 3.8, .42), M("#5e3c18"), -2.6, 1.9, 0); put(g, BOX(.42, 3.8, .42), M("#5e3c18"), 2.6, 1.9, 0);
      put(g, BOX(6.2, 3.2, .35), M("#c79a5a"), 0, 3.1, 0);
      put(g, BOX(6.8, .35, 1.2), M("#7a4b12"), 0, 4.8, 0);
      [-1.9, 0, 1.9].forEach((x, i) => put(g, BOX(1.3, 1.7, .08), M(["#fff5d8", "#e8f3ff", "#fff0d0"][i]), x, 3.1, .22, true));
      const l = label("📜 Bounties", "#ffe9a6"); l.position.set(0, 6.2, 0); g.add(l);
    })();

    // Torii Shrine (115, 156)
    (function () {
      const g = new T.Group(); g.position.set(115, 0, 156); g.scale.setScalar(BS); scene.add(g);
      put(g, CYL(8.5, 8.8, .22, 20), M("#cfc6b0"), 0, .11, 0);
      [-3.8, 3.8].forEach(x => put(g, CYL(.48, .58, 6.4, 8), M("#d13a2e"), x, 3.4, -3.5));
      put(g, BOX(10.4, .68, .95), M("#d13a2e"), 0, 6.8, -3.5);
      put(g, BOX(8.4, .42, .62), M("#d13a2e"), 0, 5.2, -3.5);
      [-5.6, 5.6].forEach(x => {
        put(g, CYL(.6, .8, 1.6, 8), M("#8f8a80"), x, .8, -1);
        const m = B(wDay); winM.push(m); put(g, BOX(.75, .65, 1.52), m, x, 2.1, -1, true);
      });
    })();

    /* Obstacle Tambahan: Pagar Kayu, Batu Besar, Peti & Pilar */
    const OBS = [];
    HOUSES.forEach(([x, y, w]) => OBS.push({ x: x * U, z: y * U, rx: w * U / 2 * BS + .6, rz: 3 * BS + .6 }));
    OBS.push({ x: 70, z: 67.5, rx: 6.8, rz: 4.35 }, { x: 54, z: 84, rx: 2.5, rz: 1.0 }, { x: 24, z: 35, rx: 2.8, rz: 2.8 },
      { x: 112, z: 44.5, rx: 5.5, rz: 1.8 }, { x: 116, z: 18.5, rx: 3.3, rz: 3.3 }, { x: 115, z: 153.6, rx: 3.5, rz: 1.2 },
      { x: 64, z: 160, rx: 1.2, rz: 1.2 });
    TREES.forEach(t => OBS.push({ x: t.x * U, z: t.y * U, rx: .72, rz: .72 }));

    const ROCK_POS = [[46, 72], [89, 54], [36, 48], [94, 90], [50, 128], [86, 134], [38, 152], [96, 158], [78, 28], [40, 26]];
    ROCK_POS.forEach(([x, z]) => {
      put(scene, new T.DodecahedronGeometry(1.35, 0), M("#7d858c"), x, .75, z);
      OBS.push({ x, z, rx: 1.35, rz: 1.35 });
    });
    const FENCE_POS = [[58, 92, 6, .5], [82, 92, 6, .5], [58, 108, 6, .5], [82, 108, 6, .5], [86, 44, .5, 6], [42, 134, 6, .5]];
    FENCE_POS.forEach(([x, z, w, d]) => {
      put(scene, BOX(w, .9, d), M("#6e4923"), x, .45, z);
      OBS.push({ x, z, rx: w / 2 + .35, rz: d / 2 + .35 });
    });
    const CRATE_POS = [[105, 48], [107, 49.5], [61, 86], [79, 86], [76, 126], [30, 140]];
    CRATE_POS.forEach(([x, z]) => {
      put(scene, BOX(1.3, 1.3, 1.3), M("#9c6a34"), x, .65, z);
      OBS.push({ x, z, rx: .9, rz: .9 });
    });

    /* Lamps, Instanced Trees, Sky, Stars, Fireflies */
    const glowMap = ctex(64, 64, g => {
      const r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
      r.addColorStop(0, "rgba(255,210,120,1)"); r.addColorStop(1, "rgba(255,190,90,0)");
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    });
    const glowMat = new T.SpriteMaterial({ map: glowMap, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });
    const glows = [], bulbM = B(0xffe082);
    LAMPS.forEach(([x, y]) => {
      put(scene, CYL(.09, .14, 2.0, 6), M("#4a3320"), x * U, 1.0, y * U);
      put(scene, SPH(.26, 8, 6), bulbM, x * U, 2.15, y * U, true);
      const s = new T.Sprite(glowMat); s.position.set(x * U, 2.15, y * U); s.scale.set(6.0, 6.0, 1); scene.add(s); glows.push(s);
    });
    const nightLights = [new T.PointLight(0xffb85c, 0, 30), new T.PointLight(0xffb85c, 0, 26), new T.PointLight(0x7cc8ff, 0, 28)];
    nightLights[0].position.set(70, 5, 84); nightLights[1].position.set(70, 4, 116); nightLights[2].position.set(115, 4, 156);
    nightLights.forEach(l => scene.add(l));

    (function () {
      const n = TREES.length, tm = new T.Matrix4(), q = new T.Quaternion(), sv = new T.Vector3(), pv = new T.Vector3();
      const trunk = new T.InstancedMesh(CYL(.24, .34, 1.7, 6), M("#5e3c18"), n);
      const pine = TREES.filter(t => t.kind !== 2), sak = TREES.filter(t => t.kind === 2);
      const c1 = new T.InstancedMesh(CONE(1.75, 3.1, 7), M("#2c6b43"), pine.length);
      const c2 = new T.InstancedMesh(CONE(1.3, 2.3, 7), M("#3d8f58"), pine.length);
      const b1 = new T.InstancedMesh(SPH(1.5, 8, 7), M("#f29cb8"), sak.length);
      const b2 = new T.InstancedMesh(SPH(1.05, 8, 7), M("#f7bfd2"), sak.length);
      TREES.forEach((t, i) => { sv.set(t.s, t.s, t.s); pv.set(t.x * U, .85 * t.s, t.y * U); trunk.setMatrixAt(i, tm.compose(pv, q, sv)); });
      pine.forEach((t, i) => { sv.set(t.s, t.s, t.s); pv.set(t.x * U, 2.8 * t.s, t.y * U); c1.setMatrixAt(i, tm.compose(pv, q, sv)); pv.y = 4.3 * t.s; c2.setMatrixAt(i, tm.compose(pv, q, sv)); });
      sak.forEach((t, i) => { sv.set(t.s, t.s * .85, t.s); pv.set(t.x * U, 2.6 * t.s, t.y * U); b1.setMatrixAt(i, tm.compose(pv, q, sv)); pv.set(t.x * U + .55 * t.s, 3.4 * t.s, t.y * U - .35 * t.s); b2.setMatrixAt(i, tm.compose(pv, q, sv)); });
      [trunk, c1, c2, b1, b2].forEach(o => { o.castShadow = o.receiveShadow = true; scene.add(o); });
    })();

    const clouds = (function () {
      const g = new T.Group(), cm = M("#ffffff", { roughness: 1 }), r = rngf(303);
      for (let i = 0; i < 16; i++) {
        const c = new T.Group();
        for (let k = 0; k < 4; k++) put(c, SPH(1.9 + r() * 1.4, 7, 6), cm, (k - 1.5) * 1.8, r() * .7, (r() - .5) * 1.2, true).scale.y = .65;
        c.position.set(-20 + r() * 170, 38 + r() * 10, 10 + r() * 165); c.userData.sp = .55 + r() * .65; g.add(c);
      }
      scene.add(g); return g;
    })();
    const stars = (function () {
      const p = [], r = rngf(11);
      for (let i = 0; i < 480; i++) {
        const a = r() * 6.283, e = .14 + r() * 1.25, d = 210;
        p.push(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d);
      }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      const s = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 2.3, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
      const m = new T.Mesh(SPH(7, 14, 12), B(0xfff4cf)); m.material.fog = false; m.position.set(-85, 105, -110);
      s.add(m); s.frustumCulled = false; scene.add(s); return s;
    })();
    const fireflies = (function () {
      const p = [], r = rngf(77);
      for (let i = 0; i < 85; i++) p.push(8 + r() * 124, .6 + r() * 3.8, 12 + r() * 160);
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      const pts = new T.Points(g, new T.PointsMaterial({ map: glowMap, color: 0xb8ff7a, size: 1.3, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      pts.userData.base = p.slice(); scene.add(pts); return pts;
    })();

    /* Genshin-Style Teleport Waypoints */
    const wpMeshes = WAYPOINTS.map(w => {
      const g = new T.Group(); g.position.set(w.x * U, 0, w.y * U);
      put(g, CYL(1.0, 1.3, .35, 6), M("#70788c"), 0, .18, 0);
      put(g, CYL(.32, .45, 2.2, 6), M("#8f98ad"), 0, 1.25, 0);
      const gem = put(g, new T.OctahedronGeometry(.45, 0), M("#48f0d8", { emissive: 0x1688b8, emissiveIntensity: .9 }), 0, 3.0, 0, true);
      const lbl = label("🌀 " + w.n, "#7beeff"); lbl.position.y = 4.2; lbl.scale.set(4.8, 1.15, 1); g.add(lbl);
      scene.add(g); return { w, g, gem };
    });

    /* 6 Treasure Chests */
    const CHEST_COORDS = [[140, 240], [1260, 240], [160, 1620], [1240, 1660], [520, 1660], [980, 620]];
    const chestMeshes = CHEST_COORDS.map(([x, y], idx) => {
      const g = new T.Group(); g.position.set(x * U, 0, y * U);
      put(g, BOX(1.3, .85, .95), M("#7a4419"), 0, .42, 0);
      const lid = put(g, BOX(1.36, .34, 1.0), M("#d49b27"), 0, .95, 0);
      scene.add(g); return { idx, x, y, g, lid, open: false };
    });

    /* 14 Sparkle Motes */
    const MOTE_COORDS = [[600, 790], [450, 620], [320, 460], [700, 310], [980, 300], [950, 650], [1140, 320], [700, 1020], [700, 1160], [280, 1160], [280, 960], [440, 1520], [920, 1460], [680, 1480]];
    const moteMeshes = MOTE_COORDS.map(([x, y]) => {
      const m = new T.Mesh(new T.OctahedronGeometry(.36, 0), M(0xffe066, { emissive: 0xffa800, emissiveIntensity: .95 }));
      m.position.set(x * U, .8, y * U); scene.add(m);
      return { x, y, cd: 0, m };
    });

    function resolveObstacles(px, py) {
      let x = px * U, z = py * U;
      for (let i = 0; i < OBS.length; i++) {
        const o = OBS[i], dx = x - o.x, dz = z - o.z;
        if (Math.abs(dx) < o.rx && Math.abs(dz) < o.rz) {
          const ox = o.rx - Math.abs(dx), oz = o.rz - Math.abs(dz);
          if (ox < oz) x += dx >= 0 ? ox : -ox; else z += dz >= 0 ? oz : -oz;
        }
      }
      const onBridge = x >= 66.8 && x <= 73.2;
      const onFord = x >= 26.2 && x <= 29.8;
      if (z > RY0 * U - .35 && z < RY1 * U + .35 && !onBridge && !onFord) {
        z = z < 116 ? RY0 * U - .35 : RY1 * U + .35;
      }
      return [clamp(x / U, 20, WW - 20), clamp(z / U, 20, WH - 20)];
    }

    const inMud = (px, py) => MUDS.some(m => Math.hypot(px - m.x, py - m.y) < m.r);

    const dayTop = new T.Color("#3b82d6"), dayH = new T.Color("#9ad8ff");
    const duskTop = new T.Color("#523a78"), duskH = new T.Color("#ff9a62");
    const nightTop = new T.Color("#0b0824"), nightH = new T.Color("#1f1b52");
    const sunDay = new T.Color("#fff5e0"), sunDusk = new T.Color("#ff9b54");

    function updateEnv(clock, camPos, targetX, targetZ) {
      const sun = Math.sin((clock / 60 + .1) * 6.2832), k = clamp(.5 - sun * .9, 0, 1);
      if (k < .5) { const t = k * 2; skyU.uTop.value.copy(dayTop).lerp(duskTop, t); skyU.uHoriz.value.copy(dayH).lerp(duskH, t); }
      else { const t = (k - .5) * 2; skyU.uTop.value.copy(duskTop).lerp(nightTop, t); skyU.uHoriz.value.copy(duskH).lerp(nightH, t); }
      scene.background.copy(skyU.uHoriz.value); scene.fog.color.copy(skyU.uHoriz.value);
      hemi.color.copy(skyU.uHoriz.value).lerp(new T.Color(0xffffff), .4 * (1 - k)); hemi.intensity = 1.05 - .65 * k;
      sunL.intensity = 1.45 * (1 - k) + .04; sunL.color.copy(sunDay).lerp(sunDusk, clamp(k * 2.1, 0, 1));
      moonL.intensity = .65 * k;
      const a = (clock / 60 + .1) * 6.2832;
      sunL.target.position.set(targetX, 0, targetZ);
      sunL.position.set(targetX + Math.cos(a) * 42, 18 + 30 * Math.max(.2, sun), targetZ + 26);
      stars.material.opacity = clamp((k - .48) * 2, 0, 1); stars.visible = k > .48; stars.position.copy(camPos);
      fireflies.material.opacity = .85 * clamp((k - .45) * 2, 0, 1); fireflies.visible = k > .45;
      winM.forEach(m => m.color.copy(wDay).lerp(wNight, clamp(k * 1.6 - .2, 0, 1)));
      const go = clamp(k * 1.5 - .25, 0, 1); glowMat.opacity = .92 * go; glows.forEach(s => s.visible = go > .02);
      nightLights[0].intensity = nightLights[1].intensity = 1.9 * go; nightLights[2].intensity = 2.2 * go;
      return k;
    }

    return { glowMap, bulbM, water, blades, clouds, stars, fireflies, wpMeshes, chestMeshes, moteMeshes, updateEnv, resolveObstacles, inMud };
  }

  Object.assign(PV, { WW, WH, U, RY0, RY1, POI, WAYPOINTS, PATHS, MUDS, QV, buildWorld });
})();
