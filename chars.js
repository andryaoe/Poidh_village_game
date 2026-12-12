window.PV = (() => {
  const T = THREE;
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, flatShading: true, roughness: .88, metalness: .04 }, o));
  const B = c => new T.MeshBasicMaterial({ color: c });
  const BOX = (w, h, d) => new T.BoxGeometry(w, h, d);
  const CYL = (a, b, h, s) => new T.CylinderGeometry(a, b, h, s || 10);
  const SPH = (r, w, h) => new T.SphereGeometry(r, w || 10, h || 8);
  const CONE = (r, h, s) => new T.ConeGeometry(r, h, s || 8);

  function put(p, geo, mat, x, y, z, ns) {
    const o = new T.Mesh(geo, mat); o.position.set(x, y, z);
    if (!ns) { o.castShadow = o.receiveShadow = true; }
    p.add(o); return o;
  }
  function ctex(w, h, fn, srgb = true) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    fn(c.getContext("2d"), w, h);
    const tx = new T.CanvasTexture(c); if (srgb) tx.encoding = T.sRGBEncoding; return tx;
  }
  function rrect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function label(text, color) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
    g.font = "bold 28px Georgia,serif"; g.textAlign = "center"; g.lineWidth = 6; g.strokeStyle = "rgba(10,6,30,.85)";
    g.strokeText(text, 128, 42); g.fillStyle = color || "#fff"; g.fillText(text, 128, 42);
    const s = new T.Sprite(new T.SpriteMaterial({ map: ctex(256, 64, gg => gg.drawImage(c, 0, 0)), depthTest: false, transparent: true }));
    s.scale.set(4.4, 1.1, 1); s.renderOrder = 5; return s;
  }

  /* 5 NPC Bergaya CC0 Warplets (warplore.com): tubuh bulat mungil, mata besar ekspresif */
  const WARPLETS = [
    { n: "Mira", c: "#a678f5", belly: "#e3d4ff", style: "sprout", acc: "#ff6fb5" },
    { n: "Kai", c: "#45d49e", belly: "#c9ffea", style: "headphones", acc: "#e0483e" },
    { n: "Dewi", c: "#f5c542", belly: "#fff2bd", style: "flower", acc: "#ff7eb6" },
    { n: "Rangga", c: "#f06858", belly: "#ffd3cc", style: "dino", acc: "#ffb347" },
    { n: "Lumi", c: "#4e84f0", belly: "#cfe0ff", style: "visor", acc: "#5ef2d6" }
  ];

  function makeHero(scene, bulbM) {
    const g = new T.Group(), rig = new T.Group(); g.add(rig); g.scale.setScalar(.54);
    const fur = M("#7b4b25"), skin = M("#eab896"), blk = M("#181822"), red = M("#d6362c"), gold = M("#ffd23f");
    put(rig, SPH(.92, 14, 12), fur, 0, 1.88, 0).scale.set(1.06, .98, .94);

    const togaTex = ctex(256, 128, gg => {
      gg.fillStyle = "#f4f1ea"; gg.fillRect(0, 0, 256, 128);
      gg.strokeStyle = "#b0241b"; gg.lineWidth = 28; gg.beginPath(); gg.moveTo(64, 6); gg.lineTo(192, 126); gg.stroke();
      gg.strokeStyle = "#d9362b"; gg.lineWidth = 22; gg.beginPath(); gg.moveTo(64, 6); gg.lineTo(192, 126); gg.stroke();
      gg.fillStyle = "#ffd23f"; gg.fillRect(0, 0, 256, 14);
      gg.fillStyle = "#d9362b"; gg.fillRect(0, 0, 256, 6);
    });
    const toga = put(rig, CYL(.87, .96, 1.15, 16), new T.MeshStandardMaterial({ map: togaTex, roughness: .85 }), 0, 1.12, 0);
    toga.rotation.y = Math.PI;

    [-.92, .92].forEach(x => {
      put(rig, SPH(.32, 10, 8), skin, x, 2.12, -.02).scale.set(.52, 1.0, .75);
      put(rig, SPH(.18, 8, 6), M("#c98872"), x * 1.02, 2.12, .06).scale.set(.45, .8, .5);
    });

    put(rig, CYL(.46, .43, .16, 14), gold, 0, 2.74, 0);
    put(rig, CYL(.55, .44, .34, 12), M("#7c3ec4"), 0, 2.94, 0);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      put(rig, CONE(.14, .32, 4), M("#8f4ee0"), Math.sin(a) * .45, 3.22, Math.cos(a) * .45);
      put(rig, new T.OctahedronGeometry(.075, 0), gold, Math.sin(a) * .49, 2.94, Math.cos(a) * .49, true);
    }

    [-.24, .24].forEach(x => put(rig, SPH(.18, 8, 6), B(0xffffff), x, 2.34, .74, true));
    const lensTex = ctex(128, 64, gg => {
      gg.fillStyle = "#143d47"; gg.fillRect(0, 0, 128, 64);
      gg.fillStyle = "#48f0d8";
      gg.beginPath(); gg.moveTo(18, 64); gg.lineTo(44, 0); gg.lineTo(66, 0); gg.lineTo(40, 64); gg.fill();
      gg.beginPath(); gg.moveTo(78, 64); gg.lineTo(100, 0); gg.lineTo(114, 0); gg.lineTo(92, 64); gg.fill();
    });
    const lensMat = new T.MeshBasicMaterial({ map: lensTex });
    [-.26, .26].forEach(x => {
      put(rig, BOX(.46, .32, .12), blk, x, 2.24, .88);
      put(rig, BOX(.38, .24, .04), lensMat, x, 2.24, .94, true);
    });
    put(rig, BOX(.18, .08, .1), blk, 0, 2.28, .88);
    [-.52, .52].forEach(x => put(rig, BOX(.06, .07, .65), blk, x, 2.26, .58));

    put(rig, SPH(.4, 10, 8), skin, 0, 1.98, .78).scale.set(1.38, .6, .7);
    [-.11, .11].forEach(x => put(rig, SPH(.055, 6, 6), blk, x, 2.02, 1.05, true));
    put(rig, BOX(.92, .44, .26), M("#2b1018"), 0, 1.66, .78, true);
    put(rig, SPH(.24, 8, 6), M("#e06d72"), 0, 1.54, .85, true).scale.set(1.35, .45, .8);
    put(rig, SPH(.32, 10, 8), skin, 0, 1.4, .74).scale.set(1.45, .36, .75);
    [-.34, -.17, 0, .17, .34].forEach((x, idx) => {
      const h = idx === 0 || idx === 4 ? .16 : .12;
      put(rig, CONE(.065, h, 4), B(0xffffff), x, 1.82, .91, true).rotation.x = Math.PI;
      put(rig, CONE(.06, h, 4), B(0xffffff), x, 1.50, .91, true);
    });

    const armL = new T.Group(); armL.position.set(.96, 1.42, 0); rig.add(armL);
    put(armL, CYL(.22, .27, .42, 8), M("#f4f1ea"), 0, -.12, 0);
    put(armL, CYL(.28, .28, .08, 8), red, 0, -.32, 0);
    put(armL, CYL(.15, .17, .46, 8), fur, 0, -.54, 0);
    put(armL, SPH(.16, 7, 6), skin, 0, -.8, .04);

    const armR = new T.Group(); armR.position.set(-.96, 1.42, 0); rig.add(armR);
    put(armR, CYL(.22, .27, .42, 8), M("#f4f1ea"), 0, -.12, 0);
    put(armR, CYL(.28, .28, .08, 8), red, 0, -.32, 0);
    put(armR, CYL(.15, .17, .46, 8), fur, 0, -.54, 0);
    put(armR, SPH(.16, 7, 6), skin, 0, -.8, .04);

    const bTex = ctex(128, 128, gg => {
      gg.fillStyle = "#e87224"; gg.fillRect(0, 0, 128, 128);
      gg.strokeStyle = "#2b1608"; gg.lineWidth = 5;
      gg.beginPath(); gg.moveTo(0, 64); gg.lineTo(128, 64); gg.moveTo(64, 0); gg.lineTo(64, 128); gg.stroke();
      gg.beginPath(); gg.arc(64, 64, 38, 0, 7); gg.stroke();
    });
    const ball = put(armR, SPH(.48, 14, 12), new T.MeshStandardMaterial({ map: bTex, roughness: .7 }), -.26, -.85, .15);

    const legL = new T.Group(); legL.position.set(.42, .52, 0); rig.add(legL);
    put(legL, CYL(.2, .18, .48, 8), fur, 0, -.18, 0);
    put(legL, SPH(.22, 8, 6), skin, 0, -.42, .1).scale.set(1.0, .6, 1.35);

    const legR = new T.Group(); legR.position.set(-.42, .52, 0); rig.add(legR);
    put(legR, CYL(.2, .18, .48, 8), fur, 0, -.18, 0);
    put(legR, SPH(.22, 8, 6), skin, 0, -.42, .1).scale.set(1.0, .6, 1.35);

    put(rig, BOX(.42, .28, .22), M("#232536"), .45, 1.25, .86);
    put(rig, CYL(.11, .11, .12, 8), M("#7ceeff"), .45, 1.25, .98).rotation.x = Math.PI / 2;
    put(rig, CYL(.04, .04, .9, 4), M("#4a3320"), .95, 2.0, -.25, true);
    put(rig, SPH(.24, 8, 6), bulbM, .95, 2.48, -.25, true);

    const l = label("You"); l.scale.set(4.2, 1.05, 1); l.position.y = 4.4; g.add(l);
    g.userData = { rig, armL, armR, legL, legR, ball };
    scene.add(g); return g;
  }

  function makeWarpletNPC(scene, cfg) {
    const g = new T.Group(), rig = new T.Group(); g.add(rig); g.scale.setScalar(.55);
    const bodyMat = M(cfg.c), bellyMat = M(cfg.belly), blk = B(0x161224);

    // Tubuh bulat khas Warplet (warplore.com)
    put(rig, SPH(.9, 14, 12), bodyMat, 0, 1.35, 0).scale.set(1.05, 1.08, .96);
    put(rig, SPH(.64, 10, 8), bellyMat, 0, 1.15, .42).scale.set(1.0, .95, .6);
    // Telinga bulat
    [-.78, .78].forEach(x => put(rig, SPH(.26, 8, 6), bodyMat, x, 2.0, 0).scale.set(.7, 1.1, .6));

    // Mata besar khas Warplet atau visor futuristik
    if (cfg.style === "visor") {
      put(rig, BOX(1.18, .42, .22), M("#1b1f38"), 0, 1.62, .78);
      put(rig, BOX(1.04, .28, .05), B(cfg.acc), 0, 1.62, .9, true);
    } else {
      [-.28, .28].forEach(x => {
        put(rig, SPH(.24, 10, 8), B(0xffffff), x, 1.64, .76, true);
        put(rig, SPH(.13, 8, 6), blk, x, 1.64, .92, true);
        put(rig, SPH(.05, 6, 6), B(0xffffff), x + .05, 1.7, 1.01, true);
      });
    }
    // Senyum lucu
    put(rig, BOX(.38, .12, .12), M("#2a1018"), 0, 1.24, .88, true);

    // Aksesori unik tiap Warplet
    if (cfg.style === "sprout") {
      put(rig, CYL(.05, .05, .45, 6), M("#43b567"), 0, 2.45, 0);
      put(rig, SPH(.18, 6, 5), M("#68e38c"), -.16, 2.66, 0).scale.set(1.4, .5, .8);
      put(rig, SPH(.18, 6, 5), M("#68e38c"), .16, 2.66, 0).scale.set(1.4, .5, .8);
      put(rig, CYL(.82, .88, .22, 12), M(cfg.acc), 0, .82, 0);
    } else if (cfg.style === "headphones") {
      put(rig, new T.TorusGeometry(.86, .09, 6, 16, Math.PI), M("#25283d"), 0, 1.6, 0);
      [-.88, .88].forEach(x => put(rig, CYL(.26, .26, .2, 8), M(cfg.acc), x, 1.62, 0).rotation.z = Math.PI / 2);
    } else if (cfg.style === "flower") {
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2;
        put(rig, SPH(.17, 6, 5), B(cfg.acc), Math.sin(a) * .45, 2.32, Math.cos(a) * .45, true);
      }
      put(rig, SPH(.16, 6, 5), B(0xffe066), 0, 2.38, 0, true);
    } else if (cfg.style === "dino") {
      [-.2, .15, .45].forEach((y, i) => put(rig, CONE(.18, .38, 4), M(cfg.acc), 0, 2.35 - i * .35, -.35 - i * .35).rotation.x = -.7);
    } else {
      put(rig, CONE(.72, .85, 8), M("#262254"), 0, 2.55, -.05);
      put(rig, CYL(.95, .95, .1, 10), M("#262254"), 0, 2.2, -.05);
    }

    const armL = put(rig, SPH(.22, 7, 6), bodyMat, .92, 1.12, 0); armL.scale.set(.8, 1.4, .8);
    const armR = put(rig, SPH(.22, 7, 6), bodyMat, -.92, 1.12, 0); armR.scale.set(.8, 1.4, .8);
    const legL = put(rig, SPH(.24, 7, 6), bodyMat, .38, .28, .08); legL.scale.set(.9, .7, 1.3);
    const legR = put(rig, SPH(.24, 7, 6), bodyMat, -.38, .28, .08); legR.scale.set(.9, .7, 1.3);

    const l = label(cfg.n); l.scale.set(4.0, 1.0, 1); l.position.y = 3.6; g.add(l);
    g.userData = { rig, armL, armR, legL, legR };
    scene.add(g); return g;
  }

  function animChar(g, moving, t, clock) {
    const u = g.userData;
    if (moving) {
      const s = Math.sin(t); u.rig.position.y = Math.abs(s) * .16;
      u.armL.rotation.x = s * .65; u.armR.rotation.x = -s * .65;
      u.legL.rotation.x = -s * .7; u.legR.rotation.x = s * .7;
      if (u.ball) u.ball.position.y = -.78 + Math.abs(Math.sin(t * 1.4)) * .28;
    } else {
      u.rig.position.y *= .8; u.armL.rotation.x *= .8; u.armR.rotation.x *= .8;
      u.legL.rotation.x *= .8; u.legR.rotation.x *= .8;
      if (u.ball) u.ball.position.y = -.85 + Math.sin(clock * 3) * .04;
    }
  }

  function setBubble(b, text) {
    if (b.bs) { b.g.remove(b.bs); b.bs.material.map.dispose(); b.bs = null; }
    if (!text) return;
    const tx = ctex(400, 68, g => {
      g.fillStyle = "#fff8e6"; g.strokeStyle = "#7a4b12"; g.lineWidth = 4; rrect(g, 6, 6, 388, 48, 16); g.fill(); g.stroke();
      g.fillStyle = "#2a1a00"; g.font = "bold 20px Georgia,serif"; g.textAlign = "center"; g.fillText(text, 200, 37);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
    s.scale.set(8.6, 1.5, 1); s.position.y = 5.4; s.renderOrder = 6; b.g.add(s); b.bs = s;
  }

  function makeImp(scene, isBoss) {
    const g = new T.Group(); g.scale.setScalar(isBoss ? 1.15 : .7);
    const body = M(isBoss ? "#590d3a" : "#3b155e", { emissive: isBoss ? 0x991144 : 0x6215a8, emissiveIntensity: .85 });
    put(g, CONE(.72, 1.65, 7), body, 0, 1.1, 0);
    put(g, SPH(.54, 9, 7), body, 0, 1.85, 0);
    put(g, CONE(.16, .55, 4), M("#ff4fd8"), -.32, 2.38, 0).rotation.z = .3;
    put(g, CONE(.16, .55, 4), M("#ff4fd8"), .32, 2.38, 0).rotation.z = -.3;
    put(g, SPH(.11, 6, 6), B(0xff3864), -.18, 1.9, .46, true);
    put(g, SPH(.11, 6, 6), B(0xff3864), .18, 1.9, .46, true);
    const aura = new T.Mesh(new T.RingGeometry(1.1, 1.4, 22), B(0xff3864));
    aura.material.transparent = true; aura.material.opacity = .48; aura.material.side = T.DoubleSide;
    aura.rotation.x = -Math.PI / 2; aura.position.y = .12; g.add(aura);
    const tag = label(isBoss ? "👹 BOSS" : "😈", isBoss ? "#ff5277" : "#ff7eb6");
    tag.scale.set(isBoss ? 3.4 : 2.5, .8, 1); tag.position.y = 3.2; g.add(tag);
    scene.add(g); return { g, aura };
  }

  function makeSubject(id, glowMap) {
    const g = new T.Group(), add = (geo, mat, x, y, z, rot) => {
      const o = put(g, geo, mat, x, y, z, true); if (rot) o.rotation.set(rot[0], rot[1], rot[2]); return o;
    };
    if (id === "well") {
      const m = M(0xcff6ff, { emissive: 0x4fc3f7, emissiveIntensity: .9, transparent: true, opacity: .82 });
      add(SPH(.9, 10, 8), m, 0, .9, 0).scale.set(1.5, .85, .85); add(SPH(.56, 10, 8), m, 1.25, 1.35, 0);
      add(CONE(.22, .55, 4), m, 1.3, 1.9, .3); add(CONE(.22, .55, 4), m, 1.3, 1.9, -.3);
      g.userData.tail = add(CYL(.1, .18, 1.65, 6), m, -1.5, 1.35, 0, [0, 0, 1]);
      add(SPH(.11, 6, 6), B(0xffe95c), 1.72, 1.42, .25); add(SPH(.11, 6, 6), B(0xffe95c), 1.72, 1.42, -.25);
    } else if (id === "market") {
      const m = M("#2a2c3b"), f = M("#f0c270");
      add(SPH(.65, 8, 6), m, 0, 0, 0).scale.set(1.35, .8, .8); add(SPH(.38, 8, 6), m, .82, .32, 0);
      add(CONE(.16, .55, 5), B(0xff9f2e), 1.25, .3, 0, [0, 0, -Math.PI / 2]);
      add(SPH(.26, 7, 6), f, 1.5, .15, 0).scale.set(1.5, .8, 1);
      ["wl", "wr"].forEach((k, i) => {
        const w = new T.Group(); w.position.set(0, .3, i ? -.4 : .4);
        put(w, BOX(.95, .07, 1.55), m, 0, 0, i ? -.75 : .75, true); g.add(w); g.userData[k] = w;
      });
    } else if (id === "bridge") {
      const m = M("#ffae19", { emissive: 0x8a4800, emissiveIntensity: .55, roughness: .35 });
      add(SPH(.85, 10, 8), m, 0, 0, 0).scale.set(1.6, .72, .55); add(CONE(.55, 1.1, 4), m, -1.45, 0, 0, [0, 0, Math.PI / 2]);
      add(BOX(.5, .45, .08), M("#ffd866"), 0, .55, 0, [0, 0, -.3]);
      add(SPH(.11, 6, 6), B(0x111111), .95, .18, .36); add(SPH(.11, 6, 6), B(0x111111), .95, .18, -.36);
    } else if (id === "grove") {
      add(CYL(.5, .65, 1.15, 10), M("#fff2d6"), 0, .6, 0);
      add(new T.SphereGeometry(1.25, 12, 8, 0, 6.283, 0, 1.6), M("#e84855", { emissive: 0x4a0c14, emissiveIntensity: .4 }), 0, 1.1, 0);
      add(SPH(.22, 6, 6), B(0xfff5d6), -.5, 1.75, .45); add(SPH(.18, 6, 6), B(0xfff5d6), .55, 1.65, .35);
      add(SPH(.1, 6, 6), B(0x1e1828), -.2, .75, .56); add(SPH(.1, 6, 6), B(0x1e1828), .2, .75, .56);
    } else if (id === "windmill") {
      const m = M("#7a5c45"), b = M("#e8dcc4");
      add(SPH(.75, 9, 7), m, 0, 0, 0).scale.set(1.0, 1.25, .95); add(SPH(.52, 9, 7), b, 0, .85, .15);
      add(SPH(.14, 6, 6), B(0xffc93c), -.22, .95, .58); add(SPH(.14, 6, 6), B(0xffc93c), .22, .95, .58);
      add(CONE(.14, .32, 4), B(0xff8c24), 0, .82, .65, [Math.PI / 2, 0, 0]);
      ["wl", "wr"].forEach((k, i) => {
        const w = new T.Group(); w.position.set(i ? -.5 : .5, .3, 0);
        put(w, BOX(.1, .2, 2.0), m, i ? -.95 : .95, 0, 0, true).rotation.y = Math.PI / 2;
        g.add(w); g.userData[k] = w;
      });
    } else if (id === "ruins") {
      // Bounty ke-7: Crystal Wyvern di Ancient Ruins!
      const m = M("#7d5cff", { emissive: 0x3b22b8, emissiveIntensity: .85 });
      add(SPH(.85, 10, 8), m, 0, 0, 0).scale.set(1.6, .75, .65);
      add(SPH(.52, 9, 7), m, 1.25, .35, 0);
      add(CONE(.18, .6, 4), B(0x7beeff), 1.1, .95, .25); add(CONE(.18, .6, 4), B(0x7beeff), 1.1, .95, -.25);
      add(SPH(.11, 6, 6), B(0xffea5c), 1.6, .45, .25); add(SPH(.11, 6, 6), B(0xffea5c), 1.6, .45, -.25);
      g.userData.tail = add(CONE(.35, 1.8, 5), m, -1.6, 0, 0, [0, 0, Math.PI / 2]);
      ["wl", "wr"].forEach((k, i) => {
        const w = new T.Group(); w.position.set(0, .35, i ? -.45 : .45);
        put(w, BOX(1.1, .08, 1.9), M("#5eeeff", { emissive: 0x1688a8, emissiveIntensity: .6 }), 0, 0, i ? -.95 : .95, true);
        g.add(w); g.userData[k] = w;
      });
    } else {
      const m = M(0xffffff, { emissive: 0x7ec8ff, emissiveIntensity: 1.0, transparent: true, opacity: .86 });
      add(SPH(.85, 12, 10), m, 0, 1.7, 0); add(CYL(.85, 1.3, 1.85, 10), m, 0, .8, 0);
      add(SPH(.12, 6, 6), B(0x121238), .32, 1.85, .74); add(SPH(.12, 6, 6), B(0x121238), -.32, 1.85, .74);
      const orbs = new T.Group(); orbs.position.y = 1.4;
      for (let i = 0; i < 3; i++) { const a = i * 2.094; put(orbs, SPH(.24, 8, 6), B(0x88e0ff), Math.cos(a) * 1.9, Math.sin(i) * .3, Math.sin(a) * 1.9, true); }
      g.add(orbs); g.userData.orbs = orbs;
      const s = new T.Sprite(new T.SpriteMaterial({ map: glowMap, color: 0x7ed4ff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .85 }));
      s.scale.set(7.5, 7.5, 1); s.position.y = 1.4; g.add(s);
    }
    g.scale.setScalar(.55); return g;
  }

  return { T, M, B, BOX, CYL, SPH, CONE, put, ctex, rrect, label, WARPLETS, makeHero, makeWarpletNPC, animChar, setBubble, makeImp, makeSubject };
})();
