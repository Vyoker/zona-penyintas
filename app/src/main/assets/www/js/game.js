(function () {
  "use strict";
  var SAVE_KEY = "zona-penyintas-save-v1";
  var SETTINGS_KEY = "zona-penyintas-settings-v1";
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

  function $(id) { return document.getElementById(id); }
  function loadSave() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); } catch (e) { return null; }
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
      "<p>Sejak: <b>" + save.created + "</b></p>" +
      "<p>Fase 1: statistik lengkap, kode cloud, dan riwayat perjalanan menyusul.</p>");
  }
  function showAuth() {
    openModal("Otorisasi",
      "<p>Masukkan kode save 16 karakter untuk memuat dari cloud.</p>" +
      "<input id=\"authCode\" maxlength=\"16\" placeholder=\"XXXX-XXXX-XXXX-XXXX\">" +
      "<p>Cloud save belum aktif di Fase 1. Kode hanya tersimpan lokal untuk sekarang.</p>");
    var input = $("authCode");
    if (input) { input.addEventListener("change", function () { try { localStorage.setItem("zona-penyintas-auth-draft", input.value); } catch (e) {} }); }
  }
  function newGame() {
    var name = "Penyintas";
    var save = { name: name, level: 1, location: "Alun-Alun Bandung", created: new Date().toLocaleDateString("id-ID") };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
    refreshContinue();
    openModal("Permainan Baru", "<p>Penyintas baru dibuat: <b>" + name + "</b>, Level 1, di Alun-Alun Bandung.</p><p>Fase 1 berhenti di menu. Peta dan gameplay masuk di Fase 2.</p>");
  }
  function bind() {
    $("btnContinue").addEventListener("click", function () {
      var save = loadSave();
      if (save) { openModal("Lanjutkan", "<p>Melanjutkan sebagai <b>" + save.name + "</b> di " + save.location + ".</p><p>Fase 1 berhenti di menu. Peta dan gameplay masuk di Fase 2.</p>"); }
    });
    $("btnNew").addEventListener("click", newGame);
    $("btnProfile").addEventListener("click", showProfile);
    $("btnAuth").addEventListener("click", showAuth);
    $("modalClose").addEventListener("click", function () { $("modal").classList.add("hidden"); });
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
