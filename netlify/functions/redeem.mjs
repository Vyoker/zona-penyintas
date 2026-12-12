// POST /.netlify/functions/redeem  { code, saveCode }
// Klaim redeem code sekali pakai, terikat kode save pemain.
import { getStore } from "@netlify/blobs";
import { SAVE_CODE_RE, claimRedeem, json, normalizeRedeemCode, preflight, rateLimited, readJson } from "../lib.mjs";

export default async (req) => {
  const early = preflight(req);
  if (early) return early;
  const body = await readJson(req);
  const code = normalizeRedeemCode(body?.code);
  const saveCode = String(body?.saveCode || "").trim().toUpperCase();
  if (code.length < 12 || !SAVE_CODE_RE.test(saveCode)) {
    return json(400, { ok: false, error: "Kode atau kode save tidak valid." });
  }
  const store = getStore("zona-penyintas");
  const ip = req.headers.get("x-nf-client-connection-ip") || "unknown";
  if (await rateLimited(store, ip + ":" + saveCode)) {
    return json(429, { ok: false, error: "Terlalu banyak percobaan. Coba lagi nanti." });
  }
  const result = await claimRedeem(store, code, saveCode);
  return json(result.status, result.body);
};
