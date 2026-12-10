(function () {
  "use strict";
  var SAVE_KEY = "zona-penyintas-save-v1";
  var SETTINGS_KEY = "zona-penyintas-settings-v1";
  var POIS = [
    { id: "alun", name: "Alun-Alun Bandung", x: 50, y: 55, desc: "Lapangan kota yang kini jadi titik kumpul penyintas. Rumput liar menutup ubin, tapi masih aman untuk beristirahat sejenak.", rad: 0 },
    { id: "asia", name: "Asia-Afrika", x: 34, y: 66, desc: "Jalan bersejarah di tengah kota. Toko-toko tua di sisinya masih menyimpan barang yang bisa dipakai.", rad: 0 },
    { id: "sate", name: "Gedung Sate", x: 66, y: 34, desc: "Gedung putih bermenara tusuk sate, kini jadi penanda arah dari kejauhan. Banyak yang mencari perlindungan di sekitarnya.", rad: 2 },
    { id: "pasar", name: "Pasar Baru", x: 72, y: 62, desc: "Pasar besar yang dulu ramai. Kios-kios roboh, tapi bahan makanan dan perlengkapan masih bisa ditemukan di sela puing.", rad: 1 },
    { id: "stasiun", name: "Stasiun Bandung", x: 28, y: 30, desc: "Stasiun kereta yang berhenti beroperasi. Gerbong kosong jadi tempat berteduh saat hujan.", rad: 2 }
  ];
  var ITEMS = {
    canned_food_01: { name: "Makanan Kaleng", icon: "canned_food.webp", type: "consumable", effect: { hunger: 25 }, desc: "Kaleng tua tanpa label, tapi masih layak dimakan." },
    water_bottle_01: { name: "Botol Air Bersih", icon: "water_bottle.webp", type: "consumable", effect: { thirst: 30 }, desc: "Air hasil saringan, masih bersih diminum." },
    energy_drink_01: { name: "Minuman Energi", icon: "energy_drink.webp", type: "consumable", effect: { energy: 20 }, desc: "Minuman berenergi dari reruntuhan minimarket lama." },
    bandage_01: { name: "Perban", icon: "bandage.webp", type: "consumable", effect: { health: 15 }, desc: "Perban bekas yang masih bersih, untuk luka ringan." },
    first_aid_kit_01: { name: "Kit P3K", icon: "first_aid_kit.webp", type: "consumable", effect: { health: 40 }, desc: "Kotak P3K lengkap yang jarang ditemukan utuh." },
    herbal_poultice: { name: "Tapal Herbal", icon: "herbal_poultice.webp", type: "consumable", effect: { health: 40 }, desc: "Ramuan herbal yang ditempelkan ke luka." },
    field_ration: { name: "Ransum Lapangan", icon: "field_ration.webp", type: "consumable", effect: { hunger: 40, thirst: 10 }, desc: "Paket makanan kaleng dan air untuk perjalanan jauh." },
    hunter_stew: { name: "Semur Pemburu", icon: "hunter_stew.webp", type: "consumable", effect: { hunger: 60, health: 20 }, desc: "Semur kental racikan pemburu rimba." },
    sturdy_bandage: { name: "Perban Kuat", icon: "sturdy_bandage.webp", type: "consumable", effect: { health: 30 }, desc: "Perban yang diperkuat lapisan herbal." },
    machete_01: { name: "Parang Tua", icon: "machete.webp", type: "weapon", effect: { damage: 15 }, desc: "Parang berkarat tapi masih tajam." },
    scrap_metal: { name: "Besi Rongsokan", icon: "scrap_metal.webp", type: "material", effect: {}, desc: "Bahan dasar crafting untuk senjata dan perlengkapan." },
    stone: { name: "Batu", icon: "stone.webp", type: "material", effect: {}, desc: "Batu keras, bahan dasar perkakas sederhana." },
    wood_plank: { name: "Kayu", icon: "wood_plank.webp", type: "material", effect: {}, desc: "Potongan kayu dari reruntuhan." },
    rope: { name: "Tali", icon: "rope.webp", type: "material", effect: {}, desc: "Tali kuat, berguna untuk crafting." },
    herbs: { name: "Tanaman Obat", icon: "herbs.webp", type: "material", effect: {}, desc: "Tanaman liar yang bisa diramu jadi obat." },
    bone: { name: "Tulang", icon: "bone.webp", type: "material", effect: {}, desc: "Tulang hewan buruan, bisa diolah jadi perkakas." },
    spare_parts: { name: "Suku Cadang", icon: "spare_parts.webp", type: "material", effect: {}, desc: "Komponen bekas, berguna untuk crafting lanjutan." }
  };
  var LOOT_TABLES = {
    alun: [["canned_food_01", 20], ["water_bottle_01", 20], ["herbs", 25], ["wood_plank", 20], ["bandage_01", 15], ["stone", 15]],
    asia: [["scrap_metal", 30], ["rope", 20], ["water_bottle_01", 15], ["bandage_01", 10], ["machete_01", 5], ["spare_parts", 15]],
    sate: [["first_aid_kit_01", 10], ["herbal_poultice", 15], ["herbs", 25], ["energy_drink_01", 15], ["sturdy_bandage", 15], ["bandage_01", 20]],
    pasar: [["canned_food_01", 30], ["water_bottle_01", 20], ["field_ration", 15], ["hunter_stew", 5], ["energy_drink_01", 10], ["scrap_metal", 10]],
    stasiun: [["wood_plank", 30], ["stone", 25], ["scrap_metal", 20], ["rope", 15], ["bone", 10], ["spare_parts", 10]]
  };
  var tips = [
    "Air bersih lebih berharga dari peluru saat haus menyerang.",
    "Jangan berjalan malam tanpa senter. Bandung gelap lebih cepat dari yang kau kira.",
    "Perban tidak menyembuhkan lapar. Bawa makanan sebelum masuk gedung runtuh.",
    "Suara langkah di jalan kosong belum tentu teman.",
    "Simpan sebelum tidur. Kota ini tidak menunggu siapa pun."
  ];
  var steps = ["Memuat data item…", "Memuat peta Bandung…", "Memuat profil penyintas…", "Menyiapkan menu utama…"];
  var settings = { sfx: true, music: true, server: true };
  var savedSettings = null;
  try { savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null"); } catch (e) { savedSettings = null; }
  if (savedSettings) { settings = savedSettings; }
  var selectedPoi = null;
  var isWalking = false;
  var pendingLoot = [];
  var lootTimer = null;
  var lootFuelGain = 0;
  /* Audio: BGM file MP3 ES + SFX sintesis Web Audio (pola audio.js ES) */
  var AudioMan = (function () {
    var bgmEls = {};
    var bgmTrack = null;
    var actx = null, sfxBus = null, noiseBuf = null;
    var sfxOn = true, musicOn = true, unlocked = false;
    function ensureCtx() {
      if (actx) { return true; }
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        actx = new AC();
        sfxBus = actx.createGain();
        sfxBus.gain.value = 0.8;
        sfxBus.connect(actx.destination);
        var len = actx.sampleRate * 0.5;
        noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) { d[i] = Math.random() * 2 - 1; }
      } catch (e) { return false; }
      return true;
    }
    function tone(o) {
      if (!sfxOn || !ensureCtx()) { return; }
      if (actx.state === "suspended") { actx.resume(); }
      var t0 = actx.currentTime + (o.delay || 0), dur = o.dur || 0.15;
      var osc = actx.createOscillator(), g = actx.createGain();
      osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(Math.max(1, o.f || 440), t0);
      if (o.f2) { osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t0 + dur); }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol || 0.3), t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(sfxBus);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    }
    function noise(o) {
      if (!sfxOn || !ensureCtx()) { return; }
      if (actx.state === "suspended") { actx.resume(); }
      var t0 = actx.currentTime + (o.delay || 0), dur = o.dur || 0.2;
      var src = actx.createBufferSource();
      src.buffer = noiseBuf; src.loop = true;
      var flt = actx.createBiquadFilter();
      flt.type = o.type || "lowpass";
      flt.frequency.setValueAtTime(o.f || 1000, t0);
      if (o.f2) { flt.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + dur); }
      flt.Q.value = o.q || 0.8;
      var g = actx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol || 0.3), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(sfxBus);
      src.start(t0); src.stop(t0 + dur + 0.05);
    }
    var SFX = {
      click: function () { tone({ f: 1350, f2: 900, type: "square", dur: 0.055, vol: 0.16 }); },
      coin: function () { tone({ f: 950, type: "sine", dur: 0.08, vol: 0.28 }); tone({ f: 1420, type: "sine", dur: 0.14, vol: 0.28, delay: 0.07 }); },
      heal: function () { tone({ f: 380, f2: 940, type: "sine", dur: 0.3, vol: 0.22 }); },
      swing: function () { noise({ dur: 0.18, vol: 0.3, type: "bandpass", f: 1900, f2: 380, q: 1.2 }); },
      hit: function () { noise({ dur: 0.12, vol: 0.42, type: "lowpass", f: 950 }); tone({ f: 130, f2: 48, type: "sine", dur: 0.16, vol: 0.5 }); },
      victory: function () { var seq = [220, 261.6, 329.6, 440]; seq.forEach(function (f, i) { tone({ f: f, type: "triangle", dur: 0.14, vol: 0.26, delay: i * 0.09 }); }); },
      defeat: function () { tone({ f: 220, f2: 110, type: "sawtooth", dur: 0.3, vol: 0.25 }); tone({ f: 165, f2: 82, type: "sawtooth", dur: 0.4, vol: 0.25, delay: 0.25 }); },
      levelup: function () { var seq = [523, 659, 784, 1046]; seq.forEach(function (f, i) { tone({ f: f, type: "triangle", dur: 0.14, vol: 0.26, delay: i * 0.09 }); }); }
    };
    function bgmEl(track) {
      if (!bgmEls[track]) {
        var a = new Audio(track === "battle" ? "audio/bgm-battle.mp3" : "audio/bgm-main.mp3");
        a.loop = true; a.volume = 0.5; a.preload = "auto";
        bgmEls[track] = a;
      }
      return bgmEls[track];
    }
    return {
      unlock: function () {
        if (unlocked) { return; }
        unlocked = true;
        ensureCtx();
        if (musicOn) { this.playBgm(bgmTrack || "main"); }
      },
      playBgm: function (track) {
        bgmTrack = track;
        if (!musicOn || !unlocked) { return; }
        for (var k in bgmEls) { if (k !== track) { bgmEls[k].pause(); } }
        var a = bgmEl(track);
        var p = a.play();
        if (p && p.catch) { p.catch(function () {}); }
      },
      stopBgm: function () { for (var k in bgmEls) { bgmEls[k].pause(); } },
      setMusic: function (on) { musicOn = on; if (on) { this.playBgm(bgmTrack || "main"); } else { this.stopBgm(); } },
      setSfx: function (on) { sfxOn = on; },
      sfx: function (name) { if (SFX[name]) { SFX[name](); } }
    };
  })();
  /* Combat - Fase 4/5: musuh set Bandung */
  var ENEMIES = [
    { name: "Gagak Bandung", hp: 35, dmgMin: 5, dmgMax: 9, xp: 20, desc: "Gagak hitam besar yang mengintai dari atap reruntuhan. Paruhnya tajam, matanya merah." },
    { name: "Serigala Cikapundung", hp: 50, dmgMin: 8, dmgMax: 12, xp: 30, desc: "Serigala kurus dari bantaran sungai. Gerakannya cepat dan gigitannya dalam." },
    { name: "Tawon Besi", hp: 25, dmgMin: 10, dmgMax: 14, xp: 25, desc: "Tawon raksasa bersayap logam. Sengatannya keras, badannya rapuh." }
  ];
  function pickEnemy() { return ENEMIES[Math.floor(Math.random() * ENEMIES.length)]; }
  var combatOpen = false;
  var combat = null;
  var combatReturn = "loot";

  var bagCat = "all";
  var bagPage = 0;
  var bagReturn = "map";
  var CATS = {
    all: function () { return true; },
    food: function (id) { return ["canned_food_01", "water_bottle_01", "energy_drink_01", "field_ration", "hunter_stew"].indexOf(id) >= 0; },
    med: function (id) { return ["bandage_01", "first_aid_kit_01", "herbal_poultice", "sturdy_bandage", "herbs"].indexOf(id) >= 0; },
    gear: function (id) { return ["machete_01", "rope"].indexOf(id) >= 0; },
    mat: function (id) { return ["scrap_metal", "stone", "wood_plank", "bone", "spare_parts"].indexOf(id) >= 0; }
  };

  function $(id) { return document.getElementById(id); }
  function clamp(v) { return Math.max(0, Math.min(100, Math.round(v))); }
  function poiById(id) {
    for (var i = 0; i < POIS.length; i++) { if (POIS[i].id === id) { return POIS[i]; } }
    return POIS[0];
  }
  function distKm(a, b) {
    var dx = a.x - b.x, dy = a.y - b.y;
    return Math.max(0.5, Math.round(Math.sqrt(dx * dx + dy * dy) * 0.07 * 10) / 10);
  }
  function defaultSave() {
    return { name: "Penyintas", level: 1, xp: 0, xpToNext: 100, location: "Alun-Alun Bandung", poi: "alun", created: new Date().toLocaleDateString("id-ID"), hp: 100, hunger: 100, thirst: 100, energy: 100, rupiah: 500, day: 1, hour: 8, minute: 0, radiation: 0, fuel: 0, inventory: {} };
  }
  function loadSave() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); } catch (e) { s = null; }
    if (!s) { return null; }
    var d = defaultSave();
    for (var k in d) { if (s[k] === undefined) { s[k] = d[k]; } }
    return s;
  }
  function saveGame(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }
  function fmtClock(s) {
    var h = s.hour < 10 ? "0" + s.hour : "" + s.hour;
    var m = s.minute < 10 ? "0" + s.minute : "" + s.minute;
    return "Hari " + s.day + " — " + h + ":" + m;
  }
  function addMinutes(s, mins) {
    s.minute += mins;
    while (s.minute >= 60) { s.minute -= 60; s.hour += 1; }
    while (s.hour >= 24) { s.hour -= 24; s.day += 1; }
  }
  function log(msg) { $("mapLog").textContent = msg; }
  function gainXp(s, n) {
    s.xp = (s.xp || 0) + n;
    while (s.xp >= (s.xpToNext || 100)) {
      s.xp -= (s.xpToNext || 100);
      s.level += 1;
      s.xpToNext = 100 + (s.level - 1) * 50;
      s.hp = 100;
      AudioMan.sfx("levelup");
      log("Naik level! Sekarang Lv " + s.level + ". HP pulih penuh.");
    }
  }
  function invCount(s) {
    var n = 0;
    for (var k in s.inventory) { n += s.inventory[k]; }
    return n;
  }
  function refreshHud() {
    var s = loadSave(); if (!s) { return; }
    $("hudName").textContent = s.name + " — Lv " + s.level;
    $("hudLoc").textContent = s.location;
    $("valHp").textContent = s.hp; $("barHp").style.width = s.hp + "%";
    $("valHunger").textContent = s.hunger; $("barHunger").style.width = s.hunger + "%";
    $("valThirst").textContent = s.thirst; $("barThirst").style.width = s.thirst + "%";
    $("valEnergy").textContent = s.energy; $("barEnergy").style.width = s.energy + "%";
    $("hudMoney").textContent = "Rp" + s.rupiah;
    $("hudClock").textContent = fmtClock(s);
    $("valRad").textContent = s.radiation; $("barRad").style.width = s.radiation + "%";
    $("hudFuel").textContent = "Bensin " + s.fuel + " L";
    $("hudInv").textContent = "Tas: " + invCount(s) + " barang";
    $("hudXp").textContent = "Lv " + s.level + " — XP " + (s.xp || 0) + "/" + (s.xpToNext || 100);
    $("lootRad").textContent = "Radiasi " + s.radiation;
    $("lootFuel").textContent = "Bensin " + s.fuel + " L";
    $("lootEnergy").textContent = "Energi " + s.energy;
    $("valHp2").textContent = s.hp; $("barHp2").style.width = s.hp + "%";
    $("valEnergy2").textContent = s.energy; $("barEnergy2").style.width = s.energy + "%";
    $("valRad2").textContent = s.radiation; $("barRad2").style.width = s.radiation + "%";
    $("charLevel").textContent = "Lv " + s.level + " — " + s.name;
    $("charXpFill").style.width = Math.round((s.xp || 0) / (s.xpToNext || 100) * 100) + "%";
    $("charXpText").textContent = "Pengalaman: " + (s.xp || 0) + "/" + (s.xpToNext || 100);
    $("charStats").innerHTML = "HP: <b>" + s.hp + "</b> — Lapar: <b>" + s.hunger + "</b> — Haus: <b>" + s.thirst + "</b> — Energi: <b>" + s.energy + "</b><br>Radiasi: <b>" + s.radiation + "</b> — Bensin: <b>" + s.fuel + " L</b><br>Rupiah: <b>Rp" + s.rupiah + "</b> — " + fmtClock(s);
    $("bagCount").textContent = invCount(s) + " barang";
    $("bagWeight").textContent = "Tas: " + invCount(s) + " barang";
  }
  function placePlayer() {
    var s = loadSave(); if (!s) { return; }
    var p = poiById(s.poi);
    $("playerMarker").style.left = p.x + "%";
    $("playerMarker").style.top = p.y + "%";
  }
  function renderPois() {
    var s = loadSave(); if (!s) { return; }
    var layer = $("poiLayer"); layer.innerHTML = "";
    var cur = poiById(s.poi);
    for (var i = 0; i < POIS.length; i++) {
      (function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "poi" + (p.id === s.poi ? " current" : "") + (selectedPoi && selectedPoi.id === p.id ? " selected" : "");
        b.style.left = p.x + "%"; b.style.top = p.y + "%";
        var label = p.id === s.poi ? "Kamu di sini" : distKm(cur, p) + " km";
        b.innerHTML = p.name + "<small>" + label + "</small>";
        b.addEventListener("click", function () { selectPoi(p); });
        layer.appendChild(b);
      })(POIS[i]);
    }
  }
  function refreshContinue() {
    var save = loadSave();
    $("btnContinue").disabled = !save;
    $("btnContinue").textContent = save ? "Lanjutkan — " + save.name : "Lanjutkan";
  }
  function refreshToggles() {
    var btns = document.querySelectorAll(".tog");
    for (var i = 0; i < btns.length; i++) {
      var k = btns[i].getAttribute("data-set");
      btns[i].textContent = k === "server" ? (settings.server ? "Online" : "Offline") : (settings[k] ? "Nyala" : "Mati");
    }
  }
  function openModal(title, html) {
    $("modalTitle").textContent = title;
    $("modalBody").innerHTML = html;
    $("modal").classList.remove("hidden");
  }
  function effectText(it) {
    var e = it.effect, parts = [];
    if (e.hunger) { parts.push("Lapar +" + e.hunger); }
    if (e.thirst) { parts.push("Haus +" + e.thirst); }
    if (e.health) { parts.push("HP +" + e.health); }
    if (e.energy) { parts.push("Energi +" + e.energy); }
    if (e.damage) { parts.push("Damage " + e.damage); }
    return parts.join(", ");
  }
  function openBag(from) {
    var s = loadSave(); if (!s) { return; }
    bagReturn = from || ($("loot").classList.contains("hidden") ? "map" : "loot");
    $("map").classList.add("hidden");
    $("loot").classList.add("hidden");
    $("menu").classList.add("hidden");
    $("bag").classList.remove("hidden");
    bagPage = 0;
    renderBag();
    refreshHud();
  }
  function renderBag() {
    var s = loadSave(); if (!s) { return; }
    var keys = Object.keys(s.inventory).filter(function (id) { return ITEMS[id] && CATS[bagCat](id); });
    var perPage = 10;
    var pages = Math.max(1, Math.ceil(keys.length / perPage));
    if (bagPage >= pages) { bagPage = pages - 1; }
    var grid = $("bagGrid");
    grid.innerHTML = "";
    if (keys.length === 0) {
      grid.innerHTML = '<div class="loot-cell empty">Tas kosong di kategori ini. Masuk lokasi dan cari barang dulu.</div>';
    }
    var start = bagPage * perPage;
    for (var i = start; i < Math.min(keys.length, start + perPage); i++) {
      (function (id) {
        var it = ITEMS[id];
        var canUse = it.type === "consumable";
        var cell = document.createElement("div");
        cell.className = "bag-cell";
        cell.innerHTML = '<img src="images/items/' + it.icon + '" alt="' + it.name + '"><b>' + it.name + '</b><span>x' + s.inventory[id] + " — " + (effectText(it) || it.type) + '</span><br><button type="button"' + (canUse ? "" : " disabled") + '>' + (canUse ? "Pakai" : "Simpan") + "</button>";
        cell.querySelector("button").addEventListener("click", function () { useItem(id); });
        grid.appendChild(cell);
      })(keys[i]);
    }
    $("bagPageInfo").textContent = (bagPage + 1) + "/" + pages;
    $("bagPrev").disabled = bagPage <= 0;
    $("bagNext").disabled = bagPage >= pages - 1;
    var btns = document.querySelectorAll(".bag-cats button");
    for (var j = 0; j < btns.length; j++) {
      btns[j].classList.toggle("active", btns[j].getAttribute("data-cat") === bagCat);
    }
  }
  function useItem(id) {
    var s = loadSave(); if (!s || !s.inventory[id]) { return; }
    var it = ITEMS[id]; if (!it || it.type !== "consumable") { return; }
    var e = it.effect;
    if (e.hunger) { s.hunger = clamp(s.hunger + e.hunger); }
    if (e.thirst) { s.thirst = clamp(s.thirst + e.thirst); }
    if (e.health) { s.hp = clamp(s.hp + e.health); }
    if (e.energy) { s.energy = clamp(s.energy + e.energy); }
    s.inventory[id] -= 1;
    if (s.inventory[id] <= 0) { delete s.inventory[id]; }
    saveGame(s);
    AudioMan.sfx("heal");
    refreshHud();
    log("Memakai " + it.name + ".");
    if (!$("bag").classList.contains("hidden")) { renderBag(); }
  }
  function showProfile() {
    var save = loadSave();
    if (!save) {
      openModal("Profil", "<p>Belum ada penyintas. Buat Permainan Baru dulu, lalu profilmu muncul di sini.</p>");
      return;
    }
    openModal("Profil — " + save.name,
      '<div class="char-frame big"><img src="images/character/paperdoll.webp" alt="Penyintas"></div>' +
      "<p>Nama: <b>" + save.name + "</b></p>" +
      "<p>Level: <b>" + save.level + "</b></p>" +
      "<p>Lokasi: <b>" + save.location + "</b></p>" +
      "<p>HP: <b>" + save.hp + "</b> — Lapar: <b>" + save.hunger + "</b> — Haus: <b>" + save.thirst + "</b> — Energi: <b>" + save.energy + "</b></p>" +
      "<p>Radiasi: <b>" + save.radiation + "</b> — Bensin: <b>" + save.fuel + " L</b> — Tas: <b>" + invCount(save) + " barang</b></p>" +
      "<p>Rupiah: <b>Rp" + save.rupiah + "</b></p>" +
      "<p>Sejak: <b>" + save.created + "</b></p>");
  }
  function showAuth() {
    openModal("Otorisasi",
      "<p>Masukkan kode save 16 karakter untuk memuat dari cloud.</p>" +
      "<input id=\"authCode\" maxlength=\"16\" placeholder=\"XXXX-XXXX-XXXX-XXXX\">" +
      "<p>Cloud save belum aktif di versi ini. Kode hanya tersimpan lokal untuk sekarang.</p>");
    var input = $("authCode");
    if (input) { input.addEventListener("change", function () { try { localStorage.setItem("zona-penyintas-auth-draft", input.value); } catch (e) {} }); }
  }
  function selectPoi(p) {
    if (isWalking) { return; }
    selectedPoi = p;
    var s = loadSave(); if (!s) { return; }
    var cur = poiById(s.poi);
    renderPois();
    if (p.id === s.poi) {
      $("travelTitle").textContent = p.name + " — Kamu di sini";
      $("travelDesc").textContent = p.desc;
      $("travelMeta").textContent = "";
      $("btnWalk").disabled = true;
      $("btnEnter").disabled = false;
    } else {
      var d = distKm(cur, p);
      var mins = Math.round(d / 4 * 60);
      $("travelTitle").textContent = p.name;
      $("travelDesc").textContent = p.desc;
      $("travelMeta").textContent = d + " km — " + mins + " mnt — Lapar -" + Math.round(d * 4) + " Haus -" + Math.round(d * 5) + " Energi -" + Math.round(d * 6);
      $("btnWalk").disabled = s.energy < 10;
      $("btnEnter").disabled = true;
      if (s.energy < 10) { log("Energi terlalu rendah untuk berjalan. Istirahat dulu."); }
    }
  }
  function goToMenu() {
    if (isWalking) { return; }
    $("map").classList.add("hidden");
    $("loot").classList.add("hidden");
    $("bag").classList.add("hidden");
    $("menu").classList.remove("hidden");
    refreshContinue();
  }
  function renderPossibleLoot() {
    var s = loadSave(); if (!s) { return; }
    var table = LOOT_TABLES[s.poi] || LOOT_TABLES.alun;
    var box = $("possibleLoot");
    box.innerHTML = "";
    var seen = {};
    for (var i = 0; i < table.length; i++) {
      var id = table[i][0];
      if (seen[id] || !ITEMS[id]) { continue; }
      seen[id] = true;
      var img = document.createElement("img");
      img.src = "images/items/" + ITEMS[id].icon;
      img.alt = ITEMS[id].name;
      img.title = ITEMS[id].name;
      box.appendChild(img);
    }
  }
  function openMap() {
    $("menu").classList.add("hidden");
    $("loading").classList.add("hidden");
    $("loot").classList.add("hidden");
    $("bag").classList.add("hidden");
    $("map").classList.remove("hidden");
    selectedPoi = null;
    $("travelTitle").textContent = "Pilih lokasi di peta";
    $("travelDesc").textContent = "Ketuk salah satu lokasi untuk melihat jarak dan waktu tempuhnya.";
    $("travelMeta").textContent = "";
    $("btnWalk").disabled = true;
    $("btnEnter").disabled = true;
    renderPois();
    placePlayer();
    refreshHud();
  }
  function openLoot() {
    var s = loadSave(); if (!s) { return; }
    var p = poiById(s.poi);
    $("map").classList.add("hidden");
    $("bag").classList.add("hidden");
    $("loot").classList.remove("hidden");
    $("lootTitle").textContent = p.name;
    $("lootTitleSide").textContent = p.name;
    $("lootDesc").textContent = p.desc;
    renderPossibleLoot();
    pendingLoot = [];
    lootFuelGain = 0;
    $("lootGrid").innerHTML = '<div class="loot-cell empty">Belum ada hasil. Pilih aksi di atas.</div>';
    $("btnTakeAll").disabled = true;
    $("lootLog").textContent = "Pilih Cari untuk mencari barang, atau Berburu untuk melawan musuh.";
    refreshHud();
  }
  function newGame() {
    var save = defaultSave();
    saveGame(save);
    refreshContinue();
    log("Selamat datang di Bandung. Kamu berada di Alun-Alun Bandung.");
    openMap();
  }
  function walkTo() {
    if (isWalking || !selectedPoi) { return; }
    var s = loadSave(); if (!s) { return; }
    var from = poiById(s.poi), to = selectedPoi;
    if (to.id === s.poi) { return; }
    if (s.energy < 10) { log("Energi terlalu rendah untuk berjalan. Istirahat dulu."); return; }
    var d = distKm(from, to);
    var totalHunger = d * 4, totalThirst = d * 5, totalEnergy = d * 6;
    var duration = Math.max(1500, d * 2000);
    var start = Date.now();
    isWalking = true;
    $("btnWalk").disabled = true; $("btnEnter").disabled = true;
    $("walkOverlay").classList.remove("hidden");
    log("Berjalan ke " + to.name + " — " + d + " km.");
    var timer = setInterval(function () {
      var prog = Math.min(1, (Date.now() - start) / duration);
      var nx = from.x + (to.x - from.x) * prog;
      var ny = from.y + (to.y - from.y) * prog;
      $("playerMarker").style.left = nx + "%";
      $("playerMarker").style.top = ny + "%";
      $("walkFill").style.width = Math.round(prog * 100) + "%";
      $("walkText").textContent = "Berjalan ke " + to.name + " — " + (Math.round(d * (1 - prog) * 10) / 10) + " km lagi";
      if (prog >= 1) {
        clearInterval(timer);
        s.hunger = clamp(s.hunger - totalHunger);
        s.thirst = clamp(s.thirst - totalThirst);
        s.energy = clamp(s.energy - totalEnergy);
        if (s.hunger === 0 || s.thirst === 0) { s.hp = clamp(s.hp - 10); }
        addMinutes(s, Math.round(d / 4 * 60));
        gainXp(s, 5);
        s.poi = to.id; s.location = to.name;
        saveGame(s);
        isWalking = false;
        $("walkOverlay").classList.add("hidden");
        selectedPoi = null;
        renderPois(); placePlayer(); refreshHud();
        $("travelTitle").textContent = to.name + " — Kamu di sini";
        $("travelDesc").textContent = to.desc;
        $("travelMeta").textContent = "";
        $("btnEnter").disabled = false;
        log("Tiba di " + to.name + ". Lapar " + s.hunger + ", Haus " + s.thirst + ", Energi " + s.energy + ".");
        if (Math.random() < 0.35) {
          setTimeout(function () { openCombat("map"); }, 600);
        }
      }
    }, 100);
  }
  function rest() {
    if (isWalking) { return; }
    var s = loadSave(); if (!s) { return; }
    s.energy = clamp(s.energy + 25);
    s.hunger = clamp(s.hunger - 5);
    s.thirst = clamp(s.thirst - 5);
    s.radiation = clamp(s.radiation - 5);
    addMinutes(s, 30);
    saveGame(s);
    refreshHud();
    log("Istirahat 30 menit. Energi " + s.energy + ", radiasi " + s.radiation + ".");
  }
  function pickWeighted(table) {
    var total = 0;
    for (var i = 0; i < table.length; i++) { total += table[i][1]; }
    var r = Math.random() * total;
    for (var j = 0; j < table.length; j++) {
      r -= table[j][1];
      if (r <= 0) { return table[j][0]; }
    }
    return table[0][0];
  }
  function rollLoot(action) {
    var s = loadSave(); if (!s) { return []; }
    var p = poiById(s.poi);
    var table = LOOT_TABLES[p.id] || LOOT_TABLES.alun;
    var out = {}, list = [];
    function add(id, qty) {
      if (!out[id]) { out[id] = 0; }
      out[id] += qty;
    }
    var n = 3;
    for (var i = 0; i < n; i++) { add(pickWeighted(table), 1 + Math.floor(Math.random() * 2)); }
    if ((p.id === "stasiun" || p.id === "pasar") && Math.random() < 0.4) {
      lootFuelGain = 1 + Math.floor(Math.random() * 2);
    }
    for (var k in out) { list.push({ id: k, qty: out[k] }); }
    return list;
  }
  function setLootButtons(disabled) {
    $("btnSearch").disabled = disabled;
    $("btnHunt").disabled = disabled;
  }
  function startHunt() {
    var s = loadSave(); if (!s) { return; }
    if (lootTimer) { return; }
    if (s.energy < 5) { $("lootLog").textContent = "Energi terlalu rendah untuk berburu. Kembali ke peta dan istirahat dulu."; return; }
    s.energy = clamp(s.energy - 5);
    addMinutes(s, 15);
    saveGame(s);
    refreshHud();
    $("lootLog").textContent = "Kamu pergi berburu...";
    openCombat("loot");
  }
  function startLoot(action) {
    var s = loadSave(); if (!s) { return; }
    if (lootTimer) { return; }
    if (s.energy < 5) { $("lootLog").textContent = "Energi terlalu rendah. Kembali ke peta dan istirahat dulu."; return; }
    pendingLoot = [];
    lootFuelGain = 0;
    $("btnTakeAll").disabled = true;
    $("lootGrid").innerHTML = "";
    setLootButtons(true);
    $("timerWrap").classList.remove("hidden");
    var remain = 15;
    $("timerNum").textContent = remain;
    $("timerFill").style.width = "100%";
    $("lootLog").textContent = "Mencari… jangan berhenti sebelum timer habis.";
    lootTimer = setInterval(function () {
      remain -= 1;
      $("timerNum").textContent = Math.max(0, remain);
      $("timerFill").style.width = Math.max(0, remain / 15 * 100) + "%";
      if (remain <= 0) {
        clearInterval(lootTimer); lootTimer = null;
        finishLoot(action);
      }
    }, 1000);
  }
  function cancelLoot() {
    if (!lootTimer) { return; }
    clearInterval(lootTimer); lootTimer = null;
    $("timerWrap").classList.add("hidden");
    setLootButtons(false);
    $("lootLog").textContent = "Pencarian dibatalkan. Tidak ada barang, tidak ada biaya.";
  }
  function finishLoot(action) {
    var s = loadSave(); if (!s) { return; }
    var p = poiById(s.poi);
    $("timerWrap").classList.add("hidden");
    setLootButtons(false);
    var radGain = 3;
    radGain += p.rad || 0;
    s.energy = clamp(s.energy - 5);
    s.radiation = clamp(s.radiation + radGain);
    if (s.radiation >= 50) { s.hp = clamp(s.hp - 5); }
    if (lootFuelGain > 0) { s.fuel = Math.round((s.fuel + lootFuelGain) * 10) / 10; }
    addMinutes(s, 15);
    gainXp(s, 10);
    saveGame(s);
    pendingLoot = rollLoot(action);
    renderLootGrid();
    $("btnTakeAll").disabled = pendingLoot.length === 0;
    var msg = "Selesai mencari di " + p.name + ". Radiasi +" + radGain + ", energi -5.";
    if (lootFuelGain > 0) { msg += " Bensin +" + lootFuelGain + " L."; }
    if (s.radiation >= 50) { msg += " Radiasi tinggi, HP -5."; }
    $("lootLog").textContent = msg;
    AudioMan.sfx("coin");
    refreshHud();
    if (Math.random() < 0.35) {
      setTimeout(function () { openCombat("loot"); }, 600);
    }
  }
  function renderLootGrid() {
    var grid = $("lootGrid");
    grid.innerHTML = "";
    if (pendingLoot.length === 0) {
      grid.innerHTML = '<div class="loot-cell empty">Tidak menemukan apa-apa.</div>';
      return;
    }
    for (var i = 0; i < pendingLoot.length; i++) {
      var it = ITEMS[pendingLoot[i].id];
      if (!it) { continue; }
      var cell = document.createElement("div");
      cell.className = "loot-cell";
      cell.innerHTML = '<img src="images/items/' + it.icon + '" alt="' + it.name + '"><b>' + it.name + '</b><span>x' + pendingLoot[i].qty + " — " + (effectText(it) || it.type) + "</span><p>" + it.desc + "</p>";
      grid.appendChild(cell);
    }
  }
  function takeAll() {
    var s = loadSave(); if (!s || pendingLoot.length === 0) { return; }
    for (var i = 0; i < pendingLoot.length; i++) {
      var id = pendingLoot[i].id;
      if (!s.inventory[id]) { s.inventory[id] = 0; }
      s.inventory[id] += pendingLoot[i].qty;
    }
    saveGame(s);
    pendingLoot = [];
    $("btnTakeAll").disabled = true;
    $("lootGrid").innerHTML = '<div class="loot-cell empty">Semua barang masuk tas.</div>';
    $("lootLog").textContent = "Semua barang masuk tas. Buka Tas untuk memakai barang.";
    refreshHud();
  }
  /* ---- Combat grid Fase 4/5: gaya ES (AP, senjata, critical, meleset) ---- */
  var WEAPONS = {
    fist: { name: "Tinju", dmgMin: 6, dmgMax: 10, range: 1, apCost: 1 },
    machete: { name: "Parang Tua", dmgMin: 10, dmgMax: 25, range: 1, apCost: 1 }
  };
  function cheb(a, b) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)); }
  function hitChance(dist) { return Math.max(25, Math.min(97, 92 - dist * 4)); }
  function rollCrit() { return Math.random() < 0.10; }
  function weaponDmg(w) {
    var dmg = w.dmgMin + Math.floor(Math.random() * (w.dmgMax - w.dmgMin + 1));
    var crit = rollCrit();
    if (crit) { dmg = Math.round(dmg * 1.5); }
    return { dmg: dmg, crit: crit };
  }
  function openCombat(from) {
    var s = loadSave(); if (!s || combatOpen) { return; }
    combatOpen = true;
    combatReturn = from || "loot";
    var e = pickEnemy();
    combat = { enemy: e, px: 0, py: 6, ex: 6, ey: 0, ehp: e.hp, ap: 3, defending: false, weapon: (s.inventory && s.inventory.machete_01) ? "machete" : "fist", over: false, lock: false };
    $("loot").classList.add("hidden");
    $("map").classList.add("hidden");
    $("bag").classList.add("hidden");
    $("combat").classList.remove("hidden");
    $("combatEnemyName").textContent = e.name;
    $("combatSideName").textContent = e.name;
    $("combatSideDesc").textContent = e.desc;
    $("combatSideHp").textContent = "HP " + e.hp;
    $("combatSideDmg").textContent = "Serangan " + e.dmgMin + "-" + e.dmgMax;
    $("btnCombatBack").classList.add("hidden");
    $("combatItemList").classList.add("hidden");
    $("btnAttack").disabled = true;
    $("btnEndTurn").disabled = false;
    $("btnFlee").disabled = false;
    $("combatTurn").textContent = "Giliranmu";
    $("combatLog").textContent = e.name + " menghadang! AP 3 per giliran: gerak 1 AP, serang 1 AP. Kotak hijau tempatmu bisa bergerak, kotak putih musuh yang bisa diserang.";
    AudioMan.playBgm("battle");
    renderCombat();
    refreshHud();
  }
  function renderCombat() {
    var s = loadSave(); if (!s || !combat) { return; }
    var grid = $("combatGrid");
    grid.innerHTML = "";
    var adjacent = cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey }) === 1;
    for (var y = 0; y < 7; y++) {
      for (var x = 0; x < 7; x++) {
        (function (cx, cy) {
          var cell = document.createElement("div");
          cell.className = "combat-cell";
          var isPlayer = combat.px === cx && combat.py === cy;
          var isEnemy = combat.ex === cx && combat.ey === cy;
          var d = cheb({ x: cx, y: cy }, { x: combat.px, y: combat.py });
          if (isPlayer) { cell.classList.add("player"); cell.textContent = "P"; }
          else if (isEnemy) {
            cell.classList.add("enemy");
            if (!combat.over && adjacent) { cell.classList.add("attack"); }
            cell.textContent = "M";
          }
          else if (!combat.over && combat.ap >= 1 && d > 0 && d <= 2) { cell.classList.add("reach"); }
          cell.addEventListener("click", function () { combatMove(cx, cy); });
          grid.appendChild(cell);
        })(x, y);
      }
    }
    $("valCombatHp").textContent = s.hp;
    $("barCombatHp").style.width = s.hp + "%";
    $("valCombatEnemy").textContent = Math.max(0, combat.ehp);
    $("barCombatEnemy").style.width = Math.max(0, combat.ehp / combat.enemy.hp * 100) + "%";
    $("combatSideHp").textContent = "HP " + Math.max(0, combat.ehp);
    $("combatAp").textContent = combat.ap;
    var hasMachete = !!(s.inventory && s.inventory.machete_01);
    $("btnWeaponMachete").disabled = !hasMachete;
    $("btnWeaponFist").classList.toggle("active", combat.weapon === "fist");
    $("btnWeaponMachete").classList.toggle("active", combat.weapon === "machete");
    var w = WEAPONS[combat.weapon] || WEAPONS.fist;
    var dist = cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey });
    $("btnAttack").disabled = combat.over || combat.lock || combat.ap < w.apCost || dist > w.range;
    $("btnDefend").disabled = combat.over || combat.lock;
    $("btnUseCombatItem").disabled = combat.over || combat.lock;
    $("btnEndTurn").disabled = combat.over || combat.lock;
    $("btnFlee").disabled = combat.over || combat.lock;
  }
  function combatMove(x, y) {
    if (!combat || combat.over || combat.lock) { return; }
    if (combat.ap < 1) { $("combatLog").textContent = "AP habis. Akhiri Putaran untuk giliran musuh."; return; }
    var d = cheb({ x: x, y: y }, { x: combat.px, y: combat.py });
    if (d === 0 || d > 2) { return; }
    if (x === combat.ex && y === combat.ey) { return; }
    combat.px = x; combat.py = y;
    combat.ap -= 1;
    AudioMan.sfx("click");
    $("combatLog").textContent = "Kamu bergerak. AP tersisa " + combat.ap + ".";
    renderCombat();
    if (combat.ap <= 0) { scheduleEnemyTurn(500); }
  }
  function playerAttack() {
    if (!combat || combat.over || combat.lock) { return; }
    var s = loadSave(); if (!s) { return; }
    var w = WEAPONS[combat.weapon] || WEAPONS.fist;
    var dist = cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey });
    if (dist > w.range) { return; }
    if (combat.ap < w.apCost) { $("combatLog").textContent = "AP tidak cukup untuk menyerang."; return; }
    combat.lock = true;
    combat.ap -= w.apCost;
    var hc = hitChance(dist);
    if (Math.random() * 100 >= hc) {
      AudioMan.sfx("swing");
      $("combatLog").textContent = "Seranganmu dengan " + w.name + " meleset! (peluang kena " + hc + "%) AP tersisa " + combat.ap + ".";
      combat.lock = false;
      renderCombat();
      if (combat.ap <= 0) { scheduleEnemyTurn(500); }
      return;
    }
    var r = weaponDmg(w);
    combat.ehp -= r.dmg;
    AudioMan.sfx("swing");
    setTimeout(function () { AudioMan.sfx("hit"); }, 120);
    combat.lock = false;
    if (combat.ehp <= 0) { endCombat(true); return; }
    $("combatLog").textContent = "Kamu menyerang " + combat.enemy.name + " dengan " + w.name + ", damage " + r.dmg + (r.crit ? " — CRITICAL!" : "") + ". HP musuh " + Math.max(0, combat.ehp) + ". AP tersisa " + combat.ap + ".";
    renderCombat();
    if (combat.ap <= 0) { scheduleEnemyTurn(500); }
  }
  function playerDefend() {
    if (!combat || combat.over || combat.lock) { return; }
    combat.defending = true;
    combat.ap = 0;
    $("combatLog").textContent = "Kamu bertahan. Damage musuh giliran ini jadi setengah.";
    renderCombat();
    scheduleEnemyTurn(400);
  }
  function toggleCombatItems() {
    var list = $("combatItemList");
    if (!list.classList.contains("hidden")) { list.classList.add("hidden"); return; }
    renderCombatItems();
    list.classList.remove("hidden");
  }
  function renderCombatItems() {
    var s = loadSave(); if (!s) { return; }
    var list = $("combatItemList");
    list.innerHTML = "";
    var ids = Object.keys(s.inventory);
    var any = false;
    for (var i = 0; i < ids.length; i++) {
      (function (id) {
        var it = ITEMS[id];
        if (!it || it.type !== "consumable" || !s.inventory[id]) { return; }
        any = true;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "combat-item-btn";
        b.textContent = it.name + " x" + s.inventory[id];
        b.addEventListener("click", function () { useCombatItem(id); });
        list.appendChild(b);
      })(ids[i]);
    }
    if (!any) { list.innerHTML = '<div class="combat-item-empty">Tidak ada barang yang bisa dipakai.</div>'; }
  }
  function useCombatItem(id) {
    if (!combat || combat.over || combat.lock) { return; }
    var s = loadSave(); if (!s || !s.inventory[id]) { return; }
    var it = ITEMS[id]; if (!it || it.type !== "consumable") { return; }
    useItem(id);
    $("combatItemList").classList.add("hidden");
    combat.ap = 0;
    $("combatLog").textContent = "Kamu memakai " + it.name + ".";
    renderCombat();
    scheduleEnemyTurn(400);
  }
  function scheduleEnemyTurn(delay) {
    if (!combat || combat.over || combat.enemyPending) { return; }
    combat.enemyPending = true;
    setTimeout(function () { if (combat) { combat.enemyPending = false; } enemyTurn(); }, delay);
  }
  function enemyTurn() {
    if (!combat || combat.over || combat.lock) { return; }
    combat.lock = true;
    $("combatTurn").textContent = "Giliran musuh";
    var s = loadSave(); if (!s) { combat.lock = false; return; }
    var dx = s.hp > 0 ? (combat.px > combat.ex ? 1 : combat.px < combat.ex ? -1 : 0) : 0;
    var dy = combat.py > combat.ey ? 1 : combat.py < combat.ey ? -1 : 0;
    if (cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey }) > 1) {
      combat.ex += dx; combat.ey += dy;
    }
    if (cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey }) === 1) {
      var hc = hitChance(1);
      if (Math.random() * 100 >= hc) {
        AudioMan.sfx("swing");
        $("combatLog").textContent = "Serangan " + combat.enemy.name + " meleset!";
      } else {
        var r = weaponDmg({ dmgMin: combat.enemy.dmgMin, dmgMax: combat.enemy.dmgMax });
        var dmg = r.dmg;
        if (combat.defending) { dmg = Math.max(1, Math.round(dmg * 0.5)); }
        s.hp = clamp(s.hp - dmg);
        AudioMan.sfx("hit");
        saveGame(s);
        refreshHud();
        if (s.hp <= 0) { endCombat(false); return; }
        $("combatLog").textContent = combat.enemy.name + " menyerangmu, HP -" + dmg + (r.crit ? " — CRITICAL!" : "") + (combat.defending ? " (ditahan setengah)" : "") + ". Giliranmu lagi.";
      }
    } else {
      $("combatLog").textContent = combat.enemy.name + " mendekat. Giliranmu lagi.";
    }
    combat.ap = 3;
    combat.defending = false;
    combat.lock = false;
    $("combatTurn").textContent = "Giliranmu";
    renderCombat();
  }
  function endPlayerTurn() {
    if (!combat || combat.over || combat.lock) { return; }
    $("combatTurn").textContent = "Giliran musuh";
    scheduleEnemyTurn(400);
  }
  function fleeCombat() {
    if (!combat || combat.over) { return; }
    if (Math.random() < 0.5) {
      combat.over = true;
      $("combatLog").textContent = "Kamu berhasil lari dari " + combat.enemy.name + ".";
      $("btnCombatBack").classList.remove("hidden");
      $("btnAttack").disabled = true; $("btnDefend").disabled = true; $("btnUseCombatItem").disabled = true; $("btnEndTurn").disabled = true; $("btnFlee").disabled = true;
      AudioMan.playBgm("main");
    } else {
      $("combatLog").textContent = "Gagal lari! " + combat.enemy.name + " menyerangmu.";
      scheduleEnemyTurn(400);
    }
  }
  function endCombat(win) {
    var s = loadSave(); if (!s || !combat) { return; }
    combat.over = true;
    $("btnAttack").disabled = true; $("btnDefend").disabled = true; $("btnUseCombatItem").disabled = true; $("btnEndTurn").disabled = true; $("btnFlee").disabled = true;
    if (win) {
      gainXp(s, combat.enemy.xp);
      var rupiah = 50 + Math.floor(Math.random() * 101);
      s.rupiah = (s.rupiah || 0) + rupiah;
      var table = LOOT_TABLES[s.poi] || LOOT_TABLES.alun;
      var reward = pickWeighted(table);
      if (!s.inventory[reward]) { s.inventory[reward] = 0; }
      s.inventory[reward] += 1;
      saveGame(s);
      AudioMan.sfx("victory");
      AudioMan.playBgm("main");
      var it = ITEMS[reward];
      $("combatLog").textContent = "Menang! " + combat.enemy.name + " kalah. +" + combat.enemy.xp + " XP, +Rp" + rupiah + ", dapat " + (it ? it.name : "barang") + ".";
      log("Menang melawan " + combat.enemy.name + ". +" + combat.enemy.xp + " XP, +Rp" + rupiah + ".");
    } else {
      s.hp = 20;
      saveGame(s);
      AudioMan.sfx("defeat");
      AudioMan.playBgm("main");
      $("combatLog").textContent = "Kamu pingsan... Seseorang menyeretmu kembali ke jalan. HP jadi 20.";
      log("Kalah melawan " + combat.enemy.name + ". Kamu pingsan, HP jadi 20.");
    }
    refreshHud();
    renderCombat();
    $("btnCombatBack").classList.remove("hidden");
  }
  function closeCombat() {
    if (!combat) { return; }
    var ret = combatReturn;
    combatOpen = false;
    combat = null;
    $("combat").classList.add("hidden");
    AudioMan.playBgm("main");
    if (ret === "map") { openMap(); }
    else { openLootReturn(); }
  }
  function openLootReturn() {
    var s = loadSave(); if (!s) { return; }
    $("loot").classList.remove("hidden");
    refreshHud();
  }

  function bind() {
    $("btnContinue").addEventListener("click", function () { if (loadSave()) { openMap(); } });
    $("btnNew").addEventListener("click", newGame);
    $("btnProfile").addEventListener("click", showProfile);
    $("btnAuth").addEventListener("click", showAuth);
    $("modalClose").addEventListener("click", function () { $("modal").classList.add("hidden"); });
    $("btnWalk").addEventListener("click", walkTo);
    $("btnEnter").addEventListener("click", openLoot);
    $("btnRest").addEventListener("click", rest);
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("button")) { AudioMan.unlock(); AudioMan.sfx("click"); }
    });
    $("btnAttack").addEventListener("click", playerAttack);
    $("btnDefend").addEventListener("click", playerDefend);
    $("btnUseCombatItem").addEventListener("click", toggleCombatItems);
    $("btnWeaponFist").addEventListener("click", function () { if (combat && !combat.over) { combat.weapon = "fist"; renderCombat(); } });
    $("btnWeaponMachete").addEventListener("click", function () { if (combat && !combat.over) { combat.weapon = "machete"; renderCombat(); } });
    $("btnEndTurn").addEventListener("click", endPlayerTurn);
    $("btnFlee").addEventListener("click", fleeCombat);
    $("btnCombatBack").addEventListener("click", closeCombat);
    var navs = document.querySelectorAll("[data-nav]");
    for (var n = 0; n < navs.length; n++) {
      navs[n].addEventListener("click", function () {
        if (combatOpen) { return; }
        var target = this.getAttribute("data-nav");
        if (target === "map") { if (!lootTimer) { openMap(); } }
        else if (target === "bag") { openBag(); }
        else if (target === "profile") { showProfile(); }
        else if (target === "menu") { goToMenu(); }
      });
    }
    $("btnBagBack").addEventListener("click", function () {
      $("bag").classList.add("hidden");
      if (bagReturn === "loot") { $("loot").classList.remove("hidden"); } else { openMap(); }
    });
    var cats = document.querySelectorAll(".bag-cats button");
    for (var c = 0; c < cats.length; c++) {
      cats[c].addEventListener("click", function () {
        bagCat = this.getAttribute("data-cat");
        bagPage = 0;
        renderBag();
      });
    }
    $("bagPrev").addEventListener("click", function () { if (bagPage > 0) { bagPage -= 1; renderBag(); } });
    $("bagNext").addEventListener("click", function () { bagPage += 1; renderBag(); });
    $("btnLootBack").addEventListener("click", function () {
      if (lootTimer) { return; }
      $("loot").classList.add("hidden");
      openMap();
    });
    $("btnSearch").addEventListener("click", function () { startLoot("search"); });
    $("btnHunt").addEventListener("click", startHunt);
    $("btnCancelLoot").addEventListener("click", cancelLoot);
    $("btnTakeAll").addEventListener("click", takeAll);
    $("btnGlobe").addEventListener("click", function () {
      var w = $("mapWrap");
      w.classList.toggle("globe");
      var globe = w.classList.contains("globe");
      $("btnGlobe").textContent = globe ? "Peta Kota" : "Peta Dunia";
      log(globe ? "Tampilan peta dunia. Bandung terlihat dari jauh, jarak antar lokasi tetap sama." : "Tampilan peta kota Bandung.");
    });
    var btns = document.querySelectorAll(".tog");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var k = this.getAttribute("data-set");
        settings[k] = !settings[k];
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {}
        if (k === "music") { AudioMan.setMusic(settings.music); }
        if (k === "sfx") { AudioMan.setSfx(settings.sfx); }
        refreshToggles();
      });
    }
  }
  function runLoading() {
    $("tipText").textContent = tips[Math.floor(Math.random() * tips.length)];
    var pct = 0, step = 0;
    var timer = setInterval(function () {
      pct += 0.75; /* ~12 detik total (dulu ~2 detik, ditambah 10 detik) */
      if (pct > 100) { pct = 100; }
      $("loadFill").style.height = pct + "%";
      $("loadFill").style.width = pct + "%";
      $("loadPct").textContent = pct + "%";
      var idx = Math.min(steps.length - 1, Math.floor(pct / 25));
      if (idx !== step) { step = idx; $("loadStep").textContent = steps[step]; }
      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(function () {
          $("loading").classList.add("hidden");
          $("menu").classList.remove("hidden");
          refreshContinue();
          refreshToggles();
        }, 250);
      }
    }, 90);
  }
  function startIntro() {
    var intro = $("intro"), vid = $("introVideo");
    var done = false;
    function finish() {
      if (done) { return; }
      done = true;
      try { vid.pause(); } catch (e) {}
      intro.classList.add("hidden");
      showLogo();
    }
    function showLogo() {
      var scr = $("logoScreen");
      scr.classList.remove("hidden");
      requestAnimationFrame(function () { scr.classList.add("show"); });
      setTimeout(function () { scr.classList.remove("show"); }, 3400);
      setTimeout(function () {
        scr.classList.add("hidden");
        $("loading").classList.remove("hidden");
        AudioMan.unlock();
        runLoading();
      }, 4000);
    }
    vid.addEventListener("ended", finish);
    intro.addEventListener("click", finish);
    setTimeout(finish, 5000);
    var p = null;
    try { p = vid.play(); } catch (e) { p = null; }
    if (p && p.catch) {
      p.catch(function () {
        vid.muted = true;
        var p2 = vid.play();
        if (p2 && p2.catch) { p2.catch(function () { finish(); }); }
      });
    }
  }
  bind();
  refreshToggles();
  AudioMan.setMusic(settings.music);
  AudioMan.setSfx(settings.sfx);
  startIntro();
})();
