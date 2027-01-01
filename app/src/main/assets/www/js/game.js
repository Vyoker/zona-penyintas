(function () {
  "use strict";
  var GAME_VERSION = "0.5.1"; /* satu sumber tulisan versi menu */
  var SAVE_KEY = "zona-penyintas-save-v1";
  var SETTINGS_KEY = "zona-penyintas-settings-v1";
  /* v0.2.40: 6 keahlian utama naik karena dipakai (+5%/level, cap
     Lv 10 = +50%), 12 sub-skill emblem pilihan acak 3 tiap karakter
     naik level dengan progres murni Bronze>Silver>Golden, dan
     buff/debuff item+kondisi berbasis jam game. Tanpa poin atribut. */
  var SKILL_DEFS = [
    { id: "bertahan", name: "Bertahan", desc: "Konsumsi lapar, haus, dan energi lebih hemat" },
    { id: "berburu", name: "Berburu", desc: "Peluang drop tambahan dari musuh" },
    { id: "mencari", name: "Mencari Barang", desc: "Peluang loot tambahan saat Cari" },
    { id: "kerajinan", name: "Kerajinan", desc: "Peluang hasil rakitan ekstra" },
    { id: "medis", name: "Medis", desc: "Item penyembuh lebih efektif" },
    { id: "senjata", name: "Senjata", desc: "Akurasi dan damage senjata naik" }
  ];
  var SUBSKILL_DEFS = [
    { id: "perut_besi", name: "Perut Besi", skill: "bertahan", img: "images/emblem/perut-besi.webp", desc: "Lapar turun lebih lambat" },
    { id: "langkah_ringan", name: "Langkah Ringan", skill: "bertahan", img: "images/emblem/langkah-ringan.webp", desc: "Energi berjalan lebih hemat" },
    { id: "mata_pemburu", name: "Mata Pemburu", skill: "berburu", img: "images/emblem/mata-pemburu.webp", desc: "Peluang drop musuh tambahan" },
    { id: "tangan_senyap", name: "Tangan Senyap", skill: "berburu", img: "images/emblem/tangan-senyap.webp", desc: "Damage serangan pertama naik" },
    { id: "mata_elang", name: "Mata Elang", skill: "mencari", img: "images/emblem/mata-elang.webp", desc: "Peluang loot tambahan" },
    { id: "pembongkar", name: "Pembongkar", skill: "mencari", img: "images/emblem/pembongkar.webp", desc: "Peluang material ekstra saat Cari" },
    { id: "tangan_terampil", name: "Tangan Terampil", skill: "kerajinan", img: "images/emblem/tangan-terampil.webp", desc: "Peluang hasil rakitan ekstra" },
    { id: "hemat_bahan", name: "Hemat Bahan", skill: "kerajinan", img: "images/emblem/hemat-bahan.webp", desc: "Peluang bahan rakitan kembali" },
    { id: "perawat_lapangan", name: "Perawat Lapangan", skill: "medis", img: "images/emblem/perawat-lapangan.webp", desc: "Item penyembuh lebih efektif" },
    { id: "darah_beku", name: "Darah Beku", skill: "medis", img: "images/emblem/darah-beku.webp", desc: "Pendarahan lebih ringan" },
    { id: "bidik_stabil", name: "Bidik Stabil", skill: "senjata", img: "images/emblem/bidik-stabil.webp", desc: "Akurasi senjata api naik" },
    { id: "pukulan_berat", name: "Pukulan Berat", skill: "senjata", img: "images/emblem/pukulan-berat.webp", desc: "Damage senjata jarak dekat naik" }
  ];
  var SUB_PCT = [0, 5, 10, 15, 25, 30, 35, 50];
  var SUB_TIER = ["Bronze", "Bronze", "Bronze", "Silver", "Silver", "Silver", "Golden"];
  var BUFF_DEFS = {
    terjaga: { name: "Terjaga", jam: 3, desc: "Energi berjalan hemat 50%" },
    lelah: { name: "Lelah", jam: 2, desc: "Efek samping minuman energi: energi boros 50%", debuff: true },
    kenyang: { name: "Kenyang", jam: 5, desc: "Lapar turun 50% lebih lambat" },
    pemulihan: { name: "Pemulihan", jam: 4, desc: "HP pulih perlahan tiap jam" },
    kebal_racun: { name: "Kebal Racun", jam: 6, desc: "Radiasi yang masuk berkurang 50%" },
    hangat: { name: "Hangat", jam: 3, desc: "Energi berjalan boros berkurang 30%" },
    tarptent: { name: "Istirahat Tarptent", jam: 1, desc: "+10 HP, lapar, haus, dan energi" }
  };
  /* v0.2.42 kendaraan: sepeda gunung + upgrade modifikasi.
     Spesifikasi Alfi: 20 km/jam +25 kg; modifikasi 15 km/jam
     +50 kg + buff istirahat tarptent. Berat item setengah dari
     rancangan awal atas perintah Alfi. */
  var VEHICLE_DEFS = {
    sepeda: { name: "Sepeda Gunung Survival", img: "images/kendaraan/sepeda-gunung.webp", speed: 20, kapasitas: 25, lapar: 2, haus: 2.5, energi: 2, encounter: 0.5, aus: 0.5 },
    sepeda_modif: { name: "Sepeda Gunung Modifikasi", img: "images/kendaraan/sepeda-modifikasi.webp", speed: 15, kapasitas: 50, lapar: 2.5, haus: 3, energi: 2.5, encounter: 0.5, aus: 0.5 }
  };
  var KIT_UPGRADE = ["kit_keranjang_depan", "kit_keranjang_belakang", "tarptent_ekspedisi"];
  function ensureVehicle(s) {
    if (s.vehicle && !VEHICLE_DEFS[s.vehicle.id]) { s.vehicle = null; }
    if (s.vehicle) {
      if (typeof s.vehicle.kondisi !== "number") { s.vehicle.kondisi = 100; }
      if (!s.vehicle.poi) { s.vehicle.poi = s.poi; }
    }
    return s.vehicle || null;
  }
  function itemWeight(id) {
    var it = ITEMS[id]; if (!it) { return 0.5; }
    if (id.indexOf("ammo_") === 0) { return 0.1; }
    if (it.type === "consumable") { return 0.25; }
    if (it.type === "weapon") { return 1.5; }
    if (it.type === "armor") { return 2; }
    return 0.5;
  }
  function bagWeight(s) {
    var total = 0;
    for (var k in s.inventory) { total += itemWeight(k) * s.inventory[k]; }
    return Math.round(total * 100) / 100;
  }
  function bagCapacity(s) {
    var v = ensureVehicle(s);
    var bonus = (v && v.poi === s.poi) ? VEHICLE_DEFS[v.id].kapasitas : 0;
    /* v0.4.4 slot Tas ala Day R: Tas Penyintas terpasang +15 kg. */
    var bp = s.equipment && s.equipment.backpack;
    if (bp && ITEMS[bp] && ITEMS[bp].effect && ITEMS[bp].effect.capacity) { bonus += ITEMS[bp].effect.capacity; }
    return 30 + bonus;
  }
  function fmtKg(n) { return (Math.round(n * 10) / 10).toString().replace(".", ","); }
  function gameMinutes(s) { return ((s.day - 1) * 24 + s.hour) * 60 + s.minute; }
  function ensureSkills(s) {
    if (!s.skills || typeof s.skills !== "object") { s.skills = {}; }
    SKILL_DEFS.forEach(function (d) {
      if (!s.skills[d.id]) { s.skills[d.id] = { level: 0, xp: 0 }; }
      s.skills[d.id].level = Math.max(0, Math.min(10, s.skills[d.id].level || 0));
      if (typeof s.skills[d.id].xp !== "number") { s.skills[d.id].xp = 0; }
    });
    if (!s.subskills || typeof s.subskills !== "object") { s.subskills = {}; }
    SUBSKILL_DEFS.forEach(function (d) {
      s.subskills[d.id] = Math.max(0, Math.min(7, s.subskills[d.id] || 0));
    });
    if (s.level > 100) {
      s.level = 100; s.xp = 0;
      var chosenCap = 0;
      SUBSKILL_DEFS.forEach(function (d) { chosenCap += s.subskills[d.id]; });
      s.pendingSub = Math.max(typeof s.pendingSub === "number" ? s.pendingSub : 0, 99 - chosenCap);
    }
    if (typeof s.pendingSub !== "number") {
      var chosen = 0;
      SUBSKILL_DEFS.forEach(function (d) { chosen += s.subskills[d.id]; });
      s.pendingSub = Math.max(0, (s.level - 1) - chosen);
    }
    if (!s.buffs || typeof s.buffs !== "object") { s.buffs = {}; }
    if (typeof s.bleeding !== "boolean") { s.bleeding = false; }
    return s;
  }
  function skillBonus(s, id) { ensureSkills(s); return s.skills[id].level * 5; }
  function subPct(s, id) { ensureSkills(s); return SUB_PCT[s.subskills[id] || 0]; }
  function skillXpNeed(level) { return 30 + level * 20; }
  function gainSkill(s, id, amount) {
    ensureSkills(s);
    var sk = s.skills[id]; if (!sk || sk.level >= 10) { return; }
    sk.xp += amount;
    while (sk.level < 10 && sk.xp >= skillXpNeed(sk.level)) {
      sk.xp -= skillXpNeed(sk.level); sk.level += 1;
      var def = SKILL_DEFS.filter(function (d) { return d.id === id; })[0];
      log("Keahlian " + def.name + " naik ke Lv " + sk.level + " (bonus +" + (sk.level * 5) + "%).");
    }
    if (sk.level >= 10) { sk.xp = 0; }
  }
  function buffAktif(s, id) {
    ensureSkills(s);
    return !!(s.buffs[id] && s.buffs[id] > gameMinutes(s));
  }
  function beriBuff(s, id, menit) {
    ensureSkills(s);
    s.buffs[id] = gameMinutes(s) + (menit || BUFF_DEFS[id].jam * 60);
  }
  function kondisiList(s) {
    ensureSkills(s);
    var out = [];
    Object.keys(BUFF_DEFS).forEach(function (id) {
      if (buffAktif(s, id)) {
        var sisa = Math.ceil((s.buffs[id] - gameMinutes(s)) / 60);
        out.push({ name: BUFF_DEFS[id].name, desc: BUFF_DEFS[id].desc, sisa: sisa + " jam", debuff: !!BUFF_DEFS[id].debuff });
      }
    });
    if (s.bleeding) { out.push({ name: "Pendarahan", desc: "HP turun perlahan, pakai perban atau obat", sisa: "sampai diperban", debuff: true }); }
    if (s.hunger <= 0) { out.push({ name: "Kelaparan", desc: "Damage melemah 20%", sisa: "sampai makan", debuff: true }); }
    if (s.thirst <= 0) { out.push({ name: "Kehauusan", desc: "Damage melemah 20%", sisa: "sampai minum", debuff: true }); }
    if (s.energy <= 0) { out.push({ name: "Keletihan", desc: "Damage melemah 20%", sisa: "sampai istirahat", debuff: true }); }
    if (s.radiation >= 90) { out.push({ name: "Keracunan Radiasi", desc: "HP turun perlahan", sisa: "radiasi " + s.radiation, debuff: true }); }
    return out;
  }
  function damageMultKondisi(s) {
    var m = 1;
    if (s.hunger <= 0) { m *= 0.8; }
    if (s.thirst <= 0) { m *= 0.8; }
    if (s.energy <= 0) { m *= 0.8; }
    return m;
  }
  var POIS = [
    { id: "alun", name: "Alun-Alun Bandung", x: 50, y: 55, desc: "Lapangan kota yang kini jadi titik kumpul penyintas. Rumput liar menutup ubin, tapi masih aman untuk beristirahat sejenak.", rad: 0 },
    { id: "asia", name: "Asia-Afrika", x: 31, y: 62, desc: "Jalan bersejarah di tengah kota. Toko-toko tua di sisinya masih menyimpan barang yang bisa dipakai.", rad: 0 },
    { id: "sate", name: "Gedung Sate", x: 63, y: 30, desc: "Gedung putih bermenara tusuk sate, kini jadi penanda arah dari kejauhan. Banyak yang mencari perlindungan di sekitarnya.", rad: 2 },
    { id: "pasar", name: "Pasar Baru", x: 69, y: 68, desc: "Pasar besar yang dulu ramai. Kios-kios roboh, tapi bahan makanan dan perlengkapan masih bisa ditemukan di sela puing.", rad: 1 },
    { id: "stasiun", name: "Stasiun Bandung", x: 31, y: 27, desc: "Stasiun kereta yang berhenti beroperasi. Gerbong kosong jadi tempat berteduh saat hujan.", rad: 2 },
    { id: "spbu", name: "SPBU Pasirkaliki", x: 19, y: 42, desc: "Pom bensin di jalan Pasirkaliki. Tangki bawah tanahnya kadang masih menyimpan bensin, tapi baunya menyengat.", rad: 1 },
    { id: "apotek", name: "Apotek Asia-Afrika", x: 44, y: 82, desc: "Apotek tua di jalan Asia-Afrika. Rak obatnya berantakan, tapi perban dan obat masih bisa ditemukan.", rad: 1 },
    { id: "bunker", name: "Bunker Inti Pertahanan", x: 77, y: 38, desc: "Bunker pertahanan yang terkunci rapat. Di dalamnya tersimpan perlengkapan militer — dan radiasi yang lebih tinggi.", rad: 3 },
    { id: "hutan", name: "Hutan Lembang", x: 48, y: 22, desc: "Hutan pinus di utara Bandung. Kayu dan tanaman obat melimpah, tapi binatang liar juga berkeliaran.", rad: 0 },
    { id: "terminal", name: "Terminal Cicaheum", x: 87, y: 54, desc: "Terminal bus timur Bandung. Bus-bus mangkrak jadi tempat berlindung para penyintas yang lewat.", rad: 1 }
  ];
  /* v0.4.5 wilayah kedua: Jakarta, 10 POI skala Bandung. ID awalan
     jk_ agar presence/barter/loot pending/parkir sepeda tidak
     bentrok antarwilayah. */
  var POIS_JAKARTA = [
    { id: "jk_pos", name: "Pos Terdepan", x: 17, y: 79, desc: "Pos penyintas di gerbang selatan Jakarta. Titik tiba dari Bandung, dijaga karung pasir dan menara kayu. Relatif aman untuk menarik napas.", rad: 1 },
    { id: "jk_monas", name: "Reruntuhan Monas", x: 50, y: 47, desc: "Tugu Monas retak menjulang di plaza kosong. Api emasnya masih berkilau, tapi radiasi di sekitarnya tidak main-main.", rad: 3 },
    { id: "jk_stasiun", name: "Stasiun Jakarta Kota", x: 36, y: 27, desc: "Stasiun kolonial yang berhenti beroperasi. Gerbong karatan dan rel mati menyimpan besi dan suku cadang.", rad: 3 },
    { id: "jk_mall", name: "Mall Runtuh", x: 19, y: 46, desc: "Pusat perbelanjaan yang runtuh separuh. Eskalator mati, etalase pecah, tapi makanan kaleng masih tersembunyi di dalamnya.", rad: 2 },
    { id: "jk_rs", name: "Rumah Sakit Runtuh", x: 67, y: 56, desc: "Rumah sakit putih berpalang merah pudar. Ambulans karatan di halaman, perban dan obat masih bisa ditemukan.", rad: 2 },
    { id: "jk_pelabuhan", name: "Pelabuhan Sunda Kelapa", x: 80, y: 16, desc: "Pelabuhan tua di pesisir utara. Kapal karatan, kontainer, dan derek patah menyimpan suku cadang terbaik.", rad: 3 },
    { id: "jk_mrt", name: "Terowongan MRT Tergenang", x: 44, y: 81, desc: "Pintu masuk MRT yang tenggelam air keruh. Kereta separuh terendam, tangga turun ke gelap yang beradiasi.", rad: 4 },
    { id: "jk_pasar_gelap", name: "Pasar Gelap Jakarta", x: 82, y: 66, desc: "Pasar tenda para pedagang gelap. Barang langka berpindah tangan di sini, dengan harga yang tidak pernah murah.", rad: 2 },
    { id: "jk_menara", name: "Menara Sinyal Proyek Fajar", x: 64, y: 24, desc: "Menara radio berkarat sumber sinyal misterius Proyek Fajar. Antenanya masih berdengung pelan.", rad: 4 },
    { id: "jk_markas", name: "Markas Bandit Jakarta", x: 86, y: 42, desc: "Benteng besi rombengan para bandit, dikuasai Tiran Jakarta. Loot terbaik Jakarta ada di sini, begitu juga bahaya terbesarnya.", rad: 5 }
  ];
  var WILAYAH = {
    bandung: { name: "Bandung", bg: "images/map-bg.webp", pois: POIS, entry: "alun" },
    jakarta: { name: "Jakarta", bg: "images/map-jakarta.webp", pois: POIS_JAKARTA, entry: "jk_pos" }
  };
  function wilayahSave(s) { return (s && WILAYAH[s.wilayah]) ? s.wilayah : "bandung"; }
  function wilayahDariPoi(id) { return (typeof id === "string" && id.indexOf("jk_") === 0) ? "jakarta" : "bandung"; }
  function poisAktif() { var s = loadSave(); return WILAYAH[wilayahSave(s)].pois; }

  function escHtml(t) {
    return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var ITEMS = {
    machete_01: { name: "Parang Tua", icon: "machete.webp", type: "weapon", effect: {"damage": 15}, dur: 75, desc: "Parang berkarat tapi masih tajam. Senjata andalan di hutan Kalimantan." },
    rusty_knife_01: { name: "Pisau Dapur Berkarat", icon: "rusty_knife.webp", type: "weapon", effect: {"damage": 8}, dur: 45, desc: "Pisau dapur biasa yang sudah berkarat. Lebih baik daripada tangan kosong." },
    kit_keranjang_depan: { name: "Kit Keranjang Depan", icon: "kit-keranjang-depan.webp", type: "material", effect: {}, desc: "Keranjang besi untuk setang sepeda. Bahan upgrade modifikasi, hanya dijual di Mall." },
    kit_keranjang_belakang: { name: "Kit Keranjang Belakang", icon: "kit-keranjang-belakang.webp", type: "material", effect: {}, desc: "Keranjang besi rak belakang sepeda. Bahan upgrade modifikasi, hanya dijual di Mall." },
    tarptent_ekspedisi: { name: "Tarptent Ekspedisi", icon: "tarptent-ekspedisi.webp", type: "material", effect: {}, desc: "Terpal tenda ekspedisi lengkap tiang dan pasak. Bahan upgrade modifikasi, hanya dijual di Mall." },
    canned_food_01: { name: "Makanan Kaleng", icon: "canned_food.webp", type: "consumable", effect: {"hunger": 25}, desc: "Kaleng tua tanpa label, tapi masih layak dimakan." },
    water_bottle_01: { name: "Botol Air Bersih", icon: "water_bottle.webp", type: "consumable", effect: {"thirst": 30}, desc: "Air hasil saringan dari stasiun pemurnian Surabaya Stronghold." },
    energy_drink_01: { name: "Minuman Energi", icon: "energy_drink.webp", type: "consumable", effect: {"energy": 20}, desc: "Minuman berenergi langka, hasil temuan dari reruntuhan minimarket lama." },
    bandage_01: { name: "Perban", icon: "bandage.webp", type: "consumable", effect: {"health": 15}, desc: "Perban bekas yang masih bersih, cukup untuk menutup luka ringan." },
    first_aid_kit_01: { name: "Kit P3K", icon: "first_aid_kit.webp", type: "consumable", effect: {"health": 40}, desc: "Kotak P3K lengkap yang jarang ditemukan utuh. Menyembuhkan luka cukup parah." },
    scrap_metal: { name: "Besi Rongsokan", icon: "scrap_metal.webp", type: "material", effect: {}, desc: "Bahan dasar crafting untuk senjata dan perlengkapan." },
    stone: { name: "Batu", icon: "stone.webp", type: "material", effect: {}, desc: "Batu keras, bahan dasar untuk perkakas sederhana." },
    wood_plank: { name: "Kayu", icon: "wood_plank.webp", type: "material", effect: {}, desc: "Potongan kayu dari reruntuhan atau hutan." },
    rope: { name: "Tali", icon: "rope.webp", type: "material", effect: {}, desc: "Tali kuat, berguna untuk crafting dan perangkap." },
    herbs: { name: "Tanaman Obat", icon: "herbs.webp", type: "material", effect: {}, desc: "Tanaman liar yang bisa diramu jadi obat." },
    spare_parts: { name: "Suku Cadang", icon: "spare_parts.webp", type: "material", effect: {}, desc: "Komponen elektronik/mekanik bekas, berguna untuk crafting lanjutan." },
    ragged_hat: { name: "Topi Lusuh", icon: "ragged_hat.webp", type: "armor", slot: "head", effect: {"defense": 3}, dur: 30, desc: "Topi kumal yang masih bisa melindungi kepala dari terik dan debu." },
    scrap_helmet: { name: "Helm Rongsokan", icon: "scrap_helmet.webp", type: "armor", slot: "head", effect: {"defense": 8}, dur: 45, desc: "Helm proyek lama yang dimodifikasi seadanya, lumayan menahan benturan." },
    torn_jacket: { name: "Jaket Compang-camping", icon: "torn_jacket.webp", type: "armor", slot: "chest", effect: {"defense": 4}, dur: 34, desc: "Jaket bolong di beberapa tempat, tapi masih menahan gesekan." },
    leather_vest: { name: "Rompi Kulit", icon: "leather_vest.webp", type: "armor", slot: "chest", effect: {"defense": 15}, dur: 49, desc: "Rompi kulit tebal, peninggalan pemburu Kalimantan Wilds." },
    ripped_pants: { name: "Celana Robek", icon: "ripped_pants.webp", type: "armor", slot: "legs", effect: {"defense": 3}, dur: 30, desc: "Celana lapangan yang sudah robek di beberapa sisi, masih layak pakai." },
    tin_shield: { name: "Perisai Seng", icon: "tin_shield.webp", type: "armor", slot: "offhand", effect: {"defense": 25}, dur: 41, desc: "Lempengan seng yang dibentuk jadi perisai darurat." },
    fang_necklace: { name: "Kalung Taring", icon: "fang_necklace.webp", type: "armor", slot: "accessory", effect: {"defense": 10}, dur: 22, desc: "Kalung dari taring hewan buruan, dipercaya membawa keberuntungan kecil." },
    bone: { name: "Tulang", icon: "bone.webp", type: "material", effect: {}, desc: "Tulang hewan buruan. Bisa dijual atau diolah jadi perkakas sederhana." },
    dog_fang: { name: "Taring Anjing", icon: "dog_fang.webp", type: "material", effect: {}, desc: "Taring tajam dari anjing liar hasil buruan." },
    wolf_fang: { name: "Taring Serigala", icon: "wolf_fang.webp", type: "material", effect: {}, desc: "Taring serigala yang kuat, lebih bernilai daripada taring anjing biasa." },
    wolf_fur: { name: "Bulu Serigala", icon: "wolf_fur.webp", type: "material", effect: {}, desc: "Bulu tebal serigala, bisa diolah jadi pelapis pakaian penahan dingin." },
    bear_fur: { name: "Bulu Beruang", icon: "bear_fur.webp", type: "material", effect: {}, desc: "Bulu beruang tebal, sulit didapat karena beruang jarang ditemui dan berbahaya diburu." },
    snake_skin: { name: "Kulit Ular", icon: "snake_skin.webp", type: "material", effect: {}, desc: "Kulit ular yang kuat dan lentur, bahan baku aksesoris dan armor ringan." },
    snake_venom: { name: "Bisa Ular", icon: "snake_venom.webp", type: "material", effect: {}, desc: "Bisa ular yang diambil dengan hati-hati. Berharga untuk crafting obat maupun dijual ke kolektor." },
    bluetiger_claw_dagger: { name: "Cakar Harimau Biru", icon: "bluetiger_claw_dagger.webp", type: "weapon", effect: {"damage": 35}, dur: 90, desc: "Belati kembar berbentuk cakar, ditempa khusus anggota Harimau Biru. Gerakannya secepat terkaman di air." },
    bluetiger_scale_armor: { name: "Zirah Sisik Air", icon: "bluetiger_scale_armor.webp", type: "armor", slot: "chest", effect: {"defense": 40}, dur: 112, desc: "Zirah bersisik yang meniru kulit hewan air, ringan tapi menyerap benturan dengan baik." },
    bluetiger_fang_charm: { name: "Taring Harimau Biru", icon: "bluetiger_fang_charm.webp", type: "armor", slot: "accessory", effect: {"defense": 15}, dur: 112, desc: "Jimat dari taring harimau biru legendaris, dipercaya memberi insting pemburu sejati." },
    mojang_light_blade: { name: "Pedang Cahaya Mojang", icon: "mojang_light_blade.webp", type: "weapon", effect: {"damage": 25}, dur: 98, desc: "Pedang seimbang tanpa keberpihakan elemen, ditempa dengan filosofi Mojang Jelita tentang harmoni." },
    mojang_balance_robe: { name: "Jubah Keseimbangan", icon: "mojang_balance_robe.webp", type: "armor", slot: "chest", effect: {"defense": 30}, dur: 112, desc: "Jubah yang ditenun dari berbagai bahan berbeda, melambangkan penerimaan segala jalan hidup." },
    mojang_gem_pendant: { name: "Permata Mojang", icon: "mojang_gem_pendant.webp", type: "armor", slot: "accessory", effect: {"defense": 10}, dur: 112, desc: "Permata warna-warni yang tidak terikat satu elemen, pusaka utama Mojang Jelita." },
    seafire_ember_machete: { name: "Golok Bara Api", icon: "seafire_ember_machete.webp", type: "weapon", effect: {"damage": 38}, dur: 82, desc: "Golok yang matanya selalu terlihat membara, ditempa di tungku Api Laut dengan panas ekstrem." },
    seafire_magma_armor: { name: "Baju Zirah Magma", icon: "seafire_magma_armor.webp", type: "armor", slot: "chest", effect: {"defense": 45}, dur: 112, desc: "Zirah bermotif retakan magma, dipakai anggota inti Api Laut sebagai simbol kebangkitan dari abu." },
    seafire_ember_pendant: { name: "Liontin Bara", icon: "seafire_ember_pendant.webp", type: "armor", slot: "accessory", effect: {"defense": 15}, dur: 112, desc: "Liontin berisi bara yang tak pernah padam, pusaka tertinggi faksi Api Laut." },
    vikingbonex_war_axe: { name: "Kapak Viking Bonex", icon: "vikingbonex_war_axe.webp", type: "weapon", effect: {"damage": 45}, dur: 98, desc: "Kapak perang berat khas Viking Bonex, mengandalkan tenaga mentah dibanding kecepatan." },
    vikingbonex_steel_armor: { name: "Zirah Baja Viking", icon: "vikingbonex_steel_armor.webp", type: "armor", slot: "chest", effect: {"defense": 45}, dur: 120, desc: "Zirah baja tebal yang jadi identitas Viking Bonex, mengutamakan pertahanan di atas segalanya." },
    vikingbonex_power_bracer: { name: "Gelang Kekuatan Bonex", icon: "vikingbonex_power_bracer.webp", type: "armor", slot: "accessory", effect: {"defense": 15}, dur: 112, desc: "Gelang besi berat yang dipercaya menambah tenaga pemakainya, diwariskan turun-temurun di Viking Bonex." },
    whiteghost_pure_dagger: { name: "Belati Murni", icon: "whiteghost_pure_dagger.webp", type: "weapon", effect: {"damage": 35}, dur: 90, desc: "Belati putih bersih tanpa noda karat, dijaga ketat oleh anggota Hantu Putih." },
    whiteghost_sacred_robe: { name: "Jubah Putih Suci", icon: "whiteghost_sacred_robe.webp", type: "armor", slot: "chest", effect: {"defense": 25}, dur: 112, desc: "Jubah putih yang selalu terlihat bersih meski dipakai bertarung, simbol kemurnian Hantu Putih." },
    whiteghost_purity_necklace: { name: "Kalung Kemurnian", icon: "whiteghost_purity_necklace.webp", type: "armor", slot: "accessory", effect: {"defense": 10}, dur: 112, desc: "Kalung pusaka Hantu Putih, dipercaya menjaga pemakainya tetap murni dari pengaruh buruk dunia luar." },
    pass_mythic_blade: { name: "Pisau Pas Elite", icon: "elite_parang.jpg", type: "weapon", effect: {"damage": 50}, dur: 150, desc: "Senjata puncak Elite Pass, cuma didapat pemain yang menuntaskan jalur premium sampai level maksimal." },
    pass_mythic_armor: { name: "Zirah Pas Elite", icon: "elite_armor.jpg", type: "armor", slot: "chest", effect: {"defense": 50}, dur: 165, desc: "Zirah eksklusif Elite Pass, lambang pemain yang benar-benar menuntaskan seluruh jalur premium." },
    zirah_radiasi: { name: "Zirah Radiasi", icon: "zirah_radiasi_lipat.webp", type: "armor", slot: "chest", effect: {"defense": 100}, mockup: "zirah-radiasi.webp", counter: 0.5, dur: 188, desc: "Zirah rompi besi berjubah hijau dengan aura sihir hijau. DEF 100, membalas 50% serangan musuh dengan sihir hijau, dan menahan radiasi: radiasi badan berkurang 1 per menit selama terpasang. Selama terpasang, wujudmu di peta berubah dengan aura hijau berdenyut." },
    stone_axe: { name: "Kapak Batu", icon: "stone_axe.webp", type: "weapon", effect: {"damage": 10}, dur: 52, desc: "Kapak primitif dari batu asah dan gagang kayu. Kasar, tapi cukup untuk membelah kayu dan tengkorak." },
    bone_dagger: { name: "Belati Tulang", icon: "bone_dagger.webp", type: "weapon", effect: {"damage": 18}, dur: 60, desc: "Belati yang diasah dari tulang paha binatang buas. Ringan, senyap, dan mematikan." },
    wolf_fang_blade: { name: "Pisau Taring Serigala", icon: "wolf_fang_blade.webp", type: "weapon", effect: {"damage": 22}, dur: 68, desc: "Taring serigala liar yang dirangkai jadi pisau. Setiap goresannya membawa dendam rimba." },
    scrap_sword: { name: "Pedang Besi Tua", icon: "scrap_sword.webp", type: "weapon", effect: {"damage": 20}, dur: 75, desc: "Pedang tempaan darurat dari besi rongsokan. Berat, tapi ayunannya menghancurkan." },
    venom_dagger: { name: "Belati Bisa Ular", icon: "venom_dagger.webp", type: "weapon", effect: {"damage": 30}, dur: 82, desc: "Bilah logam tempa beralur bisa ular. Luka kecil darinya bisa jadi luka terakhir." },
    reinforced_machete: { name: "Parang Baja Tempa", icon: "reinforced_machete.webp", type: "weapon", effect: {"damage": 33}, dur: 112, desc: "Parang yang ditempa ulang dari logam tempa pilihan. Senjata andalan para penyintas veteran." },
    bone_chestguard: { name: "Pelindung Dada Tulang", icon: "bone_chestguard.webp", type: "armor", slot: "chest", effect: {"defense": 12}, dur: 52, desc: "Rangkaian tulang yang diikat tali, melindungi dada dari cakaran dan tusukan." },
    wolf_fur_cloak: { name: "Jubah Bulu Serigala", icon: "wolf_fur_cloak.webp", type: "armor", slot: "chest", effect: {"defense": 14}, dur: 56, desc: "Jubah hangat dari bulu serigala. Melindungi dari dingin malam dan gigitan binatang." },
    scrap_greaves: { name: "Pelindung Kaki Seng", icon: "scrap_greaves.webp", type: "armor", slot: "legs", effect: {"defense": 10}, dur: 52, desc: "Lempengan seng yang dibentuk melindungi kaki. Berisik, tapi menyelamatkan nyawa." },
    snakeskin_grips: { name: "Sarung Tangan Kulit Ular", icon: "snakeskin_grips.webp", type: "armor", slot: "offhand", effect: {"defense": 14}, dur: 60, desc: "Sarung tangan dari kulit samak bermotif ular. Cengkeraman mantap, perlindungan solid." },
    reinforced_helmet: { name: "Helm Baja Tempa", icon: "reinforced_helmet.webp", type: "armor", slot: "head", effect: {"defense": 18}, dur: 82, desc: "Helm tempur dari logam tempa. Satu-satunya yang berdiri antara kepalamu dan pentungan bandit." },
    bear_fur_armor: { name: "Zirah Bulu Beruang", icon: "bear_fur_armor.webp", type: "armor", slot: "chest", effect: {"defense": 22}, dur: 90, desc: "Zirah tebal dari bulu beruang madu berlapis kulit samak. Hangat dan nyaris tak tertembus." },
    riot_shield: { name: "Perisai Anti Huru-Hara", icon: "riot_shield.webp", type: "armor", slot: "offhand", effect: {"defense": 35}, dur: 98, desc: "Perisai polisi yang dipulung dari reruntuhan. Dinding berjalan bagi pemiliknya." },
    herbal_poultice: { name: "Tapal Herbal", icon: "herbal_poultice.webp", type: "consumable", effect: {"health": 40}, desc: "Ramuan herbal yang ditumbuk dan ditempelkan ke luka. Menyembuhkan lebih cepat dari perban biasa." },
    venom_antidote: { name: "Penawar Bisa", icon: "venom_antidote.webp", type: "consumable", effect: {"health": 25}, desc: "Cairan pahit dari racikan bisa ular dan herbal. Menetralkan racun dan menenangkan saraf." },
    field_ration: { name: "Ransum Lapangan", icon: "field_ration.webp", type: "consumable", effect: {"hunger": 40, "thirst": 10}, desc: "Paket makanan kaleng dan air yang dikemas ulang untuk perjalanan jauh." },
    sturdy_bandage: { name: "Perban Kuat", icon: "sturdy_bandage.webp", type: "consumable", effect: {"health": 30}, desc: "Perban biasa yang diperkuat lapisan herbal. Menutup luka dalam sekalipun." },
    hunter_stew: { name: "Semur Pemburu", icon: "hunter_stew.webp", type: "consumable", effect: {"hunger": 60, "health": 20}, desc: "Semur kental racikan pemburu rimba. Mengenyangkan dan memulihkan tenaga yang terkuras." },
    refined_metal: { name: "Logam Tempa", icon: "refined_metal.webp", type: "material", effect: {}, desc: "Besi rongsokan yang dilebur dan ditempa ulang. Bahan dasar peralatan kelas atas." },
    treated_leather: { name: "Kulit Samak", icon: "treated_leather.webp", type: "material", effect: {}, desc: "Kulit yang disamak dengan ramuan herbal. Lentur, kuat, dan tahan air." },
    bluetiger_vortex_spear: { name: "Tombak Pusaran Air", icon: "bluetiger_vortex_spear.webp", type: "weapon", effect: {"damage": 50}, dur: 105, desc: "Tombak pusaka Harimau Biru yang berputar seperti pusaran air saat diayunkan. Hanya untuk anggota rank Elite ke atas." },
    bluetiger_king_crown: { name: "Mahkota Raja Harimau", icon: "bluetiger_king_crown.webp", type: "armor", slot: "head", effect: {"defense": 30}, dur: 120, desc: "Mahkota dari taring harimau purba. Legenda Harimau Biru mengatakan pemakainya mewarisi insting sang raja rimba." },
    mojang_harmony_blade: { name: "Pedang Harmoni", icon: "mojang_harmony_blade.webp", type: "weapon", effect: {"damage": 48}, dur: 112, desc: "Pedang seimbang sempurna dari Mojang Jelita. Tidak berat di tangan, tidak ringan di medan perang." },
    mojang_woven_greaves: { name: "Pelindung Tenun Mojang", icon: "mojang_woven_greaves.webp", type: "armor", slot: "legs", effect: {"defense": 25}, dur: 112, desc: "Pelindung kaki dari tenunan legendaris Mojang Jelita, ditenun selama seratus hari oleh para penenun terbaik faksi." },
    seafire_flame_sword: { name: "Pedang Api Menyala", icon: "seafire_flame_sword.webp", type: "weapon", effect: {"damage": 55}, dur: 98, desc: "Bilahnya membara seperti api yang membakar dunia lama. Warisan para pembakar pertama Api Laut." },
    seafire_eternal_helm: { name: "Helm Api Abadi", icon: "seafire_eternal_helm.webp", type: "armor", slot: "head", effect: {"defense": 32}, dur: 128, desc: "Helm yang ditempa di bara abadi Api Laut. Konon apinya tidak pernah padam sejak hari The Great Collapse." },
    vikingbonex_giant_axe: { name: "Kapak Raksasa Bonex", icon: "vikingbonex_giant_axe.webp", type: "weapon", effect: {"damage": 60}, dur: 105, desc: "Kapak perang seukuran manusia kecil. Hanya yang terkuat di Viking Bonex yang sanggup mengayunkannya." },
    vikingbonex_giant_belt: { name: "Sabuk Raksasa Bonex", icon: "vikingbonex_giant_belt.webp", type: "armor", slot: "legs", effect: {"defense": 30}, dur: 135, desc: "Sabuk perang dari kulit dan tulang raksasa rimba. Simbol kekuatan tertinggi di Viking Bonex." },
    whiteghost_phantom_dagger: { name: "Belati Hantu Putih", icon: "whiteghost_phantom_dagger.webp", type: "weapon", effect: {"damage": 52}, dur: 112, desc: "Belati yang bergerak tanpa suara, seperti hantu yang menembus kabut. Senjata para pembersih Hantu Putih." },
    whiteghost_sacred_mask: { name: "Topeng Hantu Suci", icon: "whiteghost_sacred_mask.webp", type: "armor", slot: "head", effect: {"defense": 28}, dur: 120, desc: "Topeng putih tanpa cela milik penjaga tertinggi Hantu Putih. Di baliknya, tidak ada yang tahu wajah aslinya." },
    homemade_pistol: { name: "Pistol Rakitan", icon: "homemade_pistol.webp", type: "weapon", effect: {"damage": 25}, dur: 56, desc: "Pistol rakitan dari pipa besi dan kayu. Kasar dan keras kepala, tapi tembakannya bicara lantang di jarak dekat." },
    homemade_shotgun: { name: "Senapan Gentel Rakitan", icon: "homemade_shotgun.webp", type: "weapon", effect: {"damage": 35}, dur: 68, desc: "Shotgun laras ganda rakitan. Semburannya menyapu bersih masalah yang berani mendekat." },
    homemade_rifle: { name: "Senapan Rakitan", icon: "homemade_rifle.webp", type: "weapon", effect: {"damage": 50}, dur: 94, desc: "Rifle baut rakitan berbalut tali. Jangkauannya jauh untuk ukuran senjata bengkel darurat." },
    homemade_sniper: { name: "Senapan Runduk Rakitan", icon: "homemade_sniper.webp", type: "weapon", effect: {"damage": 90}, dur: 82, desc: "Rifle jarak jauh rakitan dengan bidikan teleskopik. Satu peluru, satu keputusan." },
    factory_pistol: { name: "Pistol Pabrikan", icon: "factory_pistol.webp", type: "weapon", effect: {"damage": 50}, dur: 112, desc: "Pistol semi-otomatis buatan pabrik. Presisi dan keandalan yang tidak dimiliki senjata rakitan." },
    factory_shotgun: { name: "Senapan Gentel Pabrikan", icon: "factory_shotgun.webp", type: "weapon", effect: {"damage": 70}, dur: 135, desc: "Shotgun bawah-atas buatan pabrik dengan popor poles. Daya hancur jarak dekat kelas militer." },
    factory_rifle: { name: "Senapan Pabrikan", icon: "factory_rifle.webp", type: "weapon", effect: {"damage": 100}, dur: 188, desc: "Rifle serbu buatan pabrik dengan perabot kayu oranye. Mesin perang yang terawat dan mematikan." },
    factory_sniper: { name: "Senapan Runduk Pabrikan", icon: "factory_sniper.webp", type: "weapon", effect: {"damage": 180}, dur: 165, desc: "Rifle penembak runduk buatan pabrik berteropong. Senjata pamungkas: hampir tak ada yang selamat dari satu tembakannya." },
    ammo_9mm: { name: "Amunisi 9mm", icon: "peluru_rakitan.webp", type: "material", effect: {}, desc: "Ammo 9mm rakitan untuk pistol. Satu kali racik menghasilkan 5 butir." },
    ammo_556: { name: "Amunisi 5,56mm", icon: "peluru_rakitan.webp", type: "material", effect: {}, desc: "Ammo 5.56mm rakitan untuk rifle. Satu kali racik menghasilkan 5 butir." },
    ammo_762: { name: "Amunisi 7,62mm", icon: "peluru_rakitan.webp", type: "material", effect: {}, desc: "Ammo 7.62mm rakitan untuk sniper. Satu kali racik menghasilkan 5 butir." },
    ammo_12gauge: { name: "Amunisi 12 Gauge", icon: "selongsong_rakitan.webp", type: "material", effect: {}, desc: "Ammo 12 gauge rakitan untuk shotgun. Satu kali racik menghasilkan 3 butir." },
    karhutla_fire_axe: { name: "Kapak Karhutla Api", icon: "karhutla_fire_axe.webp", type: "weapon", effect: {"damage": 50}, dur: 150, desc: "Kapak yang ditempa dari bara karhutla yang berhasil dipadamkan di Kalimantan. Hanya diberikan kepada yang menyelesaikan event karhutla sampai akhir, tidak dijual dan tidak bisa diracik." },
    /* ===== Event Gacha Bola Salju (v0.3.3) ===== */
    cokelat_darah_rusa: { name: "Cokelat Darah Rusa", icon: "cokelat_darah_rusa.webp", type: "consumable", effect: {"hunger": 15, "thirst": 20, "energy": 15}, desc: "Cokelat panas kental semerah darah rusa buruan, diseduh dengan kayu manis. Menghangatkan badan yang menggigil di malam Natal reruntuhan." },
    roti_manusia_jahe: { name: "Roti Manusia Jahe", icon: "roti_manusia_jahe.webp", type: "consumable", effect: {"hunger": 30, "energy": 10}, desc: "Roti jahe berbentuk manusia dengan icing merah. Tersenyum sebelum dimakan, seolah tahu nasibnya." },
    sup_perjamuan_terakhir: { name: "Sup Perjamuan Terakhir", icon: "sup_perjamuan_terakhir.webp", type: "consumable", effect: {"hunger": 55, "thirst": 10, "health": 15}, desc: "Semangkuk sup daging dan sayur perjamuan malam Natal. Cukup untuk perjamuan terakhir sebelum badai datang." },
    pemburu_badai_salju: { name: "Pemburu Badai Salju", icon: "pemburu_badai_salju.webp", type: "weapon", effect: {"damage": 65}, dur: 120, desc: "Senapan angin berteropong yang diselimuti embun beku. Pelurunya meluncur senyap seperti salju pertama yang jatuh." },
    busur_anak_panah_beku: { name: "Busur Anak Panah Beku", icon: "busur_anak_panah_beku.webp", type: "weapon", effect: {"damage": 45}, dur: 100, desc: "Busur kayu gelap berukir keping salju. Anak panahnya terasa sedingin es yang belum mencair sejak dunia runtuh." },
    mantel_serigala_malam_natal: { name: "Mantel Serigala Malam Natal", icon: "mantel_serigala_malam_natal.webp", type: "armor", slot: "chest", effect: {"defense": 32}, dur: 105, desc: "Mantel bulu serigala bertrim merah lusuh. Dipakai berburu di malam Natal, hangatnya mengalahkan dingin dan cakaran." },
    cakar_beruang_kutub: { name: "Cakar Beruang Kutub", icon: "cakar_beruang_kutub.webp", type: "armor", slot: "offhand", effect: {"defense": 16}, dur: 75, desc: "Sarung tangan bulu tebal bercakar tulang beruang. Cengkeramannya sekuat beruang yang mempertahankan anaknya." },
    kapak_pemecah_danau_beku: { name: "Kapak Pemecah Danau Beku", icon: "kapak_pemecah_danau_beku.webp", type: "weapon", effect: {"damage": 68}, dur: 130, desc: "Kapak bermata es bening yang konon sanggup membelah danau beku sekali ayun. Dinginnya merambat sampai ke tulang musuh." },
    pistol_lonceng_kematian: { name: "Pistol Lonceng Kematian", icon: "pistol_lonceng_kematian.webp", type: "weapon", effect: {"damage": 62}, dur: 120, desc: "Pistol berhias lonceng emas dan pita merah. Loncengnya berdenting sekali sebelum tembakan terakhir terdengar." },
    senapan_kembang_api: { name: "Senapan Kembang Api Tahun Baru", icon: "senapan_kembang_api.webp", type: "weapon", effect: {"damage": 110}, dur: 150, desc: "Senapan bercat merah hijau emas sisa perayaan tahun baru. Setiap tembakannya meriah seperti kembang api, dan sama mematikannya." },
    liontin_jantung_es: { name: "Liontin Jantung Es", icon: "liontin_jantung_es.webp", type: "armor", slot: "accessory", effect: {"defense": 18}, dur: 120, desc: "Liontin berbentuk jantung dari es yang tak pernah mencair. Berdenyut dingin di dada pemakainya." },
    zirah_raja_badai_salju: { name: "Zirah Raja Badai Salju", icon: "zirah_raja_badai_salju.webp", type: "armor", slot: "chest", effect: {"defense": 85}, snowAura: true, dur: 175, desc: "Zirah baja gelap bermantel bulu dan kristal es milik Raja Badai Salju, hadiah utama Event Gacha Bola Salju. DEF 85 dan aura salju berdenyut mengelilingimu di peta selama terpasang." },
    /* v0.4.4 slot Tas ala Day R */
    tas_penyintas: { name: "Tas Penyintas", icon: "tas_penyintas.webp", type: "armor", slot: "backpack", effect: {"capacity": 15}, dur: 90, desc: "Ransel kanvas tambalan berikat kulit dengan gulungan selimut di atasnya. Terpasang menambah kapasitas tas +15 kg." },
  };
  var LOOT_TABLES = {
    alun: [["canned_food_01", 20], ["water_bottle_01", 20], ["herbs", 25], ["wood_plank", 20], ["herbs", 15], ["stone", 15], ["ragged_hat", 8], ["torn_jacket", 6]],
    asia: [["scrap_metal", 30], ["rope", 20], ["water_bottle_01", 15], ["herbs", 10], ["scrap_metal", 5], ["spare_parts", 15], ["wood_plank", 5], ["scrap_helmet", 5]],
    sate: [["first_aid_kit_01", 10], ["herbs", 15], ["herbs", 25], ["energy_drink_01", 15], ["herbs", 15], ["herbs", 20], ["wolf_fur", 5], ["fang_necklace", 5]],
    pasar: [["canned_food_01", 30], ["water_bottle_01", 20], ["canned_food_01", 15], ["herbs", 5], ["energy_drink_01", 10], ["scrap_metal", 10], ["scrap_metal", 4], ["ripped_pants", 8], ["leather_vest", 4]],
    stasiun: [["wood_plank", 30], ["stone", 25], ["scrap_metal", 20], ["rope", 15], ["bone", 10], ["spare_parts", 10], ["stone", 5], ["bone", 4]],
    spbu: [["scrap_metal", 25], ["spare_parts", 20], ["rope", 15], ["wood_plank", 15], ["energy_drink_01", 10], ["ragged_hat", 10], ["stone", 10]],
    apotek: [["herbs", 20], ["first_aid_kit_01", 10], ["herbs", 15], ["herbs", 15], ["herbs", 10], ["herbs", 20], ["water_bottle_01", 10]],
    bunker: [["spare_parts", 5], ["bone", 10], ["scrap_helmet", 10], ["leather_vest", 8], ["scrap_metal", 8], ["first_aid_kit_01", 10], ["scrap_metal", 20], ["spare_parts", 15]],
    hutan: [["wood_plank", 25], ["herbs", 20], ["bone", 15], ["wolf_fur", 10], ["bear_fur", 5], ["stone", 15], ["canned_food_01", 10]],
    terminal: [["canned_food_01", 20], ["water_bottle_01", 20], ["scrap_metal", 20], ["rope", 15], ["canned_food_01", 10], ["energy_drink_01", 10], ["torn_jacket", 5]],
    jk_pos: [["canned_food_01", 20], ["water_bottle_01", 20], ["bandage_01", 15], ["rope", 15], ["wood_plank", 15], ["herbs", 15]],
    jk_monas: [["scrap_metal", 25], ["stone", 20], ["spare_parts", 15], ["energy_drink_01", 15], ["fang_necklace", 8], ["scrap_helmet", 10], ["bone", 10]],
    jk_stasiun: [["scrap_metal", 30], ["spare_parts", 20], ["wood_plank", 20], ["rope", 15], ["bone", 10], ["stone", 15]],
    jk_mall: [["canned_food_01", 30], ["water_bottle_01", 20], ["energy_drink_01", 15], ["torn_jacket", 10], ["ripped_pants", 10], ["ragged_hat", 10], ["leather_vest", 6]],
    jk_rs: [["bandage_01", 30], ["sturdy_bandage", 15], ["first_aid_kit_01", 15], ["herbs", 20], ["water_bottle_01", 15]],
    jk_pelabuhan: [["spare_parts", 30], ["scrap_metal", 25], ["rope", 20], ["wood_plank", 15], ["canned_food_01", 15], ["treated_leather", 10]],
    jk_mrt: [["scrap_metal", 25], ["spare_parts", 20], ["water_bottle_01", 15], ["bone", 15], ["stone", 15], ["rope", 15]],
    jk_pasar_gelap: [["canned_food_01", 25], ["water_bottle_01", 15], ["energy_drink_01", 15], ["treated_leather", 12], ["leather_vest", 8], ["rope", 15], ["first_aid_kit_01", 10]],
    jk_menara: [["spare_parts", 30], ["scrap_metal", 25], ["energy_drink_01", 15], ["first_aid_kit_01", 12], ["scrap_helmet", 10]],
    jk_markas: [["leather_vest", 12], ["scrap_helmet", 12], ["first_aid_kit_01", 15], ["canned_food_01", 20], ["spare_parts", 20], ["treated_leather", 12], ["energy_drink_01", 15]]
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
    { name: "Gagak Bandung", hp: 52, dmgMin: 5, dmgMax: 9, xp: 20, desc: "Gagak hitam besar yang mengintai dari atap reruntuhan. Paruhnya tajam, matanya merah." },
    { name: "Serigala Cikapundung", hp: 100, dmgMin: 8, dmgMax: 12, xp: 30, desc: "Serigala kurus dari bantaran sungai. Gerakannya cepat dan gigitannya dalam." },
    { name: "Tawon Besi", hp: 50, dmgMin: 10, dmgMax: 14, xp: 25, desc: "Tawon raksasa bersayap logam. Sengatannya keras, badannya rapuh." }
  ];
  function pickEnemy() { return ENEMIES[Math.floor(Math.random() * ENEMIES.length)]; }
  var combatOpen = false;
  var combat = null;
  var combatReturn = "loot";

  var bagCat = "all";
  var bagPage = 0;
  var bagReturn = "map";
  var bagSelected = null;
  /* Kategori Tas ala Day R (v0.4.2) dipetakan dari tipe item ZP:
     Perlengkapan = armor, Alat = kit/amunisi, Komponen = material
     lain, Misi = item event, Lain-lain = sisanya. */
  var ALAT_IDS = ["kit_keranjang_depan", "kit_keranjang_belakang", "tarptent_ekspedisi", "ammo_9mm", "ammo_556", "ammo_762", "ammo_12gauge"];
  var CATS = {
    all: function () { return true; },
    food: function (id) { var it = ITEMS[id]; return it && it.type === "consumable" && (it.effect.hunger || it.effect.thirst || it.effect.energy); },
    med: function (id) { var it = ITEMS[id]; return it && ((it.type === "consumable" && it.effect.health) || id === "herbs"); },
    gear: function (id) { var it = ITEMS[id]; return it && it.type === "armor"; },
    tool: function (id) { return ALAT_IDS.indexOf(id) >= 0; },
    weapon: function (id) { var it = ITEMS[id]; return it && it.type === "weapon"; },
    mat: function (id) { var it = ITEMS[id]; return it && it.type === "material" && ALAT_IDS.indexOf(id) < 0; },
    misi: function (id) { return typeof EVENT_ITEM_IDS !== "undefined" && EVENT_ITEM_IDS.indexOf(id) >= 0; },
    other: function (id) { return !CATS.food(id) && !CATS.med(id) && !CATS.gear(id) && !CATS.tool(id) && !CATS.weapon(id) && !CATS.mat(id) && !CATS.misi(id); }
  };

  function $(id) { return document.getElementById(id); }
  function clamp(v) { return Math.max(0, Math.min(100, Math.round(v))); }
  function poiById(id) {
    var semua = POIS.concat(POIS_JAKARTA);
    for (var i = 0; i < semua.length; i++) { if (semua[i].id === id) { return semua[i]; } }
    return POIS[0];
  }
  function distKm(a, b) {
    var dx = a.x - b.x, dy = a.y - b.y;
    return Math.max(0.5, Math.round(Math.sqrt(dx * dx + dy * dy) * 0.07 * 10) / 10);
  }
  function defaultSave() {
    return { name: "Penyintas", level: 1, xp: 0, xpToNext: 100, location: "Alun-Alun Bandung", poi: "alun", wilayah: "bandung", created: new Date().toLocaleDateString("id-ID"), hp: 100, hunger: 100, thirst: 100, energy: 100, rupiah: 500, kredit: 0, day: 1, hour: 8, minute: 0, radiation: 0, fuel: 0, inventory: {}, equipment: { weapon: null, weapon2: null, head: null, chest: null, legs: null, offhand: null, accessory: null, backpack: null, vehicle: null }, campStorage: {}, daily: { day: 0, lastClaim: null }, faction: { id: null, rep: 0, missionsDay: 0, missions: [] }, saveCode: null, redeemedCodes: [], upgrades: {}, pass: { level: 1, exp: 0, premium: false, claimedFree: [], claimedBerbayar: [] } , tutorial: false, friends: [], mailEscrow: {}, mailDone: [], mailRead: [], snowballs: 0, gachaPity: { rare: 0, epic: 0 }, eventWatchAt: 0, eventWatchAtServer: 0, gachaHistory: [], eventSig: "", eventValid: null, eventTimeAnchor: null, eventLastServer: 0, pendingLoot: [], pendingLootPoi: null };
  }
  function loadSave() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); } catch (e) { s = null; }
    if (!s) { return null; }
    var d = defaultSave();
    for (var k in d) { if (s[k] === undefined) { s[k] = d[k]; } }
    /* Migrasi v0.2.3 (ala ES: senjata masuk battle dari slot equip):
       save lama belum punya equipment — buat slotnya, dan kalau sudah
       punya parang di tas, langsung dipasang supaya battle tidak
       kehilangan senjata. Save baru yang sengaja melepas senjata
       (weapon null) tidak dipasang ulang. */
    if (!s.equipment) {
      s.equipment = { weapon: null };
      if (s.inventory && s.inventory.machete_01) { s.equipment.weapon = "machete_01"; }
    }
    /* Migrasi v0.2.8: slot equipment ala ES (head/chest/legs/weapon/
       offhand/accessory) + slot kendaraan. Armor lama pindah ke slotnya. */
    ["head", "chest", "legs", "offhand", "accessory", "backpack", "vehicle"].forEach(function (slot) {
      if (s.equipment[slot] === undefined) { s.equipment[slot] = null; }
    });
    /* v0.4.4 slot Armor ala Day R: sarung tangan (Cakar Beruang
       Kutub, Sarung Tangan Kulit Ular) pindah Aksesori -> Armor
       (offhand). Bila Armor terisi perisai, item tetap di Tas,
       tidak hilang dan tidak dobel. */
    if (s.equipment.accessory === "cakar_beruang_kutub" || s.equipment.accessory === "snakeskin_grips") {
      if (!s.equipment.offhand) { s.equipment.offhand = s.equipment.accessory; }
      s.equipment.accessory = null;
    }
    if (s.equipment.armor) {
      var oldArmor = ITEMS[s.equipment.armor];
      if (oldArmor && oldArmor.slot && !s.equipment[oldArmor.slot]) { s.equipment[oldArmor.slot] = s.equipment.armor; }
      delete s.equipment.armor;
    }
    if (s.kredit === undefined) { s.kredit = 0; }
    /* Migrasi v0.2.6: Hadiah Harian jadi kalender 7 hari. */
    if (!s.daily) { s.daily = { day: s.lastDaily ? 1 : 0, lastClaim: s.lastDaily || null }; }
    if (s.campStorage === undefined) { s.campStorage = {}; }
    /* Pas Zona: save lama mulai level 1 (EXP lama tidak mundur). */
    if (!s.pass || typeof s.pass !== "object") { s.pass = { level: 1, exp: 0, premium: false, claimedFree: [], claimedBerbayar: [] }; }
    if (typeof s.pass.level !== "number" || s.pass.level < 1) { s.pass.level = 1; }
    if (s.pass.level > 100) { s.pass.level = 100; }
    if (typeof s.pass.exp !== "number" || s.pass.exp < 0) { s.pass.exp = 0; }
    if (!Array.isArray(s.pass.claimedFree)) { s.pass.claimedFree = []; }
    if (!Array.isArray(s.pass.claimedBerbayar)) { s.pass.claimedBerbayar = Array.isArray(s.pass.claimedPremium) ? s.pass.claimedPremium : []; }
    if (!Array.isArray(s.redeemedCodes)) { s.redeemedCodes = []; }
    if (s.tutorial === undefined) { s.tutorial = true; }
    /* v0.3.6: loot pending tersimpan di save (anti hilang saat tas penuh / keluar layar). Save lama tanpa field = kosong. */
    if (!Array.isArray(s.pendingLoot)) { s.pendingLoot = []; }
    s.pendingLoot = s.pendingLoot.filter(function (l) { return l && typeof l.id === "string" && ITEMS[l.id] && typeof l.qty === "number" && l.qty > 0; });
    if (typeof s.pendingLootPoi !== "string" || s.pendingLoot.length === 0) { s.pendingLootPoi = null; }
    /* v0.3.5: data durabilitas rusak (save lama/edit) jangan sampai
       membuat serangan error diam-diam dan battle terkunci. */
    if (!s.durability || typeof s.durability !== "object" || Array.isArray(s.durability)) { s.durability = {}; }
    /* v0.4.5 wilayah: save lama tanpa field = Bandung; wilayah selalu
       diselaraskan dengan POI aktif (jk_ = Jakarta) agar tidak nyasar. */
    if (!WILAYAH[s.wilayah]) { s.wilayah = "bandung"; }
    s.wilayah = wilayahDariPoi(s.poi);
    ensureSkills(s);
    return s;
  }
  function saveGame(s) { try { if (s && typeof sealEventSave === "function") { sealEventSave(s); } localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }
  function fmtClock(s) {
    var h = s.hour < 10 ? "0" + s.hour : "" + s.hour;
    var m = s.minute < 10 ? "0" + s.minute : "" + s.minute;
    return "Hari " + s.day + " — " + h + ":" + m;
  }
  /* Siang 06:00-17:59, malam 18:00-05:59. Malam: encounter dan
     konsumsi lapar/haus/energi 1,5x. */
  function isNight(s) { return s.hour >= 18 || s.hour < 6; }
  function nightMult(s) { return isNight(s) ? 1.5 : 1; }
  function encounterChance(s) { return isNight(s) ? 0.52 : 0.35; }
  function addMinutes(s, mins) {
    ensureSkills(s);
    var sisa = mins;
    while (sisa > 0) {
      var langkah = Math.min(30, sisa); sisa -= langkah;
      s.minute += langkah;
      while (s.minute >= 60) { s.minute -= 60; s.hour += 1; }
      while (s.hour >= 24) { s.hour -= 24; s.day += 1; }
      var jam = langkah / 60;
      if (buffAktif(s, "pemulihan")) { s.hp = clamp(s.hp + Math.round(4 * jam)); }
      if (s.bleeding) {
        var darah = Math.max(0, Math.round(2 * jam * (1 - subPct(s, "darah_beku") / 100)));
        s.hp = Math.max(1, s.hp - darah);
      }
      if (s.radiation >= 90) { s.hp = Math.max(1, s.hp - Math.round(1 * jam)); }
      if (s.equipment && s.equipment.chest === "zirah_radiasi") {
        s.radiation = clamp(s.radiation - langkah);
      }
      Object.keys(s.buffs).forEach(function (id) {
        if (s.buffs[id] <= gameMinutes(s)) {
          delete s.buffs[id];
          if (id === "terjaga") { beriBuff(s, "lelah"); log("Efek Terjaga habis. Badan terasa Lelah."); }
          else if (BUFF_DEFS[id]) { log("Efek " + BUFF_DEFS[id].name + " habis."); }
        }
      });
    }
  }
  function log(msg) { $("mapLog").textContent = msg; }
  function gainXp(s, n) {
    var passUp = addPassExp(s, n);
    var charUp = false;
    s.xp = (s.xp || 0) + n;
    while (s.level < 100 && s.xp >= (s.xpToNext || 100)) {
      s.xp -= (s.xpToNext || 100);
      s.level += 1;
      charUp = true;
      s.xpToNext = 100 + (s.level - 1) * 50;
      ensureSkills(s); s.pendingSub += 1;
      AudioMan.sfx("levelup");
      log("Naik level! Sekarang Lv " + s.level + ". Pilih sub-skill emblem.");
    }
    if (s.level >= 100) { s.level = 100; s.xp = 0; }
    if (passUp > 0 && !charUp) { log("Pas Zona naik ke level " + s.pass.level + ". Hadiah baru bisa diklaim di Beranda."); }
    if (charUp) { setTimeout(maybeShowSubChoice, 900); }
  }
  var subChoiceOpen = false;
  function maybeShowSubChoice() {
    var s = loadSave(); if (!s) { return; }
    ensureSkills(s);
    if (s.pendingSub <= 0 || combatOpen) { return; }
    if (subChoiceOpen && !$("modal").classList.contains("hidden")) { return; }
    subChoiceOpen = false;
    var modal = $("modal");
    if (modal && !modal.classList.contains("hidden")) { return; }
    var pool = SUBSKILL_DEFS.filter(function (d) { return s.subskills[d.id] < 7; });
    if (!pool.length) { return; } /* pilihan ditabung untuk sub-skill event */
    var picks = [];
    var copy = pool.slice();
    while (picks.length < Math.min(3, copy.length)) {
      picks.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    }
    subChoiceOpen = true;
    var html = '<p class="sub-pilih-info">Naik level! Pilih 1 sub-skill emblem. Pilihan tersisa: ' + s.pendingSub + '. Progres murni Bronze, lalu Silver, lalu Golden.</p><div class="sub-pilih-grid">';
    picks.forEach(function (d) {
      var stage = s.subskills[d.id];
      var tierBerikut = SUB_TIER[stage], pctBerikut = SUB_PCT[stage + 1];
      var sekarang = stage === 0 ? "Baru" : (SUB_TIER[stage - 1] + " " + SUB_PCT[stage] + "%");
      html += '<button type="button" class="sub-pilih-card tier-' + tierBerikut.toLowerCase() + '" data-sub="' + d.id + '">' +
        '<img src="' + d.img + '" alt="' + d.name + '"><b>' + d.name + '</b>' +
        '<span class="sub-tier">' + sekarang + ' &rarr; ' + tierBerikut + ' ' + pctBerikut + '%</span>' +
        '<small>' + d.desc + '</small></button>';
    });
    html += "</div>";
    openModal("Pilih Sub-Skill", html, "sub");
    document.querySelectorAll(".sub-pilih-card").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var s2 = loadSave(); if (!s2) { return; }
        ensureSkills(s2);
        var id = btn.getAttribute("data-sub");
        if (s2.pendingSub <= 0 || s2.subskills[id] >= 7) { return; }
        s2.subskills[id] += 1; s2.pendingSub -= 1;
        var def = SUBSKILL_DEFS.filter(function (d) { return d.id === id; })[0];
        saveGame(s2);
        subChoiceOpen = false;
        $("modal").classList.add("hidden");
        AudioMan.sfx("levelup");
        log(def.name + " naik ke " + SUB_TIER[s2.subskills[id] - 1] + " " + SUB_PCT[s2.subskills[id]] + "%.");
        refreshHud();
        if (!$("bag").classList.contains("hidden")) { renderBag(); }
        setTimeout(maybeShowSubChoice, 400);
      });
    });
  }
  function invCount(s) {
    var n = 0;
    for (var k in s.inventory) { n += s.inventory[k]; }
    return n;
  }
  function refreshHud() {
    var s = loadSave(); if (!s) { return; }
    $("chipLevel").textContent = "Lv " + s.level;
    $("valHp").textContent = s.hp;
    $("valHunger").textContent = s.hunger;
    $("valThirst").textContent = s.thirst;
    $("valEnergy").textContent = s.energy;
    $("valRupiah").textContent = s.rupiah;
    $("valKredit").textContent = s.kredit || 0;
    $("valBensin").textContent = s.fuel + "L";
    $("hudClock").textContent = fmtClock(s) + (isNight(s) ? " • Malam" : " • Siang");
    document.body.classList.toggle("night", isNight(s));
    /* Radiasi tengah navigasi: 0-50 putih, 51-89 oren, 90-100 merah. */
    var radClass = s.radiation >= 90 ? "rad-red" : (s.radiation > 50 ? "rad-orange" : "rad-white");
    document.querySelectorAll(".nav-rad").forEach(function (el) {
      el.classList.remove("rad-white", "rad-orange", "rad-red");
      el.classList.add(radClass);
      el.querySelector(".nav-rad-val").textContent = s.radiation;
    });
    $("lootRad").textContent = "Radiasi " + s.radiation;
    $("lootFuel").textContent = s.fuel + "L";
    $("lootHudName").textContent = s.name;
    /* v0.3.6 HUD seragam semua layar: chip status + bensin via data-hud. */
    document.querySelectorAll("[data-hud]").forEach(function (el) {
      var k = el.getAttribute("data-hud");
      if (k === "hp-val") { el.textContent = s.hp; }
      else if (k === "hp-bar") { el.style.width = s.hp + "%"; }
      else if (k === "energy-val") { el.textContent = s.energy; }
      else if (k === "energy-bar") { el.style.width = s.energy + "%"; }
      else if (k === "rad-val") { el.textContent = s.radiation; }
      else if (k === "rad-bar") { el.style.width = s.radiation + "%"; }
      else if (k === "fuel-val") { el.textContent = s.fuel + "L"; }
    });
    $("lootEnergy").textContent = "Energi " + s.energy;
    $("valHp2").textContent = s.hp; $("barHp2").style.width = s.hp + "%";
    $("valEnergy2").textContent = s.energy; $("barEnergy2").style.width = s.energy + "%";
    $("valRad2").textContent = s.radiation; $("barRad2").style.width = s.radiation + "%";
    $("charLevel").textContent = "Lv " + s.level + " — " + s.name;
    $("charXpFill").style.width = (s.level >= 100 ? 100 : Math.round((s.xp || 0) / (s.xpToNext || 100) * 100)) + "%";
    $("charXpText").textContent = s.level >= 100 ? "Pengalaman: MAX" : "Pengalaman: " + (s.xp || 0) + "/" + (s.xpToNext || 100);
    var defTotal = (typeof armorDef === "function") ? armorDef(s) : 0;
    $("charStats").innerHTML = "DEF: <b>" + defTotal + "</b> (mengurangi " + Math.round(defTotal / (defTotal + 100) * 100) + "% damage)<br>HP: <b>" + s.hp + "</b> — Lapar: <b>" + s.hunger + "</b> — Haus: <b>" + s.thirst + "</b> — Energi: <b>" + s.energy + "</b><br>Radiasi: <b>" + s.radiation + "</b> — Bensin: <b>" + s.fuel + " L</b><br>Rupiah: <b>Rp" + s.rupiah + "</b> — " + fmtClock(s);
    $("bagCount").textContent = invCount(s) + " barang";
    $("bagWeight").textContent = "Tas: " + fmtKg(bagWeight(s)) + "/" + bagCapacity(s) + " kg";
    if (typeof updateRideButton === "function") { updateRideButton(s); }
    var av = avatarFor(s.equipment ? s.equipment.chest : null);
    document.querySelectorAll("#pAvatar img, .char-frame img").forEach(function (im) { if (!im.src.endsWith(av)) { im.src = av; } });
    if (typeof publishOverlayState === "function") { publishOverlayState(); }
  }
  /* Marker karakter di peta: mockup karakter ber-armor bila ada file
     mockup-nya; kalau tidak ada, pakai karakter default (paperdoll). */
  var AVATAR_ARMOR = ["torn_jacket","leather_vest","bluetiger_scale_armor","mojang_balance_robe","seafire_magma_armor","vikingbonex_steel_armor","whiteghost_sacred_robe","elite_armor","zirah_radiasi","bone_chestguard","wolf_fur_cloak","bear_fur_armor","zirah_raja_badai_salju","mantel_serigala_malam_natal"];
  function avatarFor(chestId) {
    return "images/character/avatar-" + (AVATAR_ARMOR.indexOf(chestId) >= 0 ? chestId : "torn_jacket") + ".webp";
  }
  function playerMarkerImage() {
    var s = loadSave();
    return avatarFor(s && s.equipment ? s.equipment.chest : null);
  }
  function placePlayer() {
    var s = loadSave(); if (!s) { return; }
    var p = poiById(s.poi);
    $("playerMarker").style.left = p.x + "%";
    $("playerMarker").style.top = p.y + "%";
    var img = $("playerMarkerImg");
    if (img) { img.src = playerMarkerImage(); }
    var chestIt = (s.equipment && s.equipment.chest) ? ITEMS[s.equipment.chest] : null;
    $("playerMarker").classList.toggle("radiasi-aura", !!(chestIt && chestIt.counter));
    $("playerMarker").classList.toggle("salju-aura", !!(chestIt && chestIt.snowAura));
    if (typeof presencePublish === "function") { presencePublish(); }
  }
  function renderPois() {
    var s = loadSave(); if (!s) { return; }
    var layer = $("poiLayer"); layer.innerHTML = "";
    var cur = poiById(s.poi);
    var daftarPoi = WILAYAH[wilayahSave(s)].pois;
    for (var i = 0; i < daftarPoi.length; i++) {
      (function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "poi poi-sprite poi-" + p.id + (p.id === s.poi ? " current" : "") + (selectedPoi && selectedPoi.id === p.id ? " selected" : "");
        b.style.left = p.x + "%"; b.style.top = p.y + "%";
        var label = p.id === s.poi ? "Kamu di sini" : distKm(cur, p) + " km";
        b.innerHTML = '<img class="poi-img" src="images/poi/' + p.id + '.webp" alt=""><span class="poi-label">' + p.name + "<small>" + label + "</small></span>";
        b.addEventListener("click", function () { selectPoi(p); });
        layer.appendChild(b);
      })(daftarPoi[i]);
    }
  }

  /* ===== Presence pemain online (v0.2.44, Firebase native Android) =====
     Kotlin PresenceBridge yang login anonim + menulis/membaca Realtime
     Database; JS mengirim heartbeat 20 dtk dan menggambar marker player
     lain di sekitar titik POI-nya. Tanpa jembatan native/internet,
     presence nonaktif dan game jalan offline. */
  var presenceUid = null, presencePlayers = {}, presenceStarted = false;
  function presenceData() {
    var s = loadSave(); if (!s) { return null; }
    return {
      name: String(s.name || "Penyintas").slice(0, 16),
      level: s.level || 1,
      poi: s.poi || "alun",
      faction: (s.faction && s.faction.id) || "",
      chest: (s.equipment && s.equipment.chest) || "",
      lastSeen: Date.now()
    };
  }
  function presencePublish() {
    if (!window.ZpNative || !window.ZpNative.publish) { return; }
    var d = presenceData(); if (!d) { return; }
    try { window.ZpNative.publish(JSON.stringify(d)); } catch (e) {}
  }
  function startPresence() {
    if (presenceStarted) { return; }
    if (!window.ZpNative || !window.ZpNative.publish) { return; }
    presenceStarted = true;
    window.__zpPresence = function (json) {
      try {
        var payload = JSON.parse(json);
        presenceUid = payload.uid || null;
        presencePlayers = payload.players || {};
        renderPresence();
      } catch (e) {}
    };
    window.__zpChat = onChatPayload;
    window.__zpTrade = onTradePayload;
    window.__zpMail = onMailPayload;
    window.__zpFriends = onFriendsPayload;
    presencePublish();
    setInterval(presencePublish, 20000);
    setInterval(pruneChatDaily, 60000);
  }
  function presenceOffset(uid, idx) {
    var h = 0;
    for (var i = 0; i < uid.length; i++) { h = (h * 31 + uid.charCodeAt(i)) >>> 0; }
    var ang = (h % 360) * Math.PI / 180;
    var r = 1.6 + (idx % 3) * 0.9;
    return { dx: Math.cos(ang) * r, dy: Math.sin(ang) * r * 0.62 };
  }
  function renderPresence() {
    var layer = $("presenceLayer"); if (!layer) { return; }
    layer.innerHTML = "";
    var now = Date.now();
    var perPoi = {};
    var online = 0;
    Object.keys(presencePlayers).forEach(function (uid) {
      var pl = presencePlayers[uid];
      if (!pl || !pl.name || !pl.lastSeen || now - pl.lastSeen > 90000) { return; }
      online++;
      if (uid === presenceUid) { return; }
      if (wilayahDariPoi(pl.poi) !== wilayahSave(loadSave())) { return; }
      var poi = poiById(pl.poi); if (!poi) { return; }
      perPoi[pl.poi] = (perPoi[pl.poi] || 0) + 1;
      var off = presenceOffset(uid, perPoi[pl.poi]);
      var chestIt = pl.chest ? ITEMS[pl.chest] : null;
      var img = avatarFor(pl.chest);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "presence-marker" + (chestIt && chestIt.counter ? " radiasi-aura" : "") + (chestIt && chestIt.snowAura ? " salju-aura" : "");
      b.style.left = (poi.x + off.dx) + "%";
      b.style.top = (poi.y + off.dy) + "%";
      b.innerHTML = '<span class="aura-particle p1"></span><span class="aura-particle p2"></span><img src="' + img + '" alt=""><span class="presence-label">' + escapeHtml(pl.name) + "<small>Lv " + (pl.level || 1) + "</small></span>";
      b.addEventListener("click", function (e) { e.stopPropagation(); pl._uid = uid; showPlayerCard(pl, poi); });
      layer.appendChild(b);
    });
    var chip = $("chipOnline");
    if (chip) {
      chip.classList.toggle("hidden", online === 0);
      $("valOnline").textContent = online + " online";
    }
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* ===== Kelangkaan item (v0.3.1, tampilan saja) =====
     Helper function declaration (hoisted) karena dipakai renderBag/
     renderBag/renderLootGrid yang letaknya sebelum KELANGKAAN
     didefinisikan; KELANGKAAN/NAMA_KELANGKAAN dicek aman saat runtime.
     Khusus zirah_radiasi: label tetap "Mitos", warna hijau radiasi. */
  var WARNA_KELANGKAAN = { common: "#F5F5F5", uncommon: "#4CAF50", rare: "#42A5F5", epic: "#AB47BC", legendary: "#FFC107", mythic: "#E53935" };
  function rarityOf(id) {
    var tier = (typeof KELANGKAAN !== "undefined" && KELANGKAAN) ? KELANGKAAN[id] : null;
    return WARNA_KELANGKAAN[tier] ? tier : "common";
  }
  function rarityColor(id) {
    if (id === "zirah_radiasi") { return "#86E34A"; }
    if (id === "zirah_raja_badai_salju") { return "#7FD4FF"; }
    return WARNA_KELANGKAAN[rarityOf(id)];
  }
  function rarityLabel(id) {
    var nama = (typeof NAMA_KELANGKAAN !== "undefined" && NAMA_KELANGKAAN) ? NAMA_KELANGKAAN[rarityOf(id)] : null;
    return nama || "Biasa";
  }
  function rarityClass(id) {
    return "rar-" + rarityOf(id) + (id === "zirah_radiasi" ? " rar-zirah" : "") + (id === "zirah_raja_badai_salju" ? " rar-salju" : "");
  }
  function rarityHtml(id) {
    return '<span class="rar-label" style="color:' + rarityColor(id) + '">' + rarityLabel(id) + "</span>";
  }
  var playerUi = null, tradeUi = null, tradeAksi = [], tradeRenderUlang = null, tradeExpires = 0;
  function showPlayerCard(pl, poi) {
    var f = pl.faction ? factionById(pl.faction) : null;
    var chestIt = pl.chest ? ITEMS[pl.chest] : null;
    var s = loadSave();
    if (s) { ensureSosialSave(s); }
    var sudahTeman = !!(s && pl._uid && isFriendUid(s, pl._uid));
    playerUi = {
      open: true, name: pl.name || "Penyintas", level: pl.level || 1,
      faction: f ? f.name : "Belum ada", color: f ? f.color : "#d8b96a",
      poi: poi.name, armor: chestIt ? chestIt.name : "Tidak ada",
      canTrade: !!(s && pl._uid && pl.poi === s.poi && !tradeAktif),
      canAddFriend: !!(pl._uid && pl._uid !== presenceUid && !sudahTeman),
      isFriend: sudahTeman, pl: pl
    };
    publishOverlayState();
  }
  function tutupKartuPemain() { playerUi = null; publishOverlayState(); }

  /* ===== Barter antar pemain (Firebase native, POI sama) ===== */
  var tradeAktif = null, tradePilih = null, tradeQty = 1, tradeTarget = null, tradeMode = null;
  function tradableItems(s) {
    var terpasang = {};
    Object.keys(s.equipment || {}).forEach(function (k) { if (s.equipment[k]) { terpasang[s.equipment[k]] = true; } });
    return Object.keys(s.inventory || {}).filter(function (id) {
      return s.inventory[id] > 0 && ITEMS[id] && !terpasang[id] && !(s.upgrades && s.upgrades[id] > 0);
    });
  }
  function tradeWrite(obj) {
    if (window.ZpNative && window.ZpNative.tradeWrite) { window.ZpNative.tradeWrite(JSON.stringify(obj)); }
  }
  function escrowAmbil(s, tradeId, item, qty) {
    s.inventory[item] -= qty;
    if (s.inventory[item] <= 0) { delete s.inventory[item]; }
    s.tradeEscrow = { tradeId: tradeId, item: item, qty: qty };
  }
  function escrowKembali(s, tradeId) {
    if (s.tradeEscrow && s.tradeEscrow.tradeId === tradeId) {
      var e = s.tradeEscrow;
      s.inventory[e.item] = (s.inventory[e.item] || 0) + e.qty;
      delete s.tradeEscrow;
      return true;
    }
    return false;
  }
  function panelBarter(judul, bodyTeks, aksi, pilihBarang) {
    var s = loadSave();
    tradeAksi = aksi || [];
    tradeUi = {
      open: true, title: judul, body: bodyTeks,
      qty: tradeQty, showQty: !!pilihBarang,
      items: pilihBarang && s ? tradableItems(s).map(function (id) {
        return { id: id, name: ITEMS[id].name, icon: ITEMS[id].icon, qty: s.inventory[id], sel: tradePilih === id, rarity: rarityOf(id), rarityLabel: rarityLabel(id), rarityColor: rarityColor(id) };
      }) : [],
      actions: tradeAksi.map(function (a) { return { label: a.label, disabled: !!a.disabled }; })
    };
    publishOverlayState();
  }
  function tutupPanelBarter() { tradeUi = null; tradeAksi = []; tradeRenderUlang = null; publishOverlayState(); }
  function bukaPilihBarter(pl) {
    var s = loadSave(); if (!s) { return; }
    tradeTarget = pl; tradeMode = "offer"; tradePilih = null; tradeQty = 1;
    function render() {
      tradeRenderUlang = render;
      panelBarter("Barter dengan " + pl.name,
        tradableItems(s).length ? "Pilih barang yang kamu tawarkan. Barang ditahan sementara sampai barter selesai atau batal." : "Tasmu tidak punya barang yang bisa dibarter. Barang terpasang dan hasil Tempa tidak bisa dibarter.",
        [
          { label: "Kirim Tawaran", disabled: !tradePilih, fn: function () { kirimTawaran(pl); } },
          { label: "Batal", fn: tutupPanelBarter }
        ], true);
    }
    render();
  }
  function kirimTawaran(pl) {
    var s = loadSave(); if (!s || !tradePilih) { return; }
    if ((s.inventory[tradePilih] || 0) < tradeQty) { log("Barang tidak cukup di Tas."); return; }
    var id = "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    escrowAmbil(s, id, tradePilih, tradeQty);
    saveGame(s);
    tradeAktif = { id: id, status: "offered" };
    tradeWrite({ create: true, id: id, from: presenceUid, to: pl._uid, fromName: s.name, toName: pl.name,
      poi: s.poi, offerItem: tradePilih, offerQty: tradeQty, askItem: "", askQty: 0,
      status: "offered", ts: Date.now(), expires: Date.now() + 120000 });
    tradeExpires = Date.now() + 120000;
    panelBarter("Menunggu balasan", "Tawaran terkirim ke " + pl.name + ": " +
      ITEMS[tradePilih].name + " x" + tradeQty + ". Menunggu dia memilih barang balasan, maksimal 2 menit.",
      [{ label: "Batalkan Tawaran", fn: function () { batalBarter(id); } }]);
    refreshHud();
  }
  function batalBarter(id) {
    tradeWrite({ id: id, status: "cancelled" });
    var s = loadSave();
    if (s && escrowKembali(s, id)) { saveGame(s); }
    if (tradeAktif && tradeAktif.id === id) { tradeAktif = null; }
    tutupPanelBarter(); refreshHud();
    log("Barter dibatalkan, barang kembali ke Tas.");
  }
  function terimaTawaranMasuk(tr) {
    var s = loadSave(); if (!s) { return; }
    tradeAktif = tr; tradeMode = "counter"; tradePilih = null; tradeQty = 1;
    tradeExpires = tr.expires || (Date.now() + 120000);
    function render() {
      tradeRenderUlang = render;
      panelBarter("Tawaran dari " + tr.fromName,
        tr.fromName + " menawarkan " + (ITEMS[tr.offerItem] ? ITEMS[tr.offerItem].name : tr.offerItem) +
        " x" + tr.offerQty + ". Pilih barang balasanmu:",
        [
          { label: "Kirim Balasan", disabled: !tradePilih, fn: function () {
              var s2 = loadSave();
              if ((s2.inventory[tradePilih] || 0) < tradeQty) { log("Barang tidak cukup di Tas."); return; }
              escrowAmbil(s2, tr.id, tradePilih, tradeQty); saveGame(s2);
              tradeWrite({ id: tr.id, askItem: tradePilih, askQty: tradeQty, status: "countered" });
              panelBarter("Menunggu konfirmasi", "Balasan terkirim. Menunggu " + tr.fromName + " mengonfirmasi barter.",
                [{ label: "Batalkan", fn: function () { batalBarter(tr.id); } }]);
              refreshHud();
            } },
          { label: "Tolak", fn: function () {
              tradeWrite({ id: tr.id, status: "declined" });
              tradeAktif = null; tutupPanelBarter();
            } }
        ], true);
    }
    render();
  }
  function konfirmasiAkhir(tr) {
    tradeExpires = tr.expires || tradeExpires;
    panelBarter("Konfirmasi Barter",
      "Kamu memberi: " + ITEMS[tr.offerItem].name + " x" + tr.offerQty + "\n" +
      "Kamu menerima: " + (ITEMS[tr.askItem] ? ITEMS[tr.askItem].name : tr.askItem) + " x" + tr.askQty + "\n" +
      "dari " + tr.toName + ".",
      [
        { label: "Konfirmasi Tukar", fn: function () {
            var s = loadSave();
            s.tradesDone = s.tradesDone || [];
            if (s.tradesDone.indexOf(tr.id) < 0) {
              s.tradesDone.push(tr.id);
              delete s.tradeEscrow;
              s.inventory[tr.askItem] = (s.inventory[tr.askItem] || 0) + tr.askQty;
              saveGame(s);
            }
            tradeWrite({ id: tr.id, status: "done" });
            tradeAktif = null; tutupPanelBarter(); refreshHud();
            log("Barter selesai dengan " + tr.toName + ".");
          } },
        { label: "Batal", fn: function () { batalBarter(tr.id); } }
      ]);
  }
  function onTradePayload(json) {
    var data;
    try { data = typeof json === "string" ? JSON.parse(json) : json; } catch (e) { return; }
    if (data.uid) { presenceUid = data.uid; }
    (data.trades || []).forEach(function (tr) {
      var s = loadSave(); if (!s) { return; }
      var sayaPengaju = tr.from === presenceUid;
      if (tr.status === "offered" && !sayaPengaju && (!tradeAktif || tradeAktif.id !== tr.id)) {
        if (Date.now() > tr.expires) { return; }
        terimaTawaranMasuk(tr);
      } else if (tr.status === "countered" && sayaPengaju && tradeAktif && tradeAktif.id === tr.id) {
        tradeAktif = tr;
        konfirmasiAkhir(tr);
      } else if (tr.status === "done" && !sayaPengaju) {
        s.tradesDone = s.tradesDone || [];
        if (s.tradesDone.indexOf(tr.id) < 0) {
          s.tradesDone.push(tr.id);
          delete s.tradeEscrow;
          s.inventory[tr.offerItem] = (s.inventory[tr.offerItem] || 0) + tr.offerQty;
          saveGame(s);
          log("Barter selesai dengan " + tr.fromName + ": dapat " + (ITEMS[tr.offerItem] ? ITEMS[tr.offerItem].name : tr.offerItem) + " x" + tr.offerQty + ".");
        }
        if (tradeAktif && tradeAktif.id === tr.id) { tradeAktif = null; tutupPanelBarter(); refreshHud(); }
      } else if ((tr.status === "cancelled" || tr.status === "declined") && tradeAktif && tradeAktif.id === tr.id) {
        if (escrowKembali(s, tr.id)) { saveGame(s); }
        tradeAktif = null; tutupPanelBarter(); refreshHud();
        log(tr.status === "declined" ? "Tawaran barter ditolak." : "Barter dibatalkan, barang kembali ke Tas.");
      }
    });
  }

  /* ===== Mail + Teman (v0.3.1, Firebase native) =====
     Panel Compose digambar Kotlin dari state.sosial di publishOverlayState;
     aksi balik lewat window.__zpAction "sosial:*" / "player:addfriend",
     kirim mail lewat window.__zpMailSend(teks).
     Escrow mail TERPISAH per kiriman (s.mailEscrow[mailId]) — bukan
     s.tradeEscrow satu slot milik barter. Kredit tidak bisa dikirim;
     barang hanya dari tradableItems (terpasang & hasil Tempa terlarang). */
  var sosialOpen = false, sosialTab = "mail", mailList = [], mailCompose = null, sosialMsg = "";
  function ensureSosialSave(s) {
    if (!Array.isArray(s.friends)) { s.friends = []; }
    if (!s.mailEscrow || typeof s.mailEscrow !== "object" || Array.isArray(s.mailEscrow)) { s.mailEscrow = {}; }
    if (!Array.isArray(s.mailDone)) { s.mailDone = []; }
    if (!Array.isArray(s.mailRead)) { s.mailRead = []; }
    return s;
  }
  function isFriendUid(s, uid) {
    return (s.friends || []).some(function (f) { return f && f.uid === uid; });
  }
  function friendWrite(obj) {
    if (window.ZpNative && window.ZpNative.friendWrite) { window.ZpNative.friendWrite(JSON.stringify(obj)); }
  }
  function mailWrite(obj) {
    if (window.ZpNative && window.ZpNative.mailWrite) { window.ZpNative.mailWrite(JSON.stringify(obj)); }
  }
  function tambahTemanDariKartu() {
    var pl = playerUi && playerUi.pl;
    var s = loadSave();
    if (!pl || !pl._uid || !s) { return; }
    ensureSosialSave(s);
    if (pl._uid === presenceUid) { return; }
    if (!isFriendUid(s, pl._uid)) {
      s.friends.push({ uid: pl._uid, name: pl.name || "Penyintas", level: pl.level || 1 });
      saveGame(s);
      friendWrite({ uid: pl._uid, name: pl.name || "Penyintas", level: pl.level || 1, add: true });
      log((pl.name || "Penyintas") + " ditambah sebagai teman.");
    }
    if (playerUi) { playerUi.canAddFriend = false; playerUi.isFriend = true; }
    publishOverlayState();
  }
  function onFriendsPayload(json) {
    var payload;
    try { payload = typeof json === "string" ? JSON.parse(json) : json; } catch (e) { return; }
    if (!payload) { return; }
    if (payload.uid) { presenceUid = payload.uid; }
    var s = loadSave(); if (!s) { publishOverlayState(); return; }
    ensureSosialSave(s);
    var berubah = false;
    Object.keys(payload.friends || {}).forEach(function (fid) {
      if (!fid || fid === presenceUid || isFriendUid(s, fid)) { return; }
      var f = payload.friends[fid] || {};
      s.friends.push({ uid: fid, name: f.name || "Penyintas", level: f.level || 1 });
      berubah = true;
    });
    if (berubah) { saveGame(s); }
    publishOverlayState();
  }
  function mailUnreadCount(s) {
    if (!s || !presenceUid) { return 0; }
    ensureSosialSave(s);
    return mailList.filter(function (m) {
      return m && m.to === presenceUid && m.status === "sent" && s.mailRead.indexOf(m.id) < 0;
    }).length;
  }
  function tandaiMailDibaca() {
    var s = loadSave(); if (!s || !presenceUid) { return; }
    ensureSosialSave(s);
    var berubah = false;
    mailList.forEach(function (m) {
      if (m && m.to === presenceUid && m.status === "sent" && s.mailRead.indexOf(m.id) < 0) {
        s.mailRead.push(m.id); berubah = true;
      }
    });
    if (berubah) { saveGame(s); }
  }
  function onMailPayload(json) {
    var payload;
    try { payload = typeof json === "string" ? JSON.parse(json) : json; } catch (e) { return; }
    if (!payload) { return; }
    if (payload.uid) { presenceUid = payload.uid; }
    mailList = Array.isArray(payload.mails) ? payload.mails : [];
    var s = loadSave();
    if (s && presenceUid) {
      ensureSosialSave(s);
      var berubah = false, tulisExpired = [];
      mailList.forEach(function (m) {
        if (!m || !m.id || m.from !== presenceUid) { return; }
        var esc = s.mailEscrow[m.id];
        if (!esc || s.mailDone.indexOf(m.id) >= 0) { return; }
        if (m.status === "declined" || m.status === "expired" ||
            (m.status === "sent" && m.expires && Date.now() > m.expires)) {
          if (esc.item && ITEMS[esc.item] && esc.qty > 0) {
            s.inventory[esc.item] = (s.inventory[esc.item] || 0) + esc.qty;
          }
          delete s.mailEscrow[m.id];
          s.mailDone.push(m.id);
          berubah = true;
          if (m.status === "sent") { tulisExpired.push(m.id); }
          log("Mail ke " + (esc.toName || m.toName || "teman") + " " +
            (m.status === "declined" ? "ditolak" : "kedaluwarsa") + ", barang kembali ke Tas.");
        } else if (m.status === "claimed") {
          delete s.mailEscrow[m.id];
          s.mailDone.push(m.id);
          berubah = true;
        }
      });
      if (berubah) { saveGame(s); refreshHud(); }
      tulisExpired.forEach(function (id) { mailWrite({ id: id, status: "expired" }); });
    }
    publishOverlayState();
  }
  function cariMail(id) {
    for (var i = 0; i < mailList.length; i++) { if (mailList[i] && mailList[i].id === id) { return mailList[i]; } }
    return null;
  }
  function klaimMail(id) {
    var m = cariMail(id), s = loadSave();
    if (!m || !s || m.to !== presenceUid || m.status !== "sent") { return; }
    ensureSosialSave(s);
    if (m.expires && Date.now() > m.expires) {
      sosialMsg = "Mail sudah kedaluwarsa."; publishOverlayState(); return;
    }
    if (s.mailDone.indexOf(id) >= 0) { return; }
    var qty = Math.max(0, Math.floor(m.qty || 0));
    if (m.item && ITEMS[m.item] && qty > 0) {
      s.inventory[m.item] = (s.inventory[m.item] || 0) + qty;
    }
    s.mailDone.push(id);
    if (s.mailRead.indexOf(id) < 0) { s.mailRead.push(id); }
    saveGame(s);
    m.status = "claimed";
    mailWrite({ id: id, status: "claimed" });
    sosialMsg = (m.item && ITEMS[m.item] && qty > 0)
      ? "Menerima " + ITEMS[m.item].name + " x" + qty + " dari " + (m.fromName || "teman") + "."
      : "Mail dari " + (m.fromName || "teman") + " ditandai diterima.";
    log(sosialMsg);
    refreshHud();
    publishOverlayState();
  }
  function tolakMail(id) {
    var m = cariMail(id), s = loadSave();
    if (!m || !s || m.to !== presenceUid || m.status !== "sent") { return; }
    ensureSosialSave(s);
    if (s.mailDone.indexOf(id) >= 0) { return; }
    if (s.mailRead.indexOf(id) < 0) { s.mailRead.push(id); }
    saveGame(s);
    m.status = "declined";
    mailWrite({ id: id, status: "declined" });
    sosialMsg = "Mail dari " + (m.fromName || "teman") + " ditolak.";
    publishOverlayState();
  }
  function bukaSosial() {
    sosialOpen = true; sosialTab = "mail"; sosialMsg = "";
    tandaiMailDibaca();
    publishOverlayState();
  }
  function sosialState(s) {
    var now = Date.now();
    if (s) { ensureSosialSave(s); }
    var friends = s ? s.friends.map(function (f) {
      var pl = presencePlayers[f.uid];
      return { uid: f.uid, name: f.name || "Penyintas", level: f.level || 1,
        online: !!(pl && pl.lastSeen && now - pl.lastSeen < 90000) };
    }) : [];
    var mails = mailList.filter(function (m) { return m && m.to === presenceUid; })
      .slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 30)
      .map(function (m) {
        var it = m.item ? ITEMS[m.item] : null;
        return { id: m.id, fromName: m.fromName || "Penyintas", text: m.text || "",
          itemName: it ? it.name : "", itemIcon: it ? it.icon : "",
          qty: it ? Math.max(0, Math.floor(m.qty || 0)) : 0,
          rarityLabel: it ? rarityLabel(m.item) : "", rarityColor: it ? rarityColor(m.item) : "",
          status: m.status || "", expired: !!(m.expires && now > m.expires), time: chatTime(m.ts) };
      });
    var compose = mailCompose ? {
      open: true, toName: mailCompose.toName, qty: mailCompose.qty,
      items: s ? tradableItems(s).map(function (id) {
        return { id: id, name: ITEMS[id].name, icon: ITEMS[id].icon, qty: s.inventory[id],
          sel: mailCompose.item === id, rarityLabel: rarityLabel(id), rarityColor: rarityColor(id) };
      }) : []
    } : { open: false, toName: "", qty: 1, items: [] };
    return { open: sosialOpen, tab: sosialTab, unread: mailUnreadCount(s), msg: sosialMsg,
      friends: friends, mails: mails, compose: compose };
  }
  window.__zpMailSend = function (text) {
    if (!mailCompose) { return "Pilih teman dulu untuk mengirim mail."; }
    if (!presenceUid) { return "Mail tidak terhubung. Periksa internet lalu coba lagi."; }
    var s = loadSave(); if (!s) { return "Buat penyintas dulu."; }
    ensureSosialSave(s);
    var pesan = String(text || "").trim();
    if (pesan.length > 200) { return "Pesan mail maksimal 200 karakter."; }
    if (/https?:\/\/|www\.|\.(com|net|org|id|io|gg|xyz)\b/i.test(pesan)) {
      return "Pesan berisi tautan tidak boleh dikirim lewat mail.";
    }
    var item = mailCompose.item || null;
    var qty = item ? Math.max(1, Math.floor(mailCompose.qty || 1)) : 0;
    if (!item && !pesan) { return "Pesan mail kosong."; }
    if (item) {
      if (tradableItems(s).indexOf(item) < 0) {
        return "Barang itu tidak bisa dikirim lewat mail. Barang terpasang dan hasil Tempa tidak bisa dikirim.";
      }
      if ((s.inventory[item] || 0) < qty) { return "Barang tidak cukup di Tas."; }
    }
    if (!window.ZpNative || !window.ZpNative.mailWrite) {
      return "Mail tidak terhubung. Periksa internet lalu coba lagi.";
    }
    var id = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    var toUid = mailCompose.toUid, toName = mailCompose.toName;
    if (item) {
      s.inventory[item] -= qty;
      if (s.inventory[item] <= 0) { delete s.inventory[item]; }
      s.mailEscrow[id] = { item: item, qty: qty, toName: toName };
    }
    saveGame(s);
    try {
      mailWrite({ create: true, id: id, from: presenceUid, to: toUid, fromName: s.name, toName: toName,
        text: chatCensor(pesan), item: item || "", qty: item ? qty : 0, status: "sent",
        ts: Date.now(), expires: Date.now() + 7 * 24 * 3600 * 1000 });
    } catch (e) {
      if (item) {
        s.inventory[item] = (s.inventory[item] || 0) + qty;
        delete s.mailEscrow[id];
        saveGame(s);
      }
      return "Gagal mengirim mail. Coba lagi.";
    }
    mailCompose = null;
    sosialMsg = "Mail terkirim ke " + toName + ".";
    log(sosialMsg);
    refreshHud();
    publishOverlayState();
    return "ok";
  };

  /* ===== Event Gacha Bola Salju (v0.3.3) =====
     v0.4.9 tanpa batas tanggal: aktif/tutup diatur pemilik game
     dari zp-admin (saklar server Netlify config/event).
     Bola Salju (s.snowballs) dari loot Cari Barang, menang battle,
     dan Hadiah Tontonan. AdMob native (v0.4.1): tombol Hadiah
     Tontonan menampilkan iklan rewarded, +150 bola hanya bila
     iklan selesai ditonton, jeda 1 jam. Panel Compose digambar Kotlin dari
     state.event; aksi balik lewat window.__zpAction "event:*".
     Peluang tampil di panel dihitung dari bobot yang sama dengan
     kode undian, jadi persennya jujur. Pity: tier Langka (bobot
     5-6%) dijamin tiap 20 bukaan, tier Epik (bobot 2-6%) tiap 50
     bukaan; penghitung s.gachaPity tersimpan di save. */
  /* Saklar event dari server; cache terakhir di HP dipakai saat
     offline. Belum pernah terbaca = aktif (perilaku lama). */
  var eventServerAktif = true;
  try {
    var cacheEvent = localStorage.getItem("zp_event_natal");
    if (cacheEvent === "0") { eventServerAktif = false; }
  } catch (e) {}
  /* Update dalam game (v0.5.0): pengumuman versi dari server,
     popup native, unduh+instal lewat ZpUpdate Kotlin. */
  var updateInfo = null, updateDismissed = false;
  var updateProgress = -3, updateError = ""; /* -3 belum mulai */
  function versiLebihBaru(a, b) {
    var pa = String(a).split("."), pb = String(b).split(".");
    for (var i = 0; i < 3; i++) {
      var na = parseInt(pa[i] || "0", 10), nb = parseInt(pb[i] || "0", 10);
      if (na !== nb) { return na > nb; }
    }
    return false;
  }
  window.__zpUpdateProgress = function (pct, error) {
    updateProgress = Number(pct);
    updateError = error || "";
    publishOverlayState();
  };
  function refreshEventConfig() {
    fetch("https://zona-penyintas.netlify.app/.netlify/functions/config", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "get" })
    }).then(function (res) { return res.json(); }).then(function (data) {
      if (!data || !data.ok) { return; }
      eventServerAktif = data.eventNatal !== false;
      if (data.update && data.update.apkUrl &&
          versiLebihBaru(data.update.versionName, GAME_VERSION)) {
        updateInfo = data.update;
      } else {
        updateInfo = null;
      }
      try { localStorage.setItem("zp_event_natal", eventServerAktif ? "1" : "0"); } catch (e) {}
      if (!eventServerAktif) { eventOpen = false; }
      publishOverlayState();
    }).catch(function () {});
  }
  var eventOpen = false, eventChest = "salju", eventMsg = "", eventResult = null;
  var promoOpen = false; /* v0.4.8 popup Promo gabungan Zirah + Event */
  var gachaBusy = false, gachaLastOpenElapsed = -100000, gachaTxCounter = 0;
  /* --- Waktu server anti jam HP dimajukan ---
     Patokan dari Firebase (.info/serverTimeOffset) lewat Kotlin:
     serverMs + elapsedRealtime monoton. Jam dinding tidak dipakai
     untuk jeda hadiah maupun akhir periode. */
  var eventServerAnchor = null;
  function elapsedNowMs() {
    try { if (window.ZpNative && ZpNative.elapsedRealtime) { return Number(ZpNative.elapsedRealtime()); } } catch (e) {}
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }
  function serverNowMs() {
    if (!eventServerAnchor) { return null; }
    var el = elapsedNowMs();
    if (el < eventServerAnchor.elapsed) { return null; } /* perangkat restart */
    return eventServerAnchor.server + (el - eventServerAnchor.elapsed);
  }
  function requestServerTime() {
    try { if (window.ZpNative && ZpNative.requestServerTime) { ZpNative.requestServerTime(); } } catch (e) {}
  }
  window.__zpServerTime = function (serverMs, elapsedMs) {
    serverMs = Number(serverMs); elapsedMs = Number(elapsedMs);
    if (!(serverMs > 0) || !(elapsedMs >= 0)) { return; }
    eventServerAnchor = { server: serverMs, elapsed: elapsedMs };
    var s = loadSave(); if (!s) { publishOverlayState(); return; }
    ensureEventSave(s);
    s.eventTimeAnchor = { server: serverMs, elapsed: elapsedMs };
    if (serverMs > (s.eventLastServer || 0)) { s.eventLastServer = serverMs; }
    /* Migrasi jeda lama berbasis jam dinding: sisa dihitung sekali,
       dibatasi 0..3 jam, lalu disimpan dalam waktu server. */
    /* Jeda lama 3 jam dipangkas ke aturan baru 1 jam. */
    if (s.eventWatchAtServer > serverMs + 3600 * 1000) {
      s.eventWatchAtServer = serverMs + 3600 * 1000;
    }
    if (!s.eventWatchAtServer && s.eventWatchAt > Date.now()) {
      var sisa = Math.min(3600 * 1000, s.eventWatchAt - Date.now());
      s.eventWatchAtServer = serverMs + sisa;
    }
    saveGame(s);
    publishOverlayState();
  };
  function eventAktif() {
    return eventServerAktif;
  }
  /* --- Integritas save event (checksum) ---
     Bukan anti-cheat mutlak (save lokal), tapi edit manual saldo/
     pity/timer terdeteksi dan dikembalikan ke nilai valid terakhir. */
  function eventChecksum(s) {
    var str = "ZP-EVENT-v1|" + s.snowballs + "|" + s.gachaPity.rare + "|" + s.gachaPity.epic +
      "|" + (s.eventWatchAtServer || 0) + "|" + (s.gachaHistory ? s.gachaHistory.length : 0) +
      "|" + (s.gachaHistory && s.gachaHistory.length ? s.gachaHistory[s.gachaHistory.length - 1].tx : "");
    var h1 = 0x811c9dc5, h2 = 5381;
    for (var i = 0; i < str.length; i++) {
      h1 = Math.imul(h1 ^ str.charCodeAt(i), 0x01000193) >>> 0;
      h2 = (Math.imul(h2, 33) ^ str.charCodeAt(i)) >>> 0;
    }
    return h1.toString(36) + "." + h2.toString(36);
  }
  function sealEventSave(s) {
    if (!s || typeof s.snowballs !== "number" || !s.gachaPity) { return; }
    s.eventSig = eventChecksum(s);
    s.eventValid = { snowballs: s.snowballs, rare: s.gachaPity.rare, epic: s.gachaPity.epic,
      watchAtServer: s.eventWatchAtServer || 0, sig: s.eventSig };
  }
  function ensureEventSave(s) {
    if (typeof s.snowballs !== "number" || !(s.snowballs >= 0)) { s.snowballs = 0; }
    s.snowballs = Math.min(999999, Math.floor(s.snowballs));
    if (!s.gachaPity || typeof s.gachaPity !== "object") { s.gachaPity = { rare: 0, epic: 0 }; }
    s.gachaPity.rare = Math.max(0, Math.min(19, Math.floor(s.gachaPity.rare) || 0));
    s.gachaPity.epic = Math.max(0, Math.min(49, Math.floor(s.gachaPity.epic) || 0));
    if (typeof s.eventWatchAt !== "number") { s.eventWatchAt = 0; }
    if (typeof s.eventWatchAtServer !== "number") { s.eventWatchAtServer = 0; }
    if (!Array.isArray(s.gachaHistory)) { s.gachaHistory = []; }
    if (s.gachaHistory.length > 50) { s.gachaHistory = s.gachaHistory.slice(-50); }
    if (!eventServerAnchor && s.eventTimeAnchor && s.eventTimeAnchor.server > 0 &&
        elapsedNowMs() >= s.eventTimeAnchor.elapsed) {
      eventServerAnchor = { server: s.eventTimeAnchor.server, elapsed: s.eventTimeAnchor.elapsed };
    }
    if (s.eventSig && s.eventSig !== eventChecksum(s)) {
      var v = s.eventValid;
      if (v && typeof v.snowballs === "number") {
        s.snowballs = Math.max(0, Math.min(999999, Math.floor(v.snowballs)));
        s.gachaPity = { rare: Math.max(0, Math.min(19, v.rare | 0)), epic: Math.max(0, Math.min(49, v.epic | 0)) };
        s.eventWatchAtServer = v.watchAtServer || 0;
      } else {
        s.snowballs = 0; s.gachaPity = { rare: 0, epic: 0 };
      }
      eventMsg = "Data event tidak valid dan dikembalikan ke nilai terakhir yang sah.";
      sealEventSave(s);
    } else if (!s.eventSig) {
      sealEventSave(s); /* migrasi save lama, pemain jujur tidak dihukum */
    }
    return s;
  }
  /* tier: common | rare | epic | mythic (kelompok pity/peluang) */
  var GACHA_POOL = [
    { id: "cokelat_darah_rusa", qty: 1, tier: "common", w: 9 },
    { id: "roti_manusia_jahe", qty: 1, tier: "common", w: 9 },
    { id: "sup_perjamuan_terakhir", qty: 1, tier: "common", w: 8 },
    { id: "bandage_01", qty: 1, tier: "common", w: 9 },
    { id: "wood_plank", qty: 10, tier: "common", w: 9 },
    { id: "scrap_metal", qty: 10, tier: "common", w: 8 },
    { id: "pemburu_badai_salju", qty: 1, tier: "rare", w: 5 },
    { id: "busur_anak_panah_beku", qty: 1, tier: "rare", w: 5 },
    { id: "mantel_serigala_malam_natal", qty: 1, tier: "rare", w: 5 },
    { id: "cakar_beruang_kutub", qty: 1, tier: "rare", w: 5 },
    { id: "first_aid_kit_01", qty: 1, tier: "rare", w: 5 },
    { id: "bensin", qty: 5, tier: "rare", w: 5 },
    { id: "kapak_pemecah_danau_beku", qty: 1, tier: "epic", w: 2 },
    { id: "pistol_lonceng_kematian", qty: 1, tier: "epic", w: 2 },
    { id: "senapan_kembang_api", qty: 1, tier: "epic", w: 2 },
    { id: "liontin_jantung_es", qty: 1, tier: "epic", w: 2 },
    { id: "bear_fur_armor", qty: 1, tier: "epic", w: 2 },
    { id: "zirah_raja_badai_salju", qty: 1, tier: "mythic", w: 0.5 }
  ];
  var GACHA_CHESTS = {
    salju: { name: "Peti Salju", cost: 30, icon: "images/items/peti_salju.webp" }
  };
  function gachaTotal(chestId) {
    return GACHA_POOL.reduce(function (a, e) { return a + e.w; }, 0);
  }
  function gachaPick(chestId, tiers) {
    var pool = GACHA_POOL.filter(function (e) { return !tiers || tiers.indexOf(e.tier) >= 0; });
    var total = pool.reduce(function (a, e) { return a + e.w; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < pool.length; i++) {
      r -= pool[i].w;
      if (r < 0) { return pool[i]; }
    }
    return pool[pool.length - 1];
  }
  /* Undian satu bukaan dengan pity. Mengubah s.gachaPity. */
  function gachaRoll(s, chestId) {
    ensureEventSave(s);
    var entry;
    if (s.gachaPity.epic >= 49) { entry = gachaPick(chestId, ["epic", "mythic"]); }
    else if (s.gachaPity.rare >= 19) { entry = gachaPick(chestId, ["rare", "epic", "mythic"]); }
    else { entry = gachaPick(chestId, null); }
    if (entry.tier === "epic" || entry.tier === "mythic") {
      s.gachaPity.epic = 0; s.gachaPity.rare = 0;
    } else if (entry.tier === "rare") {
      s.gachaPity.rare = 0; s.gachaPity.epic += 1;
    } else {
      s.gachaPity.rare += 1; s.gachaPity.epic += 1;
    }
    return entry;
  }
  function gachaEntryName(entry) {
    return entry.id === "bensin" ? "Bensin" : ITEMS[entry.id].name;
  }
  function gachaEntryIcon(entry) {
    return entry.id === "bensin" ? "images/icons/bensin.webp" : "images/items/" + ITEMS[entry.id].icon;
  }
  function bukaPetiEvent(chestId) {
    /* Transaksi atomik: validasi -> undian -> cek Tas -> potong bola
       -> item masuk Tas -> catat riwayat -> simpan -> baru animasi.
       Klik dobel ditahan gachaBusy + cooldown monoton. */
    if (gachaBusy) { return; }
    var el = elapsedNowMs();
    if (el - gachaLastOpenElapsed < 1200) { return; }
    var s = loadSave(); if (!s) { return; }
    ensureEventSave(s);
    var chest = GACHA_CHESTS[chestId];
    if (!chest) { eventMsg = "Peti tidak valid."; publishOverlayState(); return; }
    eventChest = chestId;
    if (!eventAktif()) { eventMsg = "Event Gacha Bola Salju sudah selesai. Bola Saljumu tetap tersimpan."; publishOverlayState(); return; }
    if (s.snowballs < chest.cost) {
      eventMsg = "Bola Salju tidak cukup: punya " + s.snowballs + ", butuh " + chest.cost + ". Cari Barang, berburu, atau ambil Hadiah Tontonan.";
      publishOverlayState(); return;
    }
    var pityBefore = { rare: s.gachaPity.rare, epic: s.gachaPity.epic };
    var entry = gachaRoll(s, chestId);
    if (!entry || (entry.id !== "bensin" && !ITEMS[entry.id])) {
      s.gachaPity = pityBefore; eventMsg = "Undian tidak valid, Bola Salju tidak dipotong."; publishOverlayState(); return;
    }
    var isEventEquip = EVENT_ITEM_IDS.indexOf(entry.id) >= 0 && ITEMS[entry.id] && (ITEMS[entry.id].type === "weapon" || ITEMS[entry.id].type === "armor");
    var sudahPunya = isEventEquip && ((s.inventory[entry.id] || 0) > 0 || Object.keys(s.equipment || {}).some(function (slot) { return s.equipment[slot] === entry.id; }));
    if (!sudahPunya && entry.id !== "bensin" && bagWeight(s) + itemWeight(entry.id) * entry.qty > bagCapacity(s)) {
      s.gachaPity = pityBefore;
      eventMsg = "Tas penuh: " + fmtKg(bagWeight(s)) + "/" + bagCapacity(s) + " kg. Kosongkan Tas dulu, Bola Salju tidak dipotong.";
      publishOverlayState(); return;
    }
    gachaBusy = true; gachaLastOpenElapsed = el;
    var tx = "g" + (++gachaTxCounter) + "-" + Math.floor(el) + "-" + Math.floor(Math.random() * 1e9).toString(36);
    if (s.gachaHistory.some(function (h) { return h.tx === tx; })) { gachaBusy = false; return; }
    s.snowballs -= chest.cost;
    if (sudahPunya) {
      s.snowballs += 15; /* dobel item event: kembali setengah harga peti */
    } else if (entry.id === "bensin") {
      s.fuel = Math.round((s.fuel + entry.qty) * 10) / 10;
    } else {
      s.inventory[entry.id] = (s.inventory[entry.id] || 0) + entry.qty;
    }
    s.gachaHistory.push({ tx: tx, chest: chestId, item: entry.id, qty: sudahPunya ? 0 : entry.qty, refund: sudahPunya ? 15 : 0, cost: chest.cost, at: serverNowMs() || 0 });
    if (s.gachaHistory.length > 50) { s.gachaHistory = s.gachaHistory.slice(-50); }
    saveGame(s); /* item sudah aman di Tas sebelum animasi jalan */
    eventResult = {
      tx: tx, tier: entry.tier, chestIcon: chest.icon,
      name: gachaEntryName(entry), icon: gachaEntryIcon(entry), qty: entry.qty,
      rarityLabel: entry.id === "bensin" ? "Langka" : rarityLabel(entry.id),
      rarityColor: entry.id === "bensin" ? "#42A5F5" : rarityColor(entry.id),
      chest: chest.name
    };
    eventMsg = sudahPunya
      ? chest.name + " terbuka: " + eventResult.name + " sudah kamu miliki, otomatis kembali jadi +15 Bola Salju (setengah harga peti)."
      : chest.name + " terbuka: dapat " + eventResult.name + " x" + entry.qty + ". Sudah masuk Tas.";
    if (sudahPunya) { eventResult.name = eventResult.name + " (dobel, +15 Bola Salju)"; }
    log(eventMsg);
    AudioMan.sfx("coin");
    refreshHud();
    publishOverlayState();
    setTimeout(function () { gachaBusy = false; }, 2600);
  }
  /* Hadiah Tontonan AdMob native: JS memvalidasi periode, waktu
     server, dan jeda, lalu meminta Kotlin (ZpAds) menampilkan iklan
     rewarded. Bola +150 HANYA masuk lewat __zpAdResult("earned")
     (onUserEarnedReward), tepat sekali per permintaan (adPending).
     Ditutup di tengah/gagal muat: tanpa bola, tanpa jeda. */
  var adBusy = false, adPending = false;
  function klaimHadiahTontonan() {
    if (adBusy) { return; }
    var s = loadSave(); if (!s) { return; }
    ensureEventSave(s);
    if (!eventAktif()) { eventMsg = "Event sudah selesai, Hadiah Tontonan tidak tersedia lagi."; publishOverlayState(); return; }
    var sn = serverNowMs();
    if (sn === null) {
      requestServerTime();
      eventMsg = "Menunggu koneksi untuk waktu server. Hadiah Tontonan tidak bisa diambil offline.";
      publishOverlayState(); return;
    }
    if (sn < s.eventWatchAtServer) { publishOverlayState(); return; }
    if (!window.ZpAds || !ZpAds.showRewardedAd) {
      eventMsg = "Iklan Hadiah Tontonan hanya tersedia di aplikasi Android.";
      publishOverlayState(); return;
    }
    adBusy = true; adPending = true;
    eventMsg = "Memuat iklan Hadiah Tontonan...";
    publishOverlayState();
    try { ZpAds.showRewardedAd(); } catch (e) {
      adBusy = false; adPending = false;
      eventMsg = "Iklan gagal ditampilkan. Coba lagi, Bola Salju tidak berubah.";
      publishOverlayState();
    }
  }
  window.__zpAdResult = function (status) {
    if (!adPending) { return; } /* hasil dobel/terlambat diabaikan */
    adPending = false; adBusy = false;
    if (status === "earned") {
      var s = loadSave(); if (!s) { publishOverlayState(); return; }
      ensureEventSave(s);
      var sn = serverNowMs();
      if (!eventAktif() || sn === null || sn < s.eventWatchAtServer) {
        eventMsg = "Hadiah Tontonan tidak bisa diproses saat ini.";
        publishOverlayState(); return;
      }
      s.snowballs += 150;
      s.eventWatchAtServer = sn + 3600 * 1000;
      s.eventLastServer = Math.max(s.eventLastServer || 0, sn);
      saveGame(s); /* saveGame menyegel checksum event */
      eventMsg = "Hadiah Tontonan diterima: +150 Bola Salju. Berikutnya tersedia dalam 1 jam.";
      log(eventMsg);
      AudioMan.sfx("coin");
      refreshHud();
    } else if (status === "closed") {
      eventMsg = "Iklan ditutup sebelum selesai, Bola Salju tidak masuk. Tonton sampai selesai untuk +150 Bola Salju.";
    } else if (status === "loading") {
      eventMsg = "Iklan sedang dimuat. Ketuk lagi sebentar lagi.";
    } else {
      eventMsg = "Iklan gagal dimuat. Periksa koneksi lalu coba lagi, Bola Salju tidak berubah.";
    }
    publishOverlayState();
  };
  /* Bola dari aktivitas selama periode; peluang 0..1. */
  function gainSnowballs(s, chance, min, max) {
    if (!eventAktif() || Math.random() >= chance) { return 0; }
    ensureEventSave(s);
    var n = min + Math.floor(Math.random() * (max - min + 1));
    s.snowballs += n;
    return n;
  }
  function eventState(s) {
    if (s) { ensureEventSave(s); }
    var total = gachaTotal(eventChest);
    return {
      active: eventAktif(),
      open: eventOpen,
      snowballs: s ? s.snowballs : 0,
      chest: eventChest,
      msg: eventMsg,
      watchBusy: adBusy,
      watchLeft: (function () { var sn = serverNowMs(); if (sn === null || !s) { return -1; } return Math.max(0, Math.ceil((s.eventWatchAtServer - sn) / 1000)); })(),
      pityRare: s ? s.gachaPity.rare : 0,
      pityEpic: s ? s.gachaPity.epic : 0,
      chests: Object.keys(GACHA_CHESTS).map(function (id) {
        return { id: id, name: GACHA_CHESTS[id].name, cost: GACHA_CHESTS[id].cost,
          icon: GACHA_CHESTS[id].icon, sel: eventChest === id,
          canAfford: !!(s && s.snowballs >= GACHA_CHESTS[id].cost) };
      }),
      pool: GACHA_POOL.map(function (e) {
        return { id: e.id, name: gachaEntryName(e), icon: gachaEntryIcon(e), qty: e.qty,
          pct: Math.round(e.w / total * 1000) / 10,
          rarityLabel: e.id === "bensin" ? "Langka" : rarityLabel(e.id),
          rarityColor: e.id === "bensin" ? "#42A5F5" : rarityColor(e.id) };
      }),
      result: eventResult || { tx: "", tier: "", chestIcon: "", name: "", icon: "", qty: 0, rarityLabel: "", rarityColor: "", chest: "" }
    };
  }

  /* Chat global native: pesan lewat PresenceBridge Kotlin (ZpNative.sendChat),
     50 pesan terakhir diterima lewat window.__zpChat. */
  var chatMessages = [], chatSeen = {}, chatUnread = 0, chatOpen = false;
  var chatLastSent = 0, chatConnected = false;
  var CHAT_BAD = ["anjing","bangsat","kontol","memek","ngentot","bajingan","tolol","goblok","jancok","asu","babi","kampret","sialan","brengsek","tai","perek","lonte"];
  function chatCensor(text) {
    var out = text;
    CHAT_BAD.forEach(function (w) {
      out = out.replace(new RegExp("\\b" + w + "\\b", "gi"), function (m) { return m[0] + "***"; });
    });
    return out;
  }
  /* Reset chat harian (v0.3.2): hanya pesan hari ini (waktu lokal HP,
     sejak 00.00) yang ditampilkan; pesan kemarin disembunyikan walau
     penghapusan di server menyusul. */
  function chatDayStart() {
    var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime();
  }
  function chatTodayOnly(msgs) {
    var start = chatDayStart();
    return (msgs || []).filter(function (m) { return m && (m.ts || 0) >= start; });
  }
  function pruneChatDaily() {
    var before = chatMessages.length;
    chatMessages = chatTodayOnly(chatMessages);
    if (chatMessages.length !== before) {
      renderMiniChat();
      if (chatOpen) { renderChat(); }
      if (typeof publishOverlayState === "function") { publishOverlayState(); }
    }
  }
  function chatTime(ts) {
    var d = new Date(ts || Date.now());
    var hh = ("0" + d.getHours()).slice(-2), mm = ("0" + d.getMinutes()).slice(-2);
    return hh + ":" + mm;
  }
  function renderChat() {
    var box = $("chatMessages"); if (!box) { return; }
    if (!chatMessages.length) {
      box.innerHTML = '<div class="chat-empty">Belum ada pesan. Jadilah penyintas pertama yang menyapa.</div>';
      return;
    }
    box.innerHTML = chatMessages.map(function (m) {
      var f = m.faction ? factionById(m.faction) : null;
      var mine = presenceUid && m.uid === presenceUid;
      return '<div class="chat-msg' + (mine ? " mine" : "") + '">' +
        '<div class="chat-meta"><b style="color:' + (f ? f.color : "#d8b96a") + '">' + escapeHtml(m.name || "Penyintas") + '</b>' +
        '<span>Lv ' + (m.level || 1) + (f ? " · " + escapeHtml(f.name) : "") + '</span><span>' + chatTime(m.ts) + '</span></div>' +
        '<div class="chat-text">' + escapeHtml(m.text || "") + '</div></div>';
    }).join("");
    box.scrollTop = box.scrollHeight;
  }
  function renderMiniChat() {
    var box = $("miniChatBody"); if (!box) { return; }
    var last = chatMessages.slice(-3);
    box.innerHTML = last.length ? last.map(function (m) {
      var f = m.faction ? factionById(m.faction) : null;
      return '<div class="mini-chat-line"><b style="color:' + (f ? f.color : "#d8b96a") + '">[' + escapeHtml(m.name || "Penyintas") + ']</b> ' + escapeHtml(m.text || "") + '</div>';
    }).join("") : '<div class="mini-chat-line">Belum ada pesan. Ketuk untuk menyapa.</div>';
  }
  function updateChatBadge() {
    var b = $("chatBadge"); if (!b) { return; }
    b.textContent = chatUnread > 99 ? "99+" : String(chatUnread);
    b.classList.toggle("hidden", chatUnread === 0);
  }
  function onChatPayload(json) {
    try {
      var payload = JSON.parse(json);
      if (payload.uid) { presenceUid = payload.uid; }
      var msgs = chatTodayOnly(payload.messages || []);
      chatConnected = true;
      var st = $("chatStatus"); if (st) { st.textContent = "Terhubung"; }
      msgs.forEach(function (m) {
        if (m.id && !chatSeen[m.id]) {
          chatSeen[m.id] = true;
          if (!chatOpen && chatMessages.length && m.uid !== presenceUid) { chatUnread++; }
        }
      });
      chatMessages = msgs.slice(-50);
      updateChatBadge(); renderMiniChat();
      if (chatOpen) { renderChat(); }
    } catch (e) {}
  }
  function openChat() {
    chatOpen = true; chatUnread = 0; updateChatBadge();
    $("chatPanel").classList.remove("hidden");
    var st = $("chatStatus");
    if (st) { st.textContent = chatConnected ? "Terhubung" : (window.ZpNative ? "Menghubungkan…" : "Tidak terhubung"); }
    renderChat();
  }
  function closeChat() { chatOpen = false; $("chatPanel").classList.add("hidden"); }
  function chatCooldownLeft() { return Math.max(0, 15000 - (Date.now() - chatLastSent)); }
  function sendChatText(raw) {
    var text = String(raw || "").trim();
    if (!text) { return "Pesan kosong."; }
    if (/https?:\/\/|www\.|\.(com|net|org|id|io|gg|xyz)\b/i.test(text)) {
      return "Pesan berisi tautan tidak boleh dikirim ke chat global.";
    }
    var left = chatCooldownLeft();
    if (left > 0) { return "Tunggu " + Math.ceil(left / 1000) + " detik sebelum mengirim lagi."; }
    if (!window.ZpNative || !window.ZpNative.sendChat) {
      return "Chat tidak terhubung. Periksa internet lalu coba lagi.";
    }
    var sv = loadSave(); if (!sv) { return "Buat penyintas dulu."; }
    var data = {
      name: String(sv.name || "Penyintas").slice(0, 16),
      level: sv.level || 1,
      faction: (sv.faction && sv.faction.id) || "",
      text: chatCensor(text.slice(0, 200))
    };
    try { window.ZpNative.sendChat(JSON.stringify(data)); } catch (e) { return "Gagal mengirim pesan."; }
    chatLastSent = Date.now();
    return "ok";
  }
  window.__zpChatSend = function (text) { return sendChatText(text); };
  window.__zpChatOpen = function (open) {
    chatOpen = !!open;
    if (chatOpen) { chatUnread = 0; updateChatBadge(); }
    publishOverlayState();
  };
  function sendChatMessage() {
    var input = $("chatInput"); if (!input) { return; }
    var hasil = sendChatText(input.value);
    if (hasil !== "ok") { log(hasil); return; }
    input.value = ""; $("chatCount").textContent = "200";
    var btn = $("chatSend");
    if (btn) {
      btn.disabled = true;
      var iv = setInterval(function () {
        var l = chatCooldownLeft();
        if (l <= 0) { btn.disabled = false; btn.textContent = "Kirim"; clearInterval(iv); }
        else { btn.textContent = Math.ceil(l / 1000) + "s"; }
      }, 250);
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

  /* ===== Misi Cerita (quest ES) ===== */
  var misiTab = "main";
  function questState(s) { if (!s.quests) { s.quests = { selesai: {}, buru: {} }; } return s.quests; }
  function questTerbuka(s, q) { return !q.prereqQuestId || !!questState(s).selesai[q.prereqQuestId]; }
  function questProgres(s, q) {
    return q.objectives.map(function (o) {
      var punya = o.itemId ? (s.inventory[o.itemId] || 0) : ((questState(s).buru[q.id] || {})[o.enemyName] || 0);
      var nama = o.itemId ? (ITEMS[o.itemId] ? ITEMS[o.itemId].name : o.itemId) : o.enemyName;
      return { nama: nama, punya: Math.min(punya, o.target), target: o.target, cukup: punya >= o.target };
    });
  }
  function questSiap(s, q) { return questProgres(s, q).every(function (p) { return p.cukup; }); }
  function hadiahTeks(q) {
    var r = q.rewards, t = [];
    if (r.exp) { t.push(r.exp + " EXP"); }
    if (r.rupiah) { t.push("Rp" + r.rupiah.toLocaleString("id-ID")); }
    if (r.kredit) { t.push(r.kredit + " Kredit"); }
    (r.items || []).forEach(function (it) { t.push((ITEMS[it.itemId] ? ITEMS[it.itemId].name : it.itemId) + " x" + it.qty); });
    return t.join(" · ");
  }
  function dialogMisi(q, fase, lanjut) {
    var d = QUEST_DIALOG[q.id];
    if (!d || !d[fase] || !d[fase].length) { if (lanjut) { lanjut(); } return; }
    var i = 0;
    function tampil() {
      var akhir = i >= d[fase].length - 1;
      var portrait = d.portrait ? d.portrait.replace(/^assets\//, "") : "";
      openModal(q.title, '<div class="misi-dialog' + (portrait ? "" : " no-portrait") + '">' +
        (portrait ? '<div class="misi-portrait-wrap"><img class="misi-portrait" src="' + portrait + '" alt=""></div>' : "") +
        '<div class="misi-dialog-text"><b class="misi-speaker">' + (d.speaker || "Penyintas") + '</b><p>' + d[fase][i] + '</p></div></div>' +
        '<div class="misi-dialog-btns"><button type="button" id="misiDialogClose" class="misi-close">Tutup</button>' +
        '<button type="button" id="misiDialogNext" class="misi-next">' + (akhir ? "Selesai" : "Lanjut") + '</button></div>', "modal-vn");
      var b = $("misiDialogNext");
      if (b) { b.addEventListener("click", function () {
        if (akhir) { $("modal").classList.add("hidden"); if (lanjut) { lanjut(); } }
        else { i++; tampil(); }
      }); }
      var bc = $("misiDialogClose");
      if (bc) { bc.addEventListener("click", function () { $("modal").classList.add("hidden"); }); }
    }
    tampil();
  }
  function klaimQuest(q) {
    var s = loadSave(); if (!s) { return; }
    var st = questState(s);
    if (st.selesai[q.id] || !questTerbuka(s, q) || !questSiap(s, q)) { return; }
    q.objectives.forEach(function (o) {
      if (o.itemId) { s.inventory[o.itemId] -= o.target; if (s.inventory[o.itemId] <= 0) { delete s.inventory[o.itemId]; } }
    });
    var r = q.rewards;
    if (r.rupiah) { s.rupiah = (s.rupiah || 0) + r.rupiah; }
    if (r.kredit) { s.kredit = (s.kredit || 0) + r.kredit; }
    (r.items || []).forEach(function (it) { s.inventory[it.itemId] = (s.inventory[it.itemId] || 0) + it.qty; });
    st.selesai[q.id] = true;
    if (r.exp) { gainXp(s, r.exp); }
    saveGame(s); refreshHud(); renderMisi();
    log("Misi selesai: " + q.title + ". Hadiah " + hadiahTeks(q) + ".");
    dialogMisi(q, "close", null);
  }
  function renderMisi() {
    var s = loadSave(); if (!s) { return; }
    var st = questState(s);
    document.querySelectorAll(".misi-tab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-misi") === misiTab);
    });
    var daftar = QUESTS.filter(function (q) { return q.category === misiTab; });
    var html = "";
    daftar.forEach(function (q) {
      var selesai = !!st.selesai[q.id], terbuka = questTerbuka(s, q), siap = terbuka && !selesai && questSiap(s, q);
      html += '<div class="misi-card' + (selesai ? " done" : "") + (!terbuka ? " locked" : "") + '">';
      html += '<div class="misi-head"><b>' + q.title + '</b><span>' + (selesai ? "Selesai" : (!terbuka ? "Terkunci" : (siap ? "Siap Klaim" : "Berlangsung"))) + '</span></div>';
      html += '<p>' + q.description + '</p>';
      if (terbuka && !selesai) {
        questProgres(s, q).forEach(function (p) {
          html += '<div class="misi-obj' + (p.cukup ? " ok" : "") + '">' + p.nama + ' <b>' + p.punya + '/' + p.target + '</b></div>';
        });
      }
      html += '<div class="misi-reward">Hadiah: ' + hadiahTeks(q) + '</div>';
      if (terbuka && !selesai) {
        html += '<div class="misi-actions"><button type="button" data-dialog="' + q.id + '">Cerita</button>' +
          '<button type="button" data-klaim="' + q.id + '"' + (siap ? "" : " disabled") + '>Klaim Hadiah</button></div>';
      }
      html += '</div>';
    });
    $("misiList").innerHTML = html;
    $("misiList").querySelectorAll("[data-klaim]").forEach(function (b) {
      b.addEventListener("click", function () {
        var q = QUESTS.filter(function (x) { return x.id === b.getAttribute("data-klaim"); })[0];
        if (q) { klaimQuest(q); }
      });
    });
    $("misiList").querySelectorAll("[data-dialog]").forEach(function (b) {
      b.addEventListener("click", function () {
        var q = QUESTS.filter(function (x) { return x.id === b.getAttribute("data-dialog"); })[0];
        if (q) { dialogMisi(q, "open", null); }
      });
    });
  }
  function openMisi() { $("misi").classList.remove("hidden"); renderMisi(); }
  function openModal(title, html, cls) {
    $("modalTitle").textContent = title;
    $("modalBody").innerHTML = html;
    var box = document.querySelector(".modal-box");
    if (box) { box.classList.toggle("modal-vn", cls === "modal-vn"); box.classList.toggle("modal-sub", cls === "sub"); }
    $("modal").classList.remove("hidden");
  }
  function effectText(it, s, id) {
    var e = it.effect, parts = [];
    if (e.hunger) { parts.push("Lapar +" + e.hunger); }
    if (e.thirst) { parts.push("Haus +" + e.thirst); }
    if (e.health) { parts.push("HP +" + e.health); }
    if (e.energy) { parts.push("Energi +" + e.energy); }
    if (e.damage) { parts.push("Kerusakan " + e.damage); }
    if (e.defense) { parts.push("DEF +" + e.defense); }
    if (e.capacity) { parts.push("Kapasitas Tas +" + e.capacity + " kg"); }
    if (id && typeof buffTextForItem === "function") {
      var bt = buffTextForItem(s || loadSave(), id);
      if (bt) { parts.push(bt); }
    }
    return parts.join(", ");
  }
  function openBag(from) {
    var s = loadSave(); if (!s) { return; }
    bagReturn = from || ($("loot").classList.contains("hidden") ? "map" : "loot");
    $("map").classList.add("hidden");
    $("loot").classList.add("hidden");
    $("menu").classList.add("hidden");
    $("camp").classList.add("hidden");
    $("bag").classList.remove("hidden");
    bagPage = 0;
    renderBag();
    refreshHud();
  }

  /* Durabilitas equipment ala ES (angka ES diturunkan 25%): tersimpan
     per itemId di save.durability, tidak sembuh saat dilepas. */
  function maxDur(id) { return (ITEMS[id] && ITEMS[id].dur) || 0; }
  function curDur(s, id) {
    var m = maxDur(id); if (!m) { return 0; }
    if (!s.durability) { s.durability = {}; }
    if (typeof s.durability[id] !== "number") { s.durability[id] = m; }
    return Math.max(0, Math.min(m, s.durability[id]));
  }
  function durHtml(s, id) {
    var m = maxDur(id); if (!m) { return ""; }
    var cur = curDur(s, id), pct = Math.round(cur / m * 100);
    return '<span class="slot-dur">Durabilitas ' + cur + "/" + m + '</span>' +
      '<span class="dur-bar' + (pct < 25 ? " low" : "") + '"><i style="width:' + pct + '%"></i></span>';
  }
  function repairCost(s, id) {
    var missing = maxDur(id) - curDur(s, id);
    if (missing <= 0) { return null; }
    return { missing: missing, rupiah: Math.max(5, missing * 3), scrap: Math.max(1, Math.ceil(missing / 15)) };
  }
  function repairItem(id) {
    var s = loadSave(); if (!s) { return; }
    var cost = repairCost(s, id); if (!cost) { return; }
    if (s.rupiah < cost.rupiah || (s.inventory.scrap_metal || 0) < cost.scrap) {
      log("Perbaikan " + ITEMS[id].name + " butuh Rp" + cost.rupiah + " + Besi Rongsokan x" + cost.scrap + ".");
      return;
    }
    s.rupiah -= cost.rupiah;
    s.inventory.scrap_metal -= cost.scrap;
    if (s.inventory.scrap_metal <= 0) { delete s.inventory.scrap_metal; }
    s.durability[id] = maxDur(id);
    saveGame(s); AudioMan.sfx("click"); refreshHud();
    log(ITEMS[id].name + " diperbaiki, durabilitas penuh.");
    renderBag();
  }
  /* Semua equipment terpasang -1 tiap menyerang (aturan ES);
     habis = patah, lepas otomatis, tidak kembali ke Tas. */
  function reduceDurability(s) {
    var broke = [];
    ["weapon", "weapon2", "head", "chest", "legs", "offhand", "accessory", "backpack"].forEach(function (slot) {
      var id = s.equipment && s.equipment[slot];
      if (!id || !maxDur(id)) { return; }
      s.durability[id] = curDur(s, id) - 1;
      if (s.durability[id] <= 0) {
        broke.push(ITEMS[id].name);
        s.equipment[slot] = null;
        delete s.durability[id];
        if (s.inventory[id]) { s.inventory[id] -= 1; if (s.inventory[id] <= 0) { delete s.inventory[id]; } }
      }
    });
    return broke;
  }
  /* ===== v0.4.2 UI Tas ala Day R =====
     Grid hanya ikon + quantity, panel kanan profil simple,
     klik item membuka detail + aksi di panel kanan. */
  /* v0.4.4 ikon item vs ikon POI: grid/detail Tas, loot, barter,
     kerajinan, slot equip memakai ikon item. Avatar bulat hanya
     marker MC di POI + potret besar panel profil. */
  function bagIconSrc(id) {
    return "images/items/" + ITEMS[id].icon;
  }
  function isEquippedId(s, id) {
    return Object.keys(s.equipment || {}).some(function (slot) { return s.equipment[slot] === id; });
  }
  function renderBag() {
    var s = loadSave(); if (!s) { return; }
    var keys = Object.keys(s.inventory).filter(function (id) { return ITEMS[id] && CATS[bagCat](id); });
    var perPage = 28;
    var pages = Math.max(1, Math.ceil(keys.length / perPage));
    if (bagPage >= pages) { bagPage = pages - 1; }
    if (bagSelected && !s.inventory[bagSelected]) { bagSelected = null; }
    var grid = $("bagGrid");
    grid.innerHTML = "";
    var start = bagPage * perPage;
    for (var i = 0; i < perPage; i++) {
      (function (id) {
        var cell = document.createElement("div");
        if (!id) {
          cell.className = "bag-cell bag-slot-empty";
          cell.setAttribute("aria-hidden", "true");
          grid.appendChild(cell);
          return;
        }
        var it = ITEMS[id];
        var equipped = isEquippedId(s, id);
        cell.className = "bag-cell " + rarityClass(id) + (bagSelected === id ? " selected" : "");
        cell.title = it.name;
        var dur = "";
        if (maxDur(id)) {
          var pct = Math.round(curDur(s, id) / maxDur(id) * 100);
          dur = '<span class="bag-dur' + (pct < 25 ? " low" : "") + '"><i style="width:' + pct + '%"></i></span>';
        }
        cell.innerHTML = '<img class="bag-icon" src="' + bagIconSrc(id) + '" alt="' + it.name + '">' +
          (equipped ? '<span class="bag-equipped" title="Terpasang">E</span>' : "") +
          '<b class="bag-qty">' + s.inventory[id] + "</b>" + dur;
        cell.addEventListener("click", function () {
          bagSelected = id;
          AudioMan.sfx("click");
          renderBag();
        });
        grid.appendChild(cell);
      })(keys[start + i]);
    }
    $("bagPageInfo").textContent = (bagPage + 1) + "/" + pages;
    $("bagPrev").disabled = bagPage <= 0;
    $("bagNext").disabled = bagPage >= pages - 1;
    var btns = document.querySelectorAll(".bag-cats button");
    for (var j = 0; j < btns.length; j++) {
      btns[j].classList.toggle("active", btns[j].getAttribute("data-cat") === bagCat);
    }
    renderBagSide(s);
  }
  function sideSlotHtml(s, slot, label) {
    var id = s.equipment && s.equipment[slot];
    if (slot === "vehicle") {
      var veh = ensureVehicle(s);
      if (!veh) { return '<button type="button" class="side-slot empty" data-slot="vehicle" title="' + label + ' kosong"><span>' + label + "</span></button>"; }
      return '<button type="button" class="side-slot" data-slot="vehicle" title="' + VEHICLE_DEFS[veh.id].name + '"><img src="' + VEHICLE_DEFS[veh.id].img + '" alt="' + VEHICLE_DEFS[veh.id].name + '"></button>';
    }
    if (!id || !ITEMS[id]) {
      return '<button type="button" class="side-slot empty" data-slot="' + slot + '" title="' + label + ' kosong"><span>' + label + "</span></button>";
    }
    return '<button type="button" class="side-slot ' + rarityClass(id) + '" data-slot="' + slot + '" title="' + ITEMS[id].name + '"><img src="' + bagIconSrc(id) + '" alt="' + ITEMS[id].name + '"></button>';
  }
  function renderBagSide(s) {
    s = s || loadSave(); if (!s) { return; }
    var detail = $("bagSideDetail"), prof = $("bagSideProfile");
    if (bagSelected && s.inventory[bagSelected] && ITEMS[bagSelected]) {
      prof.classList.add("hidden");
      detail.classList.remove("hidden");
      renderBagDetail(s, bagSelected);
      return;
    }
    detail.classList.add("hidden");
    prof.classList.remove("hidden");
    $("sideLevelNum").textContent = s.level;
    /* v0.4.4 slot ala Day R: kiri Helm/Baju/Armor, kanan
       Tas/Senjata/Kendaraan, 2 slot kecil Kaki/Aksesori di
       bawah potret. Cadangan keluar panel, fungsi tetap dari
       detail item. */
    $("sideSlotsLeft").innerHTML =
      sideSlotHtml(s, "head", "Helm") + sideSlotHtml(s, "chest", "Baju") +
      sideSlotHtml(s, "offhand", "Armor");
    $("sideSlotsRight").innerHTML =
      sideSlotHtml(s, "backpack", "Tas") + sideSlotHtml(s, "weapon", "Senjata") +
      sideSlotHtml(s, "vehicle", "Kendaraan");
    $("sideSlotsSmall").innerHTML =
      sideSlotHtml(s, "legs", "Kaki") + sideSlotHtml(s, "accessory", "Aksesori");
    document.querySelectorAll(".side-slot").forEach(function (btn) {
      btn.addEventListener("click", function () { showEquipPopup(btn.getAttribute("data-slot")); });
    });
  }
  function itemTypeLabel(it) {
    return { weapon: "Senjata", armor: "Perlengkapan", consumable: "Konsumsi", material: "Komponen" }[it.type] || it.type;
  }
  function renderBagDetail(s, id) {
    var it = ITEMS[id];
    var equipped = isEquippedId(s, id);
    var equipSlot = it.type === "weapon" ? "weapon" : (it.type === "armor" ? it.slot : null);
    var isMain = !!(equipSlot && s.equipment && s.equipment[equipSlot] === id);
    var isCadangan = !!(s.equipment && s.equipment.weapon2 === id);
    var rows = [
      ["Jumlah", "x" + s.inventory[id]],
      ["Berat", fmtKg(itemWeight(id)) + " kg" + (s.inventory[id] > 1 ? " (total " + fmtKg(itemWeight(id) * s.inventory[id]) + " kg)" : "")],
      ["Jenis", itemTypeLabel(it)]
    ];
    var stat = effectText(it, s, id);
    if (stat) { rows.push(["Statistik", stat]); }
    if (it.type === "weapon" && FIREARMS[id]) {
      rows.push(["Amunisi", ITEMS[AMUNISI[id]].name + " x" + (s.inventory[AMUNISI[id]] || 0)]);
    }
    var lvl = upgradeLevel(s, id);
    if (lvl > 0) { rows.push(["Tempa", "+" + lvl]); }
    if (maxDur(id)) { rows.push(["Durabilitas", curDur(s, id) + "/" + maxDur(id)]); }
    if (equipped) { rows.push(["Status", isCadangan && !isMain ? "Cadangan terpasang" : "Terpasang"]); }
    var harga = (typeof hargaJual === "function") ? hargaJual(id) : 0;
    if (harga) { rows.push(["Harga jual", "Rp" + harga.toLocaleString("id-ID") + " / barang"]); }
    var html = '<div class="detail-head"><b>' + itemDisplayName(s, id) + '</b>' +
      '<button type="button" id="detailClose" class="detail-close" title="Kembali ke profil">X</button></div>' +
      '<div class="detail-icon ' + rarityClass(id) + '"><img src="' + bagIconSrc(id) + '" alt="' + it.name + '"></div>' +
      '<div class="detail-rarity">' + rarityHtml(id) + "</div>" +
      '<p class="detail-desc">' + it.desc + "</p>" +
      rows.map(function (r) { return '<div class="detail-row"><span>' + r[0] + "</span><b>" + r[1] + "</b></div>"; }).join("") +
      (maxDur(id) ? '<div class="detail-dur">' + durHtml(s, id) + "</div>" : "") +
      '<div class="detail-actions"></div>';
    var box = $("bagSideDetail");
    box.innerHTML = html;
    $("detailClose").addEventListener("click", function () { bagSelected = null; renderBag(); });
    var actions = box.querySelector(".detail-actions");
    function addBtn(label, fn, disabled) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = label;
      if (disabled) { b.disabled = true; }
      b.addEventListener("click", fn);
      actions.appendChild(b);
      return b;
    }
    if (it.type === "consumable") {
      addBtn("Gunakan", function () { useItem(id); });
    }
    if (equipSlot) {
      addBtn(isMain ? "Lepas" : "Pasang", function () { toggleEquip(id, equipSlot); });
    }
    if (it.type === "weapon") {
      addBtn(isCadangan ? "Lepas Cadangan" : "Jadikan Cadangan", function () { toggleEquip(id, "weapon2"); });
    }
    if (it.type === "weapon" || it.type === "armor") {
      addBtn("Bongkar", function () { bongkarEquipment(id); });
      var rc = repairCost(s, id);
      if (rc) {
        addBtn("Perbaiki Rp" + rc.rupiah + " + Besi x" + rc.scrap, function () { repairItem(id); });
      }
    }
    if (harga) {
      var tidakBisaJual = (equipped && s.inventory[id] <= 1) || lvl > 0;
      addBtn(tidakBisaJual ? "Tidak Bisa Dijual" : "Jual 1 (Rp" + harga.toLocaleString("id-ID") + ")", function () { jualItemTas(id); }, tidakBisaJual);
    }
  }
  function jualItemTas(id) {
    var s = loadSave(); if (!s || !s.inventory[id]) { return; }
    if ((isEquippedId(s, id) && s.inventory[id] <= 1) || upgradeLevel(s, id) > 0) {
      log(ITEMS[id].name + " tidak bisa dijual (terpasang atau sudah ditempa).");
      return;
    }
    var harga = hargaJual(id);
    s.inventory[id] -= 1;
    if (s.inventory[id] <= 0) { delete s.inventory[id]; }
    s.rupiah += harga;
    saveGame(s); AudioMan.sfx("click"); refreshHud();
    log("Menjual 1x " + ITEMS[id].name + " seharga Rp" + harga.toLocaleString("id-ID") + ".");
    renderBag();
  }
  function showEquipPopup(slot) {
    var s = loadSave(); if (!s) { return; }
    var pop = $("equipPopup");
    var labels = { weapon: "Senjata", weapon2: "Senjata Cadangan", head: "Helm", chest: "Baju", legs: "Kaki", offhand: "Armor", accessory: "Aksesori", backpack: "Tas", vehicle: "Kendaraan" };
    var html = "";
    if (slot === "vehicle") {
      var veh = ensureVehicle(s);
      html = veh
        ? "<b>" + VEHICLE_DEFS[veh.id].name + "</b><span>Kondisi " + Math.round(veh.kondisi) + " — parkir di " + poiById(veh.poi).name + "</span>"
        : "<b>Kendaraan</b><span>Kosong. Rakit sepeda di Markas.</span>";
    } else {
      var id = s.equipment && s.equipment[slot];
      if (!id || !ITEMS[id]) {
        html = "<b>" + labels[slot] + "</b><span>Kosong. Pasang dari grid Tas.</span>";
      } else {
        var it = ITEMS[id];
        html = "<b>" + itemDisplayName(s, id) + " " + rarityHtml(id) + "</b>" +
          (effectText(it, s, id) ? "<span>" + effectText(it, s, id) + "</span>" : "") +
          (maxDur(id) ? "<span>Durabilitas " + curDur(s, id) + "/" + maxDur(id) + "</span>" : "") +
          '<div class="equip-pop-actions"></div>';
      }
    }
    pop.innerHTML = '<button type="button" class="detail-close" id="equipPopClose">X</button>' + html;
    pop.classList.remove("hidden");
    $("equipPopClose").addEventListener("click", function () { pop.classList.add("hidden"); });
    var act = pop.querySelector(".equip-pop-actions");
    if (act && slot !== "vehicle") {
      var id2 = s.equipment[slot];
      var rc = repairCost(s, id2);
      if (rc) {
        var rb = document.createElement("button"); rb.type = "button";
        rb.textContent = "Perbaiki Rp" + rc.rupiah + " + Besi x" + rc.scrap;
        rb.addEventListener("click", function () { pop.classList.add("hidden"); repairItem(id2); });
        act.appendChild(rb);
      }
      var lb = document.createElement("button"); lb.type = "button";
      lb.textContent = "Lepas";
      lb.addEventListener("click", function () { pop.classList.add("hidden"); toggleEquip(id2, slot); });
      act.appendChild(lb);
    }
  }
  /* Keahlian & kondisi: dulu di panel Profil terpisah, kini modal
     dari panel samping Tas (v0.4.2). */
  function showSkills() {
    var s = loadSave(); if (!s) { return; }
    ensureSkills(s);
    var html = SKILL_DEFS.map(function (d) {
      var sk = s.skills[d.id];
      var pct = sk.level >= 10 ? 100 : Math.round(sk.xp / skillXpNeed(sk.level) * 100);
      return '<div class="skill-row"><span>' + d.name + '</span><b>Lv ' + sk.level + ' (+' + (sk.level * 5) + '%)</b>' +
        '<div class="skill-bar"><i style="width:' + pct + '%"></i></div></div>';
    }).join("");
    var owned = SUBSKILL_DEFS.filter(function (d) { return s.subskills[d.id] > 0; });
    if (owned.length) {
      html += '<div class="sub-grid">' + owned.map(function (d) {
        var stage = s.subskills[d.id];
        return '<div class="sub-cell tier-' + SUB_TIER[stage - 1].toLowerCase() + '" title="' + d.name + ' — ' + d.desc + '">' +
          '<img src="' + d.img + '" alt="' + d.name + '"><span>' + d.name + '</span><b>' + SUB_TIER[stage - 1] + ' ' + SUB_PCT[stage] + '%</b></div>';
      }).join("") + "</div>";
    } else {
      html += '<p class="skill-kosong">Belum ada sub-skill emblem. Naik level untuk memilih.</p>';
    }
    var kond = kondisiList(s);
    if (kond.length) {
      html += kond.map(function (k) {
        return '<div class="kondisi-row' + (k.debuff ? " debuff" : "") + '"><b>' + k.name + '</b><span>' + k.desc + ' (' + k.sisa + ')</span></div>';
      }).join("");
    }
    html += '<div class="detail-row"><span>Faksi</span><b>' + factionName(s) + '</b></div>' +
      '<div class="detail-row"><span>Lokasi</span><b>' + s.location + '</b></div>' +
      '<div class="detail-row"><span>Penyintas sejak</span><b>' + s.created + "</b></div>";
    if (s.pendingSub > 0) {
      html += '<button type="button" id="btnPilihSub" class="settings-btn">Pilih Sub-Skill (' + s.pendingSub + ")</button>";
    }
    openModal("Keahlian & Kondisi", html);
    var btnSub = $("btnPilihSub");
    if (btnSub) { btnSub.addEventListener("click", function () { $("modal").classList.add("hidden"); maybeShowSubChoice(); }); }
  }
  /* Slot senjata ala ES (p.equipment.weapon): hanya senjata yang
     terpasang yang masuk battle. Ketuk lagi untuk melepas. */
  function toggleEquip(id, slot) {
    var s = loadSave(); if (!s || !s.inventory[id]) { return; }
    if (!s.equipment) { s.equipment = {}; }
    s.equipment[slot] = (s.equipment[slot] === id) ? null : id;
    saveGame(s);
    AudioMan.sfx("click");
    log(s.equipment[slot] ? ITEMS[id].name + " terpasang." : ITEMS[id].name + " dilepas.");
    if (!$("bag").classList.contains("hidden")) { renderBag(); }
    placePlayer();
  }

  /* v0.3.7 bongkar equipment jadi material, kriteria kerajinan:
     ada resep -> setengah bahan resep (min 1); tanpa resep ->
     material wajar dari jenisnya. Hasil Tempa memberi Besi
     tambahan selevel tempanya. Terpasang tidak bisa dibongkar. */
  function bongkarHasil(s, id) {
    var it = ITEMS[id]; if (!it) { return null; }
    var hasil = {};
    if (RESEP[id]) {
      Object.keys(RESEP[id].bahan).forEach(function (m) {
        hasil[m] = Math.max(1, Math.floor(RESEP[id].bahan[m] / 2));
      });
    } else if (EVENT_ITEM_IDS.indexOf(id) >= 0) {
      hasil.scrap_metal = 5; hasil.rope = 1;
    } else if (it.type === "weapon") {
      hasil.scrap_metal = 3; hasil.wood_plank = 1;
    } else if (it.type === "armor") {
      hasil.scrap_metal = 2; hasil.rope = 1;
    } else { return null; }
    var lvl = upgradeLevel(s, id);
    if (lvl > 0) { hasil.scrap_metal = (hasil.scrap_metal || 0) + lvl; }
    return hasil;
  }
  function bongkarText(hasil) {
    return Object.keys(hasil).map(function (m) { return ITEMS[m].name + " x" + hasil[m]; }).join(", ");
  }
  function bongkarEquipment(id) {
    var s = loadSave(); if (!s || !s.inventory[id]) { return; }
    var it = ITEMS[id];
    if (!it || (it.type !== "weapon" && it.type !== "armor")) { return; }
    var terpasang = Object.keys(s.equipment || {}).some(function (slot) { return s.equipment[slot] === id; });
    if (terpasang && s.inventory[id] <= 1) {
      log(it.name + " sedang terpasang. Lepas dulu di Tas sebelum dibongkar.");
      return;
    }
    var hasil = bongkarHasil(s, id); if (!hasil) { return; }
    var lvl = upgradeLevel(s, id);
    var pesan = "Bongkar " + itemDisplayName(s, id) + " jadi " + bongkarText(hasil) + "?" +
      (lvl > 0 ? " Level Tempa +" + lvl + " ikut hilang bila ini satu-satunya." : "") +
      (EVENT_ITEM_IDS.indexOf(id) >= 0 ? " Item event tidak kembali jadi Bola Salju lewat bongkar." : "");
    if (!window.confirm(pesan)) { return; }
    var beratHasil = Object.keys(hasil).reduce(function (a, m) { return a + itemWeight(m) * hasil[m]; }, 0);
    if (bagWeight(s) - itemWeight(id) + beratHasil > bagCapacity(s)) {
      log("Tas penuh untuk hasil bongkaran. Kosongkan Tas dulu.");
      return;
    }
    s.inventory[id] -= 1;
    if (s.inventory[id] <= 0) {
      delete s.inventory[id];
      if (s.upgrades) { delete s.upgrades[id]; }
      if (s.durability) { delete s.durability[id]; }
    }
    Object.keys(hasil).forEach(function (m) { s.inventory[m] = (s.inventory[m] || 0) + hasil[m]; });
    gainSkill(s, "kerajinan", 3);
    saveGame(s); AudioMan.sfx("click"); refreshHud();
    log(it.name + " dibongkar jadi " + bongkarText(hasil) + ".");
    if (!$("bag").classList.contains("hidden")) { renderBag(); }
  }
  function useItem(id) {
    var s = loadSave(); if (!s || !s.inventory[id]) { return; }
    var it = ITEMS[id]; if (!it || it.type !== "consumable") { return; }
    var e = it.effect;
    ensureSkills(s);
    if (e.hunger) { s.hunger = clamp(s.hunger + e.hunger); }
    if (e.thirst) { s.thirst = clamp(s.thirst + e.thirst); }
    if (e.health) {
      var healMult = 1 + (skillBonus(s, "medis") + subPct(s, "perawat_lapangan")) / 100;
      s.hp = clamp(s.hp + Math.round(e.health * healMult));
      if (s.bleeding) { s.bleeding = false; log("Pendarahan berhenti."); }
      gainSkill(s, "medis", 6);
    }
    if (e.energy) { s.energy = clamp(s.energy + e.energy); }
    if (e.hunger || e.thirst || e.energy) { gainSkill(s, "bertahan", 4); }
    if (id === "energy_drink_01") { beriBuff(s, "terjaga"); }
    if (id === "hunter_stew" || id === "field_ration") { beriBuff(s, "kenyang"); }
    if (id === "sturdy_bandage" || id === "herbal_poultice") { beriBuff(s, "pemulihan"); }
    if (id === "venom_antidote") { beriBuff(s, "kebal_racun"); }
    if (id === "cokelat_darah_rusa") { beriBuff(s, "hangat"); }
    if (id === "roti_manusia_jahe") { beriBuff(s, "kenyang"); }
    if (id === "sup_perjamuan_terakhir") { beriBuff(s, "pemulihan"); beriBuff(s, "kenyang"); }
    s.inventory[id] -= 1;
    if (s.inventory[id] <= 0) { delete s.inventory[id]; }
    saveGame(s);
    AudioMan.sfx("heal");
    refreshHud();
    log("Memakai " + it.name + ".");
    if (!$("bag").classList.contains("hidden")) { renderBag(); }
  }
  function showAuth() {
    openModal("Otorisasi",
      "<p>Masukkan kode save 16 karakter untuk memuat dari cloud.</p>" +
      "<input id=\"authCode\" maxlength=\"16\" placeholder=\"XXXX-XXXX-XXXX-XXXX\">" +
      "<p>Cloud save belum aktif di versi ini. Kode hanya tersimpan lokal untuk sekarang.</p>");
    var input = $("authCode");
    if (input) { input.addEventListener("change", function () { try { localStorage.setItem("zona-penyintas-auth-draft", input.value); } catch (e) {} }); }
  }
  function showTravel() { var t = $("travelPanel"); if (t) { t.classList.remove("hidden"); } }
  function hideTravel() { var t = $("travelPanel"); if (t) { t.classList.add("hidden"); } }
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
      updateRideButton(s);
    } else {
      var d = distKm(cur, p);
      var mins = Math.round(d / 4 * 60);
      $("travelTitle").textContent = p.name;
      $("travelDesc").textContent = p.desc;
      $("travelMeta").textContent = d + " km — " + mins + " mnt — Lapar -" + Math.round(d * 4) + " Haus -" + Math.round(d * 5) + " Energi -" + Math.round(d * 6);
      $("btnWalk").disabled = s.energy < 10;
      updateRideButton(s);
      $("btnEnter").disabled = true;
      if (s.energy < 10) { log("Energi terlalu rendah untuk berjalan. Istirahat dulu."); }
    }
    showTravel();
  }
  function goToMenu() {
    if (isWalking) { return; }
    $("map").classList.add("hidden");
    $("loot").classList.add("hidden");
    $("bag").classList.add("hidden");
    $("camp").classList.add("hidden");
    $("menu").classList.remove("hidden");
    refreshContinue();
  }
  /* Beranda di dalam game (v0.2.6): dibuka dari tombol floating. */

  /* ============ CAMP ============ */
  function openCamp() {
    var s = loadSave(); if (!s) { return; }
    $("menu").classList.add("hidden");
    $("loading").classList.add("hidden");
    $("map").classList.add("hidden");
    $("loot").classList.add("hidden");
    $("bag").classList.add("hidden");
    $("camp").classList.remove("hidden");
    renderCamp();
    refreshHud();
  }
  function renderCamp() {
    var s = loadSave(); if (!s) { return; }
    $("valHp3").textContent = s.hp; $("barHp3").style.width = s.hp + "%";
    $("valEnergy3").textContent = s.energy; $("barEnergy3").style.width = s.energy + "%";
    $("valRad3").textContent = s.radiation; $("barRad3").style.width = s.radiation + "%";
    $("campClock").textContent = fmtClock(s);
    /* Simpanan: tas <-> camp, pindah seluruh tumpukan per ketuk. */
    var bagList = $("storeBagList"), campList = $("storeCampList");
    bagList.innerHTML = ""; campList.innerHTML = "";
    var bagIds = Object.keys(s.inventory).filter(function (id) { return ITEMS[id] && s.inventory[id] > 0; });
    if (bagIds.length === 0) { bagList.innerHTML = '<div class="store-empty">Tas kosong.</div>'; }
    bagIds.forEach(function (id) {
      var it = ITEMS[id];
      var row = document.createElement("div");
      row.className = "store-row";
      row.innerHTML = '<img src="images/items/' + it.icon + '" alt="' + it.name + '"><b>' + it.name + ' x' + s.inventory[id] + '</b><button type="button">Simpan</button>';
      row.querySelector("button").addEventListener("click", function () { storeItem(id); });
      bagList.appendChild(row);
    });
    var campIds = Object.keys(s.campStorage).filter(function (id) { return ITEMS[id] && s.campStorage[id] > 0; });
    if (campIds.length === 0) { campList.innerHTML = '<div class="store-empty">Belum ada simpanan.</div>'; }
    campIds.forEach(function (id) {
      var it = ITEMS[id];
      var row = document.createElement("div");
      row.className = "store-row";
      row.innerHTML = '<img src="images/items/' + it.icon + '" alt="' + it.name + '"><b>' + it.name + ' x' + s.campStorage[id] + '</b><button type="button">Ambil</button>';
      row.querySelector("button").addEventListener("click", function () { takeItem(id); });
      campList.appendChild(row);
    });
  }
  function restAtCamp() {
    var s = loadSave(); if (!s) { return; }
    s.hp = 100; s.energy = 100; s.bleeding = false;
    gainSkill(s, "bertahan", 6);
    s.radiation = clamp(s.radiation - 10);
    s.hunger = clamp(s.hunger - 5); s.thirst = clamp(s.thirst - 5);
    addMinutes(s, 120);
    saveGame(s);
    AudioMan.sfx("heal");
    refreshHud();
    renderCamp();
    $("campRestLog").textContent = "Istirahat 2 jam di camp. HP dan energi pulih penuh, radiasi " + s.radiation + ".";
    log("Istirahat di camp 2 jam. HP dan energi pulih penuh.");
  }
  function storeItem(id) {
    var s = loadSave(); if (!s || !s.inventory[id]) { return; }
    if (!s.campStorage[id]) { s.campStorage[id] = 0; }
    s.campStorage[id] += s.inventory[id];
    delete s.inventory[id];
    saveGame(s);
    AudioMan.sfx("coin");
    renderCamp();
  }
  function takeItem(id) {
    var s = loadSave(); if (!s || !s.campStorage[id]) { return; }
    if (!s.inventory[id]) { s.inventory[id] = 0; }
    s.inventory[id] += s.campStorage[id];
    delete s.campStorage[id];
    saveGame(s);
    AudioMan.sfx("coin");
    renderCamp();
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
    $("camp").classList.add("hidden");
    $("map").classList.remove("hidden");
    selectedPoi = null;
    hideTravel();
    $("travelTitle").textContent = "Pilih lokasi di peta";
    $("travelDesc").textContent = "Ketuk salah satu lokasi untuk melihat jarak dan waktu tempuhnya.";
    $("travelMeta").textContent = "";
    $("btnWalk").disabled = true;
    $("btnEnter").disabled = true;
    applyWilayahMap();
    renderRoads();
    renderPois();
    placePlayer();
    updateFloatBadges(); renderMiniChat();
    applyMapView();
    refreshHud();
  }
  /* Zoom peta cubit dua jari + geser satu jari (tanpa tombol).
     Dunia (#mapWorld) membesar; kotak POI + marker karakter ukuran tetap
     lewat counter-scale --invz. */
  var mapView = { z: 1, tx: 0, ty: 0 };
  var suppressMapClick = false;
  function applyMapView() {
    var wrap = $("mapWrap");
    var w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) { return; }
    mapView.z = Math.min(2.5, Math.max(1, mapView.z));
    mapView.tx = Math.min(0, Math.max(w * (1 - mapView.z), mapView.tx));
    mapView.ty = Math.min(0, Math.max(h * (1 - mapView.z), mapView.ty));
    $("mapWorld").style.transform = "translate(" + mapView.tx + "px," + mapView.ty + "px) scale(" + mapView.z + ")";
    wrap.style.setProperty("--invz", String(1 / mapView.z));
  }
  function bindMapTouch() {
    var wrap = $("mapWrap");
    var ts = null;
    wrap.addEventListener("touchstart", function (e) {
      if (e.target.closest && e.target.closest(".float-left, .float-right, .mini-chat, .chat-panel, .travel-popup, .radiasi-popup, #playerCard")) { ts = null; return; }
      if (e.touches.length === 2) {
        var a = e.touches[0], b = e.touches[1];
        ts = { mode: "pinch", dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: mapView.z,
               cx: (a.clientX + b.clientX) / 2, cy: (a.clientY + b.clientY) / 2, tx: mapView.tx, ty: mapView.ty, moved: true };
      } else if (e.touches.length === 1) {
        ts = { mode: "pan", x: e.touches[0].clientX, y: e.touches[0].clientY, tx: mapView.tx, ty: mapView.ty, moved: false };
      }
    }, { passive: true });
    wrap.addEventListener("touchmove", function (e) {
      if (!ts) { return; }
      var rect = wrap.getBoundingClientRect();
      if (ts.mode === "pinch" && e.touches.length === 2) {
        var a = e.touches[0], b = e.touches[1];
        var dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        var nz = Math.min(2.5, Math.max(1, ts.z * dist / ts.dist));
        var px = ts.cx - rect.left, py = ts.cy - rect.top;
        var wx = (px - ts.tx) / ts.z, wy = (py - ts.ty) / ts.z;
        mapView.z = nz;
        mapView.tx = px - wx * nz;
        mapView.ty = py - wy * nz;
        applyMapView();
        e.preventDefault();
      } else if (ts.mode === "pan" && e.touches.length === 1 && mapView.z > 1) {
        var dx = e.touches[0].clientX - ts.x, dy = e.touches[0].clientY - ts.y;
        if (Math.abs(dx) + Math.abs(dy) > 6) { ts.moved = true; }
        mapView.tx = ts.tx + dx;
        mapView.ty = ts.ty + dy;
        applyMapView();
        if (ts.moved) { e.preventDefault(); }
      }
    }, { passive: false });
    function endTouch(e) {
      if (ts && ts.moved) {
        suppressMapClick = true;
        setTimeout(function () { suppressMapClick = false; }, 350);
      }
      if (e.touches.length === 0) { ts = null; }
      else if (e.touches.length === 1) {
        ts = { mode: "pan", x: e.touches[0].clientX, y: e.touches[0].clientY, tx: mapView.tx, ty: mapView.ty, moved: true };
      }
    }
    wrap.addEventListener("touchend", endTouch);
    wrap.addEventListener("touchcancel", endTouch);
    wrap.addEventListener("click", function (e) {
      if (suppressMapClick) { e.stopPropagation(); e.preventDefault(); return; }
      if (!e.target.closest(".poi, .float-left, .float-right, .travel-popup, .chat-panel, .mini-chat, .radiasi-popup, #playerCard, .presence-marker, .float-stats, .float-money")) { hideTravel(); }
    }, true);
  }
  /* v0.3.6 loot pending: hasil Cari tersimpan di save (s.pendingLoot +
     s.pendingLootPoi), bukan variabel sesi. Tas penuh / keluar layar /
     encounter tidak lagi menghilangkan loot; Ambil Semua membaca save
     dan mengosongkan pending dalam saveGame yang sama (anti dobel). */
  function pendingLootHere(s) {
    return !!(s && s.pendingLoot && s.pendingLoot.length > 0 && s.pendingLootPoi === s.poi);
  }
  function pendingLootElsewhere(s) {
    return !!(s && s.pendingLoot && s.pendingLoot.length > 0 && s.pendingLootPoi !== s.poi);
  }
  function showPendingLoot(s) {
    renderLootGrid(s.pendingLoot);
    $("btnTakeAll").disabled = false;
    $("btnSearch").disabled = true;
    $("btnHunt").disabled = false;
  }
  function openLoot() {
    var s = loadSave(); if (!s) { return; }
    var p = poiById(s.poi);
    $("map").classList.add("hidden");
    $("bag").classList.add("hidden");
    $("camp").classList.add("hidden");
    $("loot").classList.remove("hidden");
    $("lootTitle").textContent = p.name;
    $("lootTitleSide").textContent = p.name;
    $("lootDesc").textContent = p.desc;
    renderPossibleLoot();
    lootFuelGain = 0;
    setSearchingFx(false);
    if (pendingLootHere(s)) {
      /* Loot sebelumnya di POI ini tidak direset: tampilkan lagi. */
      showPendingLoot(s);
      $("lootLog").textContent = "Loot sebelumnya di lokasi ini belum diambil. Tekan Ambil Semua dulu sebelum mencari lagi. Berburu tetap boleh.";
    } else if (pendingLootElsewhere(s)) {
      $("lootGrid").innerHTML = '<div class="loot-cell empty">Belum ada hasil. Pilih aksi di atas.</div>';
      $("btnTakeAll").disabled = true;
      $("btnSearch").disabled = true;
      $("btnHunt").disabled = false;
      $("lootLog").textContent = "Masih ada loot belum diambil di " + poiById(s.pendingLootPoi).name + ". Kembali ke sana dan tekan Ambil Semua dulu; Cari diblokir sampai loot itu diambil. Berburu tetap boleh.";
    } else {
      $("lootGrid").innerHTML = '<div class="loot-cell empty">Belum ada hasil. Pilih aksi di atas.</div>';
      $("btnTakeAll").disabled = true;
      $("btnSearch").disabled = false;
      $("btnHunt").disabled = false;
      $("lootLog").textContent = "Pilih Cari untuk mencari barang, atau Berburu untuk melawan musuh.";
    }
    refreshHud();
  }
  var PROLOG_TEKS = [
    "Bandung tidak runtuh dalam semalam. Ia runtuh perlahan — sirene yang berhenti, lampu yang padam satu per satu, lalu hujan abu yang tidak pernah benar-benar berhenti.",
    "Pemerintah menyebutnya Zona Merah. Kami yang tertinggal menyebutnya rumah. Radiasi merayap dari reruntuhan, dan yang selamat belajar satu aturan: jangan percaya keheningan.",
    "Kau terbangun di Alun-Alun, di antara tenda pengungsian yang sudah kosong. Jaket lusuh, ransel usang, dan perut yang menuntut diisi. Tidak ada yang datang menyelamatkan.",
    "Di luar sana masih ada makanan, besi, dan obat — juga serigala, bandit, dan malam yang jauh lebih kejam dari siang. Setiap langkah menguras lapar, haus, dan tenaga.",
    "Bertahanlah. Rakit senjatamu, tempa perlengkapanmu, dan jangan mati di zona ini."
  ];
  var prologStep = 0, prologTimer = null;
  function openProlog() {
    prologStep = 0;
    var dots = $("prologDots"); dots.innerHTML = "";
    POIS.forEach(function (p, i) {
      var d = document.createElement("div");
      d.className = "prolog-dot" + (p.id === "alun" ? " prolog-dot-home" : "");
      d.style.left = p.x + "%"; d.style.top = p.y + "%";
      d.style.animationDelay = (i * 0.45) + "s";
      d.innerHTML = '<span class="prolog-ring"></span><span class="prolog-pin"></span><span class="prolog-label" style="animation-delay:' + (i * 0.45 + 0.15) + 's">' + p.name + "</span>";
      dots.appendChild(d);
    });
    $("prologName").classList.add("hidden");
    $("prologNameInput").value = "";
    $("prologNext").textContent = "Lanjut";
    $("prologSkip").classList.remove("hidden");
    $("prologText").textContent = PROLOG_TEKS[0];
    $("prolog").classList.remove("hidden");
    clearInterval(prologTimer);
    prologTimer = setInterval(function () { prologAdvance(false); }, 4200);
  }
  function prologAdvance(manual) {
    if (prologStep < PROLOG_TEKS.length - 1) {
      prologStep += 1;
      var t = $("prologText");
      t.classList.remove("prolog-fade"); void t.offsetWidth; t.classList.add("prolog-fade");
      t.textContent = PROLOG_TEKS[prologStep];
      if (prologStep === PROLOG_TEKS.length - 1) {
        $("prologName").classList.remove("hidden");
        $("prologNext").textContent = "Mulai Bertahan";
        $("prologSkip").classList.add("hidden");
        clearInterval(prologTimer);
        setTimeout(function () { $("prologNameInput").focus(); }, 350);
      }
    } else if (manual) {
      finishProlog();
    }
  }
  function finishProlog() {
    clearInterval(prologTimer);
    var nama = $("prologNameInput").value.trim().slice(0, 16) || "Penyintas";
    var save = defaultSave();
    save.name = nama;
    saveGame(save);
    refreshContinue();
    $("prolog").classList.add("hidden");
    log("Selamat datang di Bandung, " + nama + ". Kamu berada di Alun-Alun Bandung.");
    openMap();
    startTutorial();
  }

  /* Tutorial 1x setelah prolog: sorotan berdenyut + pemain mengikuti klik. */
  var tutStep = -1, tutClickEl = null, tutClickFn = null;
  var TUT = [
    { zone: [0.005, 0.01, 0.46, 0.13], judul: "Kondisimu", teks: "Di atas kiri ada level, HP, lapar, haus, dan energi. Jaga jangan sampai nol: makan, minum, dan istirahat. Di kanan ada Rupiah, kredit, bensin, dan jam. Malam hari lebih berbahaya dan badan lebih cepat lelah." },
    { sel: "#poiLayer .poi", judul: "Peta Bandung", teks: "Ini peta Bandung. Ketuk titik lokasi untuk melihat jaraknya, lalu Jalan Kaki untuk berangkat. Jalan menguras lapar, haus, dan energi. Cubit dua jari untuk memperbesar peta. Ayo ketuk satu lokasi.", klik: true },
    { zone: [0.18, 0.66, 0.64, 0.22], judul: "Masuk Lokasi", teks: "Setelah sampai, ketuk Masuk Lokasi. Di dalam ada tombol Cari untuk menggeledah barang dan Berburu untuk melawan musuh. Hati-hati, selesai Cari pun bisa disergap musuh." },
    { zone: [0.17, 0.885, 0.16, 0.11], aksi: "nav:bag", judul: "Tas", teks: "Semua barangmu ada di Tas. Ketuk tombol Tas di navigasi bawah untuk membukanya.", klik: true },
    { sel: "#bag .bag-grid", judul: "Isi Tas", teks: "Grid Tas hanya ikon dan jumlahnya. Ketuk ikon item untuk melihat deskripsi dan aksinya di panel kanan: gunakan, pasang, bongkar, atau jual. Senjata yang terpasang itulah yang dipakai bertarung." },
    { sel: "#bag .char-panel", judul: "Profil di Tas", teks: "Panel kanan Tas adalah profilmu: potret, slot perlengkapan terpasang, level, dan pengalaman. Ketuk slot equip untuk spesifikasi singkatnya." },
    { sel: "#bag .char-panel", judul: "Perlengkapan", teks: "DEF zirah adalah perisai: serangan musuh menghabiskan DEF dulu, baru HP berkurang. Equipment yang durabilitasnya habis akan patah, perbaiki dari detail item di panel kanan sebelum terlambat." },
    { sel: '#bag [data-nav="camp"]', judul: "Markas", teks: "Ketuk Markas, tempat amanmu untuk beristirahat dan mengurus perlengkapan.", klik: true },
    { sel: "#camp .camp-left", judul: "Fasilitas Markas", teks: "Di Markas ada Istirahat untuk memulihkan energi, Simpanan, Tempa untuk memperkuat perlengkapan sampai +10, Kerajinan untuk merakit senjata api dan amunisi, Toko untuk jual beli pakai Rupiah, dan Mall untuk senjata pabrikan pakai kredit." },
    { sel: '#camp [data-nav="map"]', judul: "Kembali ke Peta", teks: "Ketuk Peta untuk kembali menjelajah Bandung.", klik: true },
    { zone: [0.005, 0.52, 0.085, 0.13], aksi: "misi", judul: "Misi Cerita", teks: "Tombol Misi berisi cerita dan tugasmu. Selesaikan untuk dapat EXP, Rupiah, dan hadiah. Ketuk untuk melihatnya.", klik: true, setelah: function () { var m = $("misi"); if (m) { m.classList.add("hidden"); } } },
    { zone: [0.005, 0.13, 0.085, 0.72], judul: "Tombol Pinggir Peta", teks: "Semua menu ada di tombol kecil pinggir kiri: Pas Zona, Faksi, Isi Kredit, Hadiah harian, Misi, dan Istirahat. Tombol Promo di kanan berisi Zirah Radiasi dan Event. Di kiri bawah ada chat global mini, ketuk untuk membuka panel chat dan ngobrol dengan penyintas lain yang online." },
    { sel: null, judul: "Bertarung", teks: "Saat bertemu musuh, kamu bertarung di petak 7x7. Tiap giliran punya 10 AP: Pindah 1 AP per petak, menyerang memakai kartu senjata, Pakai Item untuk obat. Senjata api butuh amunisi hasil Kerajinan. Tiap kamu menyerang, durabilitas semua equipment terpasang berkurang 1. Akhiri Putaran bila AP habis, Kabur bila kalah kuat. Menang dapat EXP, Rupiah, dan barang." },
    { zone: [0.835, 0.885, 0.16, 0.11], aksi: "nav:menu", judul: "Menu dan Simpan Online", teks: "Terakhir, ketuk Menu untuk Pengaturan. Di sana ada Simpan Online dan kode save-mu. Catat kode itu dan jangan dibagikan ke siapa pun, karena siapa pun yang tahu bisa memuat save-mu.", klik: true },
    { sel: "#settings .settings-box", judul: "Selamat Bertahan", teks: "Tutorial selesai. Mulai dari Misi pertama, kumpulkan bahan, dan jangan mati di zona ini. Tutorial bisa diputar ulang dari Pengaturan." }
  ];
  function tutNativeAction(name) {
    var tut = $("tutorial");
    if (!tut || tut.classList.contains("hidden")) { return; }
    var st = TUT[tutStep];
    if (st && st.klik && st.aksi === name) {
      setTimeout(function () {
        if (st.setelah) { st.setelah(); }
        tutStep += 1; tutShow();
      }, 350);
    }
  }
  function tutCleanupClick() {
    if (tutClickEl && tutClickFn) { tutClickEl.removeEventListener("click", tutClickFn); }
    tutClickEl = null; tutClickFn = null;
  }
  function startTutorial() {
    tutStep = 0;
    $("tutorial").classList.remove("hidden");
    tutShow();
  }
  function endTutorial() {
    tutCleanupClick();
    $("tutorial").classList.add("hidden");
    var s = loadSave();
    if (s && !s.tutorial) { s.tutorial = true; saveGame(s); }
    tutStep = -1;
  }
  function tutShow() {
    tutCleanupClick();
    if (tutStep < 0 || tutStep >= TUT.length) { endTutorial(); return; }
    var st = TUT[tutStep];
    if (st.judul === "Masuk Lokasi") { var sv0 = loadSave(); if (sv0) { selectPoi(poiById(sv0.poi)); } }
    $("tutJudul").textContent = st.judul;
    $("tutTeks").textContent = st.teks;
    $("tutLangkah").textContent = "Langkah " + (tutStep + 1) + " dari " + TUT.length;
    $("tutNext").textContent = st.klik ? "Ketuk yang menyala" : (tutStep === TUT.length - 1 ? "Selesai" : "Lanjut");
    $("tutNext").disabled = !!st.klik;
    var ring = $("tutRing"), card = $("tutCard");
    var el = st.sel ? document.querySelector(st.sel) : null;
    if (st.zone) {
      el = document.body;
      var r = { left: st.zone[0] * window.innerWidth, top: st.zone[1] * window.innerHeight, width: st.zone[2] * window.innerWidth, height: st.zone[3] * window.innerHeight };
    }
    if (el) {
      var r = st.zone ? r : el.getBoundingClientRect();
      ring.style.display = "block";
      ring.style.left = (r.left - 6) + "px"; ring.style.top = (r.top - 6) + "px";
      ring.style.width = (r.width + 12) + "px"; ring.style.height = (r.height + 12) + "px";
      card.style.left = "50%";
      card.style.top = r.top > window.innerHeight * 0.55 ? "8%" : "auto";
      card.style.bottom = r.top > window.innerHeight * 0.55 ? "auto" : "12%";
      if (st.klik && !st.aksi) {
        tutClickEl = el;
        tutClickFn = function () {
          setTimeout(function () {
            if (st.setelah) { st.setelah(); }
            tutStep += 1; tutShow();
          }, 350);
        };
        el.addEventListener("click", tutClickFn);
      }
    } else {
      ring.style.display = "none";
      card.style.left = "50%"; card.style.top = "50%"; card.style.bottom = "auto";
    }
  }
  function newGame() { openProlog(); }
  function updateRideButton(s) {
    var btn = $("btnRide"), camp = $("btnTarptent");
    if (!btn) { return; }
    var v = s ? ensureVehicle(s) : null;
    var here = v && v.poi === s.poi;
    btn.classList.toggle("hidden", !here);
    if (here) {
      btn.textContent = "Berkendara (" + VEHICLE_DEFS[v.id].speed + " km/jam)";
      btn.disabled = !selectedPoi || selectedPoi.id === s.poi || v.kondisi <= 0;
    }
    if (camp) { camp.classList.toggle("hidden", !(here && v.id === "sepeda_modif")); }
  }
  function walkTo() { travelTo(false); }
  function rideTo() { travelTo(true); }
  function travelTo(berkendara) {
    if (isWalking || !selectedPoi) { return; }
    var s = loadSave(); if (!s) { return; }
    var from = poiById(s.poi), to = selectedPoi;
    if (to.id === s.poi) { return; }
    var veh = berkendara ? ensureVehicle(s) : null;
    if (berkendara && (!veh || veh.poi !== s.poi)) { log("Kendaraan tidak ada di lokasi ini."); return; }
    if (berkendara && veh.kondisi <= 0) { log("Kendaraan rusak total. Perbaiki di Markas dulu."); return; }
    if (!berkendara && s.energy < 10) { log("Energi terlalu rendah untuk berjalan. Istirahat dulu."); return; }
    var d = distKm(from, to);
    var nm = nightMult(s);
    var vDef = veh ? VEHICLE_DEFS[veh.id] : null;
    ensureSkills(s);
    var hemat = Math.min(80, skillBonus(s, "bertahan")) / 100;
    var laparMult = (1 - hemat) * (1 - subPct(s, "perut_besi") / 100) * (buffAktif(s, "kenyang") ? 0.5 : 1);
    var energiMult = (1 - hemat) * (1 - subPct(s, "langkah_ringan") / 100) * (buffAktif(s, "terjaga") ? 0.5 : 1) * (buffAktif(s, "hangat") ? 0.7 : 1) * (buffAktif(s, "lelah") ? 1.5 : 1);
    var totalHunger = Math.round(d * (vDef ? vDef.lapar : 4) * nm * laparMult);
    var totalThirst = Math.round(d * (vDef ? vDef.haus : 5) * nm * (1 - hemat));
    var totalEnergy = Math.round(d * (vDef ? vDef.energi : 6) * nm * energiMult);
    var duration = Math.max(1200, d * (berkendara ? 700 : 2000));
    var start = Date.now();
    isWalking = true;
    hideTravel();
    $("btnWalk").disabled = true; $("btnEnter").disabled = true;
    $("walkOverlay").classList.remove("hidden");
    log((berkendara ? "Berkendara " + vDef.name + " ke " : "Berjalan ke ") + to.name + " — " + d + " km." + (isNight(s) ? " Malam hari: konsumsi 1,5x, encounter lebih sering." : ""));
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
        if (s.radiation >= 90) { s.hp = Math.max(1, s.hp - 1); }
        var mogok = false;
        if (veh) {
          veh.kondisi = Math.max(0, veh.kondisi - d * vDef.aus);
          if (veh.kondisi < 30 && Math.random() * 100 < (30 - veh.kondisi)) {
            mogok = true; veh.kondisi = 0;
          }
          veh.poi = to.id;
        }
        addMinutes(s, Math.round(d / (vDef ? vDef.speed : 4) * 60) + (mogok ? 30 : 0));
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
        showTravel();
        log("Tiba di " + to.name + ". Lapar " + s.hunger + ", Haus " + s.thirst + ", Energi " + s.energy + "." + (mogok ? " Kendaraan mogok di jalan, kondisi 0, perbaiki di Markas." : "") + (s.radiation >= 90 ? " Radiasi merah menggerogoti tubuhmu, HP -1." : ""));
        if (Math.random() < encounterChance(s) * (vDef ? vDef.encounter : 1)) {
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
    gainSkill(s, "bertahan", 3);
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
    ensureSkills(s);
    var n = 3;
    for (var i = 0; i < n; i++) { add(pickWeighted(table), 1 + Math.floor(Math.random() * 2)); }
    if (Math.random() * 100 < skillBonus(s, "mencari") + subPct(s, "mata_elang")) {
      add(pickWeighted(table), 1);
    }
    if (Math.random() * 100 < subPct(s, "pembongkar")) {
      add(["scrap_metal", "wood_plank", "rope", "stone"][Math.floor(Math.random() * 4)], 1);
    }
    if ((p.id === "stasiun" || p.id === "pasar" || p.id === "jk_stasiun" || p.id === "jk_pelabuhan") && Math.random() < 0.4) {
      lootFuelGain = 1 + Math.floor(Math.random() * 2);
    }
    if (p.id === "spbu" && Math.random() < 0.6) {
      lootFuelGain = 2 + Math.floor(Math.random() * 2);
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
  function setSearchingFx(on) {
    var panel = document.querySelector("#loot .loot-left");
    if (panel) { panel.classList.toggle("searching", !!on); }
  }
  function startLoot(action) {
    var s = loadSave(); if (!s) { return; }
    if (lootTimer) { return; }
    if (s.pendingLoot && s.pendingLoot.length > 0) {
      $("lootLog").textContent = pendingLootHere(s)
        ? "Cari diblokir: loot sebelumnya di lokasi ini belum diambil. Tekan Ambil Semua dulu. Berburu tetap boleh."
        : "Cari diblokir: masih ada loot belum diambil di " + poiById(s.pendingLootPoi).name + ". Kembali ke sana dan tekan Ambil Semua dulu. Berburu tetap boleh.";
      return;
    }
    if (s.energy < 5) { $("lootLog").textContent = "Energi terlalu rendah. Kembali ke peta dan istirahat dulu."; return; }
    lootFuelGain = 0;
    $("btnTakeAll").disabled = true;
    $("lootGrid").innerHTML = "";
    setLootButtons(true);
    setSearchingFx(true);
    $("timerWrap").classList.remove("hidden");
    var remain = 6;
    $("timerNum").textContent = remain;
    $("timerFill").style.width = "100%";
    $("lootLog").innerHTML = 'Mencari barang<span class="loot-dots"><i>.</i><i>.</i><i>.</i></span> jangan berhenti sebelum timer habis.';
    lootTimer = setInterval(function () {
      remain -= 1;
      $("timerNum").textContent = Math.max(0, remain);
      $("timerFill").style.width = Math.max(0, remain / 6 * 100) + "%";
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
    setSearchingFx(false);
    setLootButtons(false);
    $("lootLog").textContent = "Pencarian dibatalkan. Tidak ada barang, tidak ada biaya.";
  }
  function finishLoot(action) {
    var s = loadSave(); if (!s) { return; }
    var p = poiById(s.poi);
    $("timerWrap").classList.add("hidden");
    setSearchingFx(false);
    setLootButtons(false);
    var radGain = 3;
    radGain += p.rad || 0;
    if (buffAktif(s, "kebal_racun")) { radGain = Math.ceil(radGain / 2); }
    gainSkill(s, "mencari", 8);
    var lootEnergyCost = Math.round(5 * nightMult(s));
    s.energy = clamp(s.energy - lootEnergyCost);
    s.radiation = clamp(s.radiation + radGain);
    if (s.radiation >= 50) { s.hp = clamp(s.hp - 5); }
    var hasilLoot = rollLoot(action);
    s.pendingLoot = hasilLoot;
    s.pendingLootPoi = hasilLoot.length > 0 ? s.poi : null;
    if (lootFuelGain > 0) { s.fuel = Math.round((s.fuel + lootFuelGain) * 10) / 10; }
    var lootSnow = (typeof gainSnowballs === "function") ? gainSnowballs(s, 0.7, 1, 3) : 0;
    addMinutes(s, 15);
    gainXp(s, 10);
    saveGame(s);
    renderLootGrid(hasilLoot);
    $("btnTakeAll").disabled = hasilLoot.length === 0;
    if (hasilLoot.length > 0) { $("btnSearch").disabled = true; }
    var msg = "Selesai mencari di " + p.name + ". Radiasi +" + radGain + ", energi -" + lootEnergyCost + "." + (isNight(s) ? " Malam: encounter lebih sering." : "");
    if (lootFuelGain > 0) { msg += " Bensin +" + lootFuelGain + " L."; }
    if (lootSnow > 0) { msg += " Bola Salju +" + lootSnow + " (Event Gacha)."; }
    if (s.radiation >= 50) { msg += " Radiasi tinggi, HP -5."; }
    $("lootLog").textContent = msg;
    AudioMan.sfx("coin");
    refreshHud();
    if (Math.random() < encounterChance(s)) {
      setTimeout(function () { openCombat("loot"); }, 600);
    }
  }
  function renderLootGrid(list) {
    var pendingLoot = list || [];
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
      cell.className = "loot-cell " + rarityClass(pendingLoot[i].id);
      cell.innerHTML = '<img src="images/items/' + it.icon + '" alt="' + it.name + '"><b>' + it.name + '</b>' + rarityHtml(pendingLoot[i].id) + '<span>x' + pendingLoot[i].qty + " — " + (effectText(it) || it.type) + "</span><p>" + it.desc + "</p>";
      grid.appendChild(cell);
    }
  }
  function takeAll() {
    /* Baca dari save (bukan variabel sesi): klik Ambil lagi setelah
       sukses membaca pending kosong, jadi tidak bisa menggandakan. */
    var s = loadSave(); if (!s || !s.pendingLoot || s.pendingLoot.length === 0) { return; }
    if (!pendingLootHere(s)) {
      $("lootLog").textContent = "Loot itu tersimpan di " + poiById(s.pendingLootPoi).name + ". Kembali ke sana untuk mengambilnya.";
      return;
    }
    var list = s.pendingLoot;
    var tambahKg = list.reduce(function (a, l) { return a + itemWeight(l.id) * l.qty; }, 0);
    if (bagWeight(s) + tambahKg > bagCapacity(s)) {
      $("lootLog").textContent = "Tas penuh: " + fmtKg(bagWeight(s)) + "/" + bagCapacity(s) + " kg. Loot tersimpan di lokasi ini sampai diambil — kosongkan tas (jual, simpan di Markas, atau pakai kendaraan berkapasitas besar), lalu kembali dan tekan Ambil Semua.";
      return;
    }
    for (var i = 0; i < list.length; i++) {
      var id = list[i].id;
      if (!s.inventory[id]) { s.inventory[id] = 0; }
      s.inventory[id] += list[i].qty;
    }
    s.pendingLoot = [];
    s.pendingLootPoi = null;
    saveGame(s);
    $("btnTakeAll").disabled = true;
    $("btnSearch").disabled = false;
    $("lootGrid").innerHTML = '<div class="loot-cell empty">Semua barang masuk tas.</div>';
    $("lootLog").textContent = "Semua barang masuk tas. Buka Tas untuk memakai barang.";
    refreshHud();
  }
  /* ---- Combat ala ES battle (battle-engine.js): AP 10, BFS 1 AP/petak, senjata, critical, meleset, terrain ---- */
  var COMBAT_COLS = 7, COMBAT_ROWS = 7, MAX_AP = 10;
  var ENEMIES = [
    { name: "Gagak Bandung", hp: 52, dmgMin: 5, dmgMax: 9, xp: 20, img: null, letter: "G", desc: "Gagak hitam besar yang mengintai dari atap reruntuhan. Paruhnya tajam, matanya merah." },
    { name: "Serigala Cikapundung", hp: 100, dmgMin: 8, dmgMax: 12, xp: 30, img: "images/enemies-serigala.webp", letter: "S", desc: "Serigala kurus dari bantaran sungai. Gerakannya cepat dan gigitannya dalam." },
    { name: "Tawon Besi", hp: 50, dmgMin: 10, dmgMax: 14, xp: 25, img: null, letter: "T", desc: "Tawon raksasa bersayap logam. Sengatannya keras, badannya rapuh." },
    /* Musuh tambahan dari ES (nama + gambar asli ES, stat ala ZP).
       Gambar boss ES (Behemoth, Tiran, Raja Pasar Gelap, dst.) sudah
       ikut tersalin ke images/enemies/ untuk fase berikutnya. */
    { name: "Anjing Liar", hp: 45, dmgMin: 6, dmgMax: 10, xp: 22, img: "images/enemies/anjing_liar.webp", letter: "A", desc: "Anjing liar yang menggeram di antara puing. Gigitannya cepat." },
    { name: "Babi Hutan", hp: 68, dmgMin: 7, dmgMax: 11, xp: 28, img: "images/enemies/babi_hutan.webp", letter: "B", desc: "Babi hutan besar dari lereng Lembang. Serudukannya berat." },
    { name: "Ular Berbisa", hp: 56, dmgMin: 9, dmgMax: 13, xp: 26, img: "images/enemies/ular.webp", letter: "U", desc: "Ular berbisa yang melingkar di semak. Patukannya beracun." },
    { name: "Preman Pasar", hp: 138, dmgMin: 8, dmgMax: 13, xp: 32, img: "images/enemies/preman_pasar.webp", letter: "P", desc: "Preman pasar gelap yang memalak penyintas. Tinjunya keras." },
    { name: "Bandit Jakarta", hp: 150, dmgMin: 10, dmgMax: 15, xp: 35, img: "images/enemies/bandit_jakarta.webp", letter: "J", desc: "Bandit bersenjata dari jalanan Jakarta. Gerakannya licik." },
    { name: "Pemburu Suku", hp: 120, dmgMin: 9, dmgMax: 14, xp: 30, img: "images/enemies/pemburu_suku.webp", letter: "S", desc: "Pemburu suku rimba yang mengintai dari bayangan." },
    { name: "Beruang", isBoss: true, hp: 240, dmgMin: 12, dmgMax: 18, xp: 45, img: "images/enemies/beruang.webp", letter: "N", desc: "Beruang besar dari hutan. Cakarnya bisa merobek baja." },
    { name: "Macan Kumbang", isBoss: true, hp: 195, dmgMin: 11, dmgMax: 16, xp: 40, img: "images/enemies/macan_kumbang.webp", letter: "M", desc: "Macan kumbang yang bergerak tanpa suara. Serangannya mematikan." },
    { name: "Eksekutor Reruntuhan", hp: 170, dmgMin: 12, dmgMax: 17, xp: 42, img: "images/enemies/eksekutor_reruntuhan.webp", letter: "E", desc: "Algojo reruntuhan Jakarta. Ia tidak bernegosiasi, ia mengeksekusi." },
    { name: "Tiran Jakarta", isBoss: true, hp: 320, dmgMin: 14, dmgMax: 20, xp: 80, img: "images/enemies/tiran_jakarta.webp", letter: "T", desc: "Penguasa Markas Bandit Jakarta. Semua jalan gelap di kota ini membayar upeti padanya." }
  ];
  /* v0.4.5 musuh per wilayah: Jakarta lebih kuat, boss Tiran hanya
     di Markas Bandit, boss Bandung jarang di mana pun di Bandung. */
  function pickEnemy() {
    var s = loadSave();
    var wilayah = wilayahSave(s);
    var pool;
    if (wilayah === "jakarta") {
      pool = [["Anjing Liar", 18], ["Preman Pasar", 20], ["Bandit Jakarta", 26], ["Pemburu Suku", 12], ["Ular Berbisa", 10], ["Eksekutor Reruntuhan", 14]];
      if (s && s.poi === "jk_markas") { pool.push(["Tiran Jakarta", 30]); }
      else { pool.push(["Macan Kumbang", 3]); }
    } else {
      pool = [["Gagak Bandung", 20], ["Serigala Cikapundung", 18], ["Tawon Besi", 16], ["Anjing Liar", 16], ["Babi Hutan", 12], ["Ular Berbisa", 12], ["Preman Pasar", 10], ["Pemburu Suku", 8], ["Beruang", 3], ["Macan Kumbang", 3]];
    }
    var total = 0, i;
    for (i = 0; i < pool.length; i++) { total += pool[i][1]; }
    var r = Math.random() * total, nama = pool[0][0];
    for (i = 0; i < pool.length; i++) { r -= pool[i][1]; if (r <= 0) { nama = pool[i][0]; break; } }
    for (i = 0; i < ENEMIES.length; i++) { if (ENEMIES[i].name === nama) { return ENEMIES[i]; } }
    return ENEMIES[0];
  }
  /* Senjata api ES belum bisa dipakai di battle (butuh sistem amunisi);
     senjatanya tetap tersimpan di tas sebagai koleksi. */
  var FIREARMS = { homemade_pistol: 1, homemade_shotgun: 1, homemade_rifle: 1, homemade_sniper: 1, factory_pistol: 1, factory_shotgun: 1, factory_rifle: 1, factory_sniper: 1 };
  var AMUNISI = { homemade_pistol: "ammo_9mm", factory_pistol: "ammo_9mm", homemade_shotgun: "ammo_12gauge", factory_shotgun: "ammo_12gauge", homemade_rifle: "ammo_556", factory_rifle: "ammo_556", homemade_sniper: "ammo_762", factory_sniper: "ammo_762" };
  var JANGKAUAN_API = { homemade_pistol: 3, factory_pistol: 4, homemade_shotgun: 3, factory_shotgun: 3, homemade_rifle: 5, factory_rifle: 5, homemade_sniper: 6, factory_sniper: 6 };
  function isMeleeWeapon(id) { var it = ITEMS[id]; return !!(it && it.type === "weapon" && !FIREARMS[id]); }
  /* Kerusakan battle dari data item ES: min = dmg-5, max = dmg+10
     (Parang Tua dmg 15 -> 10-25, sama seperti v0.2.3). AP 2 untuk
     senjata berat (dmg >= 25) dan Parang Tua, sisanya 1 AP. */
  /* Tempa equipment ala ES: +20% stat/level, maks +10, gagal reset +0.
     Level disimpan per itemId di save.upgrades. */
  var TEMPA_CHANCES = [100, 92, 83, 75, 67, 58, 50, 42, 33, 25];
  var TEMPA_SLOTS = [["weapon","SENJATA"],["head","HELM"],["chest","BAJU"],["offhand","ARMOR"],["legs","KAKI"],["accessory","AKSESORI"]];
  function upgradeLevel(s, id) { return (s && s.upgrades && s.upgrades[id]) || 0; }
  function upgradedStat(base, lvl) { return Math.round(base * (1 + 0.20 * (lvl || 0))); }
  function itemDisplayName(s, id) { var lvl = upgradeLevel(s, id); return ITEMS[id].name + (lvl > 0 ? " +" + lvl : ""); }
  function tempaCost(lvl) { return { rupiah: Math.round(500 * Math.pow(1.2, lvl)), scrap: Math.round(5 * Math.pow(1.5, lvl)) }; }
  function tempaBaseStat(id) { var e = ITEMS[id].effect || {}; return e.damage ? ["Kerusakan", e.damage] : ["DEF", e.defense || 0]; }
  var tempaSlot = "weapon";
  function renderTempa() {
    var s = loadSave(); if (!s) { return; }
    var wrap = $("tempaSlots"); wrap.innerHTML = "";
    TEMPA_SLOTS.forEach(function (pair) {
      var id = s.equipment && s.equipment[pair[0]];
      var btn = document.createElement("button"); btn.type = "button";
      btn.className = "tempa-slot" + (tempaSlot === pair[0] ? " active" : "");
      btn.innerHTML = id && ITEMS[id]
        ? '<img src="images/items/' + ITEMS[id].icon + '" alt=""><span>' + pair[1] + '</span><b>' + itemDisplayName(s, id) + "</b>"
        : "<span>" + pair[1] + "</span><b>Kosong</b>";
      btn.disabled = !(id && ITEMS[id]);
      btn.addEventListener("click", function () { tempaSlot = pair[0]; renderTempa(); });
      wrap.appendChild(btn);
    });
    var id2 = s.equipment && s.equipment[tempaSlot];
    var detail = $("tempaDetail"), btnTempa = $("btnTempa");
    if (!id2 || !ITEMS[id2]) { detail.innerHTML = "<p>Slot ini kosong. Pasang equipment dulu di Tas.</p>"; btnTempa.disabled = true; return; }
    var lvl = upgradeLevel(s, id2), st = tempaBaseStat(id2);
    if (lvl >= 10) {
      detail.innerHTML = "<p><b>" + itemDisplayName(s, id2) + "</b> sudah maksimal. " + st[0] + " " + upgradedStat(st[1], lvl) + ".</p>";
      btnTempa.disabled = true; return;
    }
    var cost = tempaCost(lvl), chance = TEMPA_CHANCES[lvl];
    var scrapHave = s.inventory.scrap_metal || 0;
    detail.innerHTML = "<p><b>" + itemDisplayName(s, id2) + "</b> → +" + (lvl + 1) + "</p>"
      + "<p>" + st[0] + " " + upgradedStat(st[1], lvl) + " → <b>" + upgradedStat(st[1], lvl + 1) + "</b> • Peluang sukses <b>" + chance + "%</b></p>"
      + "<p>Biaya: Rp" + cost.rupiah.toLocaleString("id-ID") + " (punya Rp" + (s.rupiah || 0).toLocaleString("id-ID") + ") + Besi Rongsokan x" + cost.scrap + " (punya x" + scrapHave + ") • Kredit " + (s.kredit || 0) + "</p>";
    btnTempa.disabled = (s.rupiah || 0) < cost.rupiah || scrapHave < cost.scrap;
    btnTempa.textContent = "Tempa ke +" + (lvl + 1);
  }
  function tryTempa() {
    var s = loadSave(); if (!s) { return; }
    var id = s.equipment && s.equipment[tempaSlot];
    if (!id || !ITEMS[id]) { return; }
    var lvl = upgradeLevel(s, id);
    if (lvl >= 10) { return; }
    var protect = $("tempaProtect").checked, luck = $("tempaLuck").checked;
    if (protect && luck) { $("tempaMsg").textContent = "Satu tempa hanya satu booster. Pilih salah satu."; return; }
    var boosterCost = protect ? 200 : (luck ? 50 : 0);
    if ((s.kredit || 0) < boosterCost) { $("tempaMsg").textContent = "Kredit tidak cukup untuk booster itu."; return; }
    var cost = tempaCost(lvl);
    if ((s.rupiah || 0) < cost.rupiah || (s.inventory.scrap_metal || 0) < cost.scrap) { $("tempaMsg").textContent = "Biaya tempa tidak cukup."; return; }
    s.rupiah -= cost.rupiah;
    s.inventory.scrap_metal -= cost.scrap;
    if (s.inventory.scrap_metal <= 0) { delete s.inventory.scrap_metal; }
    s.kredit = (s.kredit || 0) - boosterCost;
    var chance = TEMPA_CHANCES[lvl] + (luck ? 10 : 0);
    if (chance > 100) { chance = 100; }
    var success = Math.random() * 100 < chance;
    if (!s.upgrades) { s.upgrades = {}; }
    if (!s.quests) { s.quests = { selesai: {}, buru: {} }; }
    if (success) {
      s.upgrades[id] = lvl + 1;
      $("tempaMsg").textContent = "Berhasil! " + itemDisplayName(s, id) + " sekarang " + tempaBaseStat(id)[0] + " " + upgradedStat(tempaBaseStat(id)[1], lvl + 1) + ".";
      AudioMan.sfx("heal");
    } else if (protect) {
      $("tempaMsg").textContent = "Gagal, tapi Pelindung Tempa menahan level di +" + lvl + ". Biaya tetap hangus.";
      AudioMan.sfx("click");
    } else {
      s.upgrades[id] = 0;
      $("tempaMsg").textContent = "Gagal! " + ITEMS[id].name + " reset ke +0. Biaya hangus.";
      AudioMan.sfx("click");
    }
    $("tempaProtect").checked = false; $("tempaLuck").checked = false;
    saveGame(s); refreshHud(); renderTempa();
  }

  /* Kerajinan ala ES: 32 resep, senjata api rakitan + amunisi hanya
     dari sini. Bahan langka dari drop musuh. */
  var RESEP = {
    machete_01: { hasil: 1, bahan: {"scrap_metal": 3, "wood_plank": 1, "rope": 1} },
    rusty_knife_01: { hasil: 1, bahan: {"scrap_metal": 2, "wood_plank": 1} },
    bandage_01: { hasil: 1, bahan: {"herbs": 2} },
    tin_shield: { hasil: 1, bahan: {"scrap_metal": 4} },
    stone_axe: { hasil: 1, bahan: {"stone": 3, "wood_plank": 1, "rope": 1} },
    bone_dagger: { hasil: 1, bahan: {"bone": 3, "rope": 1} },
    wolf_fang_blade: { hasil: 1, bahan: {"wolf_fang": 3, "wood_plank": 2} },
    scrap_sword: { hasil: 1, bahan: {"scrap_metal": 6, "wood_plank": 2} },
    venom_dagger: { hasil: 1, bahan: {"snake_skin": 2, "snake_venom": 2, "refined_metal": 2} },
    reinforced_machete: { hasil: 1, bahan: {"refined_metal": 4, "spare_parts": 3, "rope": 2} },
    bone_chestguard: { hasil: 1, bahan: {"bone": 4, "rope": 2} },
    wolf_fur_cloak: { hasil: 1, bahan: {"wolf_fur": 3, "rope": 2} },
    scrap_greaves: { hasil: 1, bahan: {"scrap_metal": 5, "rope": 1} },
    snakeskin_grips: { hasil: 1, bahan: {"treated_leather": 3, "rope": 1} },
    reinforced_helmet: { hasil: 1, bahan: {"refined_metal": 3, "spare_parts": 2} },
    bear_fur_armor: { hasil: 1, bahan: {"bear_fur": 4, "treated_leather": 2, "rope": 2} },
    riot_shield: { hasil: 1, bahan: {"scrap_metal": 12, "spare_parts": 4} },
    herbal_poultice: { hasil: 1, bahan: {"herbs": 5} },
    venom_antidote: { hasil: 1, bahan: {"snake_venom": 1, "herbs": 4} },
    field_ration: { hasil: 1, bahan: {"canned_food_01": 2, "water_bottle_01": 1} },
    sturdy_bandage: { hasil: 1, bahan: {"bandage_01": 1, "herbs": 3} },
    hunter_stew: { hasil: 1, bahan: {"canned_food_01": 2, "herbs": 4, "water_bottle_01": 2} },
    refined_metal: { hasil: 1, bahan: {"scrap_metal": 5} },
    treated_leather: { hasil: 1, bahan: {"snake_skin": 2, "herbs": 2} },
    homemade_pistol: { hasil: 1, bahan: {"refined_metal": 2, "spare_parts": 2, "wood_plank": 1} },
    homemade_shotgun: { hasil: 1, bahan: {"refined_metal": 3, "spare_parts": 2, "wood_plank": 2} },
    homemade_rifle: { hasil: 1, bahan: {"refined_metal": 4, "spare_parts": 3, "wood_plank": 2, "rope": 1} },
    homemade_sniper: { hasil: 1, bahan: {"refined_metal": 5, "spare_parts": 4, "wood_plank": 2} },
    ammo_9mm: { hasil: 5, bahan: {"scrap_metal": 2, "spare_parts": 1} },
    ammo_556: { hasil: 5, bahan: {"scrap_metal": 2, "spare_parts": 1} },
    ammo_762: { hasil: 5, bahan: {"scrap_metal": 2, "spare_parts": 1} },
    ammo_12gauge: { hasil: 3, bahan: {"scrap_metal": 1, "wood_plank": 1, "spare_parts": 1} },
    tas_penyintas: { hasil: 1, bahan: {"treated_leather": 3, "rope": 3, "wolf_fur": 2} }
  };
  var KERAJINAN_KAT = [["semua","Semua"],["senjata","Senjata"],["armor","Armor"],["konsumsi","Konsumsi"],["material","Material"],["api","Senjata Api"],["amunisi","Amunisi"]];
  var kerajinanKat = "semua";
  function resepKategori(id) {
    if (id.indexOf("ammo_") === 0) { return "amunisi"; }
    if (FIREARMS[id]) { return "api"; }
    var t = ITEMS[id].type;
    return t === "weapon" ? "senjata" : (t === "armor" ? "armor" : (t === "consumable" ? "konsumsi" : "material"));
  }
  function bisaRakit(s, id) {
    var r = RESEP[id]; if (!r) { return false; }
    return Object.keys(r.bahan).every(function (m) { return (s.inventory[m] || 0) >= r.bahan[m]; });
  }

  /* TOKO RUPIAH persis ES: 5 barang katalog + jual 40%/kelangkaan. */
  var TOKO_KATALOG = [
    { id: "canned_food_01", harga: 250 },
    { id: "water_bottle_01", harga: 200 },
    { id: "bandage_01", harga: 400 },
    { id: "first_aid_kit_01", harga: 500 },
    { id: "energy_drink_01", harga: 500 }
  ];
  var KELANGKAAN = { ammo_12gauge: "common", ammo_556: "common", ammo_762: "common", ammo_9mm: "common", bandage_01: "common", bear_fur: "rare", bear_fur_armor: "rare", bluetiger_claw_dagger: "rare", bluetiger_fang_charm: "legendary", bluetiger_king_crown: "legendary", bluetiger_scale_armor: "epic", bluetiger_vortex_spear: "epic", bone: "common", bone_chestguard: "uncommon", bone_dagger: "uncommon", canned_food_01: "common", dog_fang: "common", energy_drink_01: "rare", factory_pistol: "rare", factory_rifle: "rare", factory_shotgun: "rare", factory_sniper: "rare", fang_necklace: "common", field_ration: "uncommon", first_aid_kit_01: "rare", herbal_poultice: "uncommon", herbs: "common", homemade_pistol: "uncommon", homemade_rifle: "uncommon", homemade_shotgun: "uncommon", homemade_sniper: "uncommon", hunter_stew: "rare", karhutla_fire_axe: "epic", leather_vest: "uncommon", machete_01: "common", mojang_balance_robe: "epic", mojang_gem_pendant: "legendary", mojang_harmony_blade: "epic", mojang_light_blade: "rare", mojang_woven_greaves: "legendary", pass_mythic_armor: "mythic", zirah_radiasi: "mythic", pass_mythic_blade: "mythic", ragged_hat: "common", refined_metal: "uncommon", reinforced_helmet: "rare", reinforced_machete: "rare", riot_shield: "rare", ripped_pants: "common", rope: "common", rusty_knife_01: "common", scrap_greaves: "uncommon", scrap_helmet: "uncommon", scrap_metal: "common", scrap_sword: "uncommon", seafire_ember_machete: "rare", seafire_ember_pendant: "legendary", seafire_eternal_helm: "legendary", seafire_flame_sword: "epic", seafire_magma_armor: "epic", snake_skin: "uncommon", snake_venom: "rare", snakeskin_grips: "rare", spare_parts: "uncommon", stone: "common", stone_axe: "common", sturdy_bandage: "uncommon", tin_shield: "common", torn_jacket: "common", treated_leather: "uncommon", venom_antidote: "rare", venom_dagger: "rare", vikingbonex_giant_axe: "epic", vikingbonex_giant_belt: "legendary", vikingbonex_power_bracer: "legendary", vikingbonex_steel_armor: "epic", vikingbonex_war_axe: "rare", water_bottle_01: "common", whiteghost_phantom_dagger: "epic", whiteghost_pure_dagger: "rare", whiteghost_purity_necklace: "legendary", whiteghost_sacred_mask: "legendary", whiteghost_sacred_robe: "epic", wolf_fang: "uncommon", wolf_fang_blade: "uncommon", wolf_fur: "uncommon", wolf_fur_cloak: "uncommon", wood_plank: "common", cokelat_darah_rusa: "common", roti_manusia_jahe: "common", sup_perjamuan_terakhir: "common", pemburu_badai_salju: "rare", busur_anak_panah_beku: "rare", mantel_serigala_malam_natal: "rare", cakar_beruang_kutub: "rare", kapak_pemecah_danau_beku: "epic", pistol_lonceng_kematian: "epic", senapan_kembang_api: "epic", liontin_jantung_es: "epic", zirah_raja_badai_salju: "mythic", tas_penyintas: "rare" };
  var HARGA_JUAL_KELANGKAAN = { common: 50, uncommon: 150, rare: 400, epic: 1000, legendary: 2500, mythic: 6000 };
  var NAMA_KELANGKAAN = { common: "Biasa", uncommon: "Tidak Biasa", rare: "Langka", epic: "Epik", legendary: "Legendaris", mythic: "Mitos" };
  function hargaJual(id) {
    for (var i = 0; i < TOKO_KATALOG.length; i++) {
      if (TOKO_KATALOG[i].id === id) { return Math.max(1, Math.round(TOKO_KATALOG[i].harga * 0.4)); }
    }
    return HARGA_JUAL_KELANGKAAN[KELANGKAAN[id] || "common"] || 50;
  }
  var tokoTab = "beli", tokoQty = {};
  function renderToko() {
    var s = loadSave(); if (!s) { return; }
    $("tokoSaldo").textContent = "Rupiah: Rp" + s.rupiah.toLocaleString("id-ID");
    $("tokoTabBeli").className = tokoTab === "beli" ? "toko-tab-aktif" : "";
    $("tokoTabJual").className = tokoTab === "jual" ? "toko-tab-aktif" : "";
    var list = $("tokoList"); list.innerHTML = "";
    function baris(id, sub, hargaSatuan, maks, labelTombol, onAksi) {
      var qty = Math.max(1, Math.min(maks || 99, tokoQty[id] || 1));
      tokoQty[id] = qty;
      var row = document.createElement("div"); row.className = "toko-row";
      var total = hargaSatuan * qty;
      var cukup = tokoTab === "jual" || s.rupiah >= total;
      row.innerHTML = '<img src="images/items/' + ITEMS[id].icon + '" alt="">' +
        '<div class="toko-meta"><b>' + ITEMS[id].name + '</b><span>' + sub + '</span></div>' +
        '<div class="toko-qty"><button type="button" data-q="-1">-</button><b>' + qty + '</b><button type="button" data-q="1">+</button>' +
        (maks ? '<button type="button" data-q="max">Semua</button>' : '') + '</div>' +
        '<button type="button" class="toko-aksi"' + (cukup ? "" : " disabled") + '>' + labelTombol + ' Rp' + total.toLocaleString("id-ID") + '</button>';
      row.querySelectorAll("[data-q]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var v = btn.getAttribute("data-q");
          tokoQty[id] = v === "max" ? maks : Math.max(1, Math.min(maks || 99, qty + parseInt(v, 10)));
          renderToko();
        });
      });
      row.querySelector(".toko-aksi").addEventListener("click", function () { onAksi(qty, total); });
      list.appendChild(row);
    }
    if (tokoTab === "beli") {
      TOKO_KATALOG.forEach(function (k) {
        baris(k.id, "Rp" + k.harga.toLocaleString("id-ID") + " per barang • punya x" + (s.inventory[k.id] || 0), k.harga, 99, "Beli", function (qty, total) {
          var s2 = loadSave(); if (!s2 || s2.rupiah < total) { return; }
          if (bagWeight(s2) + itemWeight(k.id) * qty > bagCapacity(s2)) {
            $("tokoMsg").textContent = "Tas penuh: " + fmtKg(bagWeight(s2)) + "/" + bagCapacity(s2) + " kg.";
            return;
          }
          s2.rupiah -= total;
          s2.inventory[k.id] = (s2.inventory[k.id] || 0) + qty;
          saveGame(s2); refreshHud();
          $("tokoMsg").textContent = "Membeli " + qty + "x " + ITEMS[k.id].name + " seharga Rp" + total.toLocaleString("id-ID") + ".";
          renderToko();
        });
      });
    } else {
      var terpasang = {};
      if (s.equipment) { Object.keys(s.equipment).forEach(function (slot) { if (s.equipment[slot]) { terpasang[s.equipment[slot]] = 1; } }); }
      var ids = Object.keys(s.inventory).filter(function (id) { return ITEMS[id] && s.inventory[id] > 0; });
      if (!ids.length) { list.innerHTML = '<p class="toko-kosong">Tas kosong, tidak ada yang bisa dijual.</p>'; return; }
      ids.forEach(function (id) {
        var terkunci = terpasang[id] || upgradeLevel(s, id) > 0;
        if (terkunci) {
          var row = document.createElement("div"); row.className = "toko-row toko-terkunci";
          row.innerHTML = '<img src="images/items/' + ITEMS[id].icon + '" alt=""><div class="toko-meta"><b>' + itemDisplayName(s, id) + '</b><span>' +
            (terpasang[id] ? "Sedang terpasang" : "Sudah ditempa") + ' — tidak bisa dijual</span></div>';
          list.appendChild(row);
          return;
        }
        baris(id, NAMA_KELANGKAAN[KELANGKAAN[id] || "common"] + " • jual Rp" + hargaJual(id).toLocaleString("id-ID") + " per barang • punya x" + s.inventory[id], hargaJual(id), s.inventory[id], "Jual", function (qty, total) {
          var s2 = loadSave(); if (!s2 || (s2.inventory[id] || 0) < qty) { return; }
          s2.inventory[id] -= qty;
          if (s2.inventory[id] <= 0) { delete s2.inventory[id]; }
          s2.rupiah += total;
          saveGame(s2); refreshHud();
          $("tokoMsg").textContent = "Menjual " + qty + "x " + ITEMS[id].name + " seharga Rp" + total.toLocaleString("id-ID") + ".";
          renderToko();
        });
      });
    }
  }

  /* MALL PABRIKAN persis harga ES, TANPA amunisi (aturan Alfi). */
  var MALL_KATALOG = [
    { id: "factory_pistol", harga: 50 },
    { id: "factory_shotgun", harga: 100 },
    { id: "factory_rifle", harga: 150 },
    { id: "factory_sniper", harga: 200 }
  ];
  var MALL_KIT = [
    { id: "kit_keranjang_depan", harga: 25 },
    { id: "kit_keranjang_belakang", harga: 25 },
    { id: "tarptent_ekspedisi", harga: 50 }
  ];
  function renderMall() {
    var s = loadSave(); if (!s) { return; }
    $("mallSaldo").textContent = "Kredit: " + s.kredit.toLocaleString("id-ID");
    var list = $("mallList"); list.innerHTML = "";
    MALL_KATALOG.forEach(function (k) {
      var w = weaponFor(k.id);
      var ammoId = AMUNISI[k.id];
      var dimiliki = (s.inventory[k.id] || 0) > 0 || (s.equipment && (s.equipment.weapon === k.id || s.equipment.weapon2 === k.id));
      var cukup = s.kredit >= k.harga;
      var row = document.createElement("div"); row.className = "toko-row";
      row.innerHTML = '<img src="images/items/' + ITEMS[k.id].icon + '" alt="">' +
        '<div class="toko-meta"><b>' + ITEMS[k.id].name + '</b><span>Kerusakan ' + w.dmgMin + "–" + w.dmgMax +
        " • jangkauan " + w.range + " • " + ITEMS[ammoId].name + " x" + (s.inventory[ammoId] || 0) + " di Tas</span></div>" +
        '<button type="button" class="toko-aksi"' + ((dimiliki || !cukup) ? " disabled" : "") + ">" +
        (dimiliki ? "Dimiliki" : "Beli " + k.harga + " kredit") + "</button>";
      row.querySelector(".toko-aksi").addEventListener("click", function () {
        var s2 = loadSave(); if (!s2 || s2.kredit < k.harga) { return; }
        if ((s2.inventory[k.id] || 0) > 0) { return; }
        if (bagWeight(s2) + itemWeight(k.id) > bagCapacity(s2)) {
          $("mallMsg").textContent = "Tas penuh: " + fmtKg(bagWeight(s2)) + "/" + bagCapacity(s2) + " kg.";
          return;
        }
        s2.kredit -= k.harga;
        s2.inventory[k.id] = (s2.inventory[k.id] || 0) + 1;
        saveGame(s2); refreshHud();
        $("mallMsg").textContent = "Membeli " + ITEMS[k.id].name + " seharga " + k.harga + " kredit. Pasang dari Tas, amunisinya rakit di Kerajinan.";
        renderMall();
      });
      list.appendChild(row);
    });
    MALL_KIT.forEach(function (k) {
      var dimiliki = (s.inventory[k.id] || 0) > 0;
      var cukup = s.kredit >= k.harga;
      var row = document.createElement("div"); row.className = "toko-row";
      row.innerHTML = '<img src="images/items/' + ITEMS[k.id].icon + '" alt="">' +
        '<div class="toko-meta"><b>' + ITEMS[k.id].name + '</b><span>Bahan upgrade Sepeda Gunung Modifikasi</span></div>' +
        '<button type="button" class="toko-aksi"' + ((dimiliki || !cukup) ? " disabled" : "") + ">" +
        (dimiliki ? "Dimiliki" : "Beli " + k.harga + " kredit") + "</button>";
      row.querySelector(".toko-aksi").addEventListener("click", function () {
        var s2 = loadSave(); if (!s2 || s2.kredit < k.harga || (s2.inventory[k.id] || 0) > 0) { return; }
        s2.kredit -= k.harga;
        s2.inventory[k.id] = (s2.inventory[k.id] || 0) + 1;
        saveGame(s2); refreshHud();
        $("mallMsg").textContent = "Membeli " + ITEMS[k.id].name + " seharga " + k.harga + " kredit. Pasang lewat panel Kendaraan di Markas.";
        renderMall();
      });
      list.appendChild(row);
    });
  }
  /* Panel Kendaraan di Markas: rakit sepeda, upgrade modifikasi,
     perbaikan kondisi. Motor dan mobil menyusul fase berikutnya. */
  function renderKendaraan() {
    var s = loadSave(); if (!s) { return; }
    var v = ensureVehicle(s);
    var box = $("kendaraanBody");
    var html = "";
    if (!v) {
      html += '<img class="kendaraan-img" src="images/kendaraan/sepeda-gunung.webp" alt="Sepeda Gunung Survival">' +
        '<p><b>Sepeda Gunung Survival</b> — 20 km/jam, tanpa bensin, kapasitas tas +25 kg.</p>' +
        '<p>Rakit: Besi Rongsokan ' + (s.inventory.scrap_metal || 0) + '/10, Suku Cadang ' + (s.inventory.spare_parts || 0) + '/5, Kayu ' + (s.inventory.wood_plank || 0) + '/5.</p>' +
        '<button type="button" id="btnRakitSepeda" class="settings-btn">Rakit Sepeda Gunung</button>';
    } else {
      var def = VEHICLE_DEFS[v.id];
      html += '<img class="kendaraan-img" src="' + def.img + '" alt="' + def.name + '">' +
        '<p><b>' + def.name + '</b> — ' + def.speed + ' km/jam, tanpa bensin, kapasitas tas +' + def.kapasitas + ' kg.</p>' +
        '<p>Kondisi ' + Math.round(v.kondisi) + '/100 — parkir di ' + poiById(v.poi).name + (v.poi === s.poi ? " (di sini)" : "") + '.</p>';
      if (v.kondisi < 100) {
        html += '<button type="button" id="btnPerbaikiKendaraan" class="settings-btn">Perbaiki +20 kondisi (1 Suku Cadang, punya ' + (s.inventory.spare_parts || 0) + ')</button>';
      }
      if (v.id === "sepeda") {
        html += '<p>Upgrade Modifikasi: 15 km/jam, kapasitas tas +50 kg, tarptent untuk berkemah dan buff istirahat +10 semua status.</p><p>' +
          KIT_UPGRADE.map(function (id) {
            return ITEMS[id].name + ": " + ((s.inventory[id] || 0) > 0 ? "ada" : "belum, beli di Mall");
          }).join("<br>") + '</p>' +
          '<button type="button" id="btnUpgradeSepeda" class="settings-btn">Pasang Upgrade Modifikasi</button>';
      }
    }
    box.innerHTML = html;
    var bRakit = $("btnRakitSepeda");
    if (bRakit) { bRakit.addEventListener("click", function () {
      var s2 = loadSave(); if (!s2 || ensureVehicle(s2)) { return; }
      if ((s2.inventory.scrap_metal || 0) < 10 || (s2.inventory.spare_parts || 0) < 5 || (s2.inventory.wood_plank || 0) < 5) {
        $("kendaraanMsg").textContent = "Bahan kurang. Butuh Besi Rongsokan x10, Suku Cadang x5, Kayu x5.";
        return;
      }
      s2.inventory.scrap_metal -= 10; s2.inventory.spare_parts -= 5; s2.inventory.wood_plank -= 5;
      ["scrap_metal", "spare_parts", "wood_plank"].forEach(function (id) { if (s2.inventory[id] <= 0) { delete s2.inventory[id]; } });
      s2.vehicle = { id: "sepeda", poi: s2.poi, kondisi: 100 };
      gainSkill(s2, "kerajinan", 10);
      saveGame(s2); refreshHud(); renderKendaraan();
      $("kendaraanMsg").textContent = "Sepeda Gunung Survival selesai dirakit. Kapasitas tas sekarang " + bagCapacity(s2) + " kg.";
      AudioMan.sfx("coin");
    }); }
    var bUp = $("btnUpgradeSepeda");
    if (bUp) { bUp.addEventListener("click", function () {
      var s2 = loadSave(); var v2 = s2 && ensureVehicle(s2);
      if (!v2 || v2.id !== "sepeda") { return; }
      if (KIT_UPGRADE.some(function (id) { return !(s2.inventory[id] > 0); })) {
        $("kendaraanMsg").textContent = "Kit upgrade belum lengkap. Beli Kit Keranjang Depan 25, Kit Keranjang Belakang 25, dan Tarptent Ekspedisi 50 kredit di Mall.";
        return;
      }
      KIT_UPGRADE.forEach(function (id) { s2.inventory[id] -= 1; if (s2.inventory[id] <= 0) { delete s2.inventory[id]; } });
      v2.id = "sepeda_modif";
      gainSkill(s2, "kerajinan", 10);
      saveGame(s2); refreshHud(); renderKendaraan();
      $("kendaraanMsg").textContent = "Upgrade selesai: Sepeda Gunung Modifikasi, kapasitas tas " + bagCapacity(s2) + " kg, tarptent siap untuk berkemah.";
      AudioMan.sfx("levelup");
    }); }
    var bFix = $("btnPerbaikiKendaraan");
    if (bFix) { bFix.addEventListener("click", function () {
      var s2 = loadSave(); var v2 = s2 && ensureVehicle(s2);
      if (!v2) { return; }
      if (!(s2.inventory.spare_parts > 0)) { $("kendaraanMsg").textContent = "Suku Cadang habis."; return; }
      s2.inventory.spare_parts -= 1;
      if (s2.inventory.spare_parts <= 0) { delete s2.inventory.spare_parts; }
      v2.kondisi = Math.min(100, v2.kondisi + 20);
      saveGame(s2); refreshHud(); renderKendaraan();
      $("kendaraanMsg").textContent = "Kondisi kendaraan sekarang " + Math.round(v2.kondisi) + "/100.";
    }); }
  }
  function berkemahTarptent() {
    var s = loadSave(); if (!s) { return; }
    var v = ensureVehicle(s);
    if (!v || v.id !== "sepeda_modif" || v.poi !== s.poi) { log("Tarptent hanya bisa dipakai bila Sepeda Modifikasi ada di lokasi ini."); return; }
    s.hp = clamp(s.hp + 40 + 10);
    s.energy = clamp(s.energy + 60 + 10);
    s.hunger = clamp(s.hunger + 10);
    s.thirst = clamp(s.thirst + 10);
    s.bleeding = false;
    gainSkill(s, "bertahan", 6);
    addMinutes(s, 120);
    beriBuff(s, "tarptent", 10);
    saveGame(s); refreshHud();
    log("Berkemah dengan tarptent 2 jam. HP, lapar, haus, energi +10 dari buff istirahat.");
    if (Math.random() < 0.25) { setTimeout(function () { openCombat("map"); }, 700); }
  }
  function renderKerajinan() {
    var s = loadSave(); if (!s) { return; }
    var cats = $("kerajinanCats"); cats.innerHTML = "";
    KERAJINAN_KAT.forEach(function (pair) {
      var btn = document.createElement("button"); btn.type = "button";
      btn.textContent = pair[1];
      btn.className = "kerajinan-cat" + (kerajinanKat === pair[0] ? " active" : "");
      btn.addEventListener("click", function () { kerajinanKat = pair[0]; renderKerajinan(); });
      cats.appendChild(btn);
    });
    var list = $("kerajinanList"); list.innerHTML = "";
    Object.keys(RESEP).filter(function (id) {
      return ITEMS[id] && (kerajinanKat === "semua" || resepKategori(id) === kerajinanKat);
    }).forEach(function (id) {
      var r = RESEP[id], it = ITEMS[id];
      var bahanTxt = Object.keys(r.bahan).map(function (m) {
        var punya = s.inventory[m] || 0, cukup = punya >= r.bahan[m];
        return '<span class="' + (cukup ? "bahan-cukup" : "bahan-kurang") + '">' + ITEMS[m].name + " " + punya + "/" + r.bahan[m] + "</span>";
      }).join(" • ");
      var row = document.createElement("div"); row.className = "kerajinan-row";
      var statTxt = effectText(it, s, id);
      if (it.dur) { statTxt += (statTxt ? ", " : "") + "Durabilitas " + it.dur; }
      row.innerHTML = '<img src="images/items/' + it.icon + '" alt=""><div class="kerajinan-info"><b>' + it.name + (r.hasil > 1 ? " x" + r.hasil : "") + '</b>' + (statTxt ? '<span class="kerajinan-stat">' + statTxt + '</span>' : '') + '<span>' + bahanTxt + '</span></div>';
      var btn = document.createElement("button"); btn.type = "button"; btn.textContent = "Rakit";
      btn.disabled = !bisaRakit(s, id);
      btn.addEventListener("click", function () { rakit(id); });
      row.appendChild(btn);
      list.appendChild(row);
    });
  }
  function rakit(id) {
    var s = loadSave(); if (!s || !bisaRakit(s, id)) { return; }
    var r = RESEP[id];
    var beratBahan = Object.keys(r.bahan).reduce(function (a, m) { return a + itemWeight(m) * r.bahan[m]; }, 0);
    if (bagWeight(s) - beratBahan + itemWeight(id) * r.hasil > bagCapacity(s)) {
      $("kerajinanMsg").textContent = "Tas penuh: " + fmtKg(bagWeight(s)) + "/" + bagCapacity(s) + " kg. Kosongkan tas dulu.";
      return;
    }
    Object.keys(r.bahan).forEach(function (m) {
      s.inventory[m] -= r.bahan[m];
      if (s.inventory[m] <= 0) { delete s.inventory[m]; }
    });
    ensureSkills(s);
    var hasilTotal = r.hasil;
    var ekstra = Math.random() * 100 < skillBonus(s, "kerajinan") + subPct(s, "tangan_terampil");
    if (ekstra) { hasilTotal += 1; }
    var bahanKembali = "";
    if (Math.random() * 100 < subPct(s, "hemat_bahan")) {
      var bahanIds = Object.keys(r.bahan);
      var kembali = bahanIds[Math.floor(Math.random() * bahanIds.length)];
      s.inventory[kembali] = (s.inventory[kembali] || 0) + 1;
      bahanKembali = " Hemat Bahan: " + ITEMS[kembali].name + " x1 kembali.";
    }
    s.inventory[id] = (s.inventory[id] || 0) + hasilTotal;
    gainSkill(s, "kerajinan", 6);
    saveGame(s); refreshHud(); renderKerajinan();
    $("kerajinanMsg").textContent = "Berhasil merakit " + ITEMS[id].name + (hasilTotal > 1 ? " x" + hasilTotal : "") + (ekstra ? " (hasil ekstra keahlian)" : "") + ". Masuk ke Tas." + bahanKembali;
    AudioMan.sfx("coin");
  }
  var DROP_MUSUH = {
    "Serigala Cikapundung": [["wolf_fang", 2], ["wolf_fur", 1]],
    "Ular Berbisa": [["snake_skin", 1], ["snake_venom", 1]],
    "Beruang": [["bear_fur", 1], ["bone", 2]],
    "Macan Kumbang": [["wolf_fur", 1], ["bone", 2]],
    "Babi Hutan": [["bone", 2]],
    "Anjing Liar": [["bone", 1]]
  };
  function weaponFor(key) {
    if (key === "fist" || !ITEMS[key]) { return { name: "Tinju", dmgMin: 6, dmgMax: 10, range: 1, apCost: 1 }; }
    var sv = loadSave();
    var dmg = upgradedStat((ITEMS[key].effect && ITEMS[key].effect.damage) || 10, upgradeLevel(sv, key));
    var api = !!FIREARMS[key];
    return { name: itemDisplayName(sv, key), dmgMin: Math.max(1, dmg - 5), dmgMax: dmg + 10, range: api ? (JANGKAUAN_API[key] || 3) : 1, apCost: api ? (key.indexOf("pistol") >= 0 ? 1 : 2) : (key === "machete_01" ? 2 : (dmg >= 25 ? 2 : 1)), ammo: api ? AMUNISI[key] : null };
  }
  var EQUIP_SLOTS = [
    ["head", "HELM"], ["chest", "BAJU"], ["offhand", "ARMOR"], ["backpack", "TAS"],
    ["weapon", "SENJATA"], ["vehicle", "KENDARAAN"], ["legs", "KAKI"], ["accessory", "AKSESORI"]
  ];
  function armorDef(s) {
    if (!s || !s.equipment) { return 0; }
    var total = 0;
    ["head", "chest", "legs", "offhand", "accessory"].forEach(function (slot) {
      var id = s.equipment[slot];
      if (id && ITEMS[id] && ITEMS[id].effect && ITEMS[id].effect.defense) { total += upgradedStat(ITEMS[id].effect.defense, upgradeLevel(s, id)); }
    });
    return total;
  }

  /* ===== v0.3.7 efek status + critical ala Extinct Survival =====
     Burn/Racun/Bleed: damage per giliran; Stun/Freeze: kehilangan
     1 giliran; boss kebal stun/freeze; racun memblokir regen
     Defense; critical x1,5. Data efek senjata lama dari ES
     items.json; buff equipment event sesuai ketetapan Alfi.
     Ditempa: peluang statistik naik +2 poin/level (Pistol Lonceng
     hanya critical-nya). */
  var STATUS_LABEL = { burn: "BURN", poison: "RACUN", bleeding: "BLEED", stun: "STUN", freeze: "BEKU" };
  var WEAPON_EFFECTS = {
    bluetiger_claw_dagger: { type: "bleeding", chance: 20, duration: 3, dotPct: 15 },
    mojang_light_blade: { type: "stun", chance: 10, duration: 1 },
    seafire_ember_machete: { type: "burn", chance: 20, duration: 3, dotPct: 10 },
    vikingbonex_war_axe: { type: "bleeding", chance: 20, duration: 3, dotPct: 15 },
    whiteghost_pure_dagger: { type: "bleeding", chance: 15, duration: 3, dotPct: 15 },
    pass_mythic_blade: { type: "bleeding", chance: 25, duration: 3, dotPct: 15 },
    venom_dagger: { type: "poison", chance: 25, duration: 3, dotPct: 8, blocksDefenseRegen: true },
    reinforced_machete: { type: "bleeding", chance: 15, duration: 3, dotPct: 15 },
    bluetiger_vortex_spear: { type: "stun", chance: 10, duration: 1 },
    mojang_harmony_blade: { type: "bleeding", chance: 15, duration: 3, dotPct: 15 },
    seafire_flame_sword: { type: "burn", chance: 25, duration: 3, dotPct: 10 },
    vikingbonex_giant_axe: { type: "stun", chance: 10, duration: 1 },
    whiteghost_phantom_dagger: { type: "poison", chance: 20, duration: 3, dotPct: 8, blocksDefenseRegen: true },
    karhutla_fire_axe: { type: "burn", chance: 25, duration: 3, dotPct: 10 },
    pemburu_badai_salju: { type: "freeze", chance: 5, duration: 1, crit: 10, tempaNaik: true },
    busur_anak_panah_beku: { type: "freeze", chance: 10, duration: 1, crit: 10, tempaNaik: true },
    kapak_pemecah_danau_beku: { type: "stun", chance: 10, duration: 1, crit: 20, tempaNaik: true },
    pistol_lonceng_kematian: { crit: 10, lonceng: 50, tempaCritSaja: true },
    senapan_kembang_api: { type: "burn", chance: 20, duration: 2, dotPct: 10, crit: 15, tempaNaik: true }
  };
  var ARMOR_BUFFS = {
    mantel_serigala_malam_natal: { reflect: { type: "bleeding", chance: 15, duration: 2, dotPct: 15 }, tempaNaik: true },
    cakar_beruang_kutub: { meleeCrit: 10, meleeEffect: { type: "bleeding", chance: 15, duration: 2, dotPct: 15 }, tempaNaik: true },
    liontin_jantung_es: { kebal: ["freeze", "stun"], defRendah: 10, tempaNaik: true },
    zirah_raja_badai_salju: { reflect: { type: "freeze", chance: 20, duration: 1 }, kebal: ["freeze"], tempaNaik: true },
    seafire_magma_armor: { reflect: { type: "burn", chance: 20, duration: 2, dotPct: 10 } },
    pass_mythic_armor: { defenseRegen: 5 },
    snakeskin_grips: { resist: { type: "poison", chance: 20 } },
    reinforced_helmet: { resist: { type: "stun", chance: 20 } },
    bear_fur_armor: { resist: { type: "bleeding", chance: 15 } },
    riot_shield: { resist: { type: "block", chance: 15 } }
  };
  var ENEMY_EFFECTS = {
    "Ular Berbisa": { type: "poison", chance: 25, duration: 3, dotPct: 8, blocksDefenseRegen: true },
    "Tawon Besi": { type: "poison", chance: 15, duration: 2, dotPct: 8, blocksDefenseRegen: true },
    "Serigala Cikapundung": { type: "bleeding", chance: 20, duration: 3, dotPct: 15 },
    "Macan Kumbang": { type: "bleeding", chance: 20, duration: 3, dotPct: 15 },
    "Beruang": { type: "stun", chance: 10, duration: 1 },
    "Babi Hutan": { type: "stun", chance: 10, duration: 1 },
    "Pemburu Suku": { type: "poison", chance: 15, duration: 2, dotPct: 8, blocksDefenseRegen: true }
  };
  var EVENT_ITEM_IDS = ["cokelat_darah_rusa","roti_manusia_jahe","sup_perjamuan_terakhir","pemburu_badai_salju","busur_anak_panah_beku","mantel_serigala_malam_natal","cakar_beruang_kutub","kapak_pemecah_danau_beku","pistol_lonceng_kematian","senapan_kembang_api","liontin_jantung_es","zirah_raja_badai_salju","mantel_serigala_malam_natal"];
  function tempaBonusPeluang(s, id, naik) {
    return naik ? upgradeLevel(s, id) * 2 : 0;
  }
  function weaponEffectFor(s, id) {
    var e = WEAPON_EFFECTS[id]; if (!e) { return null; }
    var out = { type: e.type, duration: e.duration, dotPct: e.dotPct, blocksDefenseRegen: e.blocksDefenseRegen, lonceng: e.lonceng };
    out.chance = e.chance ? Math.min(95, e.chance + tempaBonusPeluang(s, id, e.tempaNaik)) : 0;
    out.crit = e.crit ? Math.min(95, e.crit + tempaBonusPeluang(s, id, e.tempaNaik || e.tempaCritSaja)) : 0;
    return out;
  }
  function armorBuffFor(s, id) {
    var b = ARMOR_BUFFS[id]; if (!b) { return null; }
    var bonus = tempaBonusPeluang(s, id, b.tempaNaik);
    var out = { kebal: b.kebal, defenseRegen: b.defenseRegen, resist: b.resist };
    if (b.reflect) { out.reflect = { type: b.reflect.type, duration: b.reflect.duration, dotPct: b.reflect.dotPct, chance: Math.min(95, b.reflect.chance + bonus) }; }
    if (b.meleeEffect) { out.meleeEffect = { type: b.meleeEffect.type, duration: b.meleeEffect.duration, dotPct: b.meleeEffect.dotPct, chance: Math.min(95, b.meleeEffect.chance + bonus) }; }
    out.meleeCrit = b.meleeCrit ? Math.min(95, b.meleeCrit + bonus) : 0;
    out.defRendah = b.defRendah ? b.defRendah + bonus : 0;
    return out;
  }
  function equippedArmorBuffs(s) {
    var out = [];
    if (!s || !s.equipment) { return out; }
    ["head", "chest", "legs", "offhand", "accessory"].forEach(function (slot) {
      var id = s.equipment[slot];
      var b = id && armorBuffFor(s, id);
      if (b) { out.push({ id: id, buff: b }); }
    });
    return out;
  }
  function critChanceFor(s, weaponId) {
    /* Critical dasar 10% ala ES; buff senjata event mengganti
       angka dasarnya, Cakar Beruang menambah untuk melee. */
    var e = weaponId && weaponEffectFor(s, weaponId);
    var chance = (e && e.crit) ? e.crit : 10;
    if (weaponId && isMeleeWeapon(weaponId)) {
      equippedArmorBuffs(s).forEach(function (x) { chance += x.buff.meleeCrit || 0; });
    }
    return Math.min(95, chance);
  }
  function statusText(e) {
    if (!e || !e.type) { return ""; }
    var label = STATUS_LABEL[e.type] || e.type.toUpperCase();
    if (e.type === "stun" || e.type === "freeze") { return label + " " + e.chance + "% " + (e.duration || 1) + " turn"; }
    return label + " " + e.chance + "% " + e.duration + " turn" + (e.dotPct ? ", " + e.dotPct + "% damage/turn" : "");
  }
  function buffTextForItem(s, id) {
    var parts = [];
    var we = weaponEffectFor(s, id);
    if (we) {
      if (we.crit) { parts.push("Critical " + we.crit + "%"); }
      if (we.type) { parts.push(statusText(we)); }
      if (we.lonceng) { parts.push("Lonceng " + we.lonceng + "%: damage 2x + knockback"); }
    }
    var ab = armorBuffFor(s, id);
    if (ab) {
      if (ab.reflect) { parts.push("Diserang melee: pantulkan " + statusText(ab.reflect)); }
      if (ab.meleeCrit) { parts.push("Critical melee +" + ab.meleeCrit + "%"); }
      if (ab.meleeEffect) { parts.push("Melee " + statusText(ab.meleeEffect)); }
      if (ab.kebal) { parts.push("Kebal " + ab.kebal.map(function (t) { return STATUS_LABEL[t]; }).join(" + ")); }
      if (ab.defRendah) { parts.push("DEF +" + ab.defRendah + " saat HP <30%"); }
      if (ab.defenseRegen) { parts.push("Regen Defense +" + ab.defenseRegen + "/giliran"); }
      if (ab.resist) { parts.push(ab.resist.type === "block" ? "Tangkis " + ab.resist.chance + "%" : "Tahan " + STATUS_LABEL[ab.resist.type] + " " + ab.resist.chance + "%"); }
    }
    if (id === "cokelat_darah_rusa") { parts.push("Buff Hangat 3 jam"); }
    if (id === "roti_manusia_jahe") { parts.push("Buff Kenyang 5 jam"); }
    if (id === "sup_perjamuan_terakhir") { parts.push("Buff Pemulihan + Kenyang"); }
    return parts.join(", ");
  }
  function hasStatus(list, type) {
    return (list || []).some(function (x) { return x.type === type; });
  }
  function applyStatus(list, effect, baseDmg, isBoss, kebalList) {
    if (!effect || !effect.type) { return null; }
    if ((effect.type === "stun" || effect.type === "freeze") && isBoss) { return "kebal-boss"; }
    if (kebalList && kebalList.indexOf(effect.type) >= 0) { return "kebal"; }
    if (Math.random() * 100 >= (effect.chance || 0)) { return null; }
    var dot = effect.dotPct ? Math.max(1, Math.round((baseDmg || 10) * effect.dotPct / 100)) : 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].type === effect.type) {
        list[i].turns = Math.max(list[i].turns, effect.duration || 1);
        list[i].dot = Math.max(list[i].dot, dot);
        return effect.type;
      }
    }
    list.push({ type: effect.type, turns: effect.duration || 1, dot: dot, blocksDefenseRegen: !!effect.blocksDefenseRegen });
    return effect.type;
  }
  function statusLabelsHtml(list) {
    if (!list || !list.length) { return ""; }
    return '<div class="status-labels">' + list.map(function (x) {
      return '<span class="status-label st-' + x.type + '">' + STATUS_LABEL[x.type] + " " + x.turns + "</span>";
    }).join("") + "</div>";
  }
  var QUESTS = [{"category":"main","description":"Wilayah tempatmu berlindung butuh diperkuat sebelum lebih banyak ancaman datang. Kumpulkan material dari scavenge, crafting, atau Shop untuk membangun benteng perlindungan.","id":"prolog_build_fortress","nextQuestId":"prolog_hunt_wildlife","objectives":[{"itemId":"wood_plank","target":10},{"itemId":"scrap_metal","target":15},{"itemId":"spare_parts","target":3},{"itemId":"canned_food_01","target":5},{"itemId":"energy_drink_01","target":3},{"itemId":"first_aid_kit_01","target":2}],"prereqQuestId":null,"rewards":{"exp":200,"rupiah":500},"title":"Membangun Benteng Perlindungan","type":"collect"},{"category":"main","description":"Benteng sudah lebih kuat, tapi hewan buas di sekitar wilayah makin sering menyerang. Buru dan kurangi populasi mereka lewat tombol Berburu di lokasi.","id":"prolog_hunt_wildlife","nextQuestId":"ch1_jakarta_sinyal","objectives":[{"enemyId":"serigala","name":"Serigala Liar","target":10,"enemyName":"Serigala Cikapundung"},{"enemyId":"anjing_liar","name":"Anjing Liar","target":5,"enemyName":"Anjing Liar"},{"enemyId":"beruang","name":"Beruang Madu","target":1,"enemyName":"Beruang"},{"enemyId":"ular","name":"Ular Berbisa","target":5,"enemyName":"Ular Berbisa"}],"prereqQuestId":"prolog_build_fortress","rewards":{"exp":300,"kredit":20,"rupiah":800},"title":"Basmi Hewan Liar","type":"hunt"},{"category":"main","description":"Di tengah malam, radio tuamu menangkap sinyal berulang dari Jakarta Ruins. Sebuah suara parau menyebut 'Proyek Fajar' sebelum terputus. Perbaiki pemancar dengan suku cadang agar bisa melacak sumber sinyal itu.","id":"ch1_jakarta_sinyal","nextQuestId":"ch2_jakarta_markas","objectives":[{"itemId":"scrap_metal","target":40},{"itemId":"spare_parts","target":8},{"itemId":"rope","target":10}],"prereqQuestId":"prolog_hunt_wildlife","rewards":{"exp":400,"rupiah":1000},"title":"Sinyal Terakhir Jakarta","type":"collect"},{"category":"main","description":"Sinyal itu dipancarkan dari sebuah menara yang kini dikuasai Bandit Jakarta. Mereka tidak akan melepasnya tanpa perlawanan. Rebut menara itu kembali.","id":"ch2_jakarta_markas","nextQuestId":"ch3_surabaya_informasi","objectives":[{"enemyId":"bandit_jakarta","name":"Bandit Jakarta","target":8,"enemyName":"Bandit Jakarta"},{"enemyId":"anjing_liar","name":"Anjing Liar","target":6,"enemyName":"Anjing Liar"}],"prereqQuestId":"ch1_jakarta_sinyal","rewards":{"exp":500,"kredit":10,"rupiah":1200},"title":"Markas Bandit Jakarta","type":"hunt"},{"category":"main","description":"Dari menara Jakarta kau dapat koordinat samar menuju Surabaya Stronghold. Jaringan pedagang di sana tahu soal Proyek Fajar, tapi informasi tidak gratis. Siapkan barang barter yang mereka minta.","id":"ch3_surabaya_informasi","nextQuestId":"ch4_bandung_arsip","objectives":[{"itemId":"canned_food_01","target":15},{"itemId":"water_bottle_01","target":12},{"itemId":"energy_drink_01","target":8}],"prereqQuestId":"ch2_jakarta_markas","rewards":{"exp":600,"rupiah":1500},"title":"Harga Sebuah Informasi","type":"collect"},{"category":"main","description":"Pedagang Surabaya membocorkan satu nama: arsip Proyek Fajar tersimpan di bunker riset Bandung Collective yang terbakar. Peneliti di sana butuh kulit ular untuk menyambung kabel data yang putus, dan ular-ular berbisa itu tidak jinak.","id":"ch4_bandung_arsip","nextQuestId":"ch5_bali_penjaga","objectives":[{"enemyId":"ular","name":"Ular Berbisa","target":8,"enemyName":"Ular Berbisa"}],"prereqQuestId":"ch3_surabaya_informasi","rewards":{"exp":700,"kredit":10,"rupiah":1800},"title":"Arsip yang Terbakar","type":"hunt"},{"category":"main","description":"Data dari Bandung menunjuk ke sebuah brankas di Bali Enclave. Para penjaga Enclave tidak percaya pada orang asing. Buktikan dirimu dengan membersihkan para penyusup yang mengancam wilayah mereka.","id":"ch5_bali_penjaga","nextQuestId":"ch6_kalimantan_jejak","objectives":[{"enemyId":"penyusup_enclave","name":"Penyusup Enclave","target":10,"enemyName":"Preman Pasar"}],"prereqQuestId":"ch4_bandung_arsip","rewards":{"exp":800,"rupiah":2000},"title":"Ujian Penjaga Enclave","type":"hunt"},{"category":"main","description":"Isi brankas itu sebuah peta tua: fasilitas utama Proyek Fajar tersembunyi di pedalaman Kalimantan Wilds. Siapkan perbekalan dan material untuk ekspedisi jauh ke dalam rimba.","id":"ch6_kalimantan_jejak","nextQuestId":"ch7_kalimantan_fasilitas","objectives":[{"itemId":"wood_plank","target":30},{"itemId":"herbs","target":15},{"itemId":"bandage_01","target":10}],"prereqQuestId":"ch5_bali_penjaga","rewards":{"exp":900,"kredit":15,"rupiah":2200},"title":"Jejak ke Jantung Rimba","type":"collect"},{"category":"main","description":"Fasilitas itu nyata, tapi dijaga kawanan binatang buas dan para pemburu suku yang menganggap tempat itu keramat. Tidak ada jalan damai menuju pintu utama.","id":"ch7_kalimantan_fasilitas","nextQuestId":"ch8_fajar_terbit","objectives":[{"enemyId":"pemburu_suku","name":"Pemburu Suku","target":6,"enemyName":"Pemburu Suku"},{"enemyId":"serigala","name":"Serigala Liar","target":8,"enemyName":"Serigala Cikapundung"},{"enemyId":"beruang","name":"Beruang Madu","target":2,"enemyName":"Beruang"}],"prereqQuestId":"ch6_kalimantan_jejak","rewards":{"exp":1100,"kredit":20,"rupiah":2600},"title":"Fasilitas Proyek Fajar","type":"hunt"},{"category":"main","description":"Kau berdiri di depan inti Proyek Fajar: sebuah reaktor purwarupa yang bisa menerangi lima wilayah sekaligus. Nyalakan kembali fajar itu. Kumpulkan komponen terakhir dan peralatan medis untuk tim yang akan menjaganya.","id":"ch8_fajar_terbit","nextQuestId":null,"objectives":[{"itemId":"spare_parts","target":10},{"itemId":"first_aid_kit_01","target":4},{"itemId":"bandage_01","target":20}],"prereqQuestId":"ch7_kalimantan_fasilitas","rewards":{"exp":1500,"kredit":30,"rupiah":3500},"title":"Fajar yang Terbit","type":"collect"},{"category":"side","description":"Seorang pedagang keliling kehabisan persediaan air bersih di tengah perjalanan. Bawakan dia air bersih sebagai balas budi.","id":"side_pedagang_kehausan","nextQuestId":null,"objectives":[{"itemId":"water_bottle_01","target":8}],"prereqQuestId":null,"rewards":{"exp":40,"rupiah":120},"title":"Pedagang Kehausan","type":"collect"},{"category":"side","description":"Preman pasar gelap semakin meresahkan pedagang kecil di Surabaya Stronghold. Bantu usir mereka.","id":"side_bersihkan_pasar","nextQuestId":null,"objectives":[{"enemyId":"preman_pasar","name":"Preman Pasar Gelap","target":6,"enemyName":"Preman Pasar"}],"prereqQuestId":null,"rewards":{"exp":60,"rupiah":150},"title":"Bersihkan Pasar Gelap","type":"hunt"},{"category":"side","description":"Kolektif Bandung sedang riset alat baru dan butuh suku cadang tambahan. Kumpulkan dari reruntuhan atau Penjaga Otomatis Rusak.","id":"side_suku_cadang_langka","nextQuestId":null,"objectives":[{"itemId":"spare_parts","target":15}],"prereqQuestId":"prolog_build_fortress","rewards":{"exp":50,"kredit":5,"rupiah":100},"title":"Suku Cadang Langka","type":"collect"},{"category":"side","description":"Sekelompok pengungsi bertahan di basement apartemen roboh Jakarta Ruins. Persediaan mereka menipis dan anak-anak mulai kelaparan.","id":"side_jakarta_pengungsi","nextQuestId":null,"objectives":[{"itemId":"canned_food_01","target":10},{"itemId":"water_bottle_01","target":10}],"prereqQuestId":"ch1_jakarta_sinyal","rewards":{"exp":80,"rupiah":200},"title":"Pengungsi Reruntuhan","type":"collect"},{"category":"side","description":"Tukang besi di pos terdepan butuh besi tua dan batu untuk menempa ulang pagar pertahanan yang jebol diserang bandit.","id":"side_jakarta_reruntuhan","nextQuestId":null,"objectives":[{"itemId":"scrap_metal","target":30},{"itemId":"stone","target":20}],"prereqQuestId":"ch1_jakarta_sinyal","rewards":{"exp":90,"rupiah":220},"title":"Besi Tua Reruntuhan","type":"collect"},{"category":"side","description":"Konvoi dagang Surabaya Stronghold butuh pengawalan melewati teritori preman pasar gelap. Pastikan tidak ada yang berani mendekat.","id":"side_surabaya_konvoi","nextQuestId":null,"objectives":[{"enemyId":"preman_pasar","name":"Preman Pasar Gelap","target":8,"enemyName":"Preman Pasar"}],"prereqQuestId":"ch3_surabaya_informasi","rewards":{"exp":100,"rupiah":250},"title":"Kawal Konvoi Dagang","type":"hunt"},{"category":"side","description":"Wabah demam melanda barak pengungsi Bandung Collective. Tabib mereka butuh herbal segar dan perban untuk merawat yang sakit.","id":"side_bandung_obat","nextQuestId":null,"objectives":[{"itemId":"herbs","target":12},{"itemId":"bandage_01","target":8}],"prereqQuestId":"ch4_bandung_arsip","rewards":{"exp":100,"kredit":5,"rupiah":250},"title":"Obat untuk Kolektif","type":"collect"},{"category":"side","description":"Bali Enclave akan menggelar upacara penghormatan bagi para penjaga yang gugur. Bantu siapkan sesaji berupa herbal dan makanan.","id":"side_bali_upacara","nextQuestId":null,"objectives":[{"itemId":"herbs","target":10},{"itemId":"canned_food_01","target":8}],"prereqQuestId":"ch5_bali_penjaga","rewards":{"exp":110,"rupiah":280},"title":"Persiapan Upacara","type":"collect"},{"category":"side","description":"Sekelompok penyusup terlihat menyelinap lewat pesisir selatan Enclave malam ini. Cegat mereka sebelum mencapai gerbang dalam.","id":"side_bali_penyusup","nextQuestId":null,"objectives":[{"enemyId":"penyusup_enclave","name":"Penyusup Enclave","target":6,"enemyName":"Preman Pasar"}],"prereqQuestId":"ch5_bali_penjaga","rewards":{"exp":120,"rupiah":300},"title":"Penyusup di Pesisir","type":"hunt"},{"category":"side","description":"Dukun suku di tepi Kalimantan Wilds meramu obat kuat dari bisa ular dan herbal rimba. Ia berani membayar mahal untuk bahan segar.","id":"side_kalimantan_ramuan","nextQuestId":null,"objectives":[{"itemId":"snake_venom","target":5},{"itemId":"herbs","target":12}],"prereqQuestId":"ch6_kalimantan_jejak","rewards":{"exp":130,"kredit":5,"rupiah":320},"title":"Ramuan Sang Dukun","type":"collect"},{"id":"contract_blue_tiger","category":"contract","title":"Ujian Sang Harimau","type":"hunt","description":"Blue Tiger hanya menerima pemburu sejati. Buktikan insting berburumu dengan menumbangkan binatang buas yang meneror jalur air mereka.","objectives":[{"enemyId":"serigala","name":"Serigala Liar","target":4,"enemyName":"Serigala Cikapundung"},{"enemyId":"babi_hutan","name":"Babi Hutan","target":4,"enemyName":"Babi Hutan"}],"rewards":{"exp":200,"rupiah":500},"prereqQuestId":null,"nextQuestId":null,"factionId":"blue_tiger"},{"id":"contract_mojang_beauty","category":"contract","title":"Jalan Keseimbangan","type":"collect","description":"Mojang Beauty percaya semua jalan bertahan hidup punya nilai. Tunjukkan keseimbanganmu: rawat yang sakit dan bagi air bersih untuk yang kehausan.","objectives":[{"itemId":"herbs","target":10},{"itemId":"water_bottle_01","target":6}],"rewards":{"exp":200,"rupiah":500},"prereqQuestId":null,"nextQuestId":null,"factionId":"mojang_beauty"},{"id":"contract_seafire","category":"contract","title":"Dibaptis Api","type":"hunt","description":"Seafire tidak butuh pengecut. Dunia lama harus dibakar habis, mulai dari para pengacau yang merayap di reruntuhan. Buktikan keberanianmu.","objectives":[{"enemyId":"ular","name":"Ular Berbisa","target":5,"enemyName":"Ular Berbisa"},{"enemyId":"anjing_liar","name":"Anjing Liar","target":4,"enemyName":"Anjing Liar"}],"rewards":{"exp":220,"rupiah":550},"prereqQuestId":null,"nextQuestId":null,"factionId":"seafire"},{"id":"contract_viking_bonex","category":"contract","title":"Hukum Rimba","type":"hunt","description":"Bagi Viking Bonex, hukum pasca-Collapse sederhana: yang kuat yang bertahan. Hancurkan para penindas pasar dan bandit jalanan dengan tanganmu sendiri.","objectives":[{"enemyId":"preman_pasar","name":"Preman Pasar Gelap","target":5,"enemyName":"Preman Pasar"},{"enemyId":"bandit_jakarta","name":"Bandit Jakarta","target":3,"enemyName":"Bandit Jakarta"}],"rewards":{"exp":250,"rupiah":600},"prereqQuestId":null,"nextQuestId":null,"factionId":"viking_bonex"},{"id":"contract_white_ghost","category":"contract","title":"Ujian Kemurnian","type":"hunt","description":"White Ghost menjaga kemurnian wilayahnya dari kontaminasi dunia yang hancur. Bersihkan para penyusup tanpa ampun, tanpa jejak, tanpa kompromi.","objectives":[{"enemyId":"penyusup_enclave","name":"Penyusup Enclave","target":6,"enemyName":"Preman Pasar"}],"rewards":{"exp":220,"kredit":5,"rupiah":550},"prereqQuestId":null,"nextQuestId":null,"factionId":"white_ghost"},{"category":"event","description":"Asap dari rimba timur sudah tiga hari tidak hilang. Siapkan perbekalan tim ekspedisi sebelum berangkat ke Kalimantan Wilds.","id":"karhutla_01_asap_rimba","nextQuestId":"karhutla_02_menara_pantau","objectives":[{"itemId":"water_bottle_01","target":8},{"itemId":"canned_food_01","target":4}],"prereqQuestId":"ch8_fajar_terbit","rewards":{"exp":200,"rupiah":400},"title":"Asap di Ujung Rimba","type":"collect"},{"category":"event","description":"Api bergerak melompat lewat semak kering. Bangun menara pantau agar arah api bisa dibaca sebelum mengepung.","id":"karhutla_02_menara_pantau","nextQuestId":"karhutla_03_jejak_panas","objectives":[{"itemId":"wood_plank","target":15},{"itemId":"rope","target":5}],"prereqQuestId":"karhutla_01_asap_rimba","rewards":{"exp":250,"rupiah":500},"title":"Menara Pantau Rimba","type":"collect"},{"category":"event","description":"Serigala yang kabur dari api memotong jalur ekspedisi. Bersihkan jalur itu agar tim bisa bergerak.","id":"karhutla_03_jejak_panas","nextQuestId":"karhutla_04_pos_pantau","objectives":[{"enemyId":"serigala","name":"Serigala Liar","target":3,"enemyName":"Serigala Cikapundung"}],"prereqQuestId":"karhutla_02_menara_pantau","rewards":{"exp":300,"rupiah":600},"title":"Jejak Panas","type":"hunt"},{"category":"event","description":"Pos pantau butuh rangka dan peralatan. Tanpa itu, titik api baru hanya bisa ditebak.","id":"karhutla_04_pos_pantau","nextQuestId":"karhutla_05_kabut_tidak_wajar","objectives":[{"itemId":"wood_plank","target":10},{"itemId":"scrap_metal","target":10}],"prereqQuestId":"karhutla_03_jejak_panas","rewards":{"exp":350,"rupiah":700},"title":"Pos Pantau Rimba","type":"collect"},{"category":"event","description":"Api ini muncul di tempat yang tidak seharusnya terbakar. Siapkan tim survei dan dengarkan apa yang mereka temukan.","id":"karhutla_05_kabut_tidak_wajar","nextQuestId":"karhutla_06_jalur_evakuasi","objectives":[{"itemId":"herbs","target":10},{"itemId":"bandage_01","target":5}],"prereqQuestId":"karhutla_04_pos_pantau","rewards":{"exp":300,"rupiah":600},"title":"Kabut yang Tidak Wajar","type":"collect"},{"category":"event","description":"Warga tiga dusun harus keluar sebelum malam. Buka jalur kedua lewat tepi rimba dengan tandu dan penanda.","id":"karhutla_06_jalur_evakuasi","nextQuestId":"karhutla_07_napas_terjebak","objectives":[{"itemId":"rope","target":12},{"itemId":"wood_plank","target":15}],"prereqQuestId":"karhutla_05_kabut_tidak_wajar","rewards":{"exp":400,"rupiah":800},"title":"Jalur Evakuasi","type":"collect"},{"category":"event","description":"Asap lebih berbahaya daripada api itu sendiri. Bawa air untuk kain penutup wajah dan perban untuk yang terluka saat berlari.","id":"karhutla_07_napas_terjebak","nextQuestId":"karhutla_08_dapur_pengungsian","objectives":[{"itemId":"water_bottle_01","target":10},{"itemId":"bandage_01","target":8}],"prereqQuestId":"karhutla_06_jalur_evakuasi","rewards":{"exp":400,"rupiah":800},"title":"Napas untuk yang Terjebak","type":"collect"},{"category":"event","description":"Pengungsi sudah berkumpul, dapur harus mengepul malam ini. Kumpulkan makanan dan air untuk dapur pengungsian.","id":"karhutla_08_dapur_pengungsian","nextQuestId":"karhutla_09_tabib_asap","objectives":[{"itemId":"canned_food_01","target":10},{"itemId":"water_bottle_01","target":6}],"prereqQuestId":"karhutla_07_napas_terjebak","rewards":{"exp":350,"rupiah":700},"title":"Dapur Pengungsian","type":"collect"},{"category":"event","description":"Luka bakar dan sesak asap butuh ramuan rimba. Kumpulkan herbal dan tapal untuk tabib.","id":"karhutla_09_tabib_asap","nextQuestId":"karhutla_10_anak_tertinggal","objectives":[{"itemId":"herbs","target":12},{"itemId":"herbal_poultice","target":4}],"prereqQuestId":"karhutla_08_dapur_pengungsian","rewards":{"exp":400,"rupiah":800},"title":"Tabib di Tengah Asap","type":"collect"},{"category":"event","description":"Seorang anak tertinggal di jalur pulang, dihalangi serigala yang panik. Buka jalan pulang untuknya.","id":"karhutla_10_anak_tertinggal","nextQuestId":"karhutla_11_hewan_panik","objectives":[{"enemyId":"serigala","name":"Serigala Liar","target":4,"enemyName":"Serigala Cikapundung"}],"prereqQuestId":"karhutla_09_tabib_asap","rewards":{"exp":450,"rupiah":900},"title":"Anak yang Tertinggal","type":"hunt"},{"category":"event","description":"Babi hutan dan beruang madu yang ketakutan masuk ke pemukiman. Halau mereka kembali ke rimba.","id":"karhutla_11_hewan_panik","nextQuestId":"karhutla_12_sekat_bakar","objectives":[{"enemyId":"babi_hutan","name":"Babi Hutan","target":3,"enemyName":"Babi Hutan"},{"enemyId":"beruang","name":"Beruang Madu","target":1,"enemyName":"Beruang"}],"prereqQuestId":"karhutla_10_anak_tertinggal","rewards":{"exp":500,"rupiah":1000},"title":"Hewan yang Panik","type":"hunt"},{"category":"event","description":"Air saja tidak cukup. Potong jalan api dengan sekat bakar dari kayu, supaya api kehabisan bahan bakar.","id":"karhutla_12_sekat_bakar","nextQuestId":"karhutla_13_rantai_air","objectives":[{"itemId":"wood_plank","target":20}],"prereqQuestId":"karhutla_11_hewan_panik","rewards":{"exp":550,"rupiah":1100},"title":"Sekat Bakar Pertama","type":"collect"},{"category":"event","description":"Air harus mengalir tanpa putus dari sumber ke garis api. Ini misi pemadaman terbesar dalam event ini.","id":"karhutla_13_rantai_air","nextQuestId":"karhutla_14_jaga_sumber_air","objectives":[{"itemId":"water_bottle_01","target":20}],"prereqQuestId":"karhutla_12_sekat_bakar","rewards":{"exp":700,"rupiah":1500,"kredit":5},"title":"Rantai Air","type":"collect"},{"category":"event","description":"Sumber air dikuasai pemburu suku yang menghalangi siapa pun membawa air. Rebut kembali sumber itu.","id":"karhutla_14_jaga_sumber_air","nextQuestId":"karhutla_15_angin_berbalik","objectives":[{"enemyId":"pemburu_suku","name":"Pemburu Suku","target":4,"enemyName":"Pemburu Suku"}],"prereqQuestId":"karhutla_13_rantai_air","rewards":{"exp":600,"rupiah":1200},"title":"Jaga Sumber Air","type":"hunt"},{"category":"event","description":"Angin berbalik dan tim harus mundur. Rawat tim yang kembali dengan air dan perban.","id":"karhutla_15_angin_berbalik","nextQuestId":"karhutla_16_hati_api","objectives":[{"itemId":"water_bottle_01","target":10},{"itemId":"bandage_01","target":10}],"prereqQuestId":"karhutla_14_jaga_sumber_air","rewards":{"exp":500,"rupiah":1000},"title":"Angin Berbalik","type":"collect"},{"category":"event","description":"Tinggal satu titik: jantung api di tengah rimba. Serang titik itu dengan air dan kayu untuk serangan terakhir.","id":"karhutla_16_hati_api","nextQuestId":"karhutla_17_abu_berbicara","objectives":[{"itemId":"water_bottle_01","target":20},{"itemId":"wood_plank","target":20}],"prereqQuestId":"karhutla_15_angin_berbalik","rewards":{"exp":800,"rupiah":1800,"kredit":5},"title":"Hati Api","type":"collect"},{"category":"event","description":"Api padam, tapi sisa peralatan di titik api pertama menunjukkan api ini sengaja dinyalakan. Kumpulkan sisanya.","id":"karhutla_17_abu_berbicara","nextQuestId":"karhutla_18_saksi_diam","objectives":[{"itemId":"scrap_metal","target":12},{"itemId":"spare_parts","target":5}],"prereqQuestId":"karhutla_16_hati_api","rewards":{"exp":600,"rupiah":1200},"title":"Abu yang Berbicara","type":"collect"},{"category":"event","description":"Seorang saksi melihat siapa yang membawa alat pembakar, tapi ia dibungkam oleh ketakutan. Singkirkan penjaganya.","id":"karhutla_18_saksi_diam","nextQuestId":"karhutla_19_kontrak_terbakar","objectives":[{"enemyId":"pemburu_suku","name":"Pemburu Suku","target":3,"enemyName":"Pemburu Suku"}],"prereqQuestId":"karhutla_17_abu_berbicara","rewards":{"exp":700,"rupiah":1400},"title":"Saksi yang Diam","type":"hunt"},{"category":"event","description":"Dalangnya terungkap: King Redbull, pembakar bayaran yang menyalakan rimba untuk pihak ketiga. Akhiri kontraknya.","id":"karhutla_19_kontrak_terbakar","nextQuestId":"karhutla_20_fajar_setelah_asap","objectives":[{"enemyId":"pemburu_suku","name":"Pemburu Suku","target":3,"enemyName":"Pemburu Suku"},{"enemyId":"king_redbull","name":"King Redbull","target":1,"enemyName":"Macan Kumbang"}],"prereqQuestId":"karhutla_18_saksi_diam","rewards":{"exp":1000,"rupiah":2500,"kredit":10},"title":"Kontrak yang Terbakar","type":"hunt"},{"category":"event","description":"Api padam dan dalang tumbang. Sekarang pulihkan rimba: air, herbal, dan makanan untuk penanaman kembali. Hadiah utama: Sub Skill Karhutla.","id":"karhutla_20_fajar_setelah_asap","nextQuestId":null,"objectives":[{"itemId":"water_bottle_01","target":10},{"itemId":"herbs","target":10},{"itemId":"canned_food_01","target":6}],"prereqQuestId":"karhutla_19_kontrak_terbakar","rewards":{"exp":900,"rupiah":2000,"kredit":15,"items":[{"itemId":"karhutla_fire_axe","qty":1}]},"title":"Fajar Setelah Asap","type":"collect"}];
  var QUEST_DIALOG = {"karhutla_01_asap_rimba":{"close":["Perbekalan sudah lengkap. Bagus. Sekarang kita tidak berangkat buta-buta. Kita berangkat dengan bekal."],"open":["Asap itu sudah tiga hari tidak hilang. Bukan asap dapur, bukan kabut pagi. Rimba di timur terbakar, dan angin membawanya ke arah pemukiman.","Aku butuh tim yang bisa jalan dulu sebelum api jalan lebih jauh. Siapkan air dan makanan kaleng. Kita berangkat selagi jalan masih bisa dilewati."],"portrait":"","speaker":"Kepala Pos Kalimantan"},"karhutla_02_menara_pantau":{"close":["Dari menara ini, titik api terlihat jelas. Sekarang kita tahu ke mana harus lari, dan ke mana harus melawan."],"open":["Api tidak bergerak lurus. Ia melompat lewat semak kering, lalu diam di tanah basah. Kalau kau tidak tahu polanya, kau akan dikepung dari belakang.","Bangun menara pantau dari kayu dan tali. Dari atas, kita bisa membaca arah api sebelum ia membaca kita."],"portrait":"assets/images/character/vn_bluetiger.png","speaker":"Pelacak Blue Tiger"},"karhutla_03_jejak_panas":{"close":["Jalur sudah bersih. Hewan-hewan itu sudah menjauh, dan kita bisa bergerak tanpa dikejar dari dua arah."],"open":["Serigala-serigala itu bukan menyerang karena lapar. Mereka kabur dari api, dan jalur kabur mereka memotong jalur kita.","Bersihkan jalur itu. Jangan biarkan hewan yang panik menjadi penghalang kedua setelah api."],"portrait":"assets/images/character/vn_bluetiger.png","speaker":"Pelacak Blue Tiger"},"karhutla_04_pos_pantau":{"close":["Pos sudah berdiri. Alat pantau sudah jalan. Mulai sekarang, setiap titik api baru akan ketahuan sebelum membesar."],"open":["Pos pantau tanpa bahan itu cuma tenda. Aku butuh kayu untuk rangka dan besi rongsokan untuk peralatan. Tanpa itu, kita cuma menebak-nebak.","Bawa materialnya. Nanti aku yang merakit, kau yang menjaga agar api tidak sampai ke sini dulu."],"portrait":"","speaker":"Teknisi Bandung Collective"},"karhutla_05_kabut_tidak_wajar":{"close":["Tim survei kembali dengan selamat, dan kabar yang mereka bawa menguatkan dugaanku. Api ini tidak sepenuhnya alami."],"open":["Rimba ini sudah kenal api. Api musim kemarau punya bau sendiri. Yang ini berbeda. Ia muncul di tempat yang tidak seharusnya terbakar.","Bawa herbal dan perban untuk tim survei. Dan dengarkan baik-baik: kalau kau menemukan sesuatu yang sengaja dibuat, jangan diam."],"portrait":"assets/images/enemies/dukun_bayangan.webp","speaker":"Dukun Suku"},"karhutla_06_jalur_evakuasi":{"close":["Jalur evakuasi sudah terbuka dan ditandai. Sekarang warga punya jalan keluar, bukan cuma doa."],"open":["Warga di tiga dusun harus keluar sebelum malam. Jalan utama sudah tertutup asap, jadi kita buka jalur kedua lewat tepi rimba.","Tali untuk tandu dan penanda, kayu untuk jembatan darurat. Kalau jalur ini gagal, mereka terjebak di antara api dan sungai."],"portrait":"","speaker":"Kepala Pos Kalimantan"},"karhutla_07_napas_terjebak":{"close":["Mereka yang terjebak sudah bisa bernapas lagi. Ada yang batuk, ada yang lemas, tapi tidak ada yang tertinggal."],"open":["Yang paling berbahaya dari kebakaran bukan apinya, tapi asapnya. Orang bisa pingsan sebelum sempat berlari.","Bawa air dan perban. Air untuk membasahi kain penutup wajah, perban untuk yang sudah terluka saat berlari."],"portrait":"","speaker":"Tabib Mojang Beauty"},"karhutla_08_dapur_pengungsian":{"close":["Dapur sudah mengepul. Malam ini, setidaknya perut mereka terisi. Besok kita pikirkan langkah berikutnya."],"open":["Pengungsi sudah berkumpul, tapi dapur belum berasap. Orang yang lapar tidak bisa berpikir jernih, apalagi berjalan jauh.","Kumpulkan makanan kaleng. Dapur harus jalan malam ini, sebelum dingin dan putus asa datang bersamaan."],"portrait":"","speaker":"Kepala Pos Kalimantan"},"karhutla_09_tabib_asap":{"close":["Ramuan sudah dibagikan. Yang sesak mulai bisa tidur, yang luka mulai berhenti mengeluh. Rimba masih memberi, meski sedang terbakar."],"open":["Luka bakar dan sesak asap tidak bisa diobati dengan keberanian saja. Rimba menyediakan obatnya, kalau kau tahu di mana mencarinya.","Bawa herbal segar dan perban. Aku akan meramu, kau yang memastikan ramuan itu sampai ke yang membutuhkan."],"portrait":"assets/images/enemies/dukun_bayangan.webp","speaker":"Dukun Suku"},"karhutla_10_anak_tertinggal":{"close":["Anak itu sudah kembali ke pengungsian. Ia diam saja, tapi ibunya menangis. Itu cukup sebagai kabar baik hari ini."],"open":["Ada anak yang tertinggal di jalur pulang. Serigala yang panik menghalangi jalan itu, dan anak itu tidak berani bergerak.","Usir serigala itu. Jangan kejar sampai ke dalam api, cukup buka jalan pulang untuknya."],"portrait":"assets/images/character/vn_bluetiger.png","speaker":"Pelacak Blue Tiger"},"karhutla_11_hewan_panik":{"close":["Pemukiman sudah tenang lagi. Hewan-hewan itu kembali ke rimba, dan kita tidak perlu menambah korban hari ini."],"open":["Babi hutan dan beruang madu sudah masuk ke pemukiman. Mereka bukan musuh, mereka korban yang ketakutan. Tapi ketakutan itu tetap bisa melukai.","Halau mereka keluar dari pemukiman, jangan biarkan mereka mengobrak-abrik dapur dan tenda pengungsi."],"portrait":"assets/images/character/vn_bluetiger.png","speaker":"Pelacak Blue Tiger"},"karhutla_12_sekat_bakar":{"close":["Sekat pertama sudah jadi. Api berhenti di garis itu, seperti orang yang kehabisan napas. Ini baru awal, tapi ini bukti cara ini bekerja."],"open":["Melawan api dengan air saja tidak cukup. Kita harus memotong jalannya. Tebang jalur kosong di depan api, supaya ia kehabisan bahan bakar.","Kayu hasil tebang itu jangan dibuang. Kita pakai untuk pos dan jembatan. Api yang kita potong, kita pakai untuk bertahan."],"portrait":"","speaker":"Teknisi Bandung Collective"},"karhutla_13_rantai_air":{"close":["Rantai air tidak putus. Garis api basah, dan untuk pertama kalinya sejak kebakaran ini mulai, api mundur."],"open":["Ini misi paling berat. Air harus mengalir tanpa putus dari sumber ke garis api. Satu orang berhenti, rantai putus, api maju lagi.","Kumpulkan air sebanyak-banyaknya. Jangan hitung botolnya, hitung napas warga yang bergantung pada rantai ini."],"portrait":"","speaker":"Kepala Pos Kalimantan"},"karhutla_14_jaga_sumber_air":{"close":["Sumber air kembali terbuka untuk semua. Tidak ada lagi yang bisa memeras air di tengah kebakaran."],"open":["Sumber air itu nyawa kita. Dan ada yang mencoba menguasainya selagi semua orang sibuk memadamkan api.","Pemburu suku yang berjaga di sana bukan penjaga. Mereka menghalangi siapa pun yang membawa air. Singkirkan mereka."],"portrait":"assets/images/character/vn_bluetiger.png","speaker":"Pelacak Blue Tiger"},"karhutla_15_angin_berbalik":{"close":["Tim sudah kembali dan dirawat. Mundur bukan kalah. Mundur adalah cara supaya kita masih bisa melawan besok."],"open":["Angin berbalik. Api yang tadi mundur sekarang datang dari arah yang tidak kita jaga. Tim harus mundur, dan yang mundur itu tetap bisa terluka.","Siapkan air dan perban untuk tim yang kembali. Jangan tanya kenapa mereka mundur. Tanya apa yang mereka butuhkan."],"portrait":"","speaker":"Tabib Mojang Beauty"},"karhutla_16_hati_api":{"close":["Jantung api padam. Asap masih ada, tapi tidak lagi mengejar. Rimba mulai bisa bernapas, dan kita juga."],"open":["Tinggal satu titik: jantung api di tengah rimba. Kalau titik ini padam, sisanya hanya bara yang bisa kita injak satu per satu.","Air dan kayu untuk serangan terakhir. Jangan setengah-setengah. Api yang dibiarkan setengah padam akan bangun lagi malam ini."],"portrait":"","speaker":"Kepala Pos Kalimantan"},"karhutla_17_abu_berbicara":{"close":["Sisa peralatan itu jelas: ada yang sengaja menyalakan api, dengan alat yang sengaja dibawa. Ini bukan kecelakaan."],"open":["Api sudah padam, tapi pertanyaan belum. Aku menemukan sisa peralatan di titik api pertama. Bukan peralatan pemadam, bukan peralatan petani.","Kumpulkan besi rongsokan dan suku cadang dari sisa itu. Abu bisa berbohong, tapi logam tidak."],"portrait":"","speaker":"Teknisi Bandung Collective"},"karhutla_18_saksi_diam":{"close":["Saksi itu akhirnya bicara. Namanya satu, dan nama itu akan kita kejar sampai ke ujung rimba."],"open":["Ada saksi yang melihat siapa yang membawa alat itu. Ia diam karena takut. Dan yang membuatnya takut masih berkeliaran.","Lindungi saksi itu. Singkirkan yang menghalanginya bicara. Kebenaran tidak akan datang sendiri kalau ketakutan masih dijaga."],"portrait":"assets/images/enemies/dukun_bayangan.webp","speaker":"Dukun Suku"},"karhutla_19_kontrak_terbakar":{"close":["King Redbull tumbang. Kontraknya terbakar bersama apinya. Siapa yang membayarnya, itu urusan berikutnya. Hari ini, rimba bebas darinya."],"open":["Jadi kau yang memadamkan api itu. Sayang sekali. Api itu pesanan, dan pesanan yang gagal harus dibayar dengan sesuatu.","Aku King Redbull. Aku yang menyalakan rimba ini untuk pihak yang membayar. Dan kau sudah merusak kontrakku."],"portrait":"assets/images/enemies/king_redbull.webp","speaker":"King Redbull"},"karhutla_20_fajar_setelah_asap":{"close":["Fajar setelah asap akhirnya datang. Rimba tidak kembali seperti dulu, tapi ia hidup lagi. Dan kau, penjaga rimba, akan selalu diingat di sini.","Sebagai tanda, kau menerima Sub Skill Karhutla. Kayumu dari Scavenge kini berlipat, dan rimba akan lebih mudah memberimu kayu."],"open":["Api padam, dalang tumbang, tapi rimba belum sembuh. Yang tersisa adalah abu, dan abu harus ditanami lagi.","Bawa air, herbal, dan makanan untuk pemulihan. Ini bukan lagi misi memadamkan, ini misi menghidupkan kembali."],"portrait":"","speaker":"Kepala Pos Kalimantan"},"prolog_build_fortress":{"speaker":"Kepala Benteng","portrait":"","open":["Wilayah ini belum bisa disebut tempat berlindung. Dindingnya bolong, gerbangnya miring, dan malam pertama selalu paling berbahaya.","Kumpulkan materialnya. Kayu, besi, dan perbekalan. Benteng tidak dibangun dengan harapan, tapi dengan bahan."],"close":["Benteng sudah berdiri. Malam ini, untuk pertama kalinya, kita bisa tidur tanpa menjaga pintu bergiliran. Terima kasih."]},"prolog_hunt_wildlife":{"speaker":"Pemburu Senior","portrait":"","open":["Benteng sudah kuat, tapi hewan di sekitarnya makin berani. Mereka mencium dapur kita dari jauh.","Buru dan kurangi populasi mereka. Jangan biarkan mereka menganggap benteng ini sebagai tempat makan."],"close":["Jalur sekitar benteng sudah tenang. Hewan-hewan itu belajar menjauh, dan kita belajar bertahan."]},"ch1_jakarta_sinyal":{"speaker":"Suara Parau","portrait":"","open":["... Proyek Fajar ... Jakarta ... menara ... suara ini ... kalau kau mendengar ini, cari menara itu ...","Sinyal itu terputus sebelum sempat menjelaskan. Tapi satu nama tertinggal di kepalamu: Proyek Fajar."],"close":["Sinyal itu bukan kebetulan. Seseorang di Jakarta masih mencoba menghubungi dunia luar. Dan sekarang, kau yang mendengarnya."]},"ch2_jakarta_markas":{"speaker":"Pemandu Jakarta","portrait":"","open":["Menara itu dikuasai bandit. Mereka memakai sinyalnya untuk memancing siapa pun yang masih percaya pada dunia lama.","Rebut menara itu. Bukan karena menaranya, tapi karena apa yang disembunyikannya."],"close":["Menara sudah kembali. Di dalamnya, ada koordinat samar menuju Surabaya. Jejak Proyek Fajar makin jelas."]},"ch3_surabaya_informasi":{"speaker":"Pedagang Surabaya","portrait":"","open":["Informasi di sini bukan barang gratis. Pedagang tahu soal Proyek Fajar, tapi pengetahuan itu dibayar dengan barang, bukan janji.","Bawa apa yang mereka minta. Di Surabaya, kejujuran diukur dari apa yang kau bawa di tas, bukan dari kata-katamu."],"close":["Informasi sudah di tangan. Bandung. Bunker riset yang terbakar. Di sanalah arsip itu disimpan, kalau masih ada yang tersisa."]},"ch4_bandung_arsip":{"speaker":"Peneliti Bandung","portrait":"","open":["Arsip Proyek Fajar ada di bunker ini, tapi bunker ini terbakar dan dijaga oleh mereka yang tidak ingin arsip itu dibaca.","Kami butuh orang yang berani masuk. Peneliti tidak bisa bertarung, tapi kami bisa membaca apa yang kau bawa keluar."],"close":["Arsip sudah selamat. Data dari Bandung menunjuk ke sebuah brankas di Bali. Jejak ini belum putus."]},"ch5_bali_penjaga":{"speaker":"Penjaga Enclave","portrait":"","open":["Enclave tidak percaya pada orang asing. Banyak yang datang dengan janji, sedikit yang pulang dengan izin.","Buktikan dirimu lewat ujian kami. Bukan dengan kata-kata, tapi dengan apa yang kau lakukan di hadapan penjaga."],"close":["Kau lulus ujian. Brankas itu ada di dalam, dan isinya bukan harta. Isinya peta menuju jantung rimba Kalimantan."]},"ch6_kalimantan_jejak":{"speaker":"Dukun Suku","portrait":"assets/images/enemies/dukun_bayangan.webp","open":["Peta tua itu menunjuk ke pedalaman. Fasilitas Proyek Fajar tersembunyi di sana, dijaga rimba dan mereka yang menganggapnya keramat.","Siapkan perbekalan untuk ekspedisi jauh. Rimba tidak mengampuni orang yang berangkat setengah-setengah."],"close":["Perbekalan sudah lengkap. Jalan ke jantung rimba sudah terbuka. Pergilah sebelum rimba berubah pikiran."]},"ch7_kalimantan_fasilitas":{"speaker":"Penjaga Fasilitas","portrait":"","open":["Fasilitas itu nyata, tapi tidak ada jalan damai menuju pintu utamanya. Binatang buas dan pemburu suku menganggap tempat itu keramat.","Kalau kau memaksa masuk, kau harus melewati mereka. Tidak ada negosiasi dengan penjaga yang sudah bersumpah."],"close":["Pintu utama sudah terbuka. Di dalamnya, inti Proyek Fajar menunggu. Kau sudah sejauh ini, jangan berhenti di ambang."]},"ch8_fajar_terbit":{"speaker":"Teknisi Bandung Collective","portrait":"","open":["Di depanmu ada reaktor purwarupa. Satu mesin yang bisa menerangi lima wilayah sekaligus, kalau kau berani menyalakannya.","Kumpulkan komponen terakhir dan peralatan medis untuk tim yang akan menjaganya. Fajar tidak terbit sendiri."],"close":["Fajar sudah terbit. Lima wilayah kini punya cahaya yang sama. Dan ceritamu, dari benteng pertama sampai ke sini, sudah lengkap. Untuk sekarang."]},"side_pedagang_kehausan":{"speaker":"Pedagang Keliling","portrait":"","open":["Airku habis di tengah perjalanan. Daganganku masih ada, tapi tenggorokanku sudah tidak bisa diajak bicara.","Bawakan aku air bersih. Sebagai balas budi, aku tidak akan melupakan siapa yang menolong pedagang di jalan."],"close":["Air itu menyelamatkan perjalananku. Dagangan bisa dicari lagi, nyawa tidak. Terima kasih, kawan."]},"side_bersihkan_pasar":{"speaker":"Pedagang Surabaya","portrait":"","open":["Preman pasar gelap makin meresahkan pedagang kecil. Mereka memalak, mengancam, dan membuat pasar jadi tempat takut.","Usir mereka. Pasar harus jadi tempat dagang, bukan tempat pemerasan."],"close":["Pasar sudah tenang lagi. Pedagang kecil bisa berdagang tanpa menoleh ke belakang setiap lima menit."]},"side_suku_cadang_langka":{"speaker":"Peneliti Bandung","portrait":"","open":["Kolektif sedang meriset alat baru, tapi suku cadang kami tidak cukup. Reruntuhan dan penjaga otomatis rusak menyimpan apa yang kami butuhkan.","Kumpulkan suku cadang itu. Riset tidak jalan tanpa bahan, dan bahan tidak datang sendiri."],"close":["Suku cadang sudah lengkap. Riset bisa lanjut, dan alat baru itu suatu hari mungkin menyelamatkan lebih banyak orang daripada senjata."]},"side_jakarta_pengungsi":{"speaker":"Kepala Pengungsi","portrait":"","open":["Kami bertahan di basement apartemen roboh. Persediaan menipis, dan anak-anak mulai kelaparan. Kami tidak minta banyak, hanya cukup untuk bertahan.","Bawakan persediaan untuk kami. Di reruntuhan ini, setiap kaleng makanan adalah satu hari lagi untuk hidup."],"close":["Persediaan sudah sampai. Anak-anak sudah makan malam ini. Kami tidak akan melupakan siapa yang datang saat tidak ada yang datang."]},"side_jakarta_reruntuhan":{"speaker":"Tukang Besi","portrait":"","open":["Pagar pertahanan pos terdepan jebol diserang bandit. Aku bisa menempa ulang, tapi aku kehabisan besi tua dan batu.","Bawakan material itu. Pagar yang kuat adalah perbedaan antara pos yang bertahan dan pos yang jadi cerita."],"close":["Pagar sudah ditempa ulang, lebih kuat dari sebelumnya. Pos ini aman lagi, untuk sekarang."]},"side_surabaya_konvoi":{"speaker":"Kepala Konvoi","portrait":"","open":["Konvoi dagang harus melewati teritori preman pasar gelap. Mereka tidak menyerang konvoi yang dikawal, tapi mereka menyerang konvoi yang sendirian.","Kawal kami sampai lewat. Pastikan tidak ada yang berani mendekat."],"close":["Konvoi sudah lewat dengan selamat. Dagangan sampai, pedagang selamat, dan preman itu belajar bahwa konvoi ini tidak sendirian."]},"side_bandung_obat":{"speaker":"Tabib Kolektif","portrait":"","open":["Wabah demam melanda barak pengungsi. Aku merawat yang sakit, tapi herbal dan perbanku habis lebih cepat daripada pasien datang.","Bawakan herbal segar dan perban. Setiap ramuan adalah satu orang yang tidak jadi demam semalaman."],"close":["Obat sudah cukup untuk semua barak. Demam mulai turun. Terima kasih sudah datang sebelum wabah ini jadi cerita duka."]},"side_bali_upacara":{"speaker":"Penjaga Enclave","portrait":"","open":["Enclave akan menggelar upacara untuk para penjaga yang gugur. Upacara tidak bisa digelar tanpa sesaji yang layak.","Bantu siapkan herbal dan makanan untuk sesaji. Menghormati yang gugur adalah cara kami mengingat kenapa kami masih menjaga."],"close":["Sesaji sudah lengkap. Upacara bisa digelar dengan layak. Para penjaga yang gugur tidak dilupakan."]},"side_bali_penyusup":{"speaker":"Penjaga Enclave","portrait":"","open":["Penyusup terlihat menyelinap lewat pesisir selatan malam ini. Kalau mereka mencapai gerbang dalam, Enclave tidak lagi aman.","Cegat mereka sebelum gerbang dalam. Jangan biarkan mereka melihat apa yang kami lindungi."],"close":["Pesisir sudah bersih. Gerbang dalam tetap tertutup, dan Enclave tetap menjadi tempat yang sulit ditembus."]},"side_kalimantan_ramuan":{"speaker":"Dukun Suku","portrait":"assets/images/enemies/dukun_bayangan.webp","open":["Aku meramu obat kuat dari bisa ular dan herbal rimba. Bahan segar itu mahal harganya, karena rimba tidak memberikannya dengan mudah.","Bawakan bisa dan herbal itu. Aku berani membayar mahal untuk bahan yang benar-benar segar."],"close":["Ramuan sudah jadi, dan khasiatnya seperti yang dijanjikan. Rimba memberi, dukun meramu, kau yang mengantar. Lingkaran itu lengkap."]},"contract_blue_tiger":{"speaker":"Ketua Blue Tiger","portrait":"assets/images/character/vn_bluetiger.png","open":["Blue Tiger hanya menerima pemburu sejati. Kami membaca medan dari jejak, dan jejakmu akan bicara lebih jujur daripada kata-katamu.","Buktikan insting berburumu. Tumbangkan binatang buas yang meneror jalur air kami."],"close":["Kau berburu seperti harimau: sabar, tepat, dan tanpa ragu. Blue Tiger menerimamu."]},"contract_mojang_beauty":{"speaker":"Perwakilan Mojang Beauty","portrait":"","open":["Mojang Beauty percaya semua jalan bertahan hidup punya nilai. Tidak ada satu jalan yang benar untuk semua orang.","Tunjukkan keseimbanganmu: rawat yang sakit, bagi air bersih, dan jangan memilih satu jalan sambil menghina jalan lain."],"close":["Keseimbanganmu sudah terbukti. Mojang Beauty menerimamu, apa pun jalan yang kau pilih sebelumnya."]},"contract_seafire":{"speaker":"Komandan Seafire","portrait":"assets/images/character/vn_seafire.png","open":["Seafire tidak butuh pengecut. Dunia lama harus dibakar habis, mulai dari para pengacau yang merayap di reruntuhan.","Buktikan keberanianmu. Api tidak menunggu orang yang ragu."],"close":["Kau sudah dibaptis api. Seafire menerimamu, dan apimu kini menyala bersama kami."]},"contract_viking_bonex":{"speaker":"Ketua Viking Bonex","portrait":"","open":["Bagi Viking Bonex, hukumnya sederhana: yang kuat yang bertahan. Yang lemah tidak ditolong dengan kata-kata, tapi dengan kekuatan.","Hancurkan para penindas pasar dan bandit jalanan dengan tanganmu. Tunjukkan bahwa kau kuat."],"close":["Kekuatanmu sudah terbukti. Viking Bonex menerimamu. Di sini, yang kuat tidak perlu menjelaskan dirinya."]},"contract_white_ghost":{"speaker":"Penjaga White Ghost","portrait":"assets/images/character/vn_whiteghost.png","open":["White Ghost menjaga kemurnian wilayahnya dari kontaminasi dunia yang hancur. Tidak ada kompromi, tidak ada jejak, tidak ada ampun.","Bersihkan para penyusup itu. Kemurnian dijaga dengan tindakan, bukan dengan doa."],"close":["Wilayah sudah bersih, tanpa jejak. White Ghost menerimamu. Kemurnian itu kini juga menjadi tanggung jawabmu."]}};
  var TILE_ICONS = {
    tree: '<img class="tile-img" src="images/battle/pohon.webp" alt="Pohon">',
    rock: '<img class="tile-img" src="images/battle/batu.webp" alt="Batu">',
    stump: '<img class="tile-img" src="images/battle/tunggul.webp" alt="Tunggul">',
    bush: '<img class="tile-img" src="images/battle/semak.webp" alt="Semak">'
  };
  var SVG_RUN = '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="13" cy="4" r="2" fill="#4a3a1e"/><path d="M13 7 L10 12 L12 15 L11 21 M13 7 L16 10 L19 9 M10 12 L6 14 M12 15 L16 19 L17 21" stroke="#4a3a1e" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_BAG = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 2 h6 v3 H9 Z M7 6 h10 v3 H7 Z M8 9 h8 l-1 12 a1 1 0 0 1 -1 1 H10 a1 1 0 0 1 -1 -1 Z" fill="#4a3a1e"/></svg>';
  var combatOpen = false;
  var combat = null;
  var combatReturn = "loot";
  function cheb(a, b) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)); }
  function hitChance(dist) { return Math.max(25, Math.min(97, 92 - dist * 4)); }
  function rollCrit(chance) { return Math.random() * 100 < (typeof chance === "number" ? chance : 10); }
  function weaponDmg(w, critChance) {
    var dmg = w.dmgMin + Math.floor(Math.random() * (w.dmgMax - w.dmgMin + 1));
    var crit = rollCrit(critChance);
    if (crit) { dmg = Math.round(dmg * 1.5); }
    return { dmg: dmg, crit: crit };
  }
  function tileAt(x, y) { return combat.tiles[y * COMBAT_COLS + x]; }
  function tileBlocked(x, y) {
    var t = tileAt(x, y);
    return t.type === "tree" || t.type === "rock" || t.type === "stump";
  }
  function bfsFrom(sx, sy, maxCost) {
    var dist = {}, prev = {};
    var q = [{ x: sx, y: sy }];
    dist[sx + "," + sy] = 0;
    while (q.length) {
      var c = q.shift();
      var d = dist[c.x + "," + c.y];
      if (d >= maxCost) { continue; }
      var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var i = 0; i < 4; i++) {
        var nx = c.x + dirs[i][0], ny = c.y + dirs[i][1];
        if (nx < 0 || ny < 0 || nx >= COMBAT_COLS || ny >= COMBAT_ROWS) { continue; }
        var k = nx + "," + ny;
        if (dist[k] !== undefined) { continue; }
        if (tileBlocked(nx, ny)) { continue; }
        if (nx === combat.ex && ny === combat.ey) { continue; }
        dist[k] = d + 1; prev[k] = c.x + "," + c.y;
        q.push({ x: nx, y: ny });
      }
    }
    return { dist: dist, prev: prev };
  }
  function genTiles() {
    var tiles = [];
    for (var y = 0; y < COMBAT_ROWS; y++) {
      for (var x = 0; x < COMBAT_COLS; x++) { tiles.push({ x: x, y: y, type: "empty" }); }
    }
    var blocking = ["tree", "rock", "stump"];
    var placed = 0, guard = 0;
    while (placed < 8 && guard < 200) {
      guard++;
      var rx = Math.floor(Math.random() * COMBAT_COLS), ry = Math.floor(Math.random() * COMBAT_ROWS);
      if ((rx === 0 && ry === 6) || (rx === 6 && ry === 0)) { continue; }
      var t = tiles[ry * COMBAT_COLS + rx];
      if (t.type !== "empty") { continue; }
      t.type = blocking[Math.floor(Math.random() * blocking.length)];
      placed++;
    }
    var bushes = 0; guard = 0;
    while (bushes < 4 && guard < 200) {
      guard++;
      var bx = Math.floor(Math.random() * COMBAT_COLS), by = Math.floor(Math.random() * COMBAT_ROWS);
      if ((bx === 0 && by === 6) || (bx === 6 && by === 0)) { continue; }
      var bt = tiles[by * COMBAT_COLS + bx];
      if (bt.type !== "empty") { continue; }
      bt.type = "bush"; bushes++;
    }
    return tiles;
  }
  function openCombat(from) {
    var s = loadSave(); if (!s || combatOpen) { return; }
    combatOpen = true;
    combatReturn = from || "loot";
    var e = pickEnemy();
    combat = { enemy: e, px: 0, py: 6, ex: 6, ey: 0, ehp: e.hp, earmor: 0, parmor: armorDef(s), defPool: armorDef(s), pStatus: [], eStatus: [], defRendahAdded: false, ap: MAX_AP, maxAp: MAX_AP, weapon: (s.equipment && s.equipment.weapon && ITEMS[s.equipment.weapon]) ? s.equipment.weapon : "fist", weapon2: (s.equipment && s.equipment.weapon2 && ITEMS[s.equipment.weapon2]) ? s.equipment.weapon2 : null, pendingAction: null, acted: false, over: false, lock: false, enemyPending: false, flashCell: null, tiles: null };
    combat.tiles = genTiles();
    $("loot").classList.add("hidden");
    $("map").classList.add("hidden");
    $("bag").classList.add("hidden");
    $("combat").classList.remove("hidden");
    $("banner").classList.add("hidden");
    $("btnCombatBack").classList.add("hidden");
    $("combatItemList").classList.add("hidden");
    $("combatLog").textContent = e.name + " menghadang! Pilih Pindah atau senjata di kiri, lalu ketuk petak tujuan.";
    AudioMan.playBgm("battle");
    renderCombat();
    refreshHud();
  }
  function setTurnTag(isPlayer) {
    var tag = $("turnTag");
    tag.textContent = isPlayer ? "Giliranmu" : "Giliran Musuh";
    tag.classList.toggle("enemyTurn", !isPlayer);
  }
  function showFloat(x, y, text, cls) {
    var wrap = $("boardWrap"), board = $("board");
    var cell = board.children[y * COMBAT_COLS + x];
    if (!wrap || !cell) { return; }
    var wr = wrap.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    var f = document.createElement("div");
    f.className = "dmgFloat" + (cls ? " " + cls : "");
    f.textContent = text;
    f.style.left = (cr.left - wr.left + cr.width / 2) + "px";
    f.style.top = (cr.top - wr.top + cr.height / 2) + "px";
    wrap.appendChild(f);
    setTimeout(function () { if (f.parentNode) { f.parentNode.removeChild(f); } }, 1000);
  }
  function renderCombat() {
    var s = loadSave(); if (!s || !combat) { return; }
    $("pName").textContent = s.name || "Penyintas";
    $("hpFill").style.width = Math.max(0, s.hp) + "%";
    $("hpVal").textContent = Math.max(0, s.hp) + "/100";
    $("armFill").style.width = (combat.parmor > 0 ? Math.round(combat.defPool / combat.parmor * 100) : 0) + "%";
    $("armVal").textContent = combat.defPool + "/" + combat.parmor;
    var pips = $("apPips");
    pips.innerHTML = "";
    for (var i = 0; i < combat.maxAp; i++) {
      var pip = document.createElement("span");
      pip.className = "pip" + (i < combat.ap ? " filled" : "");
      pip.innerHTML = '<span class="apDot"></span>';
      pips.appendChild(pip);
    }
    if (combat.over) { $("turnTag").textContent = "Selesai"; }
    else { setTurnTag(!combat.lock); }
    renderActions();
    renderEnemyStrip();
    renderBoard();
    $("fleeBtn").classList.toggle("disabled", combat.over || combat.lock);
    $("endTurnBtn").classList.toggle("disabled", combat.over || combat.lock);
  }
  function renderActions() {
    var row = $("actionRow");
    row.innerHTML = "";
    var s = loadSave(); if (!s || !combat) { return; }
    var dis = combat.over || combat.lock;
    function actCard(opts) {
      var btn = document.createElement("div");
      btn.className = "actBtn" + (opts.active ? " active" : "") + (opts.disabled ? " disabled" : "");
      var stats = opts.stats.map(function (t) { return "<span>" + t + "</span>"; }).join("");
      btn.innerHTML = (opts.apCost === null ? '' : '<div class="apBadge">' + opts.apCost + ' AP</div>') + '<div class="actBody"><div class="actIcon">' + opts.icon + '</div><div class="actMeta"><div class="lbl">' + opts.name + '</div><div class="actStats">' + stats + '</div></div></div>';
      btn.addEventListener("click", opts.onClick);
      row.appendChild(btn);
      return btn;
    }
    actCard({ name: "Pindah", icon: '<img src="images/battle/aksi-pindah.webp" alt="Pindah">', apCost: 1, stats: ["1 AP/petak"], active: combat.pendingAction === "move", disabled: dis || combat.ap < 1, onClick: function () {
      if (dis || combat.ap < 1) { return; }
      combat.pendingAction = combat.pendingAction === "move" ? null : "move";
      renderCombat();
    }});
    /* Ala ES: battle hanya menampilkan senjata yang terpasang
       (equipment.weapon). Tidak ada senjata = Tinju. Senjata yang
       hanya tersimpan di tas tidak muncul di sini. */
    function weaponCard(key, cadangan) {
      var w = weaponFor(key);
      var sv = loadSave();
      var dist = cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey });
      var hc = hitChance(dist);
      var statList = [w.dmgMin + "–" + w.dmgMax, dist <= w.range ? hc + "% kena" : "di luar jangkauan"];
      var ammoHabis = false;
      if (w.ammo) {
        var sisa = (sv && sv.inventory[w.ammo]) || 0;
        statList.push(ITEMS[w.ammo].name + " x" + sisa);
        ammoHabis = sisa <= 0;
      }
      if (cadangan) { statList.push("cadangan"); }
      actCard({ name: w.name, icon: key === "fist" ? '<img src="images/battle/aksi-tinju.webp" alt="Tinju">' : '<img src="images/items/' + ITEMS[key].icon + '" alt="' + w.name + '">', apCost: w.apCost, stats: ammoHabis ? ["amunisi habis"] : statList, active: combat.pendingAction === key, disabled: dis || combat.ap < w.apCost || ammoHabis, onClick: function () {
        if (dis || combat.lock || combat.over || combat.ap < w.apCost || ammoHabis) { return; }
        combat.weapon = key;
        var dd = cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey });
        if (dd <= w.range) { combat.pendingAction = key; playerAttack(); return; }
        combat.pendingAction = combat.pendingAction === key ? null : key;
        renderCombat();
      }});
    }
    weaponCard(combat.weapon || "fist", false);
    if (combat.weapon2) { weaponCard(combat.weapon2, true); }
    actCard({ name: "Pakai Item", icon: '<img src="images/battle/aksi-pakai-item.webp" alt="Pakai Item">', apCost: 0, stats: ["consumable"], active: false, disabled: dis, onClick: function () { toggleCombatItems(); } });
    if (!combat.weapon2) {
      var kosong = actCard({ name: "Slot Kosong", icon: '<img src="images/battle/aksi-slot-kosong.webp" alt="Slot Kosong">', apCost: null, stats: ["senjata cadangan"], active: false, disabled: true, onClick: function () {} });
      kosong.classList.add("slot-empty");
    }
  }
  function renderEnemyStrip() {
    var strip = $("enemyStrip");
    strip.innerHTML = "";
    if (!combat) { return; }
    var e = combat.enemy;
    var card = document.createElement("div");
    card.className = "eCard" + ((!combat.over && combat.pendingAction && combat.pendingAction !== "move") ? " targetable" : "");
    var iconHtml = e.img ? '<img src="' + e.img + '" alt="' + e.name + '">' : e.letter;
    card.innerHTML = '<div class="eIcon">' + iconHtml + '</div><div class="eBody"><div class="eName">' + e.name + '</div>' + statusLabelsHtml(combat.eStatus) + '<div class="eHpTrack"><div class="eHpFill" style="width:' + Math.max(0, combat.ehp / e.hp * 100) + '%"></div></div><div class="eHpVal">' + Math.max(0, combat.ehp) + '/' + e.hp + '</div><div class="eMeta"><span>DEF 0</span><span class="dmg">Serangan ' + e.dmgMin + '-' + e.dmgMax + '</span></div></div>';
    card.addEventListener("click", function () {
      if (!combat || combat.over || combat.lock) { return; }
      if (combat.pendingAction && combat.pendingAction !== "move") { playerAttack(); }
    });
    strip.appendChild(card);
  }
  function renderBoard() {
    var board = $("board");
    board.innerHTML = "";
    if (!combat) { return; }
    var s = loadSave();
    var moveSet = {};
    if (combat.pendingAction === "move" && !combat.over && !combat.lock) {
      var bfs = bfsFrom(combat.px, combat.py, combat.ap);
      moveSet = bfs.dist;
    }
    var atkRange = 0;
    if (combat.pendingAction && combat.pendingAction !== "move" && !combat.over && !combat.lock) {
      var w = weaponFor(combat.pendingAction);
      atkRange = w.range;
    }
    for (var y = 0; y < COMBAT_ROWS; y++) {
      for (var x = 0; x < COMBAT_COLS; x++) {
        (function (cx, cy) {
          var t = tileAt(cx, cy);
          var cell = document.createElement("div");
          cell.className = "tile" + (tileBlocked(cx, cy) ? " blocked" : "");
          if (TILE_ICONS[t.type]) { cell.innerHTML = TILE_ICONS[t.type]; }
          if (moveSet[cx + "," + cy] !== undefined && !(cx === combat.px && cy === combat.py)) { cell.classList.add("moveHint"); }
          var isPlayer = combat.px === cx && combat.py === cy;
          var isEnemy = combat.ex === cx && combat.ey === cy;
          if (atkRange > 0 && !isEnemy) {
            var d = cheb({ x: cx, y: cy }, { x: combat.px, y: combat.py });
            if (d <= atkRange && d > 0) { cell.classList.add("atkHint"); }
          }
          if (isPlayer || isEnemy) {
            var tok = document.createElement("div");
            tok.className = "unitTok " + (isPlayer ? "playerTok" : "enemyTok");
            if (isEnemy && atkRange > 0 && cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey }) <= atkRange) { tok.classList.add("selectedTarget"); }
            if (combat.flashCell && combat.flashCell.x === cx && combat.flashCell.y === cy) { tok.classList.add("hitFlash"); }
            if (combat.walkWho === (isPlayer ? "player" : "enemy")) { tok.classList.add("walking"); }
            if ((isPlayer && combat.faceP < 0) || (isEnemy && combat.faceE < 0)) { tok.classList.add("faceLeft"); }
            if (isPlayer) {
              tok.innerHTML = '<img src="' + playerMarkerImage() + '" alt="Penyintas">';
            } else {
              var e = combat.enemy;
              tok.innerHTML = e.img ? '<img src="' + e.img + '" alt="' + e.name + '">' : e.letter;
            }
            var hp = document.createElement("div");
            hp.className = "miniHp";
            var pct = isPlayer ? Math.max(0, s.hp) : Math.max(0, combat.ehp / combat.enemy.hp * 100);
            hp.innerHTML = '<i style="width:' + pct + '%"></i>';
            tok.appendChild(hp);
            var stHtml = statusLabelsHtml(isPlayer ? combat.pStatus : combat.eStatus);
            if (stHtml) { var stEl = document.createElement("div"); stEl.innerHTML = stHtml; tok.appendChild(stEl.firstChild); }
            cell.appendChild(tok);
          }
          cell.addEventListener("click", function () { onTileClick(cx, cy); });
          board.appendChild(cell);
        })(x, y);
      }
    }
    if (combat.flashCell) {
      setTimeout(function () { if (combat) { combat.flashCell = null; } }, 400);
    }
  }

  /* ---- Animasi battle v0.2.67: jalan petak demi petak, terjang pukul, peluru ---- */
  function pathFrom(bfs, sx, sy, tx, ty) {
    var path = [], k = tx + "," + ty;
    if (bfs.dist[k] === undefined) { return path; }
    while (k !== sx + "," + sy) {
      var parts = k.split(",");
      path.unshift({ x: parseInt(parts[0], 10), y: parseInt(parts[1], 10) });
      k = bfs.prev[k];
      if (!k) { break; }
    }
    return path;
  }
  function cellCenter(x, y) {
    var wrap = $("boardWrap"), board = $("board");
    var cell = board && board.children[y * COMBAT_COLS + x];
    if (!wrap || !cell) { return null; }
    var wr = wrap.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    return { left: cr.left - wr.left + cr.width / 2, top: cr.top - wr.top + cr.height / 2, w: cr.width };
  }
  function fxAt(cls, x, y, life) {
    var wrap = $("boardWrap"), c = cellCenter(x, y);
    if (!wrap || !c) { return null; }
    var f = document.createElement("div");
    f.className = cls;
    f.style.left = c.left + "px"; f.style.top = c.top + "px";
    wrap.appendChild(f);
    setTimeout(function () { if (f.parentNode) { f.parentNode.removeChild(f); } }, life || 350);
    return f;
  }
  function animateWalk(who, path, onStep, done) {
    if (!path.length) { done(); return; }
    combat.walkWho = who;
    var i = 0;
    function step() {
      if (!combat) { return; }
      if (i >= path.length) { combat.walkWho = null; renderCombat(); done(); return; }
      var prev = who === "player" ? { x: combat.px, y: combat.py } : { x: combat.ex, y: combat.ey };
      var next = path[i]; i++;
      if (next.x !== prev.x) {
        if (who === "player") { combat.faceP = next.x > prev.x ? 1 : -1; }
        else { combat.faceE = next.x > prev.x ? 1 : -1; }
      }
      if (who === "player") { combat.px = next.x; combat.py = next.y; }
      else { combat.ex = next.x; combat.ey = next.y; }
      if (onStep) { onStep(prev); }
      renderCombat();
      setTimeout(step, 140);
    }
    step();
  }
  function animateLunge(who, tx, ty, hit, done) {
    var tok = document.querySelector(who === "player" ? "#board .playerTok" : "#board .enemyTok");
    var from = who === "player" ? { x: combat.px, y: combat.py } : { x: combat.ex, y: combat.ey };
    var c = cellCenter(from.x, from.y);
    if (!tok || !c) { done(); return; }
    var dx = (tx - from.x) * c.w * 0.45, dy = (ty - from.y) * c.w * 0.45;
    if (!hit) { dy -= c.w * 0.25; }
    tok.classList.add("lunging");
    tok.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.12)";
    setTimeout(function () {
      if (hit) { fxAt("fxImpact", tx, ty, 340); }
      tok.style.transition = "transform 0.18s ease-in";
      tok.style.transform = "";
      setTimeout(done, 190);
    }, 130);
  }
  function animateShoot(fx, fy, tx, ty, hit, green, done) {
    var wrap = $("boardWrap"), a = cellCenter(fx, fy), b = cellCenter(tx, ty);
    if (!wrap || !a || !b) { done(); return; }
    if (!green) { fxAt("fxMuzzle", fx, fy, 200); }
    var endX = b.left, endY = b.top;
    if (!hit) { endX += (b.left - a.left) * 0.45; endY += (b.top - a.top) * 0.45 - b.w * 0.3; }
    if (!green) {
      var tr = document.createElement("div");
      tr.className = "fxTracer";
      var len = Math.sqrt(Math.pow(endX - a.left, 2) + Math.pow(endY - a.top, 2));
      tr.style.left = a.left + "px"; tr.style.top = a.top + "px"; tr.style.width = len + "px";
      tr.style.transform = "rotate(" + Math.atan2(endY - a.top, endX - a.left) + "rad)";
      wrap.appendChild(tr);
      setTimeout(function () { if (tr.parentNode) { tr.parentNode.removeChild(tr); } }, 240);
    }
    var bullet = document.createElement("div");
    bullet.className = "fxBullet" + (green ? " green" : "");
    bullet.style.left = a.left + "px"; bullet.style.top = a.top + "px";
    wrap.appendChild(bullet);
    requestAnimationFrame(function () {
      bullet.style.left = endX + "px"; bullet.style.top = endY + "px";
    });
    setTimeout(function () {
      if (bullet.parentNode) { bullet.parentNode.removeChild(bullet); }
      if (hit) { fxAt("fxImpact" + (green ? " green" : ""), tx, ty, 340); }
      done();
    }, green ? 300 : 180);
  }
  function onTileClick(x, y) {
    if (!combat || combat.over || combat.lock) { return; }
    if (combat.pendingAction === "move") {
      var bfs = bfsFrom(combat.px, combat.py, combat.ap);
      var cost = bfs.dist[x + "," + y];
      if (cost === undefined || cost === 0) { return; }
      combat.ap -= cost;
      combat.acted = true;
      combat.pendingAction = null;
      combat.lock = true;
      AudioMan.sfx("click");
      var path = pathFrom(bfs, combat.px, combat.py, x, y);
      animateWalk("player", path, null, function () {
        if (!combat) { return; }
        combat.lock = false;
        $("combatLog").textContent = "Kamu bergerak. AP tersisa " + combat.ap + ".";
        renderCombat();
      });
      return;
    }
    if (combat.pendingAction && combat.pendingAction !== "move") {
      if (x === combat.ex && y === combat.ey) { playerAttack(); }
      return;
    }
  }
  function playerAttack() {
    if (!combat || combat.over || combat.lock) { return; }
    var s = loadSave(); if (!s) { return; }
    var w = weaponFor(combat.weapon);
    var dist = cheb({ x: combat.px, y: combat.py }, { x: combat.ex, y: combat.ey });
    if (dist > w.range) { $("combatLog").textContent = "Di luar jangkauan — mendekat dulu."; return; }
    if (combat.ap < w.apCost) { $("combatLog").textContent = "AP tidak cukup untuk menyerang."; return; }
    if (w.ammo) {
      if (!s.inventory[w.ammo]) { $("combatLog").textContent = "Amunisi " + ITEMS[w.ammo].name + " habis. Rakit di Kerajinan Markas."; return; }
      s.inventory[w.ammo] -= 1;
      if (s.inventory[w.ammo] <= 0) { delete s.inventory[w.ammo]; }
      saveGame(s);
    }
    combat.lock = true;
    var atkMark = combat;
    setTimeout(function () {
      if (combat === atkMark && !combat.over && combat.lock) { combat.lock = false; combat.pendingAction = null; $("combatLog").textContent = "Serangan terhenti, coba lagi. AP tersisa " + combat.ap + "."; renderCombat(); }
    }, 3000);
    /* v0.3.5: AP dipotong dan pilihan dibersihkan DULU, baru
       durabilitas; kegagalan apa pun tidak senyap dan tidak
       mengunci battle. */
    combat.ap -= w.apCost;
    combat.acted = true;
    combat.pendingAction = null;
    try {
      combat.broke = reduceDurability(s); saveGame(s);
    } catch (e) {
      combat.lock = false;
      $("combatLog").textContent = "Serangan gagal diproses, coba lagi. AP tersisa " + combat.ap + ".";
      renderCombat();
      return;
    }
    ensureSkills(s);
    var hc = Math.min(97, hitChance(dist) + skillBonus(s, "senjata") + (w.ammo ? subPct(s, "bidik_stabil") : 0));
    if (Math.random() * 100 >= hc) {
      AudioMan.sfx("swing");
      var missDone = function () {
        if (!combat) { return; }
        showFloat(combat.ex, combat.ey, "MISS", "miss");
        $("combatLog").textContent = "Seranganmu dengan " + w.name + " meleset! (peluang kena " + hc + "%) AP tersisa " + combat.ap + ".";
        combat.lock = false;
        renderCombat();
      };
      try {
        if (w.ammo) { animateShoot(combat.px, combat.py, combat.ex, combat.ey, false, false, missDone); }
        else { animateLunge("player", combat.ex, combat.ey, false, missDone); }
      } catch (e) { missDone(); }
      return;
    }
    var r = weaponDmg(w, critChanceFor(s, combat.weapon));
    var weff = weaponEffectFor(s, combat.weapon);
    var lonceng = !!(weff && weff.lonceng && Math.random() * 100 < weff.lonceng);
    if (lonceng) { r.dmg = r.dmg * 2; }
    var dmgMult = (1 + skillBonus(s, "senjata") / 100) * damageMultKondisi(s);
    if (!w.ammo) { dmgMult *= 1 + subPct(s, "pukulan_berat") / 100; }
    if (!combat.firstHitDone) { dmgMult *= 1 + subPct(s, "tangan_senyap") / 100; }
    r.dmg = Math.max(1, Math.round(r.dmg * dmgMult));
    combat.firstHitDone = true;
    gainSkill(s, "senjata", 3); saveGame(s);
    AudioMan.sfx("swing");
    var hitDone = function () {
      if (!combat) { return; }
      combat.ehp = Math.max(0, combat.ehp - r.dmg);
      combat.flashCell = { x: combat.ex, y: combat.ey };
      showFloat(combat.ex, combat.ey, (r.crit ? "CRITICAL " : "") + "-" + r.dmg, r.crit ? "crit" : "");
      AudioMan.sfx("hit");
      var extra = "";
      if (lonceng) {
        extra += " Lonceng berbunyi, damage 2x dan musuh terdorong mundur!";
        showFloat(combat.ex, combat.ey, "LONCENG!", "crit");
        var kx = combat.ex + Math.sign(combat.ex - combat.px), ky = combat.ey + Math.sign(combat.ey - combat.py);
        if (kx >= 0 && kx < COMBAT_COLS && ky >= 0 && ky < COMBAT_ROWS && !tileBlocked(kx, ky)) { combat.ex = kx; combat.ey = ky; }
      }
      if (combat.ehp > 0 && weff && weff.type) {
        var applied = applyStatus(combat.eStatus, weff, r.dmg, !!combat.enemy.isBoss, null);
        if (applied === "kebal-boss") { extra += " Boss kebal " + STATUS_LABEL[weff.type] + "."; showFloat(combat.ex, combat.ey, "KEBAL " + STATUS_LABEL[weff.type], "miss"); }
        else if (applied) { extra += " " + combat.enemy.name + " kena " + STATUS_LABEL[applied] + "!"; showFloat(combat.ex, combat.ey, STATUS_LABEL[applied], "st-" + applied); }
      }
      if (combat.ehp > 0 && isMeleeWeapon(combat.weapon)) {
        equippedArmorBuffs(s).forEach(function (x) {
          if (!x.buff.meleeEffect) { return; }
          var ap2 = applyStatus(combat.eStatus, x.buff.meleeEffect, r.dmg, !!combat.enemy.isBoss, null);
          if (ap2 && ap2 !== "kebal-boss") { extra += " Cakar Beruang Kutub membuat musuh " + STATUS_LABEL[ap2] + "!"; }
        });
      }
      combat.lock = false;
      if (combat.ehp <= 0) { renderCombat(); endCombat(true); return; }
      $("combatLog").textContent = "Kamu menyerang " + combat.enemy.name + " dengan " + w.name + ", damage " + r.dmg + (r.crit ? " — CRITICAL!" : "") + "." + extra + " HP musuh " + Math.max(0, combat.ehp) + ". AP tersisa " + combat.ap + ".";
      renderCombat();
    };
    try {
      if (w.ammo) { animateShoot(combat.px, combat.py, combat.ex, combat.ey, true, false, hitDone); }
      else { animateLunge("player", combat.ex, combat.ey, true, hitDone); }
    } catch (e) { hitDone(); }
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
    list.innerHTML = '<div class="combat-items-head"><b>Pakai Item</b><button type="button" id="combatItemsClose">&times;</button></div>';
    $("combatItemsClose").addEventListener("click", function () { list.classList.add("hidden"); });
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
    combat.acted = true;
    combat.pendingAction = null;
    $("combatLog").textContent = "Kamu memakai " + it.name + ".";
    renderCombat();
    if (!combat.over) { scheduleEnemyTurn(400); }
  }
  function scheduleEnemyTurn(delay) {
    if (!combat || combat.over || combat.enemyPending) { return; }
    combat.enemyPending = true;
    setTimeout(function () { if (combat) { combat.enemyPending = false; } enemyTurn(); }, delay);
  }
  function tickStatuses(list) {
    var totalDot = 0, notes = [], skip = false;
    (list || []).slice().forEach(function (x) {
      if (x.type === "stun" || x.type === "freeze") { skip = true; notes.push(STATUS_LABEL[x.type]); }
      else if (x.dot > 0) { totalDot += x.dot; notes.push(STATUS_LABEL[x.type] + " -" + x.dot); }
      x.turns -= 1;
    });
    for (var i = list.length - 1; i >= 0; i--) { if (list[i].turns <= 0) { list.splice(i, 1); } }
    return { dot: totalDot, notes: notes, skip: skip };
  }
  function maybeLiontinDef(s) {
    if (!combat || combat.defRendahAdded || !s || s.hp >= 30) { return ""; }
    var add = 0;
    equippedArmorBuffs(s).forEach(function (x) { add += x.buff.defRendah || 0; });
    if (!add) { return ""; }
    combat.defRendahAdded = true;
    combat.parmor += add; combat.defPool += add;
    return " Liontin Jantung Es: DEF +" + add + " karena HP di bawah 30%.";
  }
  function enemyTurn() {
    if (!combat || combat.over || combat.lock) { return; }
    var tickE = tickStatuses(combat.eStatus);
    if (tickE.dot > 0) {
      combat.ehp = Math.max(0, combat.ehp - tickE.dot);
      showFloat(combat.ex, combat.ey, "-" + tickE.dot, "crit");
      if (combat.ehp <= 0) {
        $("combatLog").textContent = combat.enemy.name + " tumbang oleh " + tickE.notes.join(", ") + ".";
        renderCombat(); endCombat(true); return;
      }
    }
    if (tickE.skip) {
      combat.ap = Math.min(MAX_AP, combat.ap + (combat.acted ? 1 : 2));
      combat.acted = false;
      $("combatLog").textContent = combat.enemy.name + " tidak bisa bergerak (" + tickE.notes.join(", ") + "), kehilangan giliran. Giliranmu lagi.";
      setTurnTag(true); renderCombat();
      return;
    }
    combat.lock = true;
    var turnMark = combat;
    setTimeout(function () {
      if (combat === turnMark && !combat.over && combat.lock) {
        combat.lock = false; combat.ap = Math.min(MAX_AP, combat.ap + 1); combat.acted = false;
        setTurnTag(true); renderCombat();
      }
    }, 6000);
    setTurnTag(false);
    renderCombat();
    var tx = combat.px, ty = combat.py;
    var bfs = bfsFrom(combat.ex, combat.ey, 3);
    var best = null, bestD = cheb({ x: combat.ex, y: combat.ey }, { x: tx, y: ty });
    for (var k in bfs.dist) {
      var parts = k.split(",");
      var nx = parseInt(parts[0], 10), ny = parseInt(parts[1], 10);
      if (nx === tx && ny === ty) { continue; }
      var d = cheb({ x: nx, y: ny }, { x: tx, y: ty });
      if (d < bestD) { bestD = d; best = { x: nx, y: ny }; }
    }
    var path = best ? pathFrom(bfs, combat.ex, combat.ey, best.x, best.y) : [];
    animateWalk("enemy", path, null, function () {
      if (!combat || combat.over) { if (combat) { combat.lock = false; } return; }
      function finishTurn() {
        var gain = combat.acted ? 1 : 2;
        combat.ap = Math.min(MAX_AP, combat.ap + gain);
        combat.acted = false;
        combat.lock = false;
        var sp = loadSave();
        var tickP = tickStatuses(combat.pStatus);
        if (sp && tickP.dot > 0) {
          var absorbedDot = Math.min(combat.defPool, tickP.dot);
          combat.defPool -= absorbedDot;
          sp.hp = clamp(sp.hp - (tickP.dot - absorbedDot));
          saveGame(sp); refreshHud();
          showFloat(combat.px, combat.py, "-" + tickP.dot, "crit");
          if (sp.hp <= 0) { renderCombat(); endCombat(false); return; }
        }
        if (sp) {
          var regen = 0;
          equippedArmorBuffs(sp).forEach(function (x) { regen += x.buff.defenseRegen || 0; });
          if (regen > 0 && !hasStatus(combat.pStatus, "poison")) {
            combat.defPool = Math.min(combat.parmor, combat.defPool + regen);
          }
          maybeLiontinDef(sp);
        }
        if (tickP.skip) {
          $("combatLog").textContent = "Kamu tidak bisa bergerak (" + tickP.notes.join(", ") + "), kehilangan giliran.";
          setTurnTag(false); renderCombat();
          scheduleEnemyTurn(500);
          return;
        }
        setTurnTag(true);
        renderCombat();
      }
      if (cheb({ x: tx, y: ty }, { x: combat.ex, y: combat.ey }) !== 1) {
        $("combatLog").textContent = combat.enemy.name + " mendekat. Giliranmu lagi.";
        finishTurn();
        return;
      }
      var hc = hitChance(1);
      if (Math.random() * 100 >= hc) {
        AudioMan.sfx("swing");
        animateLunge("enemy", tx, ty, false, function () {
          if (!combat) { return; }
          showFloat(tx, ty, "MISS", "miss");
          $("combatLog").textContent = "Serangan " + combat.enemy.name + " meleset!";
          finishTurn();
        });
        return;
      }
      var r = weaponDmg({ dmgMin: combat.enemy.dmgMin, dmgMax: combat.enemy.dmgMax }, 10);
      var raw = r.dmg;
      var sBlock = loadSave();
      var blocked = false;
      if (sBlock) {
        equippedArmorBuffs(sBlock).forEach(function (x) {
          if (x.buff.resist && x.buff.resist.type === "block" && Math.random() * 100 < x.buff.resist.chance) { blocked = true; }
        });
      }
      if (blocked) { raw = Math.max(1, Math.round(raw / 2)); }
      var absorbed = Math.min(combat.defPool, raw);
      var dmg = raw - absorbed; /* DEF perisai ala Day R: habis dulu, baru HP */
      animateLunge("enemy", tx, ty, true, function () {
        if (!combat) { return; }
        combat.defPool -= absorbed;
        var s = loadSave(); if (s) {
          s.hp = clamp(s.hp - dmg);
          saveGame(s);
          refreshHud();
        }
        combat.flashCell = { x: combat.px, y: combat.py };
        showFloat(combat.px, combat.py, dmg > 0 ? (r.crit ? "CRITICAL " : "") + "-" + dmg : "DEF -" + absorbed, r.crit ? "crit" : "");
        AudioMan.sfx("hit");
        var extraText = blocked ? " Perisai menangkis, damage setengah." : "";
        if (s) {
          extraText += maybeLiontinDef(s);
          var kebalList = [], resistMap = {};
          equippedArmorBuffs(s).forEach(function (x) {
            (x.buff.kebal || []).forEach(function (t) { kebalList.push(t); });
            if (x.buff.resist && x.buff.resist.type !== "block") { resistMap[x.buff.resist.type] = Math.max(resistMap[x.buff.resist.type] || 0, x.buff.resist.chance); }
          });
          var eeff = ENEMY_EFFECTS[combat.enemy.name];
          if (eeff && !(resistMap[eeff.type] && Math.random() * 100 < resistMap[eeff.type])) {
            var apE = applyStatus(combat.pStatus, eeff, raw, false, kebalList);
            if (apE === "kebal") { extraText += " Kamu kebal " + STATUS_LABEL[eeff.type] + "."; }
            else if (apE) { extraText += " Kamu kena " + STATUS_LABEL[apE] + "!"; showFloat(combat.px, combat.py, STATUS_LABEL[apE], "st-" + apE); }
          }
          equippedArmorBuffs(s).forEach(function (x) {
            if (!x.buff.reflect || combat.ehp <= 0) { return; }
            var apR = applyStatus(combat.eStatus, x.buff.reflect, raw, !!combat.enemy.isBoss, null);
            if (apR && apR !== "kebal-boss") { extraText += " " + ITEMS[x.id].name + " memantulkan " + STATUS_LABEL[apR] + " ke musuh!"; }
          });
        }
        renderCombat();
        if (s && s.hp <= 0) { endCombat(false); return; }
        var chestItem = (s && s.equipment && s.equipment.chest) ? ITEMS[s.equipment.chest] : null;
        if (!chestItem || !chestItem.counter) {
          $("combatLog").textContent = combat.enemy.name + " menyerangmu, " + (absorbed > 0 ? "DEF menahan " + absorbed + " (sisa DEF " + combat.defPool + ")" + (dmg > 0 ? ", HP -" + dmg : "") : "HP -" + dmg) + (r.crit ? " — CRITICAL!" : "") + "." + extraText + " Giliranmu lagi.";
          finishTurn();
          return;
        }
        var counterDmg = Math.max(1, Math.round(raw * chestItem.counter));
        animateShoot(combat.px, combat.py, combat.ex, combat.ey, true, true, function () {
          if (!combat) { return; }
          combat.ehp = Math.max(0, combat.ehp - counterDmg);
          combat.flashCell = { x: combat.ex, y: combat.ey };
          showFloat(combat.ex, combat.ey, "Sihir Hijau -" + counterDmg, "radiasi");
          var counterText = " Zirah Radiasi membalas dengan sihir hijau " + counterDmg + " damage.";
          if (combat.ehp <= 0) {
            $("combatLog").textContent = combat.enemy.name + " menyerangmu, " + (absorbed > 0 ? "DEF menahan " + absorbed : "HP -" + dmg) + "." + counterText;
            renderCombat();
            endCombat(true);
            return;
          }
          $("combatLog").textContent = combat.enemy.name + " menyerangmu, " + (absorbed > 0 ? "DEF menahan " + absorbed + " (sisa DEF " + combat.defPool + ")" + (dmg > 0 ? ", HP -" + dmg : "") : "HP -" + dmg) + (r.crit ? " — CRITICAL!" : "") + "." + extraText + counterText + " Giliranmu lagi.";
          finishTurn();
        });
      });
    });
  }
  function endPlayerTurn() {
    if (!combat || combat.over || combat.lock) { return; }
    setTurnTag(false);
    scheduleEnemyTurn(300);
  }
  function fleeCombat() {
    if (!combat || combat.over || combat.lock) { return; }
    if (Math.random() < 0.5) {
      combat.over = true;
      $("banner").textContent = "Berhasil Kabur";
      $("banner").classList.remove("hidden");
      $("combatLog").textContent = "Kamu berhasil lari dari " + combat.enemy.name + ".";
      $("btnCombatBack").classList.remove("hidden");
      AudioMan.playBgm("main");
      renderCombat();
    } else {
      $("combatLog").textContent = "Gagal lari! " + combat.enemy.name + " menyerangmu.";
      scheduleEnemyTurn(400);
    }
  }
  function endCombat(win) {
    var s = loadSave(); if (!s || !combat) { return; }
    if (!win && s.equipment) {
      ["weapon", "weapon2", "head", "chest", "legs", "offhand", "accessory", "backpack"].forEach(function (slot) {
        var id = s.equipment[slot];
        if (id && maxDur(id)) {
          var target = Math.max(1, Math.round(maxDur(id) * 0.25));
          if (curDur(s, id) > target) { s.durability[id] = target; }
        }
      });
      saveGame(s);
    }
    combat.over = true;
    combat.lock = false;
    if (win) {
      gainXp(s, combat.enemy.xp);
      if (!s.quests) { s.quests = { selesai: {}, buru: {} }; }
      QUESTS.forEach(function (q) {
        if (s.quests.selesai[q.id] || !questTerbuka(s, q)) { return; }
        var cocok = q.objectives.some(function (o) { return o.enemyName === combat.enemy.name; });
        if (!cocok) { return; }
        if (!s.quests.buru[q.id]) { s.quests.buru[q.id] = {}; }
        s.quests.buru[q.id][combat.enemy.name] = (s.quests.buru[q.id][combat.enemy.name] || 0) + 1;
      });
      var rupiah = 50 + Math.floor(Math.random() * 101);
      s.rupiah = (s.rupiah || 0) + rupiah;
      var table = LOOT_TABLES[s.poi] || LOOT_TABLES.alun;
      var reward = pickWeighted(table);
      if (!s.inventory[reward]) { s.inventory[reward] = 0; }
      s.inventory[reward] += 1;
      ensureSkills(s);
      gainSkill(s, "berburu", 10);
      var dropTxt = "";
      if (Math.random() * 100 < skillBonus(s, "berburu") + subPct(s, "mata_pemburu")) {
        var bonusDrop = pickWeighted(table);
        s.inventory[bonusDrop] = (s.inventory[bonusDrop] || 0) + 1;
        dropTxt += ", drop tambahan " + ITEMS[bonusDrop].name + " x1";
      }
      (DROP_MUSUH[combat.enemy.name] || []).forEach(function (d) {
        s.inventory[d[0]] = (s.inventory[d[0]] || 0) + d[1];
        dropTxt += ", dapat " + ITEMS[d[0]].name + " x" + d[1];
      });
      factionHuntProgress(s, combat.enemy.name);
      var battleSnow = (typeof gainSnowballs === "function") ? gainSnowballs(s, 0.8, 2, 5) : 0;
      if (battleSnow > 0) { dropTxt += ", Bola Salju +" + battleSnow + " (Event Gacha)"; }
      saveGame(s);
      AudioMan.sfx("victory");
      AudioMan.playBgm("main");
      var it = ITEMS[reward];
      $("banner").textContent = "Menang!";
      $("banner").classList.remove("hidden");
      $("combatLog").textContent = "Menang! " + combat.enemy.name + " kalah. +" + combat.enemy.xp + " XP, +Rp" + rupiah + ", dapat " + (it ? it.name : "barang") + dropTxt + ".";
      log("Menang melawan " + combat.enemy.name + ". +" + combat.enemy.xp + " XP, +Rp" + rupiah + ".");
    } else {
      /* Penalti kalah ala ES (applyBattleResult): -5% dari kebutuhan
         naik level, dipotong dari progres EXP saat ini (tidak minus).
         HP tetap 20 (angka ZP, bukan 15 ala ES). */
      var expLost = Math.floor((s.xpToNext || 100) * 0.05);
      s.xp = Math.max(0, (s.xp || 0) - expLost);
      s.hp = 20;
      ensureSkills(s); s.bleeding = true;
      saveGame(s);
      AudioMan.sfx("defeat");
      AudioMan.playBgm("main");
      $("banner").textContent = "Kalah...";
      $("banner").classList.remove("hidden");
      $("combatLog").textContent = "Kamu pingsan... Seseorang menyeretmu kembali ke jalan. HP jadi 20, pendarahan, -" + expLost + " EXP. Pakai perban.";
      log("Kalah melawan " + combat.enemy.name + ". Kamu pingsan, HP jadi 20, -" + expLost + " EXP.");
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
    if (pendingLootHere(s)) {
      showPendingLoot(s);
      $("lootLog").textContent = "Loot sebelumnya di lokasi ini belum diambil. Tekan Ambil Semua dulu sebelum mencari lagi. Berburu tetap boleh.";
    }
    refreshHud();
  }

  /* ============ FASE 6: DASHBOARD ============ */
  function updateFloatBadges() {
    var s = loadSave();
    var rb = $("floatRadiasiBadge"), pb = $("floatPassBadge");
    if (rb) {
      var owned = !!(s && ((s.inventory && s.inventory.zirah_radiasi > 0) || (s.equipment && s.equipment.chest === "zirah_radiasi")));
      rb.textContent = owned ? "Dimiliki" : "1.999";
      rb.classList.toggle("hidden", owned);
    }
    if (pb) {
      var n = s ? passClaimableCount(s) : 0;
      pb.textContent = String(n);
      pb.classList.toggle("hidden", !n);
    }
  }

  /* ===== v0.2.53 overlay UI Kotlin (Compose) =====
     HUD, 7 tombol pinggir, globe+chip online, navigasi bawah peta digambar
     native. JS mengirim state, Kotlin mengirim aksi balik ke tombol lama. */
  var overlayLastJson = "";
  function overlayPanelOpen() {
    var ids = ["daily","pass","faksi","topup","misi","settings","modal","kendaraan","tempa","kerajinan","toko","mall","combat"];
    for (var i = 0; i < ids.length; i++) {
      var el = $(ids[i]);
      if (el && !el.classList.contains("hidden")) { return true; }
    }
    return false;
  }
  function publishOverlayState() {
    if (!window.ZpOverlay) { return; }
    document.body.classList.add("native-overlay");
    var tut = $("tutorial");
    var tutOn = !!(tut && !tut.classList.contains("hidden"));
    document.body.classList.toggle("tut-on", tutOn);
    var s = loadSave();
    var mapVisible = !$("map").classList.contains("hidden");
    var chip = $("chipOnline");
    var rb = $("floatRadiasiBadge"), pb = $("floatPassBadge");
    var state = {
      visible: !!(mapVisible && s && !overlayPanelOpen()),
      globe: !!($("mapWrap") && $("mapWrap").classList.contains("globe")),
      level: s ? s.level : 1,
      hp: s ? s.hp : 0, hunger: s ? s.hunger : 0,
      thirst: s ? s.thirst : 0, energy: s ? s.energy : 0,
      rupiah: s ? s.rupiah : 0, kredit: s ? (s.kredit || 0) : 0,
      fuel: s ? s.fuel : 0,
      clock: $("hudClock") ? $("hudClock").textContent : "",
      radiation: s ? s.radiation : 0,
      online: (chip && !chip.classList.contains("hidden") && $("valOnline")) ? $("valOnline").textContent : "",
      radiasiBadge: (rb && !rb.classList.contains("hidden")) ? rb.textContent : "",
      passBadge: (pb && !pb.classList.contains("hidden")) ? pb.textContent : "",
      travel: (function () {
        var tp = $("travelPanel");
        return {
          open: !!(tp && !tp.classList.contains("hidden")),
          title: $("travelTitle") ? $("travelTitle").textContent : "",
          desc: $("travelDesc") ? $("travelDesc").textContent : "",
          meta: $("travelMeta") ? $("travelMeta").textContent : "",
          walk: !!($("btnWalk") && !$("btnWalk").disabled),
          ride: !!($("btnRide") && !$("btnRide").classList.contains("hidden") && !$("btnRide").disabled),
          tarptent: !!($("btnTarptent") && !$("btnTarptent").classList.contains("hidden") && !$("btnTarptent").disabled),
          enter: !!($("btnEnter") && !$("btnEnter").disabled)
        };
      })(),
      radiasi: (function () {
        var rp = $("radiasiPopup");
        return {
          open: !!(rp && !rp.classList.contains("hidden")),
          desc: $("radiasiPopupDesc") ? $("radiasiPopupDesc").textContent : "",
          buy: $("radiasiBuy") ? $("radiasiBuy").textContent : "",
          owned: !!($("radiasiBuy") && $("radiasiBuy").disabled)
        };
      })(),
      player: playerUi ? { open: true, name: playerUi.name, level: playerUi.level, faction: playerUi.faction, color: playerUi.color, poi: playerUi.poi, armor: playerUi.armor, canTrade: playerUi.canTrade, canAddFriend: !!playerUi.canAddFriend, isFriend: !!playerUi.isFriend } : { open: false, name: "", level: 1, faction: "", color: "#d8b96a", poi: "", armor: "", canTrade: false, canAddFriend: false, isFriend: false },
      sosial: sosialState(s),
      event: eventState(s),
      promo: { open: promoOpen },
      update: {
        open: !!(updateInfo && !updateDismissed),
        dari: GAME_VERSION,
        ke: updateInfo ? updateInfo.versionName : "",
        notes: updateInfo ? (updateInfo.notes || "") : "",
        sizeMb: updateInfo ? (updateInfo.sizeMb || 0) : 0,
        progress: updateProgress,
        error: updateError
      },
      trade: tradeUi ? { open: true, title: tradeUi.title, body: tradeUi.body, timer: tradeExpires > Date.now() ? Math.ceil((tradeExpires - Date.now()) / 1000) : 0, qty: tradeQty, showQty: tradeUi.showQty, items: tradeUi.items, actions: tradeUi.actions } : { open: false, title: "", body: "", timer: 0, qty: 1, showQty: false, items: [], actions: [] },
      chatConnected: !!chatConnected,
      chatUnread: chatUnread,
      chat: chatTodayOnly(chatMessages).slice(-50).map(function (m) {
        var f = m.faction ? factionById(m.faction) : null;
        return {
          name: m.name || "Penyintas", level: m.level || 1,
          faction: f ? f.name : "", color: f ? f.color : "#d8b96a",
          text: m.text || "", time: chatTime(m.ts),
          mine: !!(presenceUid && m.uid === presenceUid)
        };
      })
    };
    var json = JSON.stringify(state);
    if (json !== overlayLastJson) {
      overlayLastJson = json;
      try { window.ZpOverlay.state(json); } catch (e) {}
    }
  }
  window.__zpAction = function (name) {
    if (typeof tutNativeAction === "function") { tutNativeAction(name); }
    if (name === "player:close") { tutupKartuPemain(); return; }
    if (name === "player:trade") { var pl = playerUi && playerUi.pl; tutupKartuPemain(); if (pl) { bukaPilihBarter(pl); } return; }
    if (name === "player:addfriend") { tambahTemanDariKartu(); return; }
    if (name.indexOf("sosial:friend:remove:") === 0) {
      var uidHapus = name.slice(21), sHapus = loadSave();
      if (sHapus) {
        ensureSosialSave(sHapus);
        sHapus.friends = sHapus.friends.filter(function (f) { return f.uid !== uidHapus; });
        saveGame(sHapus);
      }
      friendWrite({ uid: uidHapus, add: false });
      sosialMsg = "Teman dihapus.";
      publishOverlayState(); return;
    }
    if (name.indexOf("sosial:friend:mail:") === 0) {
      var uidMail = name.slice(19), sMail = loadSave();
      var teman = null;
      if (sMail) { ensureSosialSave(sMail); teman = sMail.friends.filter(function (f) { return f.uid === uidMail; })[0] || null; }
      if (teman) {
        sosialOpen = true; sosialTab = "mail"; sosialMsg = "";
        mailCompose = { toUid: teman.uid, toName: teman.name || "Penyintas", item: null, qty: 1 };
      } else { sosialMsg = "Teman tidak ditemukan."; }
      publishOverlayState(); return;
    }
    if (name.indexOf("sosial:mail:claim:") === 0) { klaimMail(name.slice(18)); return; }
    if (name.indexOf("sosial:mail:reject:") === 0) { tolakMail(name.slice(19)); return; }
    if (name.indexOf("sosial:compose:item:") === 0) {
      var idPilih = name.slice(20), sPilih = loadSave();
      if (mailCompose && sPilih && tradableItems(sPilih).indexOf(idPilih) >= 0) {
        mailCompose.item = idPilih;
        mailCompose.qty = Math.min(Math.max(1, mailCompose.qty || 1), sPilih.inventory[idPilih] || 1);
      }
      publishOverlayState(); return;
    }
    if (name === "sosial:open") { bukaSosial(); return; }
    if (name === "sosial:close") { sosialOpen = false; mailCompose = null; publishOverlayState(); return; }
    if (name === "sosial:tab:mail") { sosialOpen = true; sosialTab = "mail"; tandaiMailDibaca(); publishOverlayState(); return; }
    if (name === "sosial:tab:teman") { sosialOpen = true; sosialTab = "teman"; publishOverlayState(); return; }
    if (name === "sosial:compose:none") { if (mailCompose) { mailCompose.item = null; mailCompose.qty = 1; } publishOverlayState(); return; }
    if (name === "sosial:compose:minus") { if (mailCompose) { mailCompose.qty = Math.max(1, (mailCompose.qty || 1) - 1); } publishOverlayState(); return; }
    if (name === "sosial:compose:plus") {
      var sPlus = loadSave();
      if (mailCompose && mailCompose.item && sPlus) {
        mailCompose.qty = Math.min(sPlus.inventory[mailCompose.item] || 1, (mailCompose.qty || 1) + 1);
      }
      publishOverlayState(); return;
    }
    if (name === "sosial:compose:cancel") { mailCompose = null; publishOverlayState(); return; }
    if (name === "update:now") {
      if (updateInfo && (updateProgress < 0 || updateProgress >= 100)) {
        updateProgress = 0; updateError = "";
        try { window.ZpUpdate.download(updateInfo.apkUrl); }
        catch (e) { updateProgress = -1; updateError = "Update tidak tersedia di perangkat ini."; }
      }
      publishOverlayState(); return;
    }
    if (name === "update:nanti") { updateDismissed = true; publishOverlayState(); return; }
    if (name === "promo:open") { promoOpen = true; refreshRadiasiPopup(); refreshEventConfig(); requestServerTime(); publishOverlayState(); return; }
    if (name === "promo:close") { promoOpen = false; publishOverlayState(); return; }
    if (name === "promo:peti") { promoOpen = false; eventOpen = true; eventMsg = ""; requestServerTime(); publishOverlayState(); return; }
    if (name === "event:open") { eventOpen = true; eventMsg = ""; requestServerTime(); publishOverlayState(); return; }
    if (name === "event:close") { eventOpen = false; publishOverlayState(); return; }
    if (name.indexOf("event:chest:") === 0) { var cid = name.slice(12); if (GACHA_CHESTS[cid]) { eventChest = cid; eventResult = null; eventMsg = ""; } publishOverlayState(); return; }
    if (name.indexOf("event:open:") === 0) { bukaPetiEvent(name.slice(11)); return; }
    if (name === "event:watch") { klaimHadiahTontonan(); return; }
    if (name === "event:claim") { eventResult = null; gachaBusy = false; publishOverlayState(); return; }
    if (name === "trade:close") { tutupPanelBarter(); return; }
    if (name.indexOf("trade:item:") === 0) { tradePilih = name.slice(11); tradeQty = 1; if (tradeRenderUlang) { tradeRenderUlang(); } return; }
    if (name === "trade:minus") { tradeQty = Math.max(1, tradeQty - 1); if (tradeRenderUlang) { tradeRenderUlang(); } return; }
    if (name === "trade:plus") { var sv = loadSave(); var maks = tradePilih && sv ? (sv.inventory[tradePilih] || 1) : 1; tradeQty = Math.min(maks, tradeQty + 1); if (tradeRenderUlang) { tradeRenderUlang(); } return; }
    if (name.indexOf("trade:act:") === 0) { var a = tradeAksi[parseInt(name.slice(10), 10)]; if (a && !a.disabled) { a.fn(); } return; }
    var map = {
      radiasi: "floatRadiasi", pass: "floatPass", faksi: "floatFaksi",
      kredit: "floatTopup", hadiah: "floatDaily", misi: "floatMisi",
      istirahat: "btnRest", globe: "btnGlobe",
      "travel:walk": "btnWalk", "travel:ride": "btnRide",
      "travel:tarptent": "btnTarptent", "travel:enter": "btnEnter",
      "travel:close": "travelClose",
      "radiasi:buy": "radiasiBuy", "radiasi:close": "radiasiClose"
    };
    if (map[name]) { var el = $(map[name]); if (el) { el.click(); } return; }
    if (name.indexOf("nav:") === 0) {
      var nav = document.querySelector('#map [data-nav="' + name.slice(4) + '"]');
      if (nav) { nav.click(); }
    }
  };
  function refreshRadiasiPopup() {
    var s = loadSave(); if (!s) { return; }
    var owned = !!((s.inventory && s.inventory.zirah_radiasi > 0) || (s.equipment && s.equipment.chest === "zirah_radiasi"));
    $("radiasiPopupDesc").textContent = owned ? "Sudah kamu miliki. Pasang dari Tas untuk aura hijau + serangan balik." : "DEF 100 + serangan balik sihir hijau 50% + radiasi -1/menit saat terpasang. Aura hijau di peta. Saldo: " + (s.kredit || 0) + " kredit.";
    $("radiasiBuy").textContent = owned ? "Dimiliki" : "Beli 1.999 Kredit";
    $("radiasiBuy").disabled = owned;
  }
  function openRadiasiPopup() { refreshRadiasiPopup(); $("radiasiPopup").classList.remove("hidden"); }
  function closeRadiasiPopup() { $("radiasiPopup").classList.add("hidden"); }
  /* Bantuan Harian: kalender 7 hari ala referensi, bonus di Hari 7.
     Selesai Hari 7, siklus mulai lagi dari Hari 1 keesokan harinya. */
  var DAILY_REWARDS = [
    { text: "Rp200", rupiah: 200, items: [] },
    { text: "2x Makanan Kaleng", rupiah: 0, items: [["canned_food_01", 2]] },
    { text: "2x Botol Air Bersih", rupiah: 0, items: [["water_bottle_01", 2]] },
    { text: "2x Perban", rupiah: 0, items: [["bandage_01", 2]] },
    { text: "Rp500", rupiah: 500, items: [] },
    { text: "1x Kit P3K", rupiah: 0, items: [["first_aid_kit_01", 1]] },
    { text: "Rp1000 + Ransum + Minuman Energi", rupiah: 1000, items: [["field_ration", 1], ["energy_drink_01", 1]] }
  ];
  function dailyNextDay(s) { return s.daily.day >= 7 ? 1 : s.daily.day + 1; }
  /* Tanggal lokal perangkat format YYYY-MM-DD, penanda klaim harian.
     Fungsi ini hilang sejak kalender 7 hari dibuat, sehingga
     renderDaily() selalu error dan panel Hadiah tidak pernah tampil. */
  function todayStr() {
    var d = new Date(), m = d.getMonth() + 1, t = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (t < 10 ? "0" + t : t);
  }
  function openDaily() {
    var s = loadSave(); if (!s) { return; }
    if (!s.daily) { s.daily = { day: 0, lastClaim: null }; }
    try { renderDaily(); } catch (e) { /* panel tetap dibuka */ }
    $("daily").classList.remove("hidden");
  }
  function renderDaily() {
    var s = loadSave(); if (!s) { return; }
    var claimedToday = s.daily.lastClaim === todayStr();
    var nextDay = dailyNextDay(s);
    var grid = $("dailyGrid"), week = $("dailyWeek");
    grid.innerHTML = ""; week.innerHTML = "";
    function card(dayIdx) {
      var r = DAILY_REWARDS[dayIdx - 1];
      var state, stateHtml;
      if (s.daily.day >= dayIdx && !(s.daily.day >= 7 && dayIdx === 1 && !claimedToday)) {
        state = "claimed"; stateHtml = '<div class="daily-check">✓</div><div class="daily-state">Diperoleh</div>';
      } else if (dayIdx === nextDay && !claimedToday) {
        state = "today"; stateHtml = '<button type="button" class="daily-state">Ambil</button>';
      } else {
        state = "locked"; stateHtml = '<div class="daily-state">Hari ' + dayIdx + "</div>";
      }
      var iconId = r.items.length ? r.items[0][0] : null;
      var img = iconId ? '<img src="images/items/' + ITEMS[iconId].icon + '" alt="' + ITEMS[iconId].name + '">' : '<span class="daily-coin">Rp</span>';
      var div = document.createElement("div");
      div.className = "daily-card " + state;
      div.innerHTML = '<span class="daily-day">' + (dayIdx === 7 ? "Hadiah Mingguan!" : "Hari " + dayIdx) + "</span>" + img + '<span class="daily-reward">' + r.text + "</span>" + stateHtml;
      var btn = div.querySelector("button.daily-state");
      if (btn) { btn.addEventListener("click", claimDailyDay); }
      return div;
    }
    for (var d = 1; d <= 6; d++) { grid.appendChild(card(d)); }
    week.appendChild(card(7));
  }
  function claimDailyDay() {
    var s = loadSave(); if (!s) { return; }
    if (s.daily.lastClaim === todayStr()) { return; }
    var day = dailyNextDay(s);
    var r = DAILY_REWARDS[day - 1];
    if (r.rupiah) { s.rupiah += r.rupiah; }
    r.items.forEach(function (pair) {
      if (!s.inventory[pair[0]]) { s.inventory[pair[0]] = 0; }
      s.inventory[pair[0]] += pair[1];
    });
    s.daily.day = day;
    s.daily.lastClaim = todayStr();
    saveGame(s);
    AudioMan.sfx("coin");
    renderDaily();
    refreshHud();
    log("Bantuan Harian Hari " + day + " diklaim: " + r.text + ".");
  }

  /* ============ ZONE PASS (ala Elite Pass ES) ============
     100 level, jalur Gratis + Berbayar. EXP Pass naik 1:1 dari EXP
     karakter (hook di gainXp). Berbayar dibuka 299 kredit (keputusan
     Alfi 12 Des 2026; ES 150), level Pass bisa dibeli 5 kredit/level.
     Hadiah diskalakan ke ekonomi Zona Penyintas, bukan angka ES. */
  var PASS_MAX = 100, PASS_PREMIUM_COST = 299, PASS_LEVEL_COST = 5;
  var PASS_FREE_ITEMS = ["canned_food_01", "water_bottle_01", "bandage_01"];
  var PASS_PREMIUM_ITEMS = [
    ["leather_vest", 1], ["tin_shield", 1], ["ragged_hat", 1], ["first_aid_kit_01", 3],
    ["field_ration", 3], ["snake_venom", 2], ["spare_parts", 3], ["ripped_pants", 1],
    ["energy_drink_01", 3], ["first_aid_kit_01", 5], ["scrap_helmet", 1], ["field_ration", 5],
    ["spare_parts", 5], ["snake_venom", 3], ["first_aid_kit_01", 5], ["energy_drink_01", 5],
    ["field_ration", 5], ["spare_parts", 8], ["first_aid_kit_01", 8]
  ];
  function passExpNeed(level) { return 12 + level; }
  function addPassExp(s, n) {
    if (!s.pass || s.pass.level >= PASS_MAX) { return 0; }
    var gained = 0;
    s.pass.exp += n;
    while (s.pass.level < PASS_MAX && s.pass.exp >= passExpNeed(s.pass.level)) {
      s.pass.exp -= passExpNeed(s.pass.level);
      s.pass.level += 1;
      gained += 1;
    }
    if (s.pass.level >= PASS_MAX) { s.pass.exp = 0; }
    return gained;
  }
  function passReward(level, track) {
    var r = { rupiah: 0, kredit: 0, items: [] };
    if (track === "premium") {
      r.rupiah = 60 + level * 4;
      if (level % 3 === 0) { r.kredit += 1; }
      if (level % 25 === 0) { r.kredit += 10; }
      if (level === PASS_MAX) {
        r.kredit += 27;
        r.items.push(["pass_mythic_blade", 1]);
        r.items.push(["pass_mythic_armor", 1]);
      } else if (level % 5 === 0) {
        r.items.push(PASS_PREMIUM_ITEMS[level / 5 - 1]);
      }
    } else {
      r.rupiah = 30 + level * 2;
      if (level % 20 === 0) { r.kredit += 2; }
      if (level === PASS_MAX) { r.kredit += 5; }
      if (level % 5 === 0) { r.items.push([PASS_FREE_ITEMS[(level / 5 - 1) % 3], 2]); }
    }
    return r;
  }
  function passCanClaim(s, level, track) {
    if (level > s.pass.level) { return false; }
    if (track === "premium" && !s.pass.premium) { return false; }
    var claimed = track === "premium" ? s.pass.claimedBerbayar : s.pass.claimedFree;
    return claimed.indexOf(level) < 0;
  }
  function passClaimableCount(s) {
    var n = 0;
    for (var lv = 1; lv <= s.pass.level; lv++) {
      if (passCanClaim(s, lv, "free")) { n++; }
      if (passCanClaim(s, lv, "premium")) { n++; }
    }
    return n;
  }
  function passGrant(s, r) {
    s.rupiah += r.rupiah;
    s.kredit += r.kredit;
    r.items.forEach(function (pair) {
      s.inventory[pair[0]] = (s.inventory[pair[0]] || 0) + pair[1];
    });
  }
  function passRewardText(r) {
    var parts = ["Rp" + r.rupiah];
    if (r.kredit) { parts.push(r.kredit + " kredit"); }
    r.items.forEach(function (pair) { parts.push(ITEMS[pair[0]].name + " x" + pair[1]); });
    return parts.join(" + ");
  }
  function passRewardIcon(r) {
    if (r.items.length) { return '<img src="images/items/' + ITEMS[r.items[0][0]].icon + '" alt="">'; }
    if (r.kredit) { return '<img src="images/icons/kredit.webp" alt="">'; }
    return '<img src="images/icons/rupiah.webp" alt="">';
  }
  function updateDashPass() { updateFloatBadges(); }
  function openPass() {
    renderPass("");
    $("pass").classList.remove("hidden");
    var wrap = $("passRoadWrap"), s = loadSave();
    if (s) { wrap.scrollLeft = Math.max(0, (s.pass.level - 3) * 76); }
  }
  function renderPass(msg) {
    var s = loadSave(); if (!s) { return; }
    var need = s.pass.level >= PASS_MAX ? 0 : passExpNeed(s.pass.level);
    $("passLevelText").textContent = "Level " + s.pass.level + " / " + PASS_MAX +
      (need ? " — EXP " + s.pass.exp + "/" + need : " — level maksimal");
    $("passExpFill").style.width = (need ? Math.min(100, Math.round(s.pass.exp / need * 100)) : 100) + "%";
    $("passBalance").textContent = "Saldo: " + s.kredit + " kredit" +
      (s.pass.premium ? " — Jalur Berbayar aktif" : " — Jalur Berbayar belum dibuka");
    $("passMsg").textContent = msg || "";
    var act = $("passActions");
    act.innerHTML = "";
    function actionBtn(label, disabled, fn) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.disabled = !!disabled;
      b.addEventListener("click", fn);
      act.appendChild(b);
    }
    if (!s.pass.premium) {
      actionBtn("Buka Berbayar — " + PASS_PREMIUM_COST + " kredit", s.kredit < PASS_PREMIUM_COST, function () {
        var s2 = loadSave();
        if (s2.kredit < PASS_PREMIUM_COST) { renderPass("Kredit tidak cukup untuk membuka Berbayar."); return; }
        s2.kredit -= PASS_PREMIUM_COST;
        s2.pass.premium = true;
        saveGame(s2); refreshHud(); updateDashPass();
        AudioMan.sfx("levelup");
        renderPass("Jalur Berbayar aktif. Semua hadiah premium sampai level " + s2.pass.level + " bisa diklaim.");
      });
    }
    var nClaim = passClaimableCount(s);
    actionBtn("Klaim Semua" + (nClaim ? " (" + nClaim + ")" : ""), nClaim === 0, function () {
      var s2 = loadSave(), total = { rupiah: 0, kredit: 0, items: [] }, count = 0;
      for (var lv = 1; lv <= s2.pass.level; lv++) {
        ["free", "premium"].forEach(function (track) {
          if (!passCanClaim(s2, lv, track)) { return; }
          var r = passReward(lv, track);
          passGrant(s2, r);
          total.rupiah += r.rupiah; total.kredit += r.kredit;
          r.items.forEach(function (pair) { total.items.push(pair); });
          (track === "premium" ? s2.pass.claimedBerbayar : s2.pass.claimedFree).push(lv);
          count++;
        });
      }
      saveGame(s2); refreshHud(); updateDashPass();
      AudioMan.sfx("coin");
      renderPass(count + " hadiah diklaim: " + passRewardText(total) + ".");
    });
    function buyLevels(count) {
      var s2 = loadSave();
      var room = PASS_MAX - s2.pass.level;
      var buy = Math.min(count, room);
      var cost = buy * PASS_LEVEL_COST;
      if (buy <= 0) { renderPass("Pas Zona sudah level maksimal."); return; }
      if (s2.kredit < cost) { renderPass("Kredit tidak cukup: butuh " + cost + " kredit untuk " + buy + " level."); return; }
      s2.kredit -= cost;
      s2.pass.level += buy;
      s2.pass.exp = 0;
      saveGame(s2); refreshHud(); updateDashPass();
      AudioMan.sfx("levelup");
      renderPass("Membeli " + buy + " level seharga " + cost + " kredit. Pas Zona sekarang level " + s2.pass.level + ".");
      var wrap = $("passRoadWrap");
      wrap.scrollLeft = Math.max(0, (s2.pass.level - 3) * 76);
    }
    actionBtn("Beli 1 Level — " + PASS_LEVEL_COST + " kredit",
      s.pass.level >= PASS_MAX || s.kredit < PASS_LEVEL_COST, function () { buyLevels(1); });
    actionBtn("Beli 10 Level — " + (PASS_LEVEL_COST * 10) + " kredit",
      s.pass.level >= PASS_MAX || s.kredit < Math.min(10, PASS_MAX - s.pass.level) * PASS_LEVEL_COST,
      function () { buyLevels(10); });
    var road = $("passRoad");
    road.innerHTML = "";
    for (var level = 1; level <= PASS_MAX; level++) {
      (function (lv) {
        var col = document.createElement("div");
        col.className = "pass-col" + (lv === s.pass.level ? " now" : "") + (lv > s.pass.level ? " locked" : "");
        ["premium", "free"].forEach(function (track, idx) {
          if (idx === 1) {
            var mid = document.createElement("div");
            mid.className = "pass-level";
            mid.textContent = lv;
            col.appendChild(mid);
          }
          var r = passReward(lv, track);
          var claimed = (track === "premium" ? s.pass.claimedBerbayar : s.pass.claimedFree).indexOf(lv) >= 0;
          var can = passCanClaim(s, lv, track);
          var cell = document.createElement("button");
          cell.type = "button";
          cell.className = "pass-cell " + track + (claimed ? " claimed" : can ? " can" : " locked");
          cell.disabled = !can;
          cell.title = (track === "premium" ? "Berbayar" : "Gratis") + " Lv " + lv + ": " + passRewardText(r);
          cell.innerHTML = passRewardIcon(r) + "<span>" + passRewardText(r) + "</span>" +
            (claimed ? '<b class="pass-check">✓</b>' : "");
          cell.addEventListener("click", function () {
            var s2 = loadSave();
            if (!passCanClaim(s2, lv, track)) { return; }
            passGrant(s2, r);
            (track === "premium" ? s2.pass.claimedBerbayar : s2.pass.claimedFree).push(lv);
            saveGame(s2); refreshHud(); updateDashPass();
            AudioMan.sfx("coin");
            renderPass("Hadiah " + (track === "premium" ? "Berbayar" : "Gratis") + " level " + lv + " diklaim: " + passRewardText(r) + ".");
          });
          col.appendChild(cell);
        });
        road.appendChild(col);
      })(level);
    }
  }

  var RADIASI_PRICE = 1999;
  function buyZirahRadiasi() {
    var s = loadSave(); if (!s) { return; }
    if ((s.inventory && s.inventory.zirah_radiasi > 0) || (s.equipment && s.equipment.chest === "zirah_radiasi")) {
      log("Zirah Radiasi sudah kamu miliki. Pasang dari Tas.");
      return;
    }
    if ((s.kredit || 0) < RADIASI_PRICE) {
      log("Kredit tidak cukup. Zirah Radiasi 1.999 kredit, saldomu " + (s.kredit || 0) + " kredit.");
      return;
    }
    s.kredit -= RADIASI_PRICE;
    if (!s.inventory) { s.inventory = {}; }
    s.inventory.zirah_radiasi = (s.inventory.zirah_radiasi || 0) + 1;
    saveGame(s);
    refreshHud();
    updateFloatBadges(); refreshRadiasiPopup(); publishOverlayState();
    log("Zirah Radiasi terbeli 1.999 kredit dan masuk Tas. Pasang di slot Badan untuk mengaktifkan aura hijau.");
  }
  /* ============ FASE FAKSI (v0.2.17, data ES) ============ */
  var FACTIONS = [
    { id: "blue_tiger", name: "Harimau Biru", theme: "Air & Hewan", color: "#3b82f6", desc: "Kelompok pemburu yang bergerak selincah air dan setajam insting hewan buas. Anggotanya mahir membaca medan basah dan jejak satwa liar." },
    { id: "mojang_beauty", name: "Mojang Jelita", theme: "Universal", color: "#a855f7", desc: "Faksi paling terbuka dan seimbang, tidak terikat satu elemen. Mojang Jelita menerima siapa saja yang percaya semua jalan bertahan hidup punya nilainya sendiri." },
    { id: "seafire", name: "Api Laut", theme: "Api", color: "#e0522e", desc: "Faksi agresif yang membawa api sebagai lambang kebangkitan dari reruntuhan. Anggotanya percaya dunia lama harus dibakar habis sebelum yang baru bisa tumbuh." },
    { id: "viking_bonex", name: "Viking Bonex", theme: "Kekuatan", color: "#c9a24d", desc: "Kumpulan pejuang bertubuh besar yang mengandalkan kekuatan mentah untuk bertahan. Bagi Viking Bonex, hukum rimba pasca-Collapse sangat sederhana: yang kuat yang bertahan." },
    { id: "white_ghost", name: "Hantu Putih", theme: "Kemurnian", color: "#e8e8e8", desc: "Faksi tertutup yang menjunjung kemurnian \u2014 tubuh, pikiran, dan wilayah harus dijaga bersih dari kontaminasi dunia yang sudah hancur." }
  ];
  var FACTION_MISSIONS = [
    { type: "hunt", enemy: "Serigala Cikapundung", target: 3, title: "Buruan Rutin: Serigala", desc: "Kawanan serigala liar makin berani mendekati pos faksi. Kurangi jumlah mereka hari ini.", rupiah: 150, xp: 60, rep: 20 },
    { type: "hunt", enemy: "Bandit Jakarta", target: 3, title: "Ronda Keamanan", desc: "Bandit Jakarta kembali memalak kurir faksi. Beri mereka pelajaran.", rupiah: 180, xp: 70, rep: 22 },
    { type: "hunt", enemy: "Preman Pasar", target: 3, title: "Bersihkan Pasar", desc: "Preman pasar gelap mengincar pedagang yang berafiliasi dengan faksi. Usir mereka.", rupiah: 150, xp: 60, rep: 18 },
    { type: "hunt", enemy: "Anjing Liar", target: 3, title: "Jalanan Aman", desc: "Anjing liar berkeliaran di jalur logistik faksi. Usir mereka dari jalanan.", rupiah: 120, xp: 50, rep: 15 },
    { type: "hunt", enemy: "Babi Hutan", target: 2, title: "Gangguan Lereng", desc: "Babi hutan merusak kebun penyintas di lereng. Buru sebelum panen habis.", rupiah: 160, xp: 65, rep: 20 },
    { type: "collect", item: "scrap_metal", target: 10, title: "Setor Besi Rongsokan", desc: "Bengkel faksi kehabisan besi tua untuk perbaikan harian. Setor dari hasil scavengemu.", rupiah: 120, xp: 50, rep: 15 },
    { type: "collect", item: "wood_plank", target: 8, title: "Kayu untuk Barikade", desc: "Barikade pos faksi mulai lapuk. Kumpulkan kayu untuk memperkuatnya.", rupiah: 110, xp: 45, rep: 14 },
    { type: "collect", item: "herbs", target: 5, title: "Tanaman Obat", desc: "Tabib faksi butuh tanaman obat segar untuk persediaan pos.", rupiah: 130, xp: 55, rep: 16 },
    { type: "collect", item: "rope", target: 5, title: "Tali Perangkap", desc: "Pemburu faksi kehabisan tali untuk perangkap di sekitar pos.", rupiah: 110, xp: 45, rep: 14 },
    { type: "collect", item: "stone", target: 10, title: "Batu Fondasi", desc: "Fondasi gudang faksi retak. Setor batu keras untuk menambalnya.", rupiah: 100, xp: 40, rep: 12 }
  ];
  function factionById(id) { for (var i = 0; i < FACTIONS.length; i++) { if (FACTIONS[i].id === id) { return FACTIONS[i]; } } return null; }
  function factionName(s) { var f = s && s.faction ? factionById(s.faction.id) : null; return f ? f.name : "Belum ada"; }
  function factionRank(rep) {
    if (rep >= 500) { return "Legenda"; }
    if (rep >= 300) { return "Elite"; }
    if (rep >= 150) { return "Pejuang"; }
    if (rep >= 50) { return "Anggota"; }
    return "Pendatang";
  }
  function contractQuestFor(fid) { return QUESTS.filter(function (q) { return q.category === "contract" && q.factionId === fid; })[0] || null; }
  function contractDone(s, fid) { var q = contractQuestFor(fid); return !q || !!questState(s).selesai[q.id]; }
  function contractStatusLine(s, fc) {
    var q = contractQuestFor(fc.id); if (!q) { return ""; }
    if (contractDone(s, fc.id)) { return '<p class="faksi-kontrak ok">Kontrak selesai \u2014 syarat gabung terpenuhi.</p>'; }
    var jalan = questSiap(s, q) || questProgres(s, q).some(function (x) { return x.punya > 0; });
    if (jalan) { return '<p class="faksi-kontrak jalan">Kontrak "' + q.title + '" berjalan \u2014 selesaikan di menu Misi tab Kontrak.</p>'; }
    return '<p class="faksi-kontrak">Syarat gabung: selesaikan Kontrak "' + q.title + '" (menu Misi tab Kontrak).</p>';
  }
  function joinFaction(fid) {
    var s = loadSave(); if (!s || !factionById(fid)) { return false; }
    if (!contractDone(s, fid)) {
      var q = contractQuestFor(fid);
      log("Selesaikan dulu Kontrak \"" + (q ? q.title : "Faksi") + "\" di menu Misi tab Kontrak sebelum bisa bergabung dengan faksi ini.");
      return false;
    }
    if (!s.faction) { s.faction = { id: null, rep: 0, missionsDay: 0, missions: [] }; }
    s.faction.id = fid; s.faction.rep = 0;
    ensureFactionMissions(s); saveGame(s);
    log("Bergabung dengan faksi " + factionName(s) + ".");
    renderFaksi(); refreshHud();
    return true;
  }
  function ensureFactionMissions(s) {
    if (!s.faction) { s.faction = { id: null, rep: 0, missionsDay: 0, missions: [] }; }
    if (s.faction.missionsDay === s.day && s.faction.missions.length) { return; }
    var start = ((s.day - 1) * 3) % FACTION_MISSIONS.length;
    s.faction.missions = [0, 1, 2].map(function (i) {
      var m = FACTION_MISSIONS[(start + i) % FACTION_MISSIONS.length];
      return { idx: (start + i) % FACTION_MISSIONS.length, progress: 0, claimed: false };
    });
    s.faction.missionsDay = s.day;
  }
  function factionHuntProgress(s, enemyName) {
    if (!s.faction || !s.faction.id) { return; }
    ensureFactionMissions(s);
    s.faction.missions.forEach(function (ms) {
      var m = FACTION_MISSIONS[ms.idx];
      if (m.type === "hunt" && m.enemy === enemyName && !ms.claimed && ms.progress < m.target) { ms.progress += 1; }
    });
  }
  function openFaksi() {
    var s = loadSave(); if (!s) { return; }
    ensureFactionMissions(s); saveGame(s);
    renderFaksi();
    $("faksi").classList.remove("hidden");
  }
  function renderFaksi() {
    var s = loadSave(); if (!s) { return; }
    ensureFactionMissions(s);
    var body = $("faksiBody");
    var f = factionById(s.faction.id);
    if (!f) {
      $("faksiTitle").textContent = "Pilih Faksi";
      body.innerHTML = '<p class="faksi-intro">Gabung satu faksi untuk membuka misi harian dan reputasi. Keluar faksi mereset reputasi.</p><div class="faksi-grid">' +
        FACTIONS.map(function (fc) {
          return '<div class="faksi-card" style="border-top:4px solid ' + fc.color + '"><b style="color:' + fc.color + '">' + fc.name + '</b><span class="faksi-theme">' + fc.theme + '</span><p>' + fc.desc + '</p><button type="button" data-join="' + fc.id + '">Gabung</button></div>';
        }).join("") + "</div>";
    } else {
      $("faksiTitle").textContent = f.name;
      var missions = s.faction.missions.map(function (ms, i) {
        var m = FACTION_MISSIONS[ms.idx];
        var have = m.type === "collect" ? (s.inventory[m.item] || 0) : ms.progress;
        var done = have >= m.target;
        var goal = m.type === "collect" ? "Setor " + m.target + "x " + ITEMS[m.item].name : "Kalahkan " + m.target + "x " + m.enemy;
        var btn = ms.claimed ? '<span class="faksi-done">Selesai</span>' :
          '<button type="button" data-claim="' + i + '"' + (done ? "" : " disabled") + '>Klaim</button>';
        return '<div class="faksi-mission"><div class="faksi-mtext"><b>' + m.title + '</b><p>' + m.desc + '</p><span>' + goal + " \u2014 " + Math.min(have, m.target) + "/" + m.target + " \u00b7 Hadiah Rp" + m.rupiah + " + " + m.xp + " XP + " + m.rep + ' reputasi</span></div>' + btn + "</div>";
      }).join("");
      body.innerHTML = '<div class="faksi-head" style="border-left:5px solid ' + f.color + '"><b style="color:' + f.color + '">' + f.name + '</b><span>' + f.theme + " \u00b7 Pangkat " + factionRank(s.faction.rep) + " \u00b7 Reputasi " + s.faction.rep + '</span></div>' +
        (contractDone(s, f.id) ? contractStatusLine(s, f) : '<p class="faksi-kontrak beku">Keanggotaan dibekukan: selesaikan Kontrak \"' + contractQuestFor(f.id).title + '\" di menu Misi tab Kontrak untuk membuka misi harian dan progres reputasi.</p>') +
        '<h4 class="faksi-sub">Misi Harian \u2014 Hari ' + s.day + "</h4>" + missions +
        '<button type="button" id="faksiLeave" class="faksi-leave">Keluar Faksi</button>';
    }
    body.querySelectorAll("[data-join]").forEach(function (b) {
      b.addEventListener("click", function () { joinFaction(b.getAttribute("data-join")); });
    });
    body.querySelectorAll("[data-claim]").forEach(function (b) {
      b.addEventListener("click", function () { claimFactionMission(parseInt(b.getAttribute("data-claim"), 10)); });
    });
    var leave = $("faksiLeave");
    if (leave) {
      leave.addEventListener("click", function () {
        var s2 = loadSave(); var nm = factionName(s2);
        s2.faction.id = null; s2.faction.rep = 0; saveGame(s2);
        log("Keluar dari faksi " + nm + ". Reputasi direset.");
        renderFaksi(); refreshHud();
      });
    }
  }
  function claimFactionMission(i) {
    var s = loadSave(); if (!s || !s.faction.id) { return; }
    if (!contractDone(s, s.faction.id)) {
      log("Keanggotaan dibekukan: selesaikan Kontrak \"" + contractQuestFor(s.faction.id).title + "\" di menu Misi tab Kontrak dulu.");
      return;
    }
    ensureFactionMissions(s);
    var ms = s.faction.missions[i]; if (!ms || ms.claimed) { return; }
    var m = FACTION_MISSIONS[ms.idx];
    if (m.type === "collect") {
      if ((s.inventory[m.item] || 0) < m.target) { return; }
      s.inventory[m.item] -= m.target;
      if (s.inventory[m.item] <= 0) { delete s.inventory[m.item]; }
    } else if (ms.progress < m.target) { return; }
    ms.claimed = true;
    s.rupiah = (s.rupiah || 0) + m.rupiah;
    s.faction.rep += m.rep;
    gainXp(s, m.xp);
    saveGame(s);
    AudioMan.sfx("coin");
    log("Misi faksi selesai: " + m.title + ". +Rp" + m.rupiah + ", +" + m.xp + " XP, +" + m.rep + " reputasi.");
    renderFaksi(); refreshHud();
  }

  /* ============ TOPUP KREDIT (v0.2.20) ============ */
  var TOPUP_PACKAGES = [
    { id: "starter", name: "Pemula", rupiah: 3000, kredit: 100 },
    { id: "value", name: "Value", rupiah: 5000, kredit: 250 },
    { id: "popular", name: "Favorit", rupiah: 10000, kredit: 600, tag: "Populer" },
    { id: "best", name: "Terbaik", rupiah: 20000, kredit: 1500, tag: "Terbaik" }
  ];
  function openIsiKredit() {
    var s = loadSave(); if (!s) { return; }
    renderIsiKredit();
    $("topup").classList.remove("hidden");
  }
  function renderIsiKredit() {
    var s = loadSave(); if (!s) { return; }
    $("topupBalance").innerHTML = '<img class="ui-icon" src="images/icons/kredit.webp" alt=""> Saldo kredit: <b>' + (s.kredit || 0) + "</b>";
    $("topupMsg").textContent = "";
    $("topupGrid").innerHTML = TOPUP_PACKAGES.map(function (p) {
      return '<div class="topup-card">' + (p.tag ? '<span class="topup-tag">' + p.tag + "</span>" : "") +
        '<img src="images/icons/kredit.webp" alt="Kredit"><b>' + p.kredit + ' Kredit</b><span>' + p.name + '</span>' +
        '<button type="button" data-topup="' + p.id + '">Rp' + p.rupiah.toLocaleString("id-ID") + "</button></div>";
    }).join("");
    $("topupGrid").querySelectorAll("[data-topup]").forEach(function (b) {
      b.addEventListener("click", function () {
        $("topupMsg").textContent = "Pembayaran Google Play Billing segera hadir di rilis Play Store. Kredit belum ditambah.";
      });
    });
  }


  /* ============ SERVER NETLIFY: REDEEM + SIMPAN ONLINE ============
     Satu repo dengan game; Netlify hanya menjalankan folder netlify/.
     Domain di bawah harus sama dengan site Netlify Zona Penyintas. */
  var API_BASE = "https://zona-penyintas.netlify.app/.netlify/functions";
  var SAVE_CODE_RE = /^ZP[0-9]{8}$/;
  function validSaveCode(s) { return !!(s && s.saveCode && SAVE_CODE_RE.test(s.saveCode)); }
  /* Kode save ZP + 8 angka dibuat server agar unik antar pemain.
     Promise resolve kode save, atau null bila server tidak terjangkau. */
  function requestSaveCode(s) {
    if (validSaveCode(s)) { return Promise.resolve(s.saveCode); }
    return apiPost("/save", { action: "register" }).then(function (data) {
      if (!data.ok || !SAVE_CODE_RE.test(data.saveCode || "")) { return null; }
      var s2 = loadSave() || s;
      s2.saveCode = data.saveCode;
      saveGame(s2);
      refreshSaveCodeText();
      return data.saveCode;
    }).catch(function () { return null; });
  }
  function apiPost(path, payload) {
    return fetch(API_BASE + path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false, error: "Server tidak menjawab dengan benar." }; })
        .then(function (data) { data._status = res.status; return data; });
    });
  }
  function refreshSaveCodeText() {
    var s = loadSave();
    if (!s) { $("saveCodeText").textContent = "-"; return; }
    if (validSaveCode(s)) { $("saveCodeText").textContent = s.saveCode; return; }
    $("saveCodeText").textContent = "meminta ke server...";
    requestSaveCode(s).then(function (code) {
      $("saveCodeText").textContent = code || "butuh internet untuk kode baru";
    });
  }

  /* Pengaturan (tombol Menu di navigasi): menu awal, simpan online,
     audio, redeem code. */
  function openSettings() {
    $("redeemMsg").textContent = "";
    $("saveOnlineMsg").textContent = "";
    refreshSaveCodeText();
    refreshToggles();
    $("settings").classList.remove("hidden");
  }
  function closeSettings() { $("settings").classList.add("hidden"); }
  /* Jalan garis putus-putus antar POI di peta. */
  var ROADS = [["alun","asia"],["alun","sate"],["alun","pasar"],["alun","stasiun"],
    ["asia","apotek"],["asia","spbu"],["spbu","stasiun"],["sate","bunker"],
    ["sate","hutan"],["bunker","terminal"],["pasar","terminal"],["apotek","pasar"],
    ["hutan","stasiun"]];
  var ROADS_JAKARTA = [["jk_pos","jk_mall"],["jk_pos","jk_mrt"],["jk_mall","jk_stasiun"],
    ["jk_mall","jk_monas"],["jk_stasiun","jk_monas"],["jk_stasiun","jk_menara"],
    ["jk_menara","jk_pelabuhan"],["jk_menara","jk_monas"],["jk_monas","jk_rs"],
    ["jk_monas","jk_mrt"],["jk_rs","jk_pasar_gelap"],["jk_rs","jk_markas"],
    ["jk_pasar_gelap","jk_markas"],["jk_pelabuhan","jk_markas"],["jk_mrt","jk_pasar_gelap"]];
  function applyWilayahMap() {
    var s = loadSave(); if (!s) { return; }
    var w = WILAYAH[wilayahSave(s)];
    var bg = $("mapBg"); if (bg && !bg.src.endsWith(w.bg)) { bg.src = w.bg; }
    var svg = $("mapSvg"); if (svg) { svg.setAttribute("aria-label", "Peta " + w.name); }
  }
  function renderRoads() {
    var layer = $("roadLayer"); if (!layer) { return; }
    var s = loadSave();
    var jalan = (wilayahSave(s) === "jakarta") ? ROADS_JAKARTA : ROADS;
    var byId = {};
    poisAktif().forEach(function (p) { byId[p.id] = p; });
    layer.innerHTML = jalan.map(function (pair) {
      var a = byId[pair[0]], b = byId[pair[1]];
      if (!a || !b) { return ""; }
      return '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="rgba(20,14,8,0.6)" stroke-width="0.9" opacity="0.7"/>' +
        '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#e8c26a" stroke-width="0.38" stroke-dasharray="1.6 1.1" opacity="0.9"/>';
    }).join("");
  }
  function bind() {
    var mc = $("menuCredit"); if (mc) { mc.textContent = "v" + GAME_VERSION + " \u2014 VyokerDEV"; }
    publishOverlayState();
    refreshEventConfig();
    setInterval(publishOverlayState, 400);
    $("btnContinue").addEventListener("click", function () { if (loadSave()) { openMap(); } });
    $("btnNew").addEventListener("click", newGame);
    $("prologNext").addEventListener("click", function () { prologAdvance(true); });
    $("prologSkip").addEventListener("click", function () { prologStep = PROLOG_TEKS.length - 2; prologAdvance(true); });
    $("prologNameInput").addEventListener("keydown", function (e) { if (e.key === "Enter") { finishProlog(); } });
    $("floatRadiasi").addEventListener("click", openRadiasiPopup);
    $("radiasiClose").addEventListener("click", closeRadiasiPopup);
    $("radiasiBuy").addEventListener("click", buyZirahRadiasi);
    $("floatPass").addEventListener("click", function () { if (loadSave()) { openPass(); } });
    $("floatFaksi").addEventListener("click", function () { if (loadSave()) { openFaksi(); } });
    $("floatTopup").addEventListener("click", function () { if (loadSave()) { openIsiKredit(); } });
    $("floatDaily").addEventListener("click", function (e) { e.stopPropagation(); openDaily(); });
    bindMapTouch();
    renderRoads();
    $("settingsClose").addEventListener("click", closeSettings);
    var btnTut = $("btnTutorial");
    if (btnTut) { btnTut.addEventListener("click", function () { closeSettings(); openMap(); startTutorial(); }); }
    var btnTutNext = $("tutNext");
    if (btnTutNext) { btnTutNext.addEventListener("click", function () { if (tutStep >= TUT.length - 1) { endTutorial(); } else { tutStep += 1; tutShow(); } }); }
    var btnTutSkip = $("tutSkip");
    if (btnTutSkip) { btnTutSkip.addEventListener("click", endTutorial); }
    $("btnSettingsMenu").addEventListener("click", function () { closeSettings(); goToMenu(); });
    $("btnSaveOnline").addEventListener("click", function () {
      var s = loadSave();
      if (!s) { $("saveOnlineMsg").textContent = "Buat penyintas dulu, lalu simpan online."; return; }
      var btn = $("btnSaveOnline");
      btn.disabled = true;
      $("saveOnlineMsg").textContent = "Menyimpan ke server...";
      requestSaveCode(s).then(function (code) {
        if (!code) { return { ok: false, error: "Tidak bisa menghubungi server untuk kode save." }; }
        var sNow = loadSave();
        return apiPost("/save", { action: "save", saveCode: code, save: sNow });
      }).then(function (data) {
        btn.disabled = false;
        $("saveOnlineMsg").textContent = data.ok
          ? "Tersimpan online. Kode save-mu: " + s.saveCode + " — catat, jangan dibagikan."
          : (data.error || "Gagal simpan online.");
        if (data.ok) { AudioMan.sfx("coin"); }
      }).catch(function () {
        btn.disabled = false;
        $("saveOnlineMsg").textContent = "Tidak bisa menghubungi server. Periksa internetmu.";
      });
    });
    $("btnLoadOnline").addEventListener("click", function () {
      var code = $("loadCodeInput").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!/^ZP[0-9]{8}$/.test(code)) { $("saveOnlineMsg").textContent = "Kode save formatnya ZP diikuti 8 angka, contoh ZP48392017."; return; }
      if (!window.confirm("Muat save online akan menimpa save di perangkat ini. Lanjutkan?")) { return; }
      var btn = $("btnLoadOnline");
      btn.disabled = true;
      $("saveOnlineMsg").textContent = "Memuat dari server...";
      apiPost("/save", { action: "load", saveCode: code }).then(function (data) {
        btn.disabled = false;
        if (!data.ok || !data.save) {
          $("saveOnlineMsg").textContent = data.error || "Save online tidak ditemukan.";
          return;
        }
        data.save.saveCode = code;
        saveGame(data.save);
        refreshHud();
        refreshSaveCodeText();
        $("saveOnlineMsg").textContent = "Save online dimuat" + (data.updatedAt ? " (tersimpan " + new Date(data.updatedAt).toLocaleString("id-ID") + ")" : "") + ".";
        AudioMan.sfx("levelup");
      }).catch(function () {
        btn.disabled = false;
        $("saveOnlineMsg").textContent = "Tidak bisa menghubungi server. Periksa internetmu.";
      });
    });
    $("btnRedeem").addEventListener("click", function () {
      var code = $("redeemInput").value.trim().toUpperCase();
      var s = loadSave();
      if (!code) { $("redeemMsg").textContent = "Masukkan kode dulu."; return; }
      if (!s) { $("redeemMsg").textContent = "Buat penyintas dulu, lalu tukar kode."; return; }
      var normalized = code.replace(/[^A-Z0-9]/g, "");
      var btn = $("btnRedeem");
      btn.disabled = true;
      $("redeemMsg").textContent = "Memeriksa kode ke server...";
      requestSaveCode(s).then(function (saveCode) {
        if (!saveCode) { return { ok: false, error: "Tidak bisa menghubungi server untuk kode save." }; }
        return apiPost("/redeem", { code: code, saveCode: saveCode });
      }).then(function (data) {
        btn.disabled = false;
        if (!data.ok) { $("redeemMsg").textContent = data.error || "Kode tidak valid."; return; }
        var s2 = loadSave();
        if (!Array.isArray(s2.redeemedCodes)) { s2.redeemedCodes = []; }
        if (s2.redeemedCodes.indexOf(normalized) >= 0) {
          $("redeemMsg").textContent = "Kode ini sudah pernah kamu tukar.";
          return;
        }
        s2.kredit = (s2.kredit || 0) + data.kredit;
        s2.redeemedCodes.push(normalized);
        saveGame(s2);
        refreshHud();
        $("redeemInput").value = "";
        $("redeemMsg").textContent = "Berhasil! +" + data.kredit + " kredit masuk ke penyintasmu.";
        AudioMan.sfx("coin");
      }).catch(function () {
        btn.disabled = false;
        $("redeemMsg").textContent = "Tidak bisa menghubungi server. Periksa internetmu, kode belum hangus.";
      });
    });
    $("dailyClose").addEventListener("click", function () { $("daily").classList.add("hidden"); });
    $("faksiClose").addEventListener("click", function () { $("faksi").classList.add("hidden"); });
    $("topupClose").addEventListener("click", function () { $("topup").classList.add("hidden"); });
    $("passClose").addEventListener("click", function () { $("pass").classList.add("hidden"); });
    $("btnAuth").addEventListener("click", showAuth);
    $("modalClose").addEventListener("click", function () { $("modal").classList.add("hidden"); });
    $("btnWalk").addEventListener("click", walkTo);
    if ($("btnRide")) { $("btnRide").addEventListener("click", rideTo); }
    if ($("btnTarptent")) { $("btnTarptent").addEventListener("click", berkemahTarptent); }
    if ($("btnOpenKendaraan")) { $("btnOpenKendaraan").addEventListener("click", function () { $("kendaraanMsg").textContent = ""; $("kendaraan").classList.remove("hidden"); renderKendaraan(); }); }
    if ($("kendaraanClose")) { $("kendaraanClose").addEventListener("click", function () { $("kendaraan").classList.add("hidden"); }); }
    $("btnEnter").addEventListener("click", openLoot);
    $("btnRest").addEventListener("click", rest);
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("button")) { AudioMan.unlock(); AudioMan.sfx("click"); }
    });
    $("endTurnBtn").addEventListener("click", endPlayerTurn);
    $("fleeBtn").addEventListener("click", fleeCombat);
    $("btnCombatBack").addEventListener("click", closeCombat);
    var navs = document.querySelectorAll("[data-nav]");
    for (var n = 0; n < navs.length; n++) {
      navs[n].addEventListener("click", function () {
        if (combatOpen) { return; }
        var target = this.getAttribute("data-nav");
        if (target === "map") { if (!lootTimer) { openMap(); } }
        else if (target === "bag") { openBag(); }
        else if (target === "camp") { openCamp(); }
        else if (target === "profile") { openBag(); }
        else if (target === "menu") { openSettings(); }
      });
    }
    $("btnBagBack").addEventListener("click", function () {
      $("bag").classList.add("hidden");
      if (bagReturn === "loot") { $("loot").classList.remove("hidden"); } else { openMap(); }
    });
    $("btnCampRest").addEventListener("click", restAtCamp);
    $("btnOpenTempa").addEventListener("click", function () { $("tempaMsg").textContent = ""; $("tempa").classList.remove("hidden"); renderTempa(); });
    $("tempaClose").addEventListener("click", function () { $("tempa").classList.add("hidden"); });
    $("btnTempa").addEventListener("click", tryTempa);
    $("btnOpenKerajinan").addEventListener("click", function () { $("kerajinanMsg").textContent = ""; $("kerajinan").classList.remove("hidden"); renderKerajinan(); });
    $("btnOpenToko").addEventListener("click", function () { $("tokoMsg").textContent = ""; tokoTab = "beli"; $("toko").classList.remove("hidden"); renderToko(); });
    $("tokoClose").addEventListener("click", function () { $("toko").classList.add("hidden"); });
    $("tokoTabBeli").addEventListener("click", function () { tokoTab = "beli"; renderToko(); });
    $("tokoTabJual").addEventListener("click", function () { tokoTab = "jual"; renderToko(); });
    $("btnOpenMall").addEventListener("click", function () { $("mallMsg").textContent = ""; $("mall").classList.remove("hidden"); renderMall(); });
    $("mallClose").addEventListener("click", function () { $("mall").classList.add("hidden"); });
    $("kerajinanClose").addEventListener("click", function () { $("kerajinan").classList.add("hidden"); });
    $("btnCampBack").addEventListener("click", function () {
      $("camp").classList.add("hidden");
      openMap();
    });
    var cats = document.querySelectorAll(".bag-cats button");
    for (var c = 0; c < cats.length; c++) {
      cats[c].addEventListener("click", function () {
        bagCat = this.getAttribute("data-cat");
        bagPage = 0; bagSelected = null;
        renderBag();
      });
    }
    if ($("btnSkills")) { $("btnSkills").addEventListener("click", showSkills); }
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
    /* v0.4.5 pindah wilayah lewat bola dunia: klik titik wilayah,
       kartu perjalanan antarwilayah dengan syarat kondisi tinggi. */
    var WILAYAH_TITIK = {
      bandung: { name: "Bandung", terkunci: false },
      jakarta: { name: "Jakarta", terkunci: false },
      surabaya: { name: "Surabaya", terkunci: true },
      bali: { name: "Bali", terkunci: true },
      kalimantan: { name: "Kalimantan", terkunci: true }
    };
    var SYARAT_WILAYAH = { energy: 80, hunger: 70, thirst: 70 };
    var BIAYA_WILAYAH = { energy: 70, hunger: 50, thirst: 55, menit: 600, km: 150 };
    var wilayahTujuan = null;
    function renderWilayahPoints() {
      var s = loadSave(); if (!s) { return; }
      var kini = wilayahSave(s);
      Object.keys(WILAYAH_TITIK).forEach(function (id) {
        var el = $(id + "Point"); if (!el) { return; }
        var kecil = el.querySelector("small"); if (!kecil) { return; }
        kecil.textContent = WILAYAH_TITIK[id].terkunci ? "Belum terbuka" : (id === kini ? "Kamu di sini" : "Pindah ke sini");
      });
    }
    function setPetaLuas(aktif) {
      var w = $("mapWrap");
      w.classList.toggle("globe", aktif);
      $("indonesiaLayer").classList.toggle("hidden", !aktif);
      $("btnGlobe").title = aktif ? "Peta Kota" : "Peta Luas";
      if (!aktif) { $("wilayahCard").classList.add("hidden"); wilayahTujuan = null; }
      else { renderWilayahPoints(); }
      var s = loadSave();
      log(aktif ? "Peta luas kepulauan Indonesia. Ketuk titik wilayah untuk pindah." : "Tampilan peta kota " + WILAYAH[wilayahSave(s)].name + ".");
    }
    function bukaKartuWilayah(id) {
      var s = loadSave(); if (!s) { return; }
      var kini = wilayahSave(s);
      wilayahTujuan = id;
      var info = WILAYAH_TITIK[id];
      $("wilayahTitle").textContent = info.name;
      var btn = $("wilayahGo"), req = $("wilayahReq"), meta = $("wilayahMeta");
      if (info.terkunci) {
        $("wilayahDesc").textContent = "Wilayah " + info.name + " belum terbuka. Sinyal dari sana masih samar, tunggu pembaruan berikutnya.";
        meta.textContent = ""; req.innerHTML = "";
        btn.textContent = "Belum Terbuka"; btn.disabled = true;
      } else if (id === kini) {
        $("wilayahDesc").textContent = "Kamu sedang berada di wilayah " + info.name + ".";
        meta.textContent = ""; req.innerHTML = "";
        btn.textContent = "Lihat Peta " + info.name; btn.disabled = false;
      } else {
        $("wilayahDesc").textContent = "Perjalanan jauh antarwilayah " + BIAYA_WILAYAH.km + " km, " + (BIAYA_WILAYAH.menit / 60) + " jam jalan. Badan harus dalam kondisi tinggi sebelum berangkat. Sepeda ditinggal parkir di wilayah asal.";
        meta.textContent = "Biaya tiba: Energi -" + BIAYA_WILAYAH.energy + ", Lapar -" + BIAYA_WILAYAH.hunger + ", Haus -" + BIAYA_WILAYAH.thirst + ".";
        var baris = [
          ["Energi", s.energy, SYARAT_WILAYAH.energy],
          ["Lapar", s.hunger, SYARAT_WILAYAH.hunger],
          ["Haus", s.thirst, SYARAT_WILAYAH.thirst]
        ];
        var cukup = true;
        req.innerHTML = baris.map(function (b) {
          var ok = b[1] >= b[2]; if (!ok) { cukup = false; }
          return '<span class="wilayah-req ' + (ok ? "ok" : "kurang") + '">' + b[0] + " " + b[1] + "/" + b[2] + "</span>";
        }).join("");
        btn.textContent = cukup ? "Berangkat ke " + info.name : "Kondisi Belum Cukup";
        btn.disabled = !cukup;
      }
      $("wilayahCard").classList.remove("hidden");
    }
    function pindahWilayah() {
      var s = loadSave(); if (!s || !wilayahTujuan) { return; }
      var kini = wilayahSave(s), tujuan = wilayahTujuan;
      if (WILAYAH_TITIK[tujuan].terkunci) { return; }
      if (tujuan === kini) { setPetaLuas(false); return; }
      if (s.energy < SYARAT_WILAYAH.energy || s.hunger < SYARAT_WILAYAH.hunger || s.thirst < SYARAT_WILAYAH.thirst) {
        log("Kondisi belum cukup untuk perjalanan antarwilayah. Makan, minum, dan istirahat dulu.");
        bukaKartuWilayah(tujuan);
        return;
      }
      s.energy = clamp(s.energy - BIAYA_WILAYAH.energy);
      s.hunger = clamp(s.hunger - BIAYA_WILAYAH.hunger);
      s.thirst = clamp(s.thirst - BIAYA_WILAYAH.thirst);
      addMinutes(s, BIAYA_WILAYAH.menit);
      s.wilayah = tujuan;
      s.poi = WILAYAH[tujuan].entry;
      s.location = poiById(s.poi).name;
      selectedPoi = null;
      saveGame(s);
      wilayahTujuan = null;
      setPetaLuas(false);
      openMap();
      log("Tiba di " + WILAYAH[tujuan].name + " setelah " + BIAYA_WILAYAH.km + " km. Kamu berada di " + s.location + ". Lapar " + s.hunger + ", Haus " + s.thirst + ", Energi " + s.energy + ".");
      presencePublish();
    }
    $("floatMisi").addEventListener("click", openMisi);
    $("miniChat").addEventListener("click", openChat);
    $("travelClose").addEventListener("click", hideTravel);
    $("chatClose").addEventListener("click", closeChat);
    $("chatSend").addEventListener("click", sendChatMessage);
    $("chatInput").addEventListener("input", function () { $("chatCount").textContent = String(200 - this.value.length); });
    $("chatInput").addEventListener("keydown", function (e) { if (e.key === "Enter") { sendChatMessage(); } });
    $("misiClose").addEventListener("click", function () { $("misi").classList.add("hidden"); });
    document.querySelectorAll(".misi-tab").forEach(function (b) {
      b.addEventListener("click", function () { misiTab = b.getAttribute("data-misi"); renderMisi(); });
    });
    $("btnGlobe").addEventListener("click", function () {
      setPetaLuas(!$("mapWrap").classList.contains("globe"));
    });
    ["bandung", "jakarta", "surabaya", "bali", "kalimantan"].forEach(function (id) {
      var el = $(id + "Point");
      if (el) { el.addEventListener("click", function () { bukaKartuWilayah(id); }); }
    });
    $("wilayahGo").addEventListener("click", pindahWilayah);
    $("wilayahClose").addEventListener("click", function () { $("wilayahCard").classList.add("hidden"); wilayahTujuan = null; });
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
    var DURATION = 12000; /* ~12 detik total (dulu ~2 detik, ditambah 10 detik) */
    var start = performance.now();
    function frame(now) {
      var t = Math.min(1, (now - start) / DURATION);
      var pct = Math.round(t * 100);
      $("loadFill").style.width = pct + "%";
      $("loadPct").textContent = pct + "%";
      var idx = Math.min(steps.length - 1, Math.floor(t * steps.length));
      $("loadStep").textContent = steps[idx];
      if (t < 1) { requestAnimationFrame(frame); }
      else {
        setTimeout(function () {
          $("loading").classList.add("hidden");
          $("menu").classList.remove("hidden");
          refreshContinue();
          refreshToggles();
        }, 250);
      }
    }
    requestAnimationFrame(frame);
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
        try { AudioMan.unlock(); } catch (e) {}
        runLoading();
      }, 4000);
    }
    vid.addEventListener("ended", finish);
    intro.addEventListener("click", finish);
    setTimeout(finish, 5000);
    vid.muted = true; vid.controls = false;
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
  /* v0.2.41: blokir menu konteks dan seleksi teks ala halaman web,
     kecuali di kolom input kode. */
  document.addEventListener("contextmenu", function (e) {
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) { return; }
    e.preventDefault();
  });
  document.addEventListener("selectstart", function (e) {
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) { return; }
    e.preventDefault();
  });
  try { bind(); } catch (e) {}
  try { refreshToggles(); } catch (e) {}
  try { AudioMan.setMusic(settings.music); } catch (e) {}
  try { AudioMan.setSfx(settings.sfx); } catch (e) {}
  startPresence();
  var pcClose = $("playerCardClose");
  if (pcClose) { pcClose.addEventListener("click", function () { $("playerCard").classList.add("hidden"); }); }
  startIntro();
  /* Watchdog anti-stuck: kalau alur pembuka macet, paksa masuk menu. */
  setTimeout(function () {
    var stuck = ["intro", "logoScreen", "loading"].some(function (id) {
      var el = $(id);
      return el && !el.classList.contains("hidden");
    });
    if (stuck) {
      ["intro", "logoScreen", "loading"].forEach(function (id) {
        var el = $(id);
        if (el) { el.classList.add("hidden"); }
      });
      $("menu").classList.remove("hidden");
      try { refreshContinue(); } catch (e) {}
      try { refreshToggles(); } catch (e) {}
    }
  }, 25000);
})();
