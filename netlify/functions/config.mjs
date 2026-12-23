// POST /.netlify/functions/config  { action: "get" }
// Pengaturan publik game (baca saja). Saklar Event Natal diatur
// pemilik game dari zp-admin lewat fungsi admin berkunci token.
// Belum pernah diatur = event aktif (perilaku lama).
import { getStore } from "@netlify/blobs";
import { json, preflight, readJson } from "../lib.mjs";

export default async (req) => {
  const early = preflight(req);
  if (early) return early;
  const body = await readJson(req);
  if (body?.action !== "get") {
    return json(400, { ok: false, error: "Aksi tidak dikenal." });
  }
  const store = getStore("zona-penyintas");
  const cfg = await store
    .get("config/event", { type: "json", consistency: "strong" })
    .catch(() => null);
  const upd = await store
    .get("config/update", { type: "json", consistency: "strong" })
    .catch(() => null);
  return json(200, {
    ok: true,
    eventNatal: !cfg || cfg.natal !== false,
    update: upd
      ? {
          versionName: upd.versionName || "",
          notes: upd.notes || "",
          apkUrl: upd.apkUrl || "",
          sizeMb: upd.sizeMb || 0,
        }
      : null,
  });
};
