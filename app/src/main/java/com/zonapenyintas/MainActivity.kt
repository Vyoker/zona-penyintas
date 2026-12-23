package com.zonapenyintas

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.graphics.Color
import android.view.View
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.appcompat.app.AppCompatActivity
import android.widget.FrameLayout
import androidx.compose.ui.platform.ComposeView

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val overlayHolder = OverlayHolder()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        webView = WebView(this)
        webView.setBackgroundColor(Color.BLACK)
        webView.overScrollMode = View.OVER_SCROLL_NEVER
        webView.isVerticalScrollBarEnabled = false
        webView.isHorizontalScrollBarEnabled = false
        webView.isLongClickable = false
        webView.setOnLongClickListener { true }
        val root = FrameLayout(this)
        root.addView(
            webView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        val overlayView = ComposeView(this)
        overlayView.setContent {
            MapOverlay(
                state = overlayHolder.state,
                onAction = { action ->
                    webView.evaluateJavascript(
                        "window.__zpAction && window.__zpAction('$action')", null
                    )
                },
                onChatSend = { text, callback ->
                    val js = "window.__zpChatSend ? window.__zpChatSend(" +
                        org.json.JSONObject.quote(text) + ") : 'Chat belum siap.'"
                    webView.evaluateJavascript(js) { hasil ->
                        val bersih = try {
                            org.json.JSONArray("[$hasil]").optString(0, "Gagal mengirim pesan.")
                        } catch (e: Exception) {
                            "Gagal mengirim pesan."
                        }
                        callback(bersih)
                    }
                },
                onMailSend = { text, callback ->
                    val js = "window.__zpMailSend ? window.__zpMailSend(" +
                        org.json.JSONObject.quote(text) + ") : 'Mail belum siap.'"
                    webView.evaluateJavascript(js) { hasil ->
                        val bersih = try {
                            org.json.JSONArray("[$hasil]").optString(0, "Gagal mengirim mail.")
                        } catch (e: Exception) {
                            "Gagal mengirim mail."
                        }
                        callback(bersih)
                    }
                },
                onChatOpen = { open ->
                    webView.evaluateJavascript(
                        "window.__zpChatOpen && window.__zpChatOpen($open)", null
                    )
                }
            )
        }
        root.addView(
            overlayView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        setContentView(root)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, webView)
        controller.hide(WindowInsetsCompat.Type.systemBars())
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = true
        settings.allowFileAccessFromFileURLs = true
        settings.allowUniversalAccessFromFileURLs = true
        settings.mediaPlaybackRequiresUserGesture = false
        webView.webViewClient = WebViewClient()
        webView.webChromeClient = WebChromeClient()
        webView.addJavascriptInterface(PresenceBridge(webView), "ZpNative")
        webView.addJavascriptInterface(UpdateBridge(this, webView), "ZpUpdate")
        val adBridge = AdBridge(this, webView)
        webView.addJavascriptInterface(adBridge, "ZpAds")
        adBridge.initialize()
        webView.addJavascriptInterface(
            OverlayBridge { newState ->
                runOnUiThread { overlayHolder.state = newState }
            },
            "ZpOverlay"
        )
        webView.loadUrl("file:///android_asset/www/index.html")
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            val controller = WindowInsetsControllerCompat(window, webView)
            controller.hide(WindowInsetsCompat.Type.systemBars())
            controller.systemBarsBehavior =
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
