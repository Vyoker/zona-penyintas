// POST /.netlify/functions/admin   header: x-admin-token: <ADMIN_TOKEN>
//   { action: "generate", kredit: 100|250|600|1500, count: 1-100 }
//   { action: "check", code: "ZP-...." }
//   { action: "who", code: "ZP-...." }  -> siapa yang klaim + ringkasan player
//   { action: "event-get" }             -> status saklar Event Natal
//   { action: "event-set", aktif: true|false } -> buka/tutup Event Natal
//   { action: "update-get" }            -> pengumuman update game
//   { action: "update-set", versionName, notes, apkUrl, sizeMb }
// Hanya untuk pemilik game. Token diatur di environment variable
// ADMIN_TOKEN pada site Netlify, jangan pernah ditulis di repo/chat.
import { getStore } from "@netlify/blobs";
import {
  REDEEM_PACKAGES,
  adminAuthorized,
  generateCodes,
  json,
  normalizeRedeemCode,
  preflight,
  ringkasSave,
  readJson,
  sha256,
} from "../lib.mjs";

export default async (req) => {
  const early = preflight(req);
  if (early) return early;
  if (!adminAuthorized(req)) return json(401, { ok: false, error: "Token admin salah." });
  const body = await readJson(req);
  const store = getStore("zona-penyintas");
  if (body?.action === "generate") {
    const kredit = Number(body.kredit);
    const count = Math.floor(Number(body.count) || 1);
    if (!REDEEM_PACKAGES.includes(kredit)) {
      return json(400, { ok: false, error: "Paket kredit harus 100, 250, 600, atau 1500." });
    }
    if (count < 1 || count > 100) {
      return json(400, { ok: false, error: "Jumlah kode 1-100 per generate." });
    }
    const codes = await generateCodes(store, kredit, count);
    return json(200, { ok: true, kredit, codes });
  }
  if (body?.action === "check") {
    const key = "redeem/" + sha256(normalizeRedeemCode(body.code));
    const entry = await store.get(key, { type: "json", consistency: "strong" });
    if (!entry) return json(404, { ok: false, error: "Kode tidak ditemukan." });
    return json(200, {
      ok: true,
      kredit: entry.kredit,
      claimed: !!entry.claimedBy,
      claimedAt: entry.claimedAt,
      createdAt: entry.createdAt,
    });
  }
  if (body?.action === "who") {
    const key = "redeem/" + sha256(normalizeRedeemCode(body.code));
    const entry = await store.get(key, { type: "json", consistency: "strong" });
    if (!entry) return json(404, { ok: false, error: "Kode tidak ditemukan." });
    const dasar = {
      ok: true,
      paketKredit: entry.kredit,
      claimed: !!entry.claimedBy,
      claimedAt: entry.claimedAt,
      createdAt: entry.createdAt,
    };
    if (!entry.claimedBy) return json(200, dasar);
    // claimedBy adalah kode save pengklaim. Save online-nya (bila pernah
    // Simpan Online) di-scrape ringkasannya saja untuk pemilik game.
    const saveEntry = await store.get("saves/" + sha256(entry.claimedBy), {
      type: "json",
      consistency: "strong",
    });
    return json(200, {
      ...dasar,
      claimedBy: entry.claimedBy,
      adaSave: !!(saveEntry && saveEntry.save),
      ...(saveEntry && saveEntry.save ? ringkasSave(saveEntry.save, saveEntry.updatedAt) : {}),
    });
  }
  if (body?.action === "event-get" || body?.action === "event-set") {
    if (body.action === "event-set") {
      if (typeof body.aktif !== "boolean") {
        return json(400, { ok: false, error: "aktif harus true atau false." });
      }
      await store.setJSON("config/event", {
        natal: body.aktif,
        updatedAt: new Date().toISOString(),
      });
    }
    const cfg = await store
      .get("config/event", { type: "json", consistency: "strong" })
      .catch(() => null);
    return json(200, {
      ok: true,
      eventNatal: !cfg || cfg.natal !== false,
      updatedAt: cfg?.updatedAt || null,
    });
  }
  if (body?.action === "update-get" || body?.action === "update-set") {
    if (body.action === "update-set") {
      const versionName = String(body.versionName || "").trim();
      const apkUrl = String(body.apkUrl || "").trim();
      if (!/^\d+\.\d+\.\d+$/.test(versionName)) {
        return json(400, { ok: false, error: "versionName harus bentuk 0.5.0." });
      }
      if (!/^https:\/\//.test(apkUrl)) {
        return json(400, { ok: false, error: "apkUrl harus https." });
      }
      await store.setJSON("config/update", {
        versionName,
        notes: String(body.notes || "").slice(0, 500),
        apkUrl,
        sizeMb: Number(body.sizeMb) || 0,
        updatedAt: new Date().toISOString(),
      });
    }
    const upd = await store
      .get("config/update", { type: "json", consistency: "strong" })
      .catch(() => null);
    return json(200, { ok: true, update: upd });
  }
  return json(400, { ok: false, error: "Aksi tidak dikenal." });
};
