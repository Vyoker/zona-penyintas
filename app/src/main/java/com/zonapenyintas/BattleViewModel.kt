package com.zonapenyintas

import android.webkit.WebView
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.Json

/**
 * Penampung state battle native. JS tetap mesin combat; kelas ini hanya
 * menerima snapshot dari WebView dan meneruskan aksi tap kembali ke JS.
 * Semua pemanggilan evaluateJavascript jalan di main thread (dari klik Compose).
 */
class BattleViewModel {
    var webView: WebView? = null

    private val _spec = MutableStateFlow<BattleUiSpec?>(null)
    val spec = _spec.asStateFlow()

    private val _state = MutableStateFlow<CombatSnapshot?>(null)
    val state = _state.asStateFlow()

    private val _visible = MutableStateFlow(false)
    val visible = _visible.asStateFlow()

    private val snapshotJson = Json { ignoreUnknownKeys = true }

    fun setSpec(s: BattleUiSpec?) {
        _spec.value = s
    }

    fun onCombatStart(json: String) {
        parse(json)?.let {
            _state.value = it
            _visible.value = true
        }
    }

    fun onCombatUpdate(json: String) {
        parse(json)?.let { _state.value = it }
    }

    fun onCombatClose() {
        _visible.value = false
        _state.value = null
    }

    /** Kirim aksi ke JS: window.ZPCombat.act(action, arg). Hasilnya didorong balik lewat onCombatUpdate. */
    fun action(action: String, arg: String? = null) {
        val wv = webView ?: return
        val js = if (arg == null) {
            "window.ZPCombat.act('$action')"
        } else {
            val safe = arg.replace("'", "")
            "window.ZPCombat.act('$action', '$safe')"
        }
        wv.evaluateJavascript(js, null)
    }

    fun actionMove(x: Int, y: Int) {
        webView?.evaluateJavascript("window.ZPCombat.act('move', '{\"x\":$x,\"y\":$y}')", null)
    }

    private fun parse(json: String): CombatSnapshot? {
        return try {
            snapshotJson.decodeFromString<CombatSnapshot>(json)
        } catch (e: Exception) {
            null
        }
    }
}
