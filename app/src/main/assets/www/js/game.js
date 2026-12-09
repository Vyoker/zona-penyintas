(function () {
  "use strict";
  var SAVE_KEY = "zona-penyintas-save-v1";
  var SETTINGS_KEY = "zona-penyintas-settings-v1";
  var POIS = [
    { id: "alun", name: "Alun-Alun Bandung", x: 50, y: 55, desc: "Lapangan kota yang kini jadi titik kumpul penyintas. Rumput liar menutup ubin, tapi masih aman untuk beristirahat sejenak." },
    { id: "asia", name: "Asia-Afrika", x: 34, y: 66, desc: "Jalan bersejarah di tengah kota. Toko-toko tua di sisinya masih menyimpan barang yang bisa dipakai." },
    { id: "sate", name: "Gedung Sate", x: 66, y: 34, desc: "Gedung putih bermenara tusuk sate, kini jadi penanda arah dari kejauhan. Banyak yang mencari perlindungan di sekitarnya." },
    { id: "pasar", name: "Pasar Baru", x: 72, y: 62, desc: "Pasar besar yang dulu ramai. Kios-kios roboh, tapi bahan makanan dan perlengkapan masih bisa ditemukan di sela puing." },
    { id: "stasiun", name: "Stasiun Bandung", x: 28, y: 30, desc: "Stasiun kereta yang berhenti beroperasi. Gerbong kosong jadi tempat berteduh saat hujan." }
  ];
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
    return { name: "Penyintas", level: 1, location: "Alun-Alun Bandung", poi: "alun", created: new Date().toLocaleDateString("id-ID"), hp: 100, hunger: 100, thirst: 100, energy: 100, rupiah: 500, day: 1, hour: 8, minute: 0 };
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
  function showProfile() {
    var save = loadSave();
    if (!save) {
      openModal("Profil", "<p>Belum ada penyintas. Buat Permainan Baru dulu, lalu profilmu muncul di sini.</p>");
      return;
    }
    openModal("Profil — " + save.name,
      "<p>Nama: <b>" + save.name + "</b></p>" +
      "<p>Level: <b>" + save.level + "</b></p>" +
      "<p>Lokasi: <b>" + save.location + "</b></p>" +
      "<p>HP: <b>" + save.hp + "</b> — Lapar: <b>" + save.hunger + "</b> — Haus: <b>" + save.thirst + "</b> — Energi: <b>" + save.energy + "</b></p>" +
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
  function openMap() {
    $("menu").classList.add("hidden");
    $("loading").classList.add("hidden");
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
    addMinutes(s, 30);
    saveGame(s);
    refreshHud();
    log("Istirahat 30 menit. Energi " + s.energy + ". Lapar dan haus sedikit berkurang.");
  }
  function bind() {
    $("btnContinue").addEventListener("click", function () { if (loadSave()) { openMap(); } });
    $("btnNew").addEventListener("click", newGame);
    $("btnProfile").addEventListener("click", showProfile);
    $("btnAuth").addEventListener("click", showAuth);
    $("modalClose").addEventListener("click", function () { $("modal").classList.add("hidden"); });
    $("btnWalk").addEventListener("click", walkTo);
    $("btnEnter").addEventListener("click", function () {
      var s = loadSave(); if (!s) { return; }
      openModal("Masuk Lokasi — " + poiById(s.poi).name, "<p>" + poiById(s.poi).desc + "</p><p>Masuk lokasi dan mencari barang belum tersedia di versi ini.</p>");
    });
    $("btnRest").addEventListener("click", rest);
    $("btnMenu").addEventListener("click", function () {
      if (isWalking) { return; }
      $("map").classList.add("hidden");
      $("menu").classList.remove("hidden");
      refreshContinue();
    });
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
