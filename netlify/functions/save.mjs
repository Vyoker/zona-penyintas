// POST /.netlify/functions/save
//   { action: "save", saveCode, save }  -> simpan online
//   { action: "load", saveCode }        -> muat save online
//   { action: "register" }              -> minta kode save baru ZP+8 angka unik
// Kode save ZP + 8 angka adalah identitas pemain (tanpa daftar akun),
// sama seperti Extinct Survival. Yang tahu kodenya bisa memuat save-nya,
// jadi kode save jangan dibagikan.
import { getStore } from "@netlify/blobs";
import { SAVE_CODE_RE, json, preflight, rateLimited, readJson, registerSaveCode, sha256 } from "../lib.mjs";

const MAX_SAVE_BYTES = 512 * 1024;

export default async (req) => {
  const early = preflight(req);
  if (early) return early;
  const body = await readJson(req);
  const store = getStore("zona-penyintas");
  const ip = req.headers.get("x-nf-client-connection-ip") || "unknown";
  if (body?.action === "register") {
    if (await rateLimited(store, "register:" + ip, 5)) {
      return json(429, { ok: false, error: "Terlalu banyak permintaan kode save. Coba lagi nanti." });
    }
    const code = await registerSaveCode(store);
    if (!code) return json(503, { ok: false, error: "Server gagal membuat kode save, coba lagi." });
    return json(200, { ok: true, saveCode: code });
  }
  const saveCode = String(body?.saveCode || "").trim().toUpperCase();
  if (!SAVE_CODE_RE.test(saveCode)) {
    return json(400, { ok: false, error: "Kode save tidak valid." });
  }
  const key = "saves/" + sha256(saveCode);
  if (await rateLimited(store, "save:" + ip + ":" + saveCode, 20)) {
    return json(429, { ok: false, error: "Terlalu banyak permintaan. Coba lagi nanti." });
  }
  if (body.action === "save") {
    if (!body.save || typeof body.save !== "object" || Array.isArray(body.save)) {
      return json(400, { ok: false, error: "Data save tidak valid." });
    }
    const text = JSON.stringify(body.save);
    if (text.length > MAX_SAVE_BYTES) {
      return json(413, { ok: false, error: "Save terlalu besar untuk simpan online." });
    }
    const updatedAt = new Date().toISOString();
    await store.setJSON(key, { save: body.save, updatedAt });
    return json(200, { ok: true, updatedAt });
  }
  if (body.action === "load") {
    const entry = await store.get(key, { type: "json", consistency: "strong" });
    if (!entry) return json(404, { ok: false, error: "Save online tidak ditemukan untuk kode itu." });
    return json(200, { ok: true, save: entry.save, updatedAt: entry.updatedAt });
  }
  return json(400, { ok: false, error: "Aksi tidak dikenal." });
};
