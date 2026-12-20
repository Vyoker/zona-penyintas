package com.zonapenyintas

import android.os.SystemClock
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.database.DataSnapshot
import com.google.firebase.database.DatabaseError
import com.google.firebase.database.FirebaseDatabase
import com.google.firebase.database.ServerValue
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
    private var chatListening = false
    private var chatCleaned = false
    private var tradeListening = false
    private var mailListening = false
    private var friendListening = false
    private var serverTimeListening = false
    private val pendingChat = mutableListOf<String>()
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
            startChatListening()
            startTradeListening()
            startMailListening()
            startFriendListening()
            requestServerTime()
            flushPendingChat()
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
                startChatListening()
                startTradeListening()
                startMailListening()
                startFriendListening()
                flushPendingChat()
            }
        }
    }

    /** Jam monoton perangkat untuk timer event; tidak terpengaruh
     *  perubahan jam dinding oleh pengguna. */
    @JavascriptInterface
    fun elapsedRealtime(): Long = SystemClock.elapsedRealtime()

    /** Waktu server Firebase (.info/serverTimeOffset) diteruskan ke
     *  JS sebagai patokan serverMs + elapsedRealtime. */
    @JavascriptInterface
    fun requestServerTime() {
        if (serverTimeListening) {
            if (serverTimeSynced) emitServerTime(lastServerOffset)
            return
        }
        serverTimeListening = true
        FirebaseDatabase.getInstance().getReference(".info/serverTimeOffset")
            .addValueEventListener(object : ValueEventListener {
                override fun onDataChange(snapshot: DataSnapshot) {
                    val offset = snapshot.getValue(Long::class.java) ?: 0L
                    lastServerOffset = offset
                    serverTimeSynced = true
                    emitServerTime(offset)
                }
                override fun onCancelled(error: DatabaseError) {}
            })
    }

    private var lastServerOffset: Long = 0L
    private var serverTimeSynced: Boolean = false

    private fun emitServerTime(offset: Long) {
        val serverMs = System.currentTimeMillis() + offset
        val elapsed = SystemClock.elapsedRealtime()
        webView.post {
            webView.evaluateJavascript(
                "window.__zpServerTime && window.__zpServerTime($serverMs, $elapsed)", null
            )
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

    @JavascriptInterface
    fun sendChat(json: String) {
        val auth = FirebaseAuth.getInstance()
        val current = auth.currentUser
        if (current != null) {
            uid = current.uid
            writeChat(json)
            startChatListening()
        } else {
            pendingChat.add(json)
            auth.signInAnonymously().addOnSuccessListener { result ->
                uid = result.user?.uid
                startChatListening()
                flushPendingChat()
            }
        }
    }

    private fun flushPendingChat() {
        val queued = pendingChat.toList()
        pendingChat.clear()
        queued.forEach { writeChat(it) }
    }

    private fun writeChat(json: String) {
        val id = uid ?: return
        try {
            val obj = JSONObject(json)
            val text = obj.optString("text", "").trim().take(200)
            if (text.isEmpty()) return
            val data = mapOf<String, Any>(
                "uid" to id,
                "name" to obj.optString("name", "Penyintas").take(16),
                "level" to obj.optInt("level", 1).coerceIn(1, 999),
                "faction" to obj.optString("faction", "").take(32),
                "text" to text,
                "ts" to ServerValue.TIMESTAMP
            )
            FirebaseDatabase.getInstance().getReference("chat").push().setValue(data)
        } catch (e: Exception) {
            // Pesan tidak valid: abaikan.
        }
    }

    /** Bersihkan chat lama dari server (v0.3.2): hapus pesan berumur
     *  lebih dari 24 jam, maks 100 per sesi. Rules hanya mengizinkan
     *  hapus pesan setua itu; tampilan JS sudah reset 00.00 lokal. */
    private fun cleanOldChat() {
        if (chatCleaned) return
        chatCleaned = true
        val cutoff = System.currentTimeMillis() - 86400000L
        FirebaseDatabase.getInstance().getReference("chat")
            .orderByChild("ts").endAt(cutoff.toDouble()).limitToFirst(100)
            .addListenerForSingleValueEvent(object : ValueEventListener {
                override fun onDataChange(snapshot: DataSnapshot) {
                    for (child in snapshot.children) {
                        child.ref.removeValue()
                    }
                }
                override fun onCancelled(error: DatabaseError) {
                    // Rules belum izinkan / offline: abaikan, sesi berikut coba lagi.
                }
            })
    }

    private fun startChatListening() {
        if (chatListening) return
        chatListening = true
        cleanOldChat()
        FirebaseDatabase.getInstance().getReference("chat")
            .orderByChild("ts").limitToLast(50)
            .addValueEventListener(object : ValueEventListener {
                override fun onDataChange(snapshot: DataSnapshot) {
                    val arr = org.json.JSONArray()
                    for (child in snapshot.children) {
                        val m = JSONObject()
                        m.put("id", child.key ?: "")
                        m.put("uid", child.child("uid").getValue(String::class.java) ?: "")
                        m.put("name", child.child("name").getValue(String::class.java) ?: "")
                        m.put("level", child.child("level").getValue(Long::class.java) ?: 1L)
                        m.put("faction", child.child("faction").getValue(String::class.java) ?: "")
                        m.put("text", child.child("text").getValue(String::class.java) ?: "")
                        m.put("ts", child.child("ts").getValue(Long::class.java) ?: 0L)
                        arr.put(m)
                    }
                    val payload = JSONObject()
                    payload.put("uid", uid ?: "")
                    payload.put("messages", arr)
                    val js = "window.__zpChat && window.__zpChat(" +
                        JSONObject.quote(payload.toString()) + ");"
                    webView.post { webView.evaluateJavascript(js, null) }
                }
                override fun onCancelled(error: DatabaseError) {
                    // Chat gagal dibaca: game lanjut offline.
                }
            })
    }

    /** Barter: JS menulis/memperbarui tawaran, Kotlin meneruskan tawaran
     *  yang melibatkan pemain ini balik ke JS lewat window.__zpTrade. */
    @JavascriptInterface
    fun tradeWrite(json: String) {
        val id = uid ?: return
        try {
            val o = JSONObject(json)
            val tradeId = o.optString("id", "").take(64)
            if (tradeId.isEmpty()) return
            val data = mutableMapOf<String, Any>()
            listOf("from","to","fromName","toName","poi","offerItem","askItem","status").forEach { k ->
                if (o.has(k)) data[k] = o.optString(k, "").take(64)
            }
            listOf("offerQty","askQty").forEach { k ->
                if (o.has(k)) data[k] = o.optInt(k, 0).coerceIn(0, 999)
            }
            if (o.has("ts")) data["ts"] = o.optLong("ts", System.currentTimeMillis())
            if (o.has("expires")) data["expires"] = o.optLong("expires", 0L)
            val ref = FirebaseDatabase.getInstance().getReference("trades/$tradeId")
            if (o.optBoolean("create")) ref.setValue(data) else ref.updateChildren(data)
            startTradeListening()
        } catch (e: Exception) {
            // Tawaran tidak valid: abaikan.
        }
    }

    private fun startTradeListening() {
        val id = uid ?: return
        if (tradeListening) return
        tradeListening = true
        val db = FirebaseDatabase.getInstance().getReference("trades")
        val seen = mutableMapOf<String, JSONObject>()
        fun emit() {
            val arr = org.json.JSONArray()
            seen.values.forEach { arr.put(it) }
            val payload = JSONObject()
            payload.put("uid", id)
            payload.put("trades", arr)
            val js = "window.__zpTrade && window.__zpTrade(" + JSONObject.quote(payload.toString()) + ");"
            webView.post { webView.evaluateJavascript(js, null) }
        }
        fun listener() = object : ValueEventListener {
            override fun onDataChange(snapshot: DataSnapshot) {
                for (child in snapshot.children) {
                    val key = child.key ?: continue
                    val m = JSONObject()
                    m.put("id", key)
                    listOf("from","to","fromName","toName","poi","offerItem","askItem","status").forEach { k ->
                        m.put(k, child.child(k).getValue(String::class.java) ?: "")
                    }
                    listOf("offerQty","askQty").forEach { k ->
                        m.put(k, child.child(k).getValue(Long::class.java) ?: 0L)
                    }
                    m.put("ts", child.child("ts").getValue(Long::class.java) ?: 0L)
                    m.put("expires", child.child("expires").getValue(Long::class.java) ?: 0L)
                    seen[key] = m
                }
                emit()
            }
            override fun onCancelled(error: DatabaseError) {}
        }
        db.orderByChild("to").equalTo(id).limitToLast(10).addValueEventListener(listener())
        db.orderByChild("from").equalTo(id).limitToLast(10).addValueEventListener(listener())
    }


    /** Mail: JS menulis/memperbarui mail, Kotlin meneruskan mail yang
     *  melibatkan pemain ini balik ke JS lewat window.__zpMail. */
    @JavascriptInterface
    fun mailWrite(json: String) {
        val id = uid ?: return
        try {
            val o = JSONObject(json)
            val mailId = o.optString("id", "").take(64)
            if (mailId.isEmpty()) return
            val data = mutableMapOf<String, Any>()
            listOf("from","to","fromName","toName","item","status").forEach { k ->
                if (o.has(k)) data[k] = o.optString(k, "").take(64)
            }
            if (o.has("text")) data["text"] = o.optString("text", "").take(200)
            if (o.has("qty")) data["qty"] = o.optInt("qty", 0).coerceIn(0, 999)
            if (o.has("ts")) data["ts"] = o.optLong("ts", System.currentTimeMillis())
            if (o.has("expires")) data["expires"] = o.optLong("expires", 0L)
            val ref = FirebaseDatabase.getInstance().getReference("mail/$mailId")
            if (o.optBoolean("create")) ref.setValue(data) else ref.updateChildren(data)
            startMailListening()
        } catch (e: Exception) {
            // Mail tidak valid: abaikan.
        }
    }

    private fun startMailListening() {
        val id = uid ?: return
        if (mailListening) return
        mailListening = true
        val db = FirebaseDatabase.getInstance().getReference("mail")
        val seen = mutableMapOf<String, JSONObject>()
        fun emit() {
            val arr = org.json.JSONArray()
            seen.values.forEach { arr.put(it) }
            val payload = JSONObject()
            payload.put("uid", id)
            payload.put("mails", arr)
            val js = "window.__zpMail && window.__zpMail(" + JSONObject.quote(payload.toString()) + ");"
            webView.post { webView.evaluateJavascript(js, null) }
        }
        fun listener() = object : ValueEventListener {
            override fun onDataChange(snapshot: DataSnapshot) {
                for (child in snapshot.children) {
                    val key = child.key ?: continue
                    val m = JSONObject()
                    m.put("id", key)
                    listOf("from","to","fromName","toName","text","item","status").forEach { k ->
                        m.put(k, child.child(k).getValue(String::class.java) ?: "")
                    }
                    m.put("qty", child.child("qty").getValue(Long::class.java) ?: 0L)
                    m.put("ts", child.child("ts").getValue(Long::class.java) ?: 0L)
                    m.put("expires", child.child("expires").getValue(Long::class.java) ?: 0L)
                    seen[key] = m
                }
                emit()
            }
            override fun onCancelled(error: DatabaseError) {}
        }
        db.orderByChild("to").equalTo(id).limitToLast(30).addValueEventListener(listener())
        db.orderByChild("from").equalTo(id).limitToLast(30).addValueEventListener(listener())
    }

    /** Teman: JS menambah/menghapus teman di friends/<uid saya>/<uid teman>,
     *  Kotlin meneruskan daftar teman balik ke JS lewat window.__zpFriends. */
    @JavascriptInterface
    fun friendWrite(json: String) {
        val id = uid ?: return
        try {
            val o = JSONObject(json)
            val friendUid = o.optString("uid", "").take(64)
            if (friendUid.isEmpty()) return
            val ref = FirebaseDatabase.getInstance().getReference("friends/$id/$friendUid")
            if (o.optBoolean("add")) {
                val data = mapOf<String, Any>(
                    "name" to o.optString("name", "Penyintas").take(16),
                    "level" to o.optInt("level", 1).coerceIn(1, 999),
                    "ts" to System.currentTimeMillis()
                )
                ref.setValue(data)
            } else {
                ref.removeValue()
            }
            startFriendListening()
        } catch (e: Exception) {
            // Data teman tidak valid: abaikan.
        }
    }

    private fun startFriendListening() {
        val id = uid ?: return
        if (friendListening) return
        friendListening = true
        FirebaseDatabase.getInstance().getReference("friends/$id")
            .addValueEventListener(object : ValueEventListener {
                override fun onDataChange(snapshot: DataSnapshot) {
                    val friends = JSONObject()
                    for (child in snapshot.children) {
                        val key = child.key ?: continue
                        val f = JSONObject()
                        f.put("name", child.child("name").getValue(String::class.java) ?: "")
                        f.put("level", child.child("level").getValue(Long::class.java) ?: 1L)
                        friends.put(key, f)
                    }
                    val payload = JSONObject()
                    payload.put("uid", id)
                    payload.put("friends", friends)
                    val js = "window.__zpFriends && window.__zpFriends(" +
                        JSONObject.quote(payload.toString()) + ");"
                    webView.post { webView.evaluateJavascript(js, null) }
                }
                override fun onCancelled(error: DatabaseError) {
                    // Daftar teman gagal dibaca: game lanjut offline.
                }
            })
    }

}
