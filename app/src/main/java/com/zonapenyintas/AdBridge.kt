package com.zonapenyintas

import android.app.Activity
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback

/**
 * Iklan rewarded AdMob native untuk Hadiah Tontonan event (v0.4.1).
 * JS memanggil ZpAds.showRewardedAd() sesudah memvalidasi periode,
 * waktu server, dan jeda 1 jam. Hasil diteruskan balik lewat
 * window.__zpAdResult(status):
 *  - "earned"  : onUserEarnedReward, iklan selesai ditonton (+150 bola di JS)
 *  - "closed"  : iklan ditutup sebelum selesai, tanpa hadiah
 *  - "failed"  : iklan gagal dimuat/ditampilkan, tanpa hadiah
 *  - "loading" : iklan belum siap, JS meminta pemain mencoba lagi
 * Iklan di-preload saat aplikasi mulai dan sesudah tiap penayangan.
 */
class AdBridge(
    private val activity: Activity,
    private val webView: WebView
) {
    private var rewardedAd: RewardedAd? = null
    private var loading = false
    private var showing = false

    fun initialize() {
        MobileAds.initialize(activity) { preload() }
    }

    private fun preload() {
        if (loading || rewardedAd != null) return
        loading = true
        RewardedAd.load(
            activity,
            AD_UNIT_ID,
            AdRequest.Builder().build(),
            object : RewardedAdLoadCallback() {
                override fun onAdLoaded(ad: RewardedAd) {
                    loading = false
                    rewardedAd = ad
                }

                override fun onAdFailedToLoad(error: LoadAdError) {
                    loading = false
                    rewardedAd = null
                }
            }
        )
    }

    @JavascriptInterface
    fun showRewardedAd() {
        activity.runOnUiThread {
            if (showing) return@runOnUiThread
            val ad = rewardedAd
            if (ad == null) {
                // Belum siap/gagal dimuat: mulai muat lagi, pemain
                // mencoba lagi. Tidak ada bola gratis.
                val wasLoading = loading
                preload()
                emitResult(if (wasLoading) "loading" else "failed")
                return@runOnUiThread
            }
            rewardedAd = null
            showing = true
            var earned = false
            var resultSent = false
            fun sendOnce(status: String) {
                if (resultSent) return
                resultSent = true
                emitResult(status)
            }
            ad.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() {
                    showing = false
                    if (!earned) sendOnce("closed")
                    preload()
                }

                override fun onAdFailedToShowFullScreenContent(error: AdError) {
                    showing = false
                    sendOnce("failed")
                    preload()
                }
            }
            ad.show(activity) {
                // onUserEarnedReward: satu-satunya jalan hadiah masuk.
                earned = true
                sendOnce("earned")
            }
        }
    }

    private fun emitResult(status: String) {
        webView.post {
            webView.evaluateJavascript(
                "window.__zpAdResult && window.__zpAdResult('$status')", null
            )
        }
    }

    companion object {
        private const val AD_UNIT_ID = "ca-app-pub-2117214602260321/6843225348"
    }
}
