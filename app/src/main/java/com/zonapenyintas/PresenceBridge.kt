package com.zonapenyintas

import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.database.DataSnapshot
import com.google.firebase.database.DatabaseError
import com.google.firebase.database.FirebaseDatabase
import com.google.firebase.database.ValueEventListener
import org.json.JSONObject

/**
 * Jembatan presence Firebase native <-> JavaScript game.
 * JS memanggil ZpNative.publish(json) untuk heartbeat; Kotlin menulis ke
 * Realtime Database dan meneruskan daftar pemain online balik ke JS lewat
 * window.__zpPresence(json). Tanpa internet/login gagal, game tetap offline.
 */
class PresenceBridge(private val webView: WebView) {

    private var uid: String? = null
    private var listening = false
    private var pendingJson: String? = null

    @JavascriptInterface
    fun publish(json: String) {
        pendingJson = json
        val auth = FirebaseAuth.getInstance()
        val current = auth.currentUser
        if (current != null) {
            uid = current.uid
            writePresence(json)
            startListening()
        } else {
            auth.signInAnonymously().addOnSuccessListener { result ->
                uid = result.user?.uid
                val id = uid
                if (id != null) {
                    FirebaseDatabase.getInstance()
                        .getReference("presence/$id")
                        .onDisconnect().removeValue()
                }
                pendingJson?.let { writePresence(it) }
                startListening()
            }
        }
    }

    private fun writePresence(json: String) {
        val id = uid ?: return
        try {
            val obj = JSONObject(json)
            val data = mapOf<String, Any>(
                "name" to obj.optString("name", "Penyintas").take(16),
                "level" to obj.optInt("level", 1).coerceIn(1, 999),
                "poi" to obj.optString("poi", "alun").take(32),
                "faction" to obj.optString("faction", "").take(32),
                "chest" to obj.optString("chest", "").take(48),
                "lastSeen" to System.currentTimeMillis()
            )
            FirebaseDatabase.getInstance()
                .getReference("presence/$id")
                .setValue(data)
        } catch (e: Exception) {
            // Data tidak valid: abaikan, heartbeat berikutnya mencoba lagi.
        }
    }

    private fun startListening() {
        if (listening) return
        listening = true
        FirebaseDatabase.getInstance().getReference("presence")
            .addValueEventListener(object : ValueEventListener {
                override fun onDataChange(snapshot: DataSnapshot) {
                    val players = JSONObject()
                    for (child in snapshot.children) {
                        val key = child.key ?: continue
                        val p = JSONObject()
                        p.put("name", child.child("name").getValue(String::class.java) ?: "")
                        p.put("level", child.child("level").getValue(Long::class.java) ?: 1L)
                        p.put("poi", child.child("poi").getValue(String::class.java) ?: "")
                        p.put("faction", child.child("faction").getValue(String::class.java) ?: "")
                        p.put("chest", child.child("chest").getValue(String::class.java) ?: "")
                        p.put("lastSeen", child.child("lastSeen").getValue(Long::class.java) ?: 0L)
                        players.put(key, p)
                    }
                    val payload = JSONObject()
                    payload.put("uid", uid ?: "")
                    payload.put("players", players)
                    val js = "window.__zpPresence && window.__zpPresence(" +
                        JSONObject.quote(payload.toString()) + ");"
                    webView.post { webView.evaluateJavascript(js, null) }
                }

                override fun onCancelled(error: DatabaseError) {
                    // Presence gagal dibaca: game lanjut offline.
                }
            })
    }
}
