// Perpustakaan bersama fungsi Netlify Zona Penyintas:
// redeem code sekali pakai + simpan online, database Netlify Blobs.
import { createHash, randomInt, timingSafeEqual } from "node:crypto";

export const CODE_CHARSET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // tanpa I,L,O,0,1
export const SAVE_CODE_RE = /^ZP[0-9]{8}$/;
export const REDEEM_PACKAGES = [100, 250, 600, 1500];

export function sha256(text) {
  return createHash("sha256").update(String(text)).digest("hex");
}

export function normalizeRedeemCode(code) {
  return String(code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatRedeemCode(raw) {
  const clean = normalizeRedeemCode(raw).replace(/^ZP/, "");
  return "ZP-" + clean.slice(0, 4) + "-" + clean.slice(4, 8) + "-" + clean.slice(8, 12);
}

export function generateSaveCode() {
  let digits = "";
  for (let i = 0; i < 8; i++) digits += String(randomInt(10));
  return "ZP" + digits;
}

// Kode save dibuat server dan dijamin unik (onlyIfNew): tidak ada dua
// pemain berbagi kode yang sama.
export async function registerSaveCode(store) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const code = generateSaveCode();
    const result = await store.setJSON(
      "savecodes/" + code,
      { createdAt: new Date().toISOString() },
      { onlyIfNew: true }
    );
    if (result.modified) return code;
  }
  return null;
}

export function generateRedeemCode() {
  let raw = "";
  for (let i = 0; i < 12; i++) raw += CODE_CHARSET[randomInt(CODE_CHARSET.length)];
  return formatRedeemCode(raw);
}

export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type, x-admin-token",
      "cache-control": "no-store",
    },
  });
}

export function preflight(req) {
  if (req.method === "OPTIONS") return json(204, {});
  if (req.method !== "POST") return json(405, { ok: false, error: "Method tidak didukung." });
  return null;
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export function adminAuthorized(req) {
  const expected = process.env.ADMIN_TOKEN || "";
  const given = req.headers.get("x-admin-token") || "";
  if (!expected || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

// Klaim redeem code: atomik lewat onlyIfMatch (ETag), terikat kode save.
// Klaim ulang oleh kode save yang sama mengembalikan hadiah yang sama
// (idempotent) supaya kegagalan di tengah jalan tidak menghanguskan kode
// berbayar; kode save lain ditolak permanen.
export async function claimRedeem(store, code, saveCode) {
  const key = "redeem/" + sha256(normalizeRedeemCode(code));
  for (let attempt = 0; attempt < 3; attempt++) {
    const entry = await store.getWithMetadata(key, { type: "json", consistency: "strong" });
    if (!entry || !entry.data) return { status: 404, body: { ok: false, error: "Kode tidak valid." } };
    const data = entry.data;
    if (data.claimedBy) {
      if (data.claimedBy === saveCode) {
        return { status: 200, body: { ok: true, kredit: data.kredit, already: true } };
      }
      return { status: 409, body: { ok: false, error: "Kode sudah dipakai penyintas lain." } };
    }
    const claimed = { ...data, claimedBy: saveCode, claimedAt: new Date().toISOString() };
    const result = await store.setJSON(key, claimed, { onlyIfMatch: entry.etag });
    if (result.modified) {
      return { status: 200, body: { ok: true, kredit: data.kredit, already: false } };
    }
    // Kalah balapan klaim bersamaan: baca ulang dan putuskan dari data terbaru.
  }
  return { status: 409, body: { ok: false, error: "Kode sedang diproses, coba lagi." } };
}

export async function generateCodes(store, kredit, count) {
  const codes = [];
  while (codes.length < count) {
    const code = generateRedeemCode();
    const key = "redeem/" + sha256(normalizeRedeemCode(code));
    const result = await store.setJSON(
      key,
      { kredit, createdAt: new Date().toISOString(), claimedBy: null, claimedAt: null },
      { onlyIfNew: true }
    );
    if (result.modified) codes.push(code);
  }
  return codes;
}

// Batas percobaan kasar per IP + kode save (anti tebak kode).
// Tidak harus atomik sempurna; cukup memperlambat tebakan massal.
export async function rateLimited(store, bucket, limit = 10, windowMs = 60 * 60 * 1000) {
  const key = "ratelimit/" + sha256(bucket);
  const now = Date.now();
  const entry = await store.get(key, { type: "json", consistency: "strong" }).catch(() => null);
  if (!entry || now - entry.start > windowMs) {
    await store.setJSON(key, { start: now, count: 1 });
    return false;
  }
  if (entry.count >= limit) return true;
  await store.setJSON(key, { start: entry.start, count: entry.count + 1 });
  return false;
}

// Ringkasan spesifikasi player dari save online, untuk aksi admin "who".
// Hanya field ringkas yang dikembalikan, save mentah utuh tidak dibuka.
// Save adalah snapshot terakhir pemain menekan Simpan Online.
export function ringkasSave(save, updatedAt) {
  const s = save && typeof save === "object" ? save : {};
  const angka = (v, bawaan = 0) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : bawaan);
  const teks = (v, bawaan = "-") =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, 60) : bawaan;
  const slotLabel = {
    weapon: "Senjata",
    weapon2: "Senjata 2",
    head: "Kepala",
    chest: "Badan",
    legs: "Kaki",
    offhand: "Tangan",
    accessory: "Aksesoris",
    vehicle: "Kendaraan",
  };
  const eq = s.equipment && typeof s.equipment === "object" ? s.equipment : {};
  const equipmentText = Object.keys(slotLabel)
    .map((slot) => slotLabel[slot] + ": " + teks(eq[slot]))
    .join(", ");
  const inv = s.inventory && typeof s.inventory === "object" ? s.inventory : {};
  const isiTas = Object.entries(inv)
    .filter(([, qty]) => typeof qty === "number" && qty > 0)
    .sort((a, b) => b[1] - a[1]);
  const tasTop = isiTas
    .slice(0, 8)
    .map(([id, qty]) => id + " x" + Math.round(qty))
    .join(", ");
  const faksi = s.faction && typeof s.faction === "object" ? s.faction : {};
  const pass = s.pass && typeof s.pass === "object" ? s.pass : {};
  return {
    nama: teks(s.name, "Penyintas"),
    level: angka(s.level, 1),
    xp: angka(s.xp),
    hp: angka(s.hp),
    lapar: angka(s.hunger),
    haus: angka(s.thirst),
    energi: angka(s.energy),
    radiasi: angka(s.radiation),
    rupiah: angka(s.rupiah),
    saldoKredit: angka(s.kredit),
    lokasi: teks(s.location),
    hari: angka(s.day, 1),
    jam: angka(s.hour),
    menit: angka(s.minute),
    faksi: teks(faksi.id, "belum gabung"),
    reputasi: angka(faksi.rep),
    passLevel: angka(pass.level, 1),
    passPremium: !!pass.premium,
    akunDibuat: teks(s.created),
    saveTerakhir: teks(updatedAt),
    equipmentText,
    tasJenis: isiTas.length,
    tasTotal: isiTas.reduce((total, [, qty]) => total + Math.round(qty), 0),
    tasTop: tasTop || "-",
  };
}
