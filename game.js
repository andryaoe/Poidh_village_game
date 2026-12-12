(() => {
  const { T, B, CYL, CONE, rrect, WARPLETS, makeHero, makeWarpletNPC, animChar, setBubble, makeImp, makeSubject,
    WW, WH, U, RY0, RY1, POI, WAYPOINTS, PATHS, QV, buildWorld } = PV;

  const BOUNTY_URL = "https://poidh.xyz/base/bounty/1584";
  const SAVE_KEY = "poidh_village_3d_v5";
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eth = v => (v / 1000).toFixed(3);
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  const QS = [
    { id: "market", type: "solo", creator: "Dewi", time: 50, t: "Bread-thief crow", d: "Solo bounty by Dewi: catch the crow stealing bread. Instant confirmation!", s: "🐦‍⬛", r: 25, contrib: [["Dewi", 25]] },
    { id: "well", type: "open", creator: "Mira", time: 55, t: "Ghost cat at the well", d: "Open bounty: prove the glowing spectral cat prowls the old well.", s: "🐈‍⬛", r: 30, contrib: [["Mira", 15], ["Kai", 10], ["Dewi", 5]] },
    { id: "grove", type: "solo", creator: "Kai", time: 65, t: "Toadstool sprite", d: "Solo bounty by Kai: snap the hopping mushroom sprite in Fairy Grove.", s: "🍄", r: 35, contrib: [["Kai", 35]] },
    { id: "bridge", type: "open", creator: "Lumi", time: 55, t: "Leaping golden koi", d: "Open bounty: photograph the golden koi mid-leap east of the bridge.", s: "🐟", r: 40, contrib: [["Lumi", 20], ["Rangga", 12], ["Mira", 8]] },
    { id: "windmill", type: "open", creator: "Rangga", time: 60, t: "Starlight owl", d: "Open bounty: snap the owl gliding past the spinning windmill blades.", s: "🦉", r: 45, contrib: [["Rangga", 20], ["Mira", 15], ["Lumi", 10]] },
    { id: "ruins", type: "open", creator: "Kai", time: 70, t: "Crystal wyvern", d: "Open bounty: snap the rare Crystal Wyvern above Ancient Ruins (guarded by Boss!).", s: "🐉", r: 55, contrib: [["Kai", 25], ["Mira", 15], ["Lumi", 15]] },
    { id: "shrine", type: "open", creator: "Mira", time: 75, night: 1, t: "Lantern spirit", d: "Open bounty (Night): capture the shrine spirit lighting its blue orbs.", s: "👻", r: 65, contrib: [["Mira", 15], ["Kai", 15], ["Dewi", 15], ["Rangga", 10], ["Lumi", 10]] }
  ];
  const QI = Object.fromEntries(QS.map(q => [q.id, q]));
  const SAY = [
    "Love the crown & shades!", "Unlock Waypoints to fast-travel!", "Watch out for the Ruins Boss!",
    "Use ⚡ FLASH to stun Imps!", "Pinch 2 fingers to zoom in!", "Boost open bounties at the Board!"
  ];

  const cv = $("cv"), vf = $("vf"), vctx = vf.getContext("2d"), mctx = $("mm").getContext("2d");
  let VW = innerWidth, VH = innerHeight, DPR = 1;
  T.ColorManagement.legacyMode = false;
  const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, .1, 320);
  scene.background = new T.Color("#8fd0ff"); scene.fog = new T.Fog(0x8fd0ff, 68, 190);
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight;
    renderer.setPixelRatio(Math.min(1.6, DPR));
    renderer.setSize(VW, VH); camera.aspect = VW / VH; camera.updateProjectionMatrix();
    vf.width = VW * DPR; vf.height = VH * DPR; vf.style.width = VW + "px"; vf.style.height = VH + "px";
  }
  addEventListener("resize", resize); resize();

  const W = buildWorld(scene);
  const pl = makeHero(scene, W.bulbM);
  const plLight = new T.PointLight(0xffc978, 0, 24); plLight.position.set(.95, 2.6, -.25); pl.add(plLight);

  const beam = new T.Mesh(CYL(.5, .5, 18, 12), B(0xffb347));
  beam.material.transparent = true; beam.material.opacity = .25; beam.material.blending = T.AdditiveBlending; beam.material.depthWrite = false; beam.material.fog = false;
  scene.add(beam);
  const arrow = new T.Mesh(CONE(.75, 1.5, 4), B(0xffb347)); arrow.rotation.x = Math.PI; scene.add(arrow);
  const ring = new T.Mesh(new T.RingGeometry(.4, .65, 24), B(0xffffff));
  ring.material.transparent = true; ring.material.side = T.DoubleSide; ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
  const flashWave = new T.Mesh(new T.RingGeometry(.6, 1.0, 28), B(0x7beeff));
  flashWave.material.transparent = true; flashWave.material.opacity = 0; flashWave.material.side = T.DoubleSide; flashWave.rotation.x = -Math.PI / 2; flashWave.visible = false; scene.add(flashWave);

  const ENEMIES = [
    { hx: 340, hy: 560, x: 340, y: 560, ang: 0, rad: 95, stun: 0, fy: 0, boss: false },
    { hx: 1030, hy: 340, x: 1030, y: 340, ang: 2, rad: 100, stun: 0, fy: 0, boss: false },
    { hx: 700, hy: 1290, x: 700, y: 1290, ang: 4, rad: 110, stun: 0, fy: 0, boss: false },
    { hx: 310, hy: 1350, x: 310, y: 1350, ang: 1, rad: 105, stun: 0, fy: 0, boss: false },
    { hx: 640, hy: 1510, x: 640, y: 1510, ang: 3, rad: 125, stun: 0, fy: 0, boss: true }
  ];
  ENEMIES.forEach(e => { const m = makeImp(scene, e.boss); e.g = m.g; e.aura = m.aura; });

  let S, bots, bots3d = null, tap = null, joy = null, camDrag = null, lastLabel = "", actFn = null, muted = false;
  const ptrs = new Map(); let pinchD = 0;

  function initBots() {
    bots = WARPLETS.map((cfg, i) => ({
      n: cfg.n, cfg, x: 460 + i * 115, y: i === 4 ? 1380 : 790 + i * 42, tx: 0, ty: 0,
      w: Math.random() * 3, bub: "", bt: 0, rep: 25 + Math.floor(Math.random() * 60), south: i === 4, fy: 0
    }));
  }
  function ensureBots() {
    if (bots3d === bots) return;
    if (bots3d) bots3d.forEach(b => scene.remove(b.g));
    bots.forEach(b => { b.g = makeWarpletNPC(scene, b.cfg); });
    bots3d = bots;
  }
  function defaultState() {
    const q = {}, b = {}; QS.forEach(x => { q[x.id] = "open"; b[x.id] = 0; });
    return {
      mode: "world", clock: 9, rep: 0, pool: 0, pending: 0, boosted: 0, nextNft: 1,
      streak: 0, wave: 1, bountyTime: 0, camTime: 22, dash: 0, dashCd: 0, invuln: 0, shake: 0,
      stamina: 100, worldZoom: .92, px: 700, py: 930, fy: 0, route: [], walk: 0,
      quests: q, boosts: b, unlockedWp: ["plaza"], openedChests: [],
      active: null, photos: [], zoom: 1, cq: null, busy: false
    };
  }
  const totalPool = q => Math.round((q.r * (1 + (S.wave - 1) * .25)) + (S.boosts[q.id] || 0));
  const getContributors = q => {
    const list = q.contrib.map(([n, a]) => [n, a]);
    const myB = S.boosts[q.id] || 0;
    if (myB > 0) list.push(["You", myB]);
    return list;
  };
  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        rep: S.rep, pool: S.pool, pending: S.pending, boosted: S.boosted, nextNft: S.nextNft,
        streak: S.streak, wave: S.wave, quests: S.quests, boosts: S.boosts, active: S.active,
        bountyTime: S.bountyTime, unlockedWp: S.unlockedWp, openedChests: S.openedChests, photos: S.photos
      }));
    } catch (e) {}
  }
  function loadGame() {
    S = defaultState(); initBots();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        ["rep", "pool", "pending", "boosted", "nextNft", "streak", "wave", "bountyTime"].forEach(k => { if (typeof d[k] === "number") S[k] = d[k]; });
        if (d.quests) Object.assign(S.quests, d.quests);
        if (d.boosts) Object.assign(S.boosts, d.boosts);
        if (Array.isArray(d.unlockedWp)) S.unlockedWp = d.unlockedWp;
        if (Array.isArray(d.openedChests)) S.openedChests = d.openedChests;
        if (d.active && QI[d.active]) S.active = d.active;
        if (Array.isArray(d.photos)) S.photos = d.photos;
      }
    } catch (e) {}
    W.chestMeshes.forEach(c => {
      if (S.openedChests.includes(c.idx)) { c.open = true; c.lid.rotation.x = -1.1; c.lid.position.set(0, 1.12, -.32); }
    });
    hud();
  }
  function resetGame() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    W.chestMeshes.forEach(c => { c.open = false; c.lid.rotation.x = 0; c.lid.position.set(0, .95, 0); });
    S = defaultState(); initBots(); hud();
  }
  const isNight = () => Math.sin((S.clock / 60 + .1) * 6.2832) < -.15;

  let ac;
  function tone(f, d, type, vol) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "triangle"; o.frequency.setValueAtTime(f, ac.currentTime);
      g.gain.setValueAtTime(vol || .06, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0008, ac.currentTime + d);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
    } catch (e) {}
  }
  const sfxShutter = () => { tone(920, .04, "square", .05); setTimeout(() => tone(420, .07, "triangle", .07), 35); };
  const sfxWin = () => [523, 659, 784, 1046].forEach((n, i) => setTimeout(() => tone(n, .22, "triangle", .07), i * 85));
  const sfxLose = () => [300, 230, 170].forEach((n, i) => setTimeout(() => tone(n, .24, "sawtooth", .045), i * 110));
  const sfxHurt = () => { tone(160, .18, "sawtooth", .08); setTimeout(() => tone(110, .2, "sawtooth", .06), 70); };
  const sfxDash = () => { tone(620, .08, "sine", .06); setTimeout(() => tone(940, .12, "triangle", .06), 40); };

  let tt;
  function toast(m) {
    const t = $("toast"); t.textContent = m; t.classList.add("on");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600);
  }
  const ov = h => { $("ov").innerHTML = '<div class="panel">' + h + "</div>"; $("ov").classList.add("on"); };
  const closeOv = () => { $("ov").classList.remove("on"); $("ov").innerHTML = ""; };
  const ovOn = () => $("ov").classList.contains("on");

  function hud() {
    $("rep").textContent = S.rep; $("pool").textContent = eth(S.pool);
    $("wdBadge").style.display = S.pending > 0 ? "inline-block" : "none";
    $("wdBadge").textContent = "+Ξ" + eth(S.pending);
    const pend = S.photos.filter(p => p.status === "pending").length, a = S.active && QI[S.active];
    const doneCount = QS.filter(q => S.quests[q.id] === "done").length;
    const mult = (1 + Math.min(S.streak, 6) * .25).toFixed(2);
    const qEl = $("qText");
    if (a) {
      const tStr = Math.ceil(S.bountyTime);
      qEl.innerHTML = "📜 <b>" + a.t + "</b> → " + POI[a.id].n +
        '<small class="' + (tStr <= 12 ? "warn" : "") + '">⏱ ' + tStr + "s · Ξ " + eth(totalPool(a)) +
        (S.streak > 0 ? " · 🔥 x" + mult : "") + (a.night ? " · 🌙 Night" : "") + "</small>";
    } else if (pend) qEl.innerHTML = "📸 <b>Submit Claim NFT</b><small>Walk or Teleport to Village Hall</small>";
    else if (S.pending > 0) qEl.innerHTML = "💸 <b>Pull-Payment Ready!</b><small>Tap ⭐/Ξ badge (top-left) to withdraw Ξ " + eth(S.pending) + "</small>";
    else qEl.innerHTML = "📜 <b>Wave " + S.wave + "</b> · Open Bounty Board<small>" + doneCount + "/" + QS.length + " done · Pinch 2 fingers to zoom</small>";
  }
  const bountyLink = '<p><a href="' + BOUNTY_URL + '" target="_blank" rel="noopener">Base Bounty #1584</a> · <a href="https://poidh.xyz" target="_blank" rel="noopener">poidh.xyz</a></p>';

  function intro() {
    S.mode = "intro";
    ov('<span class="tag">poidh v3 · warplets · open world</span><h1>Poidh Village 3D</h1>' +
      '<p>Explore the expanded 4-biome village as the <b>Warplet King</b>! Unlock <b>Teleport Waypoints</b>, loot hidden chests, dodge Imps &amp; the Ruins Boss, and win <b>ETH-weighted votes</b>.</p>' +
      '<p><b>Controls:</b> Tap or drag thumbstick · <b>Pinch 2 fingers</b> to zoom in/out · <b>⚡ FLASH</b> stuns enemies.</p>' +
      '<button class="b" id="go">Start Hunting</button>' + bountyLink);
    $("go").onclick = () => { closeOv(); S.mode = "world"; toast("Pinch 2 fingers anytime to zoom in on your hero!"); tone(540, .14); buzz(15); };
  }
  function openMap() {
    S.mode = "panel";
    ov("<h2>🗺 Teleport Waypoints</h2><p style='font-size:12px;margin-top:0'>Discover glowing Waypoints in the world to fast-travel instantly!</p>" +
      WAYPOINTS.map(w => {
        const unlocked = S.unlockedWp.includes(w.id);
        return '<div class="qcard"><b>🌀 ' + w.n + "</b><small>" + (unlocked ? "Unlocked · Ready for fast-travel" : "Locked · Walk near this waypoint to unlock") +
          '</small><div class="qrow"><button data-wp="' + w.id + '"' + (unlocked ? "" : " disabled") + ">" + (unlocked ? "Teleport Here" : "Locked") + "</button></div></div>";
      }).join("") + '<button class="b" id="x">Close</button>');
    document.querySelectorAll("[data-wp]").forEach(b => b.onclick = () => {
      const w = WAYPOINTS.find(x => x.id === b.dataset.wp);
      if (!w) return;
      S.px = w.x; S.py = w.y + 30; S.route = [];
      closeOv(); S.mode = "world"; sfxDash(); buzz(20);
      toast("🌀 Teleported to " + w.n + "!");
    });
    $("x").onclick = () => { closeOv(); S.mode = "world"; };
  }

  function openBoard() {
    S.mode = "panel";
    const st = { open: "Open", active: "In progress", pending: "Awaiting confirmation", done: "Completed ✔" };
    ov("<h2>📜 poidh Bounty Board (Wave " + S.wave + ")</h2><p style='font-size:12px;margin-top:0'>Beat the clock for Speed Bonus! Boost Open bounties for voting weight.</p>" +
      QS.map(q => {
        const doneOrPend = S.quests[q.id] === "pending" || S.quests[q.id] === "done";
        const contribs = getContributors(q).map(([n, a]) => n + " (Ξ" + eth(a) + ")").join(", ");
        const canBoost = q.type === "open" && !doneOrPend && S.pool >= 5;
        return '<div class="qcard"><span class="pill ' + q.type + '">' + q.type + "</span> " + q.s + " <b>" + q.t + "</b>" +
          "<small>" + q.d + "</small>" +
          "<small><b>Pool: Ξ " + eth(totalPool(q)) + "</b> · ⏱ " + q.time + "s · " + (q.night ? "🌙 Night · " : "") + st[S.quests[q.id]] + "</small>" +
          "<small>Funders: " + contribs + "</small>" +
          '<div class="qrow"><button data-acc="' + q.id + '"' + (doneOrPend ? " disabled" : "") + ">" +
          (S.quests[q.id] === "active" ? "Active (" + Math.ceil(S.bountyTime) + "s)" : "Accept (" + q.time + "s)") + "</button>" +
          (q.type === "open" ? '<button class="boost" data-bst="' + q.id + '"' + (canBoost ? "" : " disabled") + ">🚀 Boost +Ξ0.005</button>" : "") +
          "</div></div>";
      }).join("") + '<button class="b" id="x">Close</button>');
    document.querySelectorAll("[data-acc]").forEach(b => b.onclick = () => {
      const id = b.dataset.acc, q = QI[id];
      if (S.active && S.quests[S.active] === "active") S.quests[S.active] = "open";
      S.active = id; S.quests[id] = "active"; S.bountyTime = q.time;
      closeOv(); S.mode = "world"; hud(); saveGame(); tone(680, .12); buzz(15);
      toast("⏱ " + q.time + "s timer started!");
    });
    document.querySelectorAll("[data-bst]").forEach(b => b.onclick = () => {
      const id = b.dataset.bst; if (S.pool < 5) return;
      S.pool -= 5; S.boosts[id] = (S.boosts[id] || 0) + 5; S.boosted += 5; S.rep += 5;
      hud(); saveGame(); tone(820, .14); buzz(20);
      toast("Boosted +Ξ0.005! +5 poidh Score & voting weight."); openBoard();
    });
    $("x").onclick = () => { closeOv(); S.mode = "world"; };
  }

  function openProfile() {
    S.mode = "panel";
    const wonN = S.photos.filter(p => p.status === "won").length, burnN = S.photos.filter(p => p.status === "rejected").length;
    ov('<span class="tag">Base Network · poidh v3 Profile</span><h2>👑 Warplet King Profile</h2>' +
      '<div class="statsBox">' +
      '<div class="scell"><b>⭐ ' + S.rep + '</b><small>poidh Score (Streak ' + S.streak + ')</small></div>' +
      '<div class="scell"><b>Ξ ' + eth(S.pool) + '</b><small>Wallet Balance</small></div>' +
      '<div class="scell"><b>' + wonN + ' / ' + burnN + '</b><small>Claim NFTs (Won/Burned)</small></div>' +
      '<div class="scell"><b>' + S.openedChests.length + '/6 · ' + S.unlockedWp.length + '/3</b><small>Chests · Waypoints</small></div>' +
      '</div>' +
      (S.pending > 0 ? '<p><b>Pull-Payment Ready:</b> Withdraw your won ETH safely.</p><button class="b wd" id="wd">💸 Withdraw Ξ ' + eth(S.pending) + '</button>'
        : '<p style="font-size:13px">No pending withdrawals. Complete bounties or open chests!</p>') +
      bountyLink + '<button class="b" id="x">Close</button>');
    if ($("wd")) $("wd").onclick = () => {
      const amt = S.pending; S.pool += amt; S.pending = 0; S.rep += 3;
      sfxWin(); buzz([25, 40, 25]); hud(); saveGame(); toast("Withdrew Ξ " + eth(amt) + "!"); openProfile();
    };
    $("x").onclick = () => { closeOv(); S.mode = "world"; };
  }

  function makeClaimCard(p, cb) {
    const c = document.createElement("canvas"); c.width = 520; c.height = 670; const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 0, 670); grad.addColorStop(0, "#191246"); grad.addColorStop(1, "#0f0a2b");
    g.fillStyle = grad; g.fillRect(0, 0, 520, 670);
    g.strokeStyle = "#ffb347"; g.lineWidth = 6; rrect(g, 14, 14, 492, 642, 22); g.stroke();
    g.fillStyle = "#ffb347"; g.font = "bold 17px Georgia,serif"; g.textAlign = "center";
    g.fillText("POIDH VILLAGE 3D · CLAIM NFT #" + String(p.nftId).padStart(3, "0"), 260, 52);
    g.fillStyle = "#fffaf0"; rrect(g, 52, 72, 416, 444, 10); g.fill();
    const im = new Image();
    im.onload = () => {
      g.drawImage(im, 72, 92, 376, 376);
      g.fillStyle = "#2a1a00"; g.font = "bold 21px Georgia,serif"; g.fillText(p.title, 260, 498);
      const q = QI[p.id];
      g.fillStyle = "#ffe8b3"; g.font = "bold 19px Georgia,serif";
      g.fillText("Pool: Ξ " + eth(totalPool(q) + (p.speedBonus || 0)) + "   |   Quality: " + p.acc + "%" + (p.action ? " ⚡" : ""), 260, 558);
      const stCol = p.status === "won" ? "#4ee2a8" : p.status === "rejected" ? "#ff6b5e" : "#ffb347";
      const stTxt = p.status === "won" ? "✔ NFT COLLECTED BY CREATOR" : p.status === "rejected" ? "🔥 CLAIM NFT BURNED" : "⏳ PENDING CONFIRMATION";
      g.fillStyle = stCol; g.font = "bold 18px Georgia,serif"; g.fillText(stTxt, 260, 594);
      g.fillStyle = "rgba(255,246,221,.68)"; g.font = "14px Georgia,serif"; g.fillText("pics or it didn't happen · poidh.xyz/base/bounty/1584", 260, 630);
      cb(c.toDataURL("image/png"));
    };
    im.src = p.img;
  }
  function shareOrSaveCard(p) {
    makeClaimCard(p, async url => {
      try {
        const blob = await (await fetch(url)).blob();
        const file = new File([blob], "poidh-claim-nft-" + p.nftId + ".png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: "Poidh Claim NFT #" + p.nftId, text: p.title + " — " + p.acc + "% proof!", files: [file] });
          return;
        }
      } catch (e) {}
      const a = document.createElement("a"); a.href = url; a.download = "poidh-claim-nft-" + p.nftId + ".png"; a.click();
      toast("Claim NFT card saved!");
    });
  }

  function openAlbum() {
    S.mode = "panel";
    const st = { pending: "⏳ pending", won: "✔ collected", rejected: "🔥 burned" };
    ov("<h2>🖼 Claim NFT Album</h2>" +
      (S.photos.length ? '<div class="grid">' + S.photos.map((p, idx) =>
        '<div class="pol"><img src="' + p.img + '" alt=""><small><b>#' + String(p.nftId).padStart(3, "0") + " " + p.title + "</b><br>" +
        p.acc + "% · " + st[p.status] + '</small><button class="b sec" style="margin-top:5px;padding:4px 8px;font-size:11px" data-dl="' + idx + '">Save Card</button></div>'
      ).join("") + "</div>" : "<p>No Claim NFTs minted yet.</p>") +
      bountyLink + '<button class="b" id="x">Close</button>');
    document.querySelectorAll("[data-dl]").forEach(b => b.onclick = () => shareOrSaveCard(S.photos[+b.dataset.dl]));
    $("x").onclick = () => { closeOv(); S.mode = "world"; };
  }
  function openTop() {
    S.mode = "panel";
    const list = bots.map(b => ({ n: b.n, r: b.rep })).concat([{ n: "You (King)", r: S.rep, me: 1 }]).sort((a, b) => b.r - a.r);
    ov("<h2>🏆 poidh Score Leaderboard</h2>" + list.map((x, i) => '<div class="row' + (x.me ? " me" : "") + '"><span>' + (i + 1) + ". " + x.n + "</span><span>⭐ " + x.r + "</span></div>").join("") +
      bountyLink + '<button class="b" id="x">Close</button> <button class="b sec" id="rst">Reset Progress</button>');
    $("x").onclick = () => { closeOv(); S.mode = "world"; };
    $("rst").onclick = () => { resetGame(); closeOv(); intro(); };
  }

  function openHall() {
    const p = S.photos.find(x => x.status === "pending");
    if (!p) return toast("No pending Claim NFTs. Snap a bounty photo first!");
    S.mode = "panel";
    const q = QI[p.id], prob = clamp(.12 + .86 * (p.acc / 100) + (p.action ? .08 : 0), .1, .98);
    if (q.type === "solo") {
      ov('<h2>🏛 Creator Confirmation</h2><span class="pill solo">Solo Bounty · Instant</span>' +
        '<div class="pol" style="margin-top:8px"><img src="' + p.img + '" alt=""></div>' +
        "<p><b>Claim NFT #" + String(p.nftId).padStart(3, "0") + "</b> · " + p.title + " (" + p.acc + "%)</p>" +
        '<p id="res">Creator <b>' + q.creator + '</b> is reviewing your proof…</p>');
      setTimeout(() => {
        const win = Math.random() < prob;
        finishClaim(p, win, win ? "Creator <b>" + q.creator + "</b> confirmed &amp; collected your Claim NFT!" : "Creator <b>" + q.creator + "</b> rejected the blurry proof (NFT burned).");
      }, 900);
      return;
    }
    const contribs = getContributors(q), tot = contribs.reduce((s, x) => s + x[1], 0);
    ov('<h2>🏛 Weighted Contributor Vote</h2><span class="pill open">Open Bounty · ETH-Weighted</span>' +
      '<div class="pol" style="margin-top:8px"><img src="' + p.img + '" alt=""></div>' +
      "<p><b>Claim NFT #" + String(p.nftId).padStart(3, "0") + "</b> · " + p.title + " (" + p.acc + "%)" + (p.action ? " ⚡" : "") + "</p>" +
      '<div class="pbar"><div class="pfill" id="pf"></div></div><small id="pt">Creator ' + q.creator + ' nominated claim · 0% ETH weight approved</small>' +
      '<div class="voters" id="vs">' + contribs.map(([n, a]) => '<div class="v"><i>❔</i><b>' + n + "</b><span>" + Math.round(a / tot * 100) + "% (Ξ" + eth(a) + ")</span></div>").join("") +
      '</div><p id="res">Contributors are voting by ETH weight…</p>');
    let yesWeight = 0;
    contribs.forEach(([n, a], i) => setTimeout(() => {
      const ok = n === "You" ? true : Math.random() < prob;
      if (ok) yesWeight += a;
      const pctNow = Math.round(yesWeight / tot * 100);
      document.querySelectorAll("#vs .v")[i].querySelector("i").textContent = ok ? "✅" : "❌";
      $("pf").style.width = pctNow + "%"; $("pt").textContent = pctNow + "% ETH weight approved (needs >50%)";
      tone(ok ? 740 : 210, .14); buzz(12);
      if (i === contribs.length - 1) setTimeout(() => {
        const win = yesWeight * 2 > tot;
        finishClaim(p, win, win ? "<b>Approved with " + pctNow + "% ETH weight!</b> Claim NFT collected." : "<b>Rejected (" + pctNow + "% ETH weight).</b> Claim NFT burned.");
      }, 520);
    }, 520 * (i + 1)));
  }

  function finishClaim(p, win, msg) {
    const q = QI[p.id], prize = totalPool(q) + (p.speedBonus || 0);
    if (win) {
      S.streak++;
      const mult = 1 + Math.min(S.streak, 6) * .25;
      S.rep += Math.round((12 + Math.round(p.acc / 8) + (p.action ? 5 : 0) + (p.speedBonus ? 5 : 0)) * mult);
      S.pending += prize; S.quests[p.id] = "done"; p.status = "won"; sfxWin(); buzz([30, 40, 50]);
    } else {
      S.streak = 0; S.rep += 2; S.quests[p.id] = "open"; p.status = "rejected"; sfxLose(); buzz(120);
    }
    hud(); saveGame();
    $("res").innerHTML = msg + (win ? "<br><b>Ξ " + eth(prize) + "</b>" + (p.speedBonus ? " (incl. ⚡ Speed)" : "") + " added to Pull-Payment! 🔥 " + S.streak : "");
    const panel = document.querySelector(".panel");
    if (win && S.pending > 0) {
      const wd = document.createElement("button"); wd.className = "b wd"; wd.textContent = "💸 Withdraw Ξ " + eth(S.pending);
      wd.onclick = () => {
        const amt = S.pending; S.pool += amt; S.pending = 0; S.rep += 3; hud(); saveGame(); sfxWin();
        toast("Withdrew Ξ " + eth(amt) + "!"); closeOv(); S.mode = "world"; if (QS.every(x => S.quests[x.id] === "done")) nextWaveModal();
      };
      panel.appendChild(wd);
    }
    const dl = document.createElement("button"); dl.className = "b sec"; dl.textContent = "⬇ Save Claim Card"; dl.onclick = () => shareOrSaveCard(p);
    const cont = document.createElement("button"); cont.className = "b"; cont.textContent = "Continue";
    cont.onclick = () => { closeOv(); S.mode = "world"; if (QS.every(x => S.quests[x.id] === "done")) nextWaveModal(); };
    panel.appendChild(dl); panel.appendChild(cont);
  }

  function nextWaveModal() {
    S.mode = "panel";
    ov('<span class="tag">wave ' + S.wave + ' cleared</span><h1>Village Legend!</h1>' +
      '<p>All 7 bounties claimed! Ready for <b>Wave ' + (S.wave + 1) + ' Rush Mode</b>? (+25% ETH pools, faster creatures!)</p>' +
      '<p>Wallet: <b>Ξ ' + eth(S.pool) + "</b> · Score: <b>⭐ " + S.rep + "</b></p>" + bountyLink +
      '<button class="b" id="nw">Start Wave ' + (S.wave + 1) + '</button><button class="b sec" id="again">Full Reset</button>');
    $("nw").onclick = () => { S.wave++; QS.forEach(x => { S.quests[x.id] = "open"; }); saveGame(); hud(); closeOv(); S.mode = "world"; toast("🔥 Wave " + S.wave + " started!"); };
    $("again").onclick = () => { resetGame(); closeOv(); S.mode = "world"; };
  }
  let sub = null, vfDirty = false;
  const frameR = () => Math.min(115, Math.floor(Math.min(VW, VH) * .28));
  const isPeakPose = () => {
    const q = S.cq, v = QV[q.id], sp = 1 + (S.wave - 1) * .15, t = S.clock * sp;
    return v.jump ? Math.abs(Math.sin(v.fy * t)) > .72 : Math.abs(Math.sin(v.fx * t)) < .42;
  };
  function updSub() {
    const q = S.cq, v = QV[q.id], sp = 1 + (S.wave - 1) * .15, t = S.clock * sp, o = Math.sin(v.fx * t) * v.ax;
    const y = v.jump ? .18 + v.ay * Math.abs(Math.sin(v.fy * t)) : v.c[1] + v.ay * Math.sin(v.fy * t);
    sub.position.set(v.lz ? v.c[0] : v.c[0] + o, y, v.lz ? v.c[2] + o : v.c[2]);
    const d = Math.cos(v.fx * t) >= 0 ? 1 : -1;
    if (q.id !== "windmill" && q.id !== "shrine") sub.rotation.y = v.lz ? (d > 0 ? -Math.PI / 2 : Math.PI / 2) : (d > 0 ? 0 : Math.PI);
    else sub.rotation.y = Math.sin(t * .8) * .4;
    if (q.id === "bridge") sub.rotation.z = Math.cos(v.fy * t) * .45;
    const u = sub.userData;
    if (u.tail) u.tail.rotation.x = Math.sin(t * 6) * .5;
    if (u.wl) { u.wl.rotation.x = Math.sin(t * 17) * .75; u.wr.rotation.x = -Math.sin(t * 17) * .75; }
    if (u.orbs) u.orbs.rotation.y = t * 2.5;
    if (q.id === "shrine") sub.position.y += Math.sin(t * 3) * .25;
  }
  function camProj() {
    camera.updateMatrixWorld(true);
    const yOff = S.cq.id === "well" ? .35 : S.cq.id === "shrine" ? .85 : .15;
    const p = sub.position.clone().add(new T.Vector3(0, yOff, 0)).project(camera);
    const sx = (p.x * .5 + .5) * VW, sy = (-p.y * .5 + .5) * VH;
    if (p.z > 1) return { sx: VW - sx, sy: VH - sy, behind: true, acc: 0 };
    const FR = frameR(), cx = VW / 2, cy = VH * .45;
    return { sx, sy, behind: false, acc: Math.round(Math.max(0, 1 - Math.hypot(sx - cx, sy - cy) / (FR * .95)) * 100) };
  }
  function setZoom(z) {
    S.zoom = clamp(z, 1, 2.5); camera.fov = 58 / S.zoom; camera.updateProjectionMatrix();
    $("zLbl").textContent = S.zoom.toFixed(1) + "x";
  }
  function enterCam() {
    S.mode = "cam"; S.cq = QI[S.active]; S.zoom = 1; S.camTime = 22;
    const v = QV[S.cq.id], d = new T.Vector3(v.c[0] - v.p[0], v.c[1] - v.p[1], v.c[2] - v.p[2]).normalize();
    S.by = Math.atan2(d.x, d.z); S.bp = Math.asin(d.y); S.yaw = 0; S.pit = 0;
    setZoom(1); camera.position.set(...v.p);
    sub = makeSubject(S.cq.id, W.glowMap); scene.add(sub); pl.visible = false; beam.visible = arrow.visible = false;
    $("camui").style.display = "block"; $("act").style.display = "none"; $("dashBtn").style.display = "none";
    $("hud").style.visibility = $("quest").style.visibility = $("mm").style.visibility = "hidden";
    tone(600, .1);
  }
  function exitCam() {
    S.mode = "world"; scene.remove(sub); sub = null; pl.visible = true; beam.visible = arrow.visible = true;
    camera.fov = 50; camera.updateProjectionMatrix();
    $("camui").style.display = "none"; $("hud").style.visibility = $("quest").style.visibility = $("mm").style.visibility = "visible";
    vfDirty = true;
  }
  function drawVF(info) {
    vctx.setTransform(DPR, 0, 0, DPR, 0, 0); vctx.clearRect(0, 0, VW, VH); vfDirty = false;
    const FR = frameR(), cx = VW / 2, cy = VH * .45, acc = info.acc, peak = isPeakPose();
    vctx.fillStyle = "rgba(8,6,24,.52)"; vctx.beginPath(); vctx.rect(0, 0, VW, VH); vctx.rect(cx - FR, cy - FR, FR * 2, FR * 2); vctx.fill("evenodd");
    vctx.strokeStyle = "rgba(255,255,255,0.16)"; vctx.lineWidth = 1;
    for (let i = -1; i <= 1; i += 2) {
      const ox = cx + i * FR / 3, oy = cy + i * FR / 3;
      vctx.beginPath(); vctx.moveTo(ox, cy - FR); vctx.lineTo(ox, cy + FR); vctx.moveTo(cx - FR, oy); vctx.lineTo(cx + FR, oy); vctx.stroke();
    }
    const col = acc >= 80 ? "#5ef2b3" : acc >= 35 ? "#ffd36b" : "#ffffff";
    vctx.strokeStyle = col; vctx.lineWidth = 4;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
      const x = cx + a * FR, y = cy + b * FR;
      vctx.beginPath(); vctx.moveTo(x - a * 30, y); vctx.lineTo(x, y); vctx.lineTo(x, y - b * 30); vctx.stroke();
    });
    vctx.lineWidth = 2; vctx.beginPath(); vctx.moveTo(cx - 12, cy); vctx.lineTo(cx + 12, cy); vctx.moveTo(cx, cy - 12); vctx.lineTo(cx, cy + 12); vctx.stroke();
    if (info.behind || Math.abs(info.sx - cx) > FR || Math.abs(info.sy - cy) > FR) {
      const ang = Math.atan2(info.sy - cy, info.sx - cx);
      vctx.save(); vctx.translate(cx + Math.cos(ang) * (FR + 18), cy + Math.sin(ang) * (FR + 18)); vctx.rotate(ang);
      vctx.fillStyle = "#ffb347"; vctx.beginPath(); vctx.moveTo(10, 0); vctx.lineTo(-6, -6); vctx.lineTo(-6, 6); vctx.closePath(); vctx.fill();
      vctx.restore();
    }
    vctx.fillStyle = col; vctx.font = "bold 16px Georgia,serif"; vctx.textAlign = "center";
    vctx.fillText((acc >= 80 ? "Perfect Lock!" : acc >= 55 ? "Good Framing" : acc >= 35 ? "Edge / Blurry" : "Aim at Target") + (peak && acc >= 35 ? " · ⚡ ACTION!" : ""), cx, cy + FR + 26);
  }
  function snap() {
    if (S.mode !== "cam" || S.busy) return;
    S.busy = true; sfxShutter(); buzz(25); renderer.render(scene, camera);
    const info = camProj(), peak = isPeakPose(), FR = frameR(), cx = VW / 2, cy = VH * .45, pr = renderer.getPixelRatio();
    const oc = document.createElement("canvas"); oc.width = oc.height = 240;
    oc.getContext("2d").drawImage(cv, (cx - FR) * pr, (cy - FR) * pr, FR * 2 * pr, FR * 2 * pr, 0, 0, 240, 240);
    const f = $("flash"); f.classList.add("on"); setTimeout(() => { f.classList.remove("on"); S.busy = false; }, 70);
    if (info.acc < 35) return toast("Missed! Keep the subject inside the frame.");
    const finalAcc = clamp(info.acc + (peak ? 10 : 0), 35, 100), q = S.cq, speedBonus = S.bountyTime >= 20 ? 5 : 0;
    const photo = { nftId: S.nextNft++, id: q.id, title: q.t, acc: finalAcc, action: peak, speedBonus, img: oc.toDataURL("image/jpeg", .86), status: "pending" };
    S.photos.push(photo); S.quests[q.id] = "pending"; S.active = null; S.bountyTime = 0; exitCam(); hud(); saveGame();
    const lbl = finalAcc >= 85 ? "Perfect" : finalAcc >= 60 ? "Good" : "Blurry"; S.mode = "panel";
    ov('<h2>📸 Claim NFT #' + String(photo.nftId).padStart(3, "0") + ' Minted!</h2><div class="pol"><img src="' + photo.img + '" alt=""></div>' +
      "<p>Quality: <b>" + lbl + " (" + finalAcc + "%)" + (peak ? " ⚡ Action!" : "") + (speedBonus ? " ⏱ Speed +Ξ0.005!" : "") + "</b><br>" +
      (q.type === "solo" ? "Bring to <b>Village Hall</b> for instant confirmation." : "Bring to <b>Village Hall</b> for weighted ETH vote.") + "</p>" +
      '<button class="b sec" id="dl">⬇ Save Card</button><button class="b" id="x">OK</button>');
    $("dl").onclick = () => shareOrSaveCard(photo);
    $("x").onclick = () => { closeOv(); S.mode = "world"; };
  }
  $("snap").onclick = snap;
  $("cancel").onclick = () => { if (S.mode === "cam") exitCam(); };
  $("zIn").onclick = () => { setZoom(S.zoom + .3); tone(760, .05); };
  $("zOut").onclick = () => { setZoom(S.zoom - .3); tone(520, .05); };
  function route(tx, ty) {
    tx = clamp(tx, 20, WW - 20); ty = clamp(ty, 20, WH - 20);
    const pts = [], n = S.py < RY0, m = ty < RY0, sb = S.py > RY1, tb = ty > RY1;
    if ((n && tb) || (sb && m)) {
      const cx = Math.abs(S.px - 280) < Math.abs(S.px - 700) ? 280 : 700;
      pts.push({ x: cx, y: n ? RY0 - 25 : RY1 + 25 }, { x: cx, y: n ? RY1 + 25 : RY0 - 25 });
    } else if (S.py >= RY0 && S.py <= RY1 && (ty < RY0 || ty > RY1)) {
      const cx = Math.abs(S.px - 280) < Math.abs(S.px - 700) ? 280 : 700;
      pts.push({ x: cx, y: ty < RY0 ? RY0 - 25 : RY1 + 25 });
    }
    if (ty >= RY0 && ty <= RY1) tx = Math.abs(tx - 280) < Math.abs(tx - 700) ? clamp(tx, 265, 295) : clamp(tx, 672, 728);
    pts.push({ x: tx, y: ty }); S.route = pts;
  }

  const ray = new T.Raycaster(), gp = new T.Plane(new T.Vector3(0, 1, 0), 0), v2 = new T.Vector2(), hit = new T.Vector3();
  cv.addEventListener("pointerdown", e => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cv.setPointerCapture(e.pointerId);
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()]; pinchD = Math.hypot(a.x - b.x, a.y - b.y);
      joy = null; camDrag = null; vfDirty = true; return;
    }
    if (ptrs.size === 1) {
      if (S.mode === "world" && !ovOn()) joy = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, active: false };
      else if (S.mode === "cam") camDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
  });
  cv.addEventListener("pointermove", e => {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchD > 10 && d > 10) {
        const ratio = d / pinchD;
        if (S.mode === "world") S.worldZoom = clamp(S.worldZoom / ratio, .36, 1.45);
        else if (S.mode === "cam") setZoom(S.zoom * ratio);
      }
      pinchD = d; return;
    }
    if (joy && joy.id === e.pointerId) {
      joy.x = e.clientX; joy.y = e.clientY;
      if (Math.hypot(joy.x - joy.sx, joy.y - joy.sy) > 14) { joy.active = true; S.route = []; vfDirty = true; }
    } else if (camDrag && camDrag.id === e.pointerId) {
      const sens = .0055 / S.zoom;
      S.yaw = clamp(S.yaw + (e.clientX - camDrag.x) * sens, -1.2, 1.2);
      S.pit = clamp(S.pit + (e.clientY - camDrag.y) * sens, -.55, .55);
      camDrag.x = e.clientX; camDrag.y = e.clientY;
    }
  });
  function endPtr(e) {
    if (ptrs.size === 1 && joy && joy.id === e.pointerId && !joy.active && S.mode === "world" && !ovOn()) {
      v2.set(e.clientX / VW * 2 - 1, -(e.clientY / VH) * 2 + 1); ray.setFromCamera(v2, camera);
      if (ray.ray.intersectPlane(gp, hit)) { route(hit.x / U, hit.z / U); tap = { x: hit.x, z: hit.z, t: 0 }; }
    }
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinchD = 0;
    if (joy && joy.id === e.pointerId) { joy = null; vfDirty = true; }
    if (camDrag && camDrag.id === e.pointerId) camDrag = null;
  }
  cv.addEventListener("pointerup", endPtr); cv.addEventListener("pointercancel", endPtr);
  cv.addEventListener("wheel", e => {
    e.preventDefault();
    if (S.mode === "world") S.worldZoom = clamp(S.worldZoom + e.deltaY * .0009, .36, 1.45);
    else if (S.mode === "cam") setZoom(S.zoom - e.deltaY * .0015);
  }, { passive: false });
  document.addEventListener("contextmenu", e => e.preventDefault());

  $("stat").onclick = () => { if (S.mode === "world") openProfile(); };
  $("mapBtn").onclick = () => { if (S.mode === "world") openMap(); };
  $("bAlb").onclick = () => { if (S.mode === "world") openAlbum(); };
  $("bTop").onclick = () => { if (S.mode === "world") openTop(); };
  $("bSnd").onclick = () => { muted = !muted; $("bSnd").textContent = muted ? "🔇" : "🔊"; };
  $("clockBtn").onclick = () => {
    if (S.mode !== "world") return;
    const nightNow = isNight(); S.clock = nightNow ? 9 : 38;
    toast(nightNow ? "☀️ Skipped to morning" : "🌙 Skipped to nightfall — Shrine spirit is awake!");
    tone(nightNow ? 660 : 440, .16); buzz(15);
  };
  $("dashBtn").onclick = () => {
    if (S.mode !== "world" || ovOn() || S.dashCd > 0) return;
    if (S.stamina < 28) return toast("Low Stamina! Wait or grab sparkles.");
    S.stamina -= 28; S.dash = .55; S.dashCd = 2.6; sfxDash(); buzz(20);
    flashWave.visible = true; flashWave.position.set(S.px * U, .22, S.py * U);
    flashWave.scale.setScalar(.8); flashWave.material.opacity = .9;
    let stunned = 0;
    ENEMIES.forEach(im => { if (Math.hypot(im.x - S.px, im.y - S.py) < 82) { im.stun = im.boss ? 2.5 : 4.2; stunned++; } });
    if (stunned > 0) { S.rep += stunned * 2; hud(); saveGame(); toast("⚡ FLASH! Stunned " + stunned + " enemy! (+" + (stunned * 2) + " Score)"); }
  };
  function updBots(dt) {
    bots.forEach(b => {
      b.w -= dt; b.bt -= dt;
      if (b.w <= 0) {
        const ps = b.south ? [POI.shrine, POI.bridge, POI.grove, POI.ruins] : [POI.board, POI.hall, POI.well, POI.market, POI.windmill];
        const p = ps[Math.floor(Math.random() * ps.length)];
        b.tx = clamp(p.x + (Math.random() - .5) * 130, 40, WW - 40);
        b.ty = b.south ? clamp(p.y + (Math.random() - .5) * 70, RY1 + 30, WH - 40) : clamp(p.y + (Math.random() - .5) * 90, 45, RY0 - 30);
        b.w = 4 + Math.random() * 7;
        if (Math.random() < .42) { b.bub = SAY[Math.floor(Math.random() * SAY.length)]; b.bt = 3.2; setBubble(b, b.bub); }
        if (Math.random() < .2) b.rep++;
      }
      if (b.bt <= 0 && b.bs) setBubble(b, "");
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy);
      if (d > 3) { b.x += dx / d * 50 * dt; b.y += dy / d * 50 * dt; b.fy = Math.atan2(dx, dy); }
      b.g.position.set(b.x * U, 0, b.y * U); b.g.rotation.y = b.fy;
      animChar(b.g, d > 3, S.clock * 8 + b.x, S.clock);
    });
  }

  function updWorldEntities(dt) {
    if (S.invuln > 0) S.invuln -= dt;
    if (S.dash > 0) S.dash -= dt;
    if (S.dashCd > 0) S.dashCd -= dt;
    S.stamina = clamp(S.stamina + dt * 16, 0, 100);
    $("stamFill").style.width = S.stamina + "%";
    const db = $("dashBtn");
    if (S.mode === "world" && !ovOn()) {
      db.style.display = "flex"; db.className = (S.dashCd > 0 || S.stamina < 28) ? "cd" : "";
      db.querySelector("span").textContent = S.dashCd > 0 ? Math.ceil(S.dashCd) + "s" : "FLASH";
    } else db.style.display = "none";

    W.wpMeshes.forEach(({ w, gem }) => {
      gem.rotation.y += dt * 2.2;
      const unlocked = S.unlockedWp.includes(w.id);
      gem.material.emissive.setHex(unlocked ? 0x16a8c8 : 0x333344);
      if (!unlocked && S.mode === "world" && Math.hypot(w.x - S.px, w.y - S.py) < 75) {
        S.unlockedWp.push(w.id); S.rep += 5; hud(); saveGame(); sfxWin();
        toast("🌀 Waypoint Unlocked: " + w.n + "! (+5 Score)");
      }
    });
    W.chestMeshes.forEach(c => {
      if (!c.open && S.mode === "world" && Math.hypot(c.x - S.px, c.y - S.py) < 32) {
        c.open = true; S.openedChests.push(c.idx); c.lid.rotation.x = -1.1; c.lid.position.set(0, 1.12, -.32);
        S.pool += 5; S.rep += 10; S.stamina = 100; sfxWin(); buzz(30); hud(); saveGame();
        toast("💎 Chest Opened! +Ξ0.005, +10 Score & Full Stamina!");
      }
    });
    W.moteMeshes.forEach(mo => {
      if (mo.cd > 0) { mo.cd -= dt; if (mo.cd <= 0) mo.m.visible = true; }
      else {
        mo.m.rotation.y += dt * 3; mo.m.position.y = .75 + Math.sin(S.clock * 4 + mo.x) * .2;
        if (S.mode === "world" && Math.hypot(mo.x - S.px, mo.y - S.py) < 25) {
          mo.cd = 14; mo.m.visible = false; S.rep += 2; S.stamina = Math.min(100, S.stamina + 25);
          if (S.active) { S.bountyTime += 3; toast("✨ +2 Score, +3s Time & Stamina!"); } else toast("✨ +2 poidh Score & Stamina!");
          tone(880, .1, "triangle", .05); hud(); saveGame();
        }
      }
    });
    ENEMIES.forEach(im => {
      if (im.stun > 0) {
        im.stun -= dt; im.g.rotation.y += dt * 10; im.aura.material.color.setHex(0x7beeff);
        im.g.position.set(im.x * U, Math.sin(S.clock * 20) * .06, im.y * U); return;
      }
      im.aura.material.color.setHex(im.boss ? 0xff1e56 : 0xff3864);
      const dToPl = Math.hypot(S.px - im.x, S.py - im.y), dHome = Math.hypot(S.px - im.hx, S.py - im.hy);
      const chasing = S.mode === "world" && !ovOn() && (S.active || im.boss) && dToPl < (im.boss ? 170 : 140) && dHome < im.rad + 120;
      if (chasing) {
        const sp = ((im.boss ? 74 : 64) + (S.wave - 1) * 6) * dt, dx = S.px - im.x, dy = S.py - im.y;
        im.x += dx / dToPl * sp; im.y += dy / dToPl * sp; im.fy = Math.atan2(dx, dy);
      } else {
        im.ang += dt * (im.boss ? .7 : .85);
        const tx = im.hx + Math.cos(im.ang) * im.rad, ty = im.hy + Math.sin(im.ang) * (im.rad * .65);
        const dx = tx - im.x, dy = ty - im.y, d = Math.hypot(dx, dy);
        if (d > 2) { im.x += dx / d * 44 * dt; im.y += dy / d * 44 * dt; im.fy = Math.atan2(dx, dy); }
      }
      im.g.position.set(im.x * U, Math.sin(S.clock * 5 + im.hx) * .12, im.y * U); im.g.rotation.y = im.fy;
      const hitDist = im.boss ? 28 : 22;
      if (S.mode === "world" && !ovOn() && S.invuln <= 0 && S.dash <= 0 && dToPl < hitDist) {
        S.invuln = 1.8; S.shake = .45; sfxHurt(); buzz([50, 30, 50]);
        const h = $("hurt"); h.classList.add("on"); setTimeout(() => h.classList.remove("on"), 120);
        const kx = (S.px - im.x) / (dToPl || 1) * 35, ky = (S.py - im.y) / (dToPl || 1) * 35;
        [S.px, S.py] = W.resolveObstacles(S.px + kx, S.py + ky); S.route = [];
        const pen = im.boss ? 8 : 5;
        if (S.active) { S.bountyTime = Math.max(1, S.bountyTime - pen); toast((im.boss ? "👹 Void Boss hit you! -" : "😈 Imp startled you! -") + pen + "s!"); }
        else toast(im.boss ? "👹 Avoid the Void Boss at Ancient Ruins!" : "😈 Watch out for Shadow Imps!");
        hud();
      }
    });
  }

  function nearPoi() {
    let best = null, bd = 86;
    for (const k in POI) { const d = Math.hypot(POI[k].x - S.px, POI[k].y - S.py); if (d < bd) { bd = d; best = k; } }
    return best;
  }
  function updAct() {
    const a = $("act");
    if (S.mode !== "world" || ovOn()) { a.style.display = "none"; lastLabel = ""; return; }
    const k = nearPoi(); let label = "", fn = null, dim = false;
    if (k === "board") { label = "📜 Open Bounty Board"; fn = openBoard; }
    else if (k === "hall") { label = "🏛 Village Hall (Vote)"; fn = openHall; }
    else if (k && S.active === k) {
      const q = QI[k];
      if (q.night && !isNight()) { label = "🌙 Night Only (Tap ☀️ SKIP)"; dim = true; fn = () => { S.clock = 38; toast("🌙 Skipped to nightfall!"); }; }
      else { label = "📷 Open Camera"; fn = enterCam; }
    }
    const key = label + dim; actFn = fn;
    if (key !== lastLabel) { lastLabel = key; a.textContent = label; a.className = dim ? "dim" : ""; a.style.display = label ? "block" : "none"; }
  }
  $("act").onclick = () => { if (actFn) actFn(); };

  const camT = new T.Vector3(); let lastHudTick = 0;
  function updWorld(dt) {
    let moving = false;
    if (S.mode === "world" && !ovOn()) {
      if (S.active) {
        S.bountyTime -= dt;
        if (S.bountyTime <= 0) {
          S.quests[S.active] = "open"; S.active = null; S.bountyTime = 0; S.streak = 0;
          sfxLose(); buzz(100); hud(); saveGame(); toast("⏰ Bounty timed out! Streak reset.");
        } else if (Math.floor(S.clock * 2) !== lastHudTick) { lastHudTick = Math.floor(S.clock * 2); hud(); }
      }
      const mudMul = (W.inMud(S.px, S.py) && S.dash <= 0) ? .52 : 1;
      const baseSp = (S.dash > 0 ? 275 : 172) * mudMul;
      if (joy && joy.active) {
        const dx = joy.x - joy.sx, dy = joy.y - joy.sy, len = Math.hypot(dx, dy);
        if (len > 4) {
          const sp = Math.min(1, len / 48) * baseSp * dt;
          [S.px, S.py] = W.resolveObstacles(S.px + (dx / len) * sp, S.py + (dy / len) * sp);
          S.fy = Math.atan2(dx, dy); S.walk += dt * 14; moving = true;
        }
      } else if (S.route.length) {
        const p = S.route[0], dx = p.x - S.px, dy = p.y - S.py, d = Math.hypot(dx, dy), st = baseSp * dt;
        S.fy = Math.atan2(dx, dy);
        if (d <= st) { S.px = p.x; S.py = p.y; S.route.shift(); }
        else { [S.px, S.py] = W.resolveObstacles(S.px + dx / d * st, S.py + dy / d * st); }
        S.walk += dt * 14; moving = true;
      }
    }
    const bridgeH = (S.py >= RY0 && S.py <= RY1 && Math.abs(S.px - 700) < 36) ? (1 - Math.pow((S.py - 1160) / 45, 2)) * .6 + .2 : 0;
    const fordH = (S.py >= RY0 && S.py <= RY1 && Math.abs(S.px - 280) < 22) ? .24 : 0;
    pl.position.set(S.px * U, Math.max(bridgeH, fordH), S.py * U);
    pl.visible = S.invuln <= 0 || Math.floor(S.clock * 16) % 2 === 0;
    let da = (S.fy || 0) - pl.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da));
    pl.rotation.y += da * Math.min(1, dt * 12);
    animChar(pl, moving, S.walk, S.clock);
    ensureBots(); updBots(dt); updWorldEntities(dt);
    if (flashWave.visible) { flashWave.scale.addScalar(dt * 18); flashWave.material.opacity -= dt * 2.2; if (flashWave.material.opacity <= 0) flashWave.visible = false; }

    const z = S.worldZoom, closeFrac = clamp((.75 - z) / .39, 0, 1);
    const camH = 38 * z - closeFrac * 7.5, camBack = 30 * z;
    camT.set(clamp(S.px * U, 12, 128), Math.max(4.5, camH), clamp(S.py * U, 14, 168) + camBack);
    camera.position.lerp(camT, 1 - Math.exp(-7 * dt));
    if (S.shake > 0) { S.shake -= dt; camera.position.x += (Math.random() - .5) * .9; camera.position.z += (Math.random() - .5) * .9; }
    camera.lookAt(camera.position.x, closeFrac * 1.15, camera.position.z - camBack);

    const tg = S.active ? S.active : S.photos.some(p => p.status === "pending") ? "hall" : "board";
    const m = POI[tg], t = S.clock;
    beam.position.set(m.x * U, 9, m.y * U); beam.material.opacity = .2 + .09 * Math.sin(t * 4);
    arrow.position.set(m.x * U, 9.5 + Math.sin(t * 4) * .5, m.y * U); arrow.rotation.y = t * 2;
    if (tap) { tap.t += dt * 1.8; ring.visible = tap.t < 1; ring.position.set(tap.x, .16, tap.z); ring.scale.setScalar(1 + tap.t * 2.2); ring.material.opacity = 1 - tap.t; if (tap.t >= 1) tap = null; } else ring.visible = false;
    W.water.material.map.offset.x = (t * .025) % 1; drawMM(m);
    if (joy && joy.active) {
      vctx.setTransform(DPR, 0, 0, DPR, 0, 0); vctx.clearRect(0, 0, VW, VH);
      vctx.strokeStyle = "rgba(255,179,71,.65)"; vctx.lineWidth = 3; vctx.beginPath(); vctx.arc(joy.sx, joy.sy, 44, 0, 7); vctx.stroke();
      const dx = joy.x - joy.sx, dy = joy.y - joy.sy, d = Math.min(44, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
      vctx.fillStyle = "rgba(255,179,71,.82)"; vctx.beginPath(); vctx.arc(joy.sx + Math.cos(a) * d, joy.sy + Math.sin(a) * d, 18, 0, 7); vctx.fill();
      vfDirty = false;
    } else if (vfDirty) { vctx.setTransform(DPR, 0, 0, DPR, 0, 0); vctx.clearRect(0, 0, VW, VH); vfDirty = false; }
  }

  function drawMM(m) {
    const kx = 78 / WW, ky = 100 / WH, c = mctx; c.clearRect(0, 0, 78, 100);
    c.fillStyle = "#356e43"; c.fillRect(0, 0, 78, 100); c.fillStyle = "#2b67b5"; c.fillRect(0, RY0 * ky, 78, (RY1 - RY0) * ky);
    c.strokeStyle = "#d4b476"; c.lineWidth = 2;
    PATHS.forEach(p => { c.beginPath(); c.moveTo(p[0][0] * kx, p[0][1] * ky); p.slice(1).forEach(q => c.lineTo(q[0] * kx, q[1] * ky)); c.stroke(); });
    c.fillStyle = "#48f0d8"; WAYPOINTS.forEach(w => c.fillRect(w.x * kx - 2, w.y * ky - 2, 4, 4));
    c.fillStyle = "#d44dff"; ENEMIES.forEach(im => { c.beginPath(); c.arc(im.x * kx, im.y * ky, im.boss ? 2.8 : 2, 0, 7); c.fill(); });
    if (Math.sin(S.clock * 6) > -.3) { c.fillStyle = "#ffb347"; c.beginPath(); c.arc(m.x * kx, m.y * ky, 4, 0, 7); c.fill(); }
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(S.px * kx, S.py * ky, 3.2, 0, 7); c.fill();
  }

  function updCamMode(dt) {
    S.camTime -= dt; $("shotClock").textContent = Math.max(0, Math.ceil(S.camTime)) + "s";
    if (S.camTime <= 0) { exitCam(); sfxLose(); toast("📷 Subject got spooked! Open camera again."); return; }
    updSub();
    const v = QV[S.cq.id], yaw = S.by + S.yaw, pit = clamp(S.bp + S.pit, -1.2, 1.2);
    const j = S.camTime < 6 ? Math.sin(S.clock * 22) * .006 : 0;
    camera.position.set(...v.p);
    camera.lookAt(v.p[0] + Math.sin(yaw + j) * Math.cos(pit), v.p[1] + Math.sin(pit + j), v.p[2] + Math.cos(yaw + j) * Math.cos(pit));
  }

  let lastT = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; S.clock += dt;
    if (W.blades) W.blades.rotation.z -= dt * 1.1;
    W.clouds.children.forEach(c => { c.position.x += c.userData.sp * dt; if (c.position.x > 165) c.position.x = -25; });
    if (W.fireflies.visible) {
      const pos = W.fireflies.geometry.attributes.position, base = W.fireflies.userData.base;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, base[i * 3 + 1] + Math.sin(S.clock * 2.2 + i) * .35);
        pos.setX(i, base[i * 3] + Math.cos(S.clock * 1.4 + i) * .3);
      }
      pos.needsUpdate = true;
    }
    if (S.mode === "cam") updCamMode(dt); else { updWorld(dt); updAct(); }
    const tx = S.mode === "cam" ? QV[S.cq.id].p[0] : S.px * U, tz = S.mode === "cam" ? QV[S.cq.id].p[2] : S.py * U;
    const k = W.updateEnv(S.clock, camera.position, tx, tz);
    plLight.intensity = 1.9 * clamp(k * 1.6 - .35, 0, 1);
    renderer.render(scene, camera);
    if (S.mode === "cam" && sub) drawVF(camProj());
    $("clock").textContent = k > .58 ? "🌙" : "☀️";
    requestAnimationFrame(frame);
  }

  loadGame();
  camera.position.set(S.px * U, 34, S.py * U + 27);
  intro();
  requestAnimationFrame(t => { lastT = t; frame(t); });
})();
