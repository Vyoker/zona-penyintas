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
