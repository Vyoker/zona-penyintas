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
    $("lootLog").textContent = "Pilih Cari, Kumpulkan, atau Belah Kayu untuk mulai mencari.";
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
    if (action === "chop") {
      add("wood_plank", 2 + Math.floor(Math.random() * 2));
      add(pickWeighted(table), 1);
    } else {
      var n = 3;
      for (var i = 0; i < n; i++) { add(pickWeighted(table), 1 + Math.floor(Math.random() * 2)); }
      if (action === "gather" && (p.id === "stasiun" || p.id === "pasar") && Math.random() < 0.4) {
        lootFuelGain = 1 + Math.floor(Math.random() * 2);
      }
    }
    for (var k in out) { list.push({ id: k, qty: out[k] }); }
    return list;
  }
  function setLootButtons(disabled) {
    $("btnSearch").disabled = disabled;
    $("btnGather").disabled = disabled;
    $("btnChop").disabled = disabled;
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
    $("lootLog").textContent = action === "chop" ? "Membelah kayu… jangan berhenti sebelum timer habis." : "Mencari… jangan berhenti sebelum timer habis.";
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
    var radGain = action === "search" ? 3 : action === "gather" ? 2 : 1;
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
    refreshHud();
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
  function bind() {
    $("btnContinue").addEventListener("click", function () { if (loadSave()) { openMap(); } });
    $("btnNew").addEventListener("click", newGame);
    $("btnProfile").addEventListener("click", showProfile);
    $("btnAuth").addEventListener("click", showAuth);
    $("modalClose").addEventListener("click", function () { $("modal").classList.add("hidden"); });
    $("btnWalk").addEventListener("click", walkTo);
    $("btnEnter").addEventListener("click", openLoot);
    $("btnRest").addEventListener("click", rest);
    var navs = document.querySelectorAll("[data-nav]");
    for (var n = 0; n < navs.length; n++) {
      navs[n].addEventListener("click", function () {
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
    $("btnGather").addEventListener("click", function () { startLoot("gather"); });
    $("btnChop").addEventListener("click", function () { startLoot("chop"); });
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
        refreshToggles();
      });
    }
  }
  function runLoading() {
    $("tipText").textContent = tips[Math.floor(Math.random() * tips.length)];
    var pct = 0, step = 0;
    var timer = setInterval(function () {
      pct += 5;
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
  bind();
  refreshToggles();
  runLoading();
})();
