package com.zonapenyintas

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.core.content.FileProvider
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Update dari dalam game (v0.5.0): unduh APK versi baru lalu buka
 * installer Android. JS memanggil ZpUpdate.download(url); progres
 * balik lewat window.__zpUpdateProgress(persen, pesanError).
 * persen -1 = gagal (pesanError terisi), 100 = unduhan selesai.
 */
class UpdateBridge(
    private val activity: Activity,
    private val webView: WebView
) {
    @Volatile
    private var downloading = false

    @JavascriptInterface
    fun download(url: String) {
        if (downloading) return
        if (!url.startsWith("https://")) {
            progress(-1, "Link update tidak valid.")
            return
        }
        downloading = true
        Thread {
            try {
                val target = File(activity.cacheDir, "zona-penyintas-update.apk")
                var conn = URL(url).openConnection() as HttpURLConnection
                conn.instanceFollowRedirects = true
                conn.connectTimeout = 20000
                conn.readTimeout = 30000
                // GitHub Release mengalihkan ke CDN; ikuti manual bila perlu.
                var hops = 0
                while (conn.responseCode in 301..308 && hops < 5) {
                    val loc = conn.getHeaderField("Location") ?: break
                    conn.disconnect()
                    conn = URL(loc).openConnection() as HttpURLConnection
                    conn.instanceFollowRedirects = true
                    conn.connectTimeout = 20000
                    conn.readTimeout = 30000
                    hops++
                }
                if (conn.responseCode !in 200..299) {
                    throw Exception("Server menjawab HTTP ${conn.responseCode}.")
                }
                val total = conn.contentLengthLong
                var done = 0L
                var lastPct = -1
                conn.inputStream.use { input ->
                    target.outputStream().use { out ->
                        val buf = ByteArray(64 * 1024)
                        while (true) {
                            val n = input.read(buf)
                            if (n < 0) break
                            out.write(buf, 0, n)
                            done += n
                            if (total > 0) {
                                val pct = (done * 100 / total).toInt()
                                if (pct != lastPct) {
                                    lastPct = pct
                                    progress(pct, "")
                                }
                            }
                        }
                    }
                }
                if (target.length() < 1024 * 1024) {
                    throw Exception("File update tidak lengkap.")
                }
                progress(100, "")
                activity.runOnUiThread { install(target) }
            } catch (e: Exception) {
                progress(-1, "Unduhan gagal: ${e.message ?: "cek koneksi internet."}")
            } finally {
                downloading = false
            }
        }.start()
    }

    private fun install(apk: File) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
                !activity.packageManager.canRequestPackageInstalls()
            ) {
                // Izin instal diminta sekali; sesudah diizinkan pemain
                // kembali ke game dan menekan Update Sekarang lagi,
                // unduhan diulang dari cache server (file sudah ada
                // tapi jalur unduh tetap dipakai agar sederhana).
                val intent = Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:${activity.packageName}")
                )
                activity.startActivity(intent)
                progress(-2, "Izinkan instal dari Zona Penyintas, lalu tekan Update Sekarang lagi.")
                return
            }
            val uri = FileProvider.getUriForFile(
                activity,
                "${activity.packageName}.fileprovider",
                apk
            )
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(intent)
        } catch (e: Exception) {
            progress(-1, "Installer tidak bisa dibuka: ${e.message ?: ""}")
        }
    }

    private fun progress(pct: Int, error: String) {
        activity.runOnUiThread {
            webView.evaluateJavascript(
                "window.__zpUpdateProgress && window.__zpUpdateProgress($pct, " +
                    org.json.JSONObject.quote(error) + ")",
                null
            )
        }
    }
}
