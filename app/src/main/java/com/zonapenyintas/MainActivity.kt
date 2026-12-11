package com.zonapenyintas

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.appcompat.app.AppCompatActivity
import androidx.compose.ui.platform.ComposeView

/**
 * Activity utama: WebView game + layar battle native (Jetpack Compose) di atasnya.
 * Battle native tampil hanya saat combat aktif; mesin combat tetap di JS
 * (window.ZPCombat), Kotlin hanya me-render battle-ui.json + snapshot state.
 * Kalau battle-ui.json gagal dimuat, JavascriptInterface tidak dipasang dan
 * game otomatis memakai layar combat HTML seperti biasa (fallback).
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var composeView: ComposeView
    private val battleViewModel = BattleViewModel()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        val battleSpec = loadBattleSpec(this)
        battleViewModel.setSpec(battleSpec)

        val root = FrameLayout(this)
        webView = WebView(this)
        composeView = ComposeView(this).apply {
            visibility = View.GONE
            setContent { BattleScreenRoot(battleViewModel) }
        }
        root.addView(webView, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        root.addView(composeView, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        setContentView(root)

        battleViewModel.webView = webView
        if (battleSpec != null) {
            webView.addJavascriptInterface(BattleBridge(), "AndroidBattle")
        }

        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = true
        settings.allowFileAccessFromFileURLs = true
        settings.allowUniversalAccessFromFileURLs = true
        settings.mediaPlaybackRequiresUserGesture = false
        webView.webViewClient = WebViewClient()
        webView.webChromeClient = WebChromeClient()
        webView.loadUrl("file:///android_asset/www/index.html")
    }

    /** Jembatan JS -> Kotlin. Dipanggil dari thread JS WebView, jadi post ke main thread. */
    inner class BattleBridge {
        @JavascriptInterface
        fun onCombatStart(json: String) {
            runOnUiThread {
                battleViewModel.onCombatStart(json)
                composeView.visibility = View.VISIBLE
            }
        }

        @JavascriptInterface
        fun onCombatUpdate(json: String) {
            runOnUiThread { battleViewModel.onCombatUpdate(json) }
        }

        @JavascriptInterface
        fun onCombatClose() {
            runOnUiThread {
                battleViewModel.onCombatClose()
                composeView.visibility = View.GONE
            }
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (battleViewModel.visible.value) {
            // Selama battle native tampil, tombol back diabaikan supaya state combat tidak rusak.
            return
        }
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
