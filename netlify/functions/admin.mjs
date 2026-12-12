// POST /.netlify/functions/admin   header: x-admin-token: <ADMIN_TOKEN>
//   { action: "generate", kredit: 100|250|600|1500, count: 1-100 }
//   { action: "check", code: "ZP-...." }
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
  return json(400, { ok: false, error: "Aksi tidak dikenal." });
};
