package com.zonapenyintas

import android.graphics.BitmapFactory
import android.webkit.JavascriptInterface
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.TextStyle
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONObject

/** State overlay peta yang dikirim JavaScript (publishOverlayState). */
data class OverlayState(
    val visible: Boolean = false,
    val level: Int = 1,
    val hp: Int = 0,
    val hunger: Int = 0,
    val thirst: Int = 0,
    val energy: Int = 0,
    val rupiah: Int = 0,
    val kredit: Int = 0,
    val fuel: Int = 0,
    val clock: String = "",
    val radiation: Int = 0,
    val online: String = "",
    val radiasiBadge: String = "",
    val passBadge: String = "",
    val chatConnected: Boolean = false,
    val chatUnread: Int = 0,
    val chat: List<ChatMsg> = emptyList(),
    val travel: TravelPopup = TravelPopup(),
    val radiasi: RadiasiPopup = RadiasiPopup(),
    val player: PlayerCard = PlayerCard(),
    val trade: TradePanel = TradePanel()
) {
    companion object {
        fun fromJson(json: String): OverlayState {
            val o = JSONObject(json)
            return OverlayState(
                visible = o.optBoolean("visible"),
                level = o.optInt("level", 1),
                hp = o.optInt("hp"),
                hunger = o.optInt("hunger"),
                thirst = o.optInt("thirst"),
                energy = o.optInt("energy"),
                rupiah = o.optInt("rupiah"),
                kredit = o.optInt("kredit"),
                fuel = o.optInt("fuel"),
                clock = o.optString("clock"),
                radiation = o.optInt("radiation"),
                online = o.optString("online"),
                radiasiBadge = o.optString("radiasiBadge"),
                passBadge = o.optString("passBadge"),
                chatConnected = o.optBoolean("chatConnected"),
                chatUnread = o.optInt("chatUnread"),
                travel = run {
                    val t = o.optJSONObject("travel") ?: JSONObject()
                    TravelPopup(
                        open = t.optBoolean("open"),
                        title = t.optString("title"),
                        desc = t.optString("desc"),
                        meta = t.optString("meta"),
                        walk = t.optBoolean("walk"),
                        ride = t.optBoolean("ride"),
                        tarptent = t.optBoolean("tarptent"),
                        enter = t.optBoolean("enter")
                    )
                },
                radiasi = run {
                    val r = o.optJSONObject("radiasi") ?: JSONObject()
                    RadiasiPopup(
                        open = r.optBoolean("open"),
                        desc = r.optString("desc"),
                        buy = r.optString("buy"),
                        owned = r.optBoolean("owned")
                    )
                },
                player = run {
                    val pl = o.optJSONObject("player") ?: JSONObject()
                    PlayerCard(
                        open = pl.optBoolean("open"),
                        name = pl.optString("name"),
                        level = pl.optInt("level", 1),
                        faction = pl.optString("faction"),
                        color = pl.optString("color"),
                        poi = pl.optString("poi"),
                        armor = pl.optString("armor"),
                        canTrade = pl.optBoolean("canTrade")
                    )
                },
                trade = run {
                    val tr = o.optJSONObject("trade") ?: JSONObject()
                    val itemArr = tr.optJSONArray("items")
                    val actArr = tr.optJSONArray("actions")
                    TradePanel(
                        open = tr.optBoolean("open"),
                        title = tr.optString("title"),
                        body = tr.optString("body"),
                        timer = tr.optInt("timer"),
                        qty = tr.optInt("qty", 1),
                        showQty = tr.optBoolean("showQty"),
                        items = if (itemArr == null) emptyList() else List(itemArr.length()) { i ->
                            val it = itemArr.optJSONObject(i) ?: JSONObject()
                            TradeItem(
                                id = it.optString("id"),
                                name = it.optString("name"),
                                icon = it.optString("icon"),
                                qty = it.optInt("qty"),
                                sel = it.optBoolean("sel")
                            )
                        },
                        actions = if (actArr == null) emptyList() else List(actArr.length()) { i ->
                            val a = actArr.optJSONObject(i) ?: JSONObject()
                            TradeAction(
                                label = a.optString("label"),
                                disabled = a.optBoolean("disabled")
                            )
                        }
                    )
                },
                chat = run {
                    val arr = o.optJSONArray("chat")
                    if (arr == null) emptyList() else List(arr.length()) { i ->
                        val m = arr.optJSONObject(i) ?: JSONObject()
                        ChatMsg(
                            name = m.optString("name", "Penyintas"),
                            level = m.optInt("level", 1),
                            faction = m.optString("faction"),
                            color = m.optString("color", "#d8b96a"),
                            text = m.optString("text"),
                            time = m.optString("time"),
                            mine = m.optBoolean("mine")
                        )
                    }
                }
            )
        }
    }
}

data class TravelPopup(
    val open: Boolean = false,
    val title: String = "",
    val desc: String = "",
    val meta: String = "",
    val walk: Boolean = false,
    val ride: Boolean = false,
    val tarptent: Boolean = false,
    val enter: Boolean = false
)

data class RadiasiPopup(
    val open: Boolean = false,
    val desc: String = "",
    val buy: String = "",
    val owned: Boolean = false
)

data class PlayerCard(
    val open: Boolean = false,
    val name: String = "",
    val level: Int = 1,
    val faction: String = "",
    val color: String = "",
    val poi: String = "",
    val armor: String = "",
    val canTrade: Boolean = false
)

data class TradeItem(
    val id: String = "",
    val name: String = "",
    val icon: String = "",
    val qty: Int = 0,
    val sel: Boolean = false
)

data class TradeAction(
    val label: String = "",
    val disabled: Boolean = false
)

data class TradePanel(
    val open: Boolean = false,
    val title: String = "",
    val body: String = "",
    val timer: Int = 0,
    val qty: Int = 1,
    val showQty: Boolean = false,
    val items: List<TradeItem> = emptyList(),
    val actions: List<TradeAction> = emptyList()
)

data class ChatMsg(
    val name: String,
    val level: Int,
    val faction: String,
    val color: String,
    val text: String,
    val time: String,
    val mine: Boolean
)

/** Jembatan JS -> Kotlin untuk state overlay. */
class OverlayBridge(private val onState: (OverlayState) -> Unit) {
    @JavascriptInterface
    fun state(json: String) {
        try {
            onState(OverlayState.fromJson(json))
        } catch (e: Exception) {
            // State rusak diabaikan, overlay mempertahankan tampilan terakhir.
        }
    }
}

private val Gold = Color(0xFFE8C26A)
private val Cream = Color(0xFFF2E6CD)
private val PlateDark = Color(0xCC241A10)
private val PlateBorder = Color(0xFF6B5636)
private val AccentOrange = Color(0xFFFF8C2E)

@Composable
private fun rememberAssetBitmap(path: String): androidx.compose.ui.graphics.ImageBitmap? {
    val context = LocalContext.current
    return remember(path) {
        try {
            context.assets.open(path).use {
                BitmapFactory.decodeStream(it)?.asImageBitmap()
            }
        } catch (e: Exception) {
            null
        }
    }
}

/** Latar frame gambar plat tombol (btn-plate / btn-plate-accent). */
@Composable
private fun androidx.compose.foundation.layout.BoxScope.PlateBackground(accent: Boolean) {
    val bitmap = rememberAssetBitmap(
        if (accent) "www/images/ui/btn-plate-accent.webp"
        else "www/images/ui/btn-plate.webp"
    )
    if (bitmap != null) {
        Image(
            bitmap = bitmap,
            contentDescription = null,
            contentScale = ContentScale.FillBounds,
            modifier = Modifier.matchParentSize()
        )
    }
}

@Composable
private fun AssetIcon(name: String, sizeDp: Int) {
    val context = LocalContext.current
    val bitmap = remember(name) {
        try {
            context.assets.open("www/images/icons/$name.webp").use {
                BitmapFactory.decodeStream(it)?.asImageBitmap()
            }
        } catch (e: Exception) {
            null
        }
    }
    if (bitmap != null) {
        Image(bitmap = bitmap, contentDescription = null, modifier = Modifier.size(sizeDp.dp))
    } else {
        Spacer(modifier = Modifier.size(sizeDp.dp))
    }
}

@Composable
private fun StatChip(icon: String?, text: String) {
    Box {
        PlateBackground(accent = false)
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
        ) {
        if (icon != null) {
            AssetIcon(icon, 15)
            Spacer(modifier = Modifier.width(4.dp))
        }
        Text(
            text = text,
            color = Cream,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Monospace
            )
        }
    }
}

@Composable
private fun FloatButton(
    icon: String,
    label: String,
    badge: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Box(modifier = modifier.width(60.dp)) {
        PlateBackground(accent = false)
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxSize()
                .clickable { onClick() }
                .padding(horizontal = 4.dp, vertical = 1.dp)
        ) {
            Box(modifier = Modifier.width(20.dp).height(18.dp), contentAlignment = Alignment.Center) {
                AssetIcon(icon, 15)
            }
            Text(
                text = label,
                color = Cream,
                fontSize = 8.sp,
                lineHeight = 10.sp,
                maxLines = 1,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )
        }
        if (badge.isNotEmpty()) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .offset(x = 5.dp, y = (-5).dp)
                    .clip(RoundedCornerShape(7.dp))
                    .background(Color(0xFFB91C1C))
                    .padding(horizontal = 4.dp, vertical = 1.dp)
            ) {
                Text(
                    text = badge,
                    color = Color.White,
                    fontSize = 8.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
            }
        }
    }
}

@Composable
private fun NavItem(
    icon: String,
    label: String,
    active: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Box(
        modifier = modifier
            .fillMaxHeight()
            .padding(3.dp)
    ) {
        PlateBackground(accent = active)
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxSize()
                .clickable { onClick() }
        ) {
            AssetIcon(icon, 20)
            Text(
                text = label,
                color = Cream,
                fontSize = 10.sp,
                lineHeight = 12.sp,
                maxLines = 1,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )
        }
    }
}

/**
 * Overlay peta native: HUD atas, 7 tombol pinggir kiri, globe + chip online,
 * navigasi bawah. Dunia peta tetap digambar WebView di bawahnya; area kosong
 * overlay tidak menangkap sentuhan sehingga peta tetap bisa digeser/dicubit.
 */
@Composable
fun MapOverlay(
    state: OverlayState,
    onAction: (String) -> Unit,
    onChatSend: (String, (String) -> Unit) -> Unit = { _, cb -> cb("ok") },
    onChatOpen: (Boolean) -> Unit = {}
) {
    if (!state.visible) return
    Box(modifier = Modifier.fillMaxSize()) {
        // HUD atas kiri: level + kondisi badan
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier
                .align(Alignment.TopStart)
                .padding(start = 8.dp, top = 7.dp)
        ) {
            StatChip(null, "Lv ${state.level}")
            StatChip("hp", "${state.hp}")
            StatChip("lapar", "${state.hunger}")
            StatChip("haus", "${state.thirst}")
            StatChip("energi", "${state.energy}")
        }
        // HUD atas kanan: uang + jam
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier
                .align(Alignment.TopEnd)
                .padding(end = 8.dp, top = 7.dp)
        ) {
            StatChip("rupiah", "${state.rupiah}")
            StatChip("kredit", "${state.kredit}")
            StatChip("bensin", "${state.fuel}L")
            StatChip("jam", state.clock)
        }
        // 7 tombol pinggir kiri, tersebar merata
        Column(
            verticalArrangement = Arrangement.spacedBy(3.dp),
            modifier = Modifier
                .align(Alignment.CenterStart)
                .fillMaxHeight()
                .padding(start = 6.dp, top = 46.dp, bottom = 78.dp)
        ) {
            FloatButton("radiasi", "Radiasi", state.radiasiBadge, Modifier.weight(1f)) { onAction("radiasi") }
            FloatButton("menu", "Pas Zona", state.passBadge, Modifier.weight(1f)) { onAction("pass") }
            FloatButton("profil", "Faksi", "", Modifier.weight(1f)) { onAction("faksi") }
            FloatButton("kredit", "Kredit", "", Modifier.weight(1f)) { onAction("kredit") }
            FloatButton("hadiah", "Hadiah", "", Modifier.weight(1f)) { onAction("hadiah") }
            FloatButton("menu", "Misi", "", Modifier.weight(1f)) { onAction("misi") }
            FloatButton("istirahat", "Istirahat", "", Modifier.weight(1f)) { onAction("istirahat") }
        }
        // Globe + chip online kanan
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(5.dp),
            modifier = Modifier
                .align(Alignment.TopEnd)
                .padding(end = 8.dp, top = 46.dp)
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(46.dp)
                    .clip(CircleShape)
                    .background(PlateDark)
                    .border(1.dp, PlateBorder, CircleShape)
                    .clickable { onAction("globe") }
            ) {
                AssetIcon("peta-dunia", 38)
            }
            if (state.online.isNotEmpty()) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .clip(RoundedCornerShape(999.dp))
                        .background(Color(0xB8181108))
                        .border(1.dp, Color(0x8C8CC85A), RoundedCornerShape(999.dp))
                        .padding(horizontal = 8.dp, vertical = 3.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(7.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF7EE787))
                    )
                    Spacer(modifier = Modifier.width(5.dp))
                    Text(
                        text = state.online,
                        color = Color(0xFFD9F2C2),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
        }
        // Navigasi bawah + radiasi tengah
        Row(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .height(58.dp)
                .background(
                    Brush.verticalGradient(listOf(Color(0xFF2C2010), Color(0xFF1A1208)))
                )
                .border(1.dp, Color(0xFF14100A))
                .padding(horizontal = 4.dp, vertical = 3.dp)
        ) {
            NavItem("peta", "Peta", true, Modifier.weight(1f)) { onAction("nav:map") }
            NavItem("tas", "Tas", false, Modifier.weight(1f)) { onAction("nav:bag") }
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .padding(3.dp)
            ) {
                PlateBackground(accent = false)
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier.fillMaxSize()
                ) {
                    AssetIcon("radiasi", 20)
                    Text(
                        text = "${state.radiation}",
                    color = when {
                        state.radiation >= 90 -> Color(0xFFFF6B57)
                        state.radiation > 50 -> AccentOrange
                        else -> Cream
                    },
                        fontSize = 11.sp,
                        lineHeight = 13.sp,
                        maxLines = 1,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
            NavItem("profil", "Profil", false, Modifier.weight(1f)) { onAction("nav:profile") }
            NavItem("camp", "Markas", false, Modifier.weight(1f)) { onAction("nav:camp") }
            NavItem("menu", "Menu", false, Modifier.weight(1f)) { onAction("nav:menu") }
        }


        // Popup lokasi POI native (v0.2.64), bawah sejajar garis log
        if (state.travel.open) {
            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 78.dp)
                    .fillMaxWidth(0.92f)
                    .widthIn(max = 620.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xD6181108))
                    .border(1.dp, Color(0x8CD8B96A), RoundedCornerShape(12.dp))
                    .padding(horizontal = 10.dp, vertical = 8.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = state.travel.title,
                        color = Gold,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.weight(1f)
                    )
                    PopupButton("Tutup", true, Modifier.width(64.dp)) { onAction("travel:close") }
                }
                Text(
                    text = state.travel.desc,
                    color = Color(0xFFE8DCC0),
                    fontSize = 11.sp,
                    lineHeight = 14.sp,
                    fontFamily = FontFamily.Monospace
                )
                if (state.travel.meta.isNotEmpty()) {
                    Text(
                        text = state.travel.meta,
                        color = Color(0xFFC9B183),
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
                Spacer(modifier = Modifier.height(6.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    PopupButton("Jalan Kaki", state.travel.walk, Modifier.weight(1f)) { onAction("travel:walk") }
                    if (state.travel.ride) {
                        PopupButton("Berkendara", true, Modifier.weight(1f)) { onAction("travel:ride") }
                    }
                    if (state.travel.tarptent) {
                        PopupButton("Berkemah Tarptent", true, Modifier.weight(1f)) { onAction("travel:tarptent") }
                    }
                    PopupButton("Masuk Lokasi", state.travel.enter, Modifier.weight(1f)) { onAction("travel:enter") }
                }
            }
        }

        // Popup Zirah Radiasi native (v0.2.64)
        if (state.radiasi.open) {
            Row(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(start = 76.dp, top = 46.dp)
                    .width(330.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xE010180A))
                    .border(1.dp, Color(0x8C8CC85A), RoundedCornerShape(12.dp))
                    .padding(9.dp)
            ) {
                val poster = rememberAssetBitmap("www/images/zirah-radiasi-poster.webp")
                if (poster != null) {
                    Image(
                        bitmap = poster,
                        contentDescription = "Zirah Radiasi",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier.width(92.dp).height(124.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(Color(0xD9080C04))
                    )
                }
                Spacer(modifier = Modifier.width(9.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "Zirah Radiasi",
                            color = Color(0xFFB7E28A),
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            modifier = Modifier.weight(1f)
                        )
                        PopupButton("Tutup", true, Modifier.width(64.dp)) { onAction("radiasi:close") }
                    }
                    Text(
                        text = state.radiasi.desc,
                        color = Color(0xFFEEF5DD),
                        fontSize = 11.sp,
                        lineHeight = 15.sp,
                        fontFamily = FontFamily.Monospace
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    PopupButton(state.radiasi.buy, !state.radiasi.owned) { onAction("radiasi:buy") }
                }
            }
        }


        // Kartu pemain native (v0.2.69)
        if (state.player.open) {
            Column(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(start = 76.dp, top = 46.dp)
                    .width(300.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xE0181108))
                    .border(1.dp, Color(0x8CD8B96A), RoundedCornerShape(12.dp))
                    .padding(10.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "${state.player.name} \u2014 Lv ${state.player.level}",
                        color = Gold,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.weight(1f)
                    )
                    PopupButton("Tutup", true, Modifier.width(64.dp)) { onAction("player:close") }
                }
                Spacer(modifier = Modifier.height(4.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "Faksi: ",
                        color = Color(0xFFC9B183),
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace
                    )
                    Text(
                        text = state.player.faction.ifEmpty { "Belum ada" },
                        color = try {
                            if (state.player.color.isEmpty()) Cream
                            else Color(android.graphics.Color.parseColor(state.player.color))
                        } catch (e: Exception) {
                            Cream
                        },
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                }
                Text(
                    text = "Lokasi: ${state.player.poi}",
                    color = Color(0xFFE8DCC0),
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace
                )
                Text(
                    text = "Armor badan: ${state.player.armor.ifEmpty { "Tidak ada" }}",
                    color = Color(0xFFE8DCC0),
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace
                )
                if (state.player.canTrade) {
                    Spacer(modifier = Modifier.height(8.dp))
                    PopupButton("Barter", true) { onAction("player:trade") }
                }
            }
        }

        // Mini chat + panel chat native
        var chatOpen by remember { mutableStateOf(false) }
        if (!chatOpen) {
            Column(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(start = 80.dp, bottom = 78.dp)
                    .widthIn(max = 340.dp)
                    .fillMaxWidth(0.42f)
                    .clip(RoundedCornerShape(8.dp))
                    .background(Color(0x9E0A0805))
                    .border(1.dp, Color(0x59D8B96A), RoundedCornerShape(8.dp))
                    .clickable {
                        chatOpen = true
                        onChatOpen(true)
                    }
                    .padding(horizontal = 8.dp, vertical = 5.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "Umum",
                        color = Gold,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                    if (state.chatUnread > 0) {
                        Spacer(modifier = Modifier.width(6.dp))
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .clip(RoundedCornerShape(7.dp))
                                .background(Color(0xFFB91C1C))
                                .padding(horizontal = 4.dp, vertical = 1.dp)
                        ) {
                            Text(
                                text = if (state.chatUnread > 99) "99+" else "${state.chatUnread}",
                                color = Color.White,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }
                    Spacer(modifier = Modifier.weight(1f))
                    Text(text = "\u25B2", color = Gold, fontSize = 9.sp)
                }
                val last = state.chat.takeLast(3)
                if (last.isEmpty()) {
                    Text(
                        text = "Belum ada pesan. Ketuk untuk menyapa.",
                        color = Cream,
                        fontSize = 11.sp,
                        maxLines = 1,
                        fontFamily = FontFamily.Monospace
                    )
                } else {
                    last.forEach { m ->
                        Text(
                            text = "[${m.name}] ${m.text}",
                            color = Cream,
                            fontSize = 11.sp,
                            maxLines = 1,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                }
            }
        } else {
            ChatPanel(
                state = state,
                onClose = {
                    chatOpen = false
                    onChatOpen(false)
                },
                onSend = onChatSend,
                modifier = Modifier
                    .align(Alignment.CenterEnd)
                    .padding(end = 10.dp, top = 54.dp, bottom = 74.dp)
                    .widthIn(max = 340.dp)
                    .fillMaxWidth(0.72f)
                    .fillMaxHeight()
            )
        }

        // Panel barter native (v0.2.69)
        if (state.trade.open) {
            BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                Column(
                    modifier = Modifier
                        .align(Alignment.Center)
                        .fillMaxWidth(0.92f)
                        .widthIn(max = 560.dp)
                        .heightIn(max = maxHeight * 0.86f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xE6181108))
                        .border(1.dp, Color(0x8CD8B96A), RoundedCornerShape(12.dp))
                        .padding(10.dp)
                        .verticalScroll(rememberScrollState())
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = state.trade.title,
                            color = Gold,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            modifier = Modifier.weight(1f)
                        )
                        if (state.trade.timer > 0) {
                            Text(
                                text = "Sisa ${state.trade.timer / 60}:${(state.trade.timer % 60).toString().padStart(2, '0')}",
                                color = Color(0xFFC9B183),
                                fontSize = 11.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                        }
                        PopupButton("Tutup", true, Modifier.width(64.dp)) { onAction("trade:close") }
                    }
                    if (state.trade.body.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = state.trade.body,
                            color = Color(0xFFE8DCC0),
                            fontSize = 12.sp,
                            lineHeight = 16.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                    if (state.trade.items.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(8.dp))
                        state.trade.items.chunked(4).forEach { baris ->
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                baris.forEach { item ->
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(if (item.sel) Color(0x664A3A1E) else Color(0x33000000))
                                            .border(
                                                if (item.sel) 2.dp else 1.dp,
                                                if (item.sel) Gold else Color(0x59D8B96A),
                                                RoundedCornerShape(8.dp)
                                            )
                                            .clickable { onAction("trade:item:" + item.id) }
                                            .padding(horizontal = 4.dp, vertical = 6.dp)
                                    ) {
                                        val ikon = if (item.icon.isEmpty()) null
                                            else rememberAssetBitmap("www/images/items/" + item.icon)
                                        if (ikon != null) {
                                            Image(
                                                bitmap = ikon,
                                                contentDescription = item.name,
                                                contentScale = ContentScale.Fit,
                                                modifier = Modifier.size(40.dp)
                                            )
                                        } else {
                                            Spacer(modifier = Modifier.size(40.dp))
                                        }
                                        Text(
                                            text = item.name,
                                            color = Cream,
                                            fontSize = 10.sp,
                                            lineHeight = 12.sp,
                                            maxLines = 2,
                                            fontFamily = FontFamily.Monospace
                                        )
                                        Text(
                                            text = "x${item.qty}",
                                            color = Color(0xFFC9B183),
                                            fontSize = 10.sp,
                                            fontFamily = FontFamily.Monospace
                                        )
                                    }
                                }
                                repeat(4 - baris.size) {
                                    Spacer(modifier = Modifier.weight(1f))
                                }
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                        }
                    }
                    if (state.trade.showQty) {
                        Spacer(modifier = Modifier.height(2.dp))
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = "Jumlah:",
                                color = Color(0xFFE8DCC0),
                                fontSize = 12.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            PopupButton("-", true, Modifier.width(44.dp)) { onAction("trade:minus") }
                            Text(
                                text = "${state.trade.qty}",
                                color = Cream,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                            PopupButton("+", true, Modifier.width(44.dp)) { onAction("trade:plus") }
                        }
                    }
                    if (state.trade.actions.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            state.trade.actions.forEachIndexed { idx, aksi ->
                                PopupButton(aksi.label, !aksi.disabled, Modifier.weight(1f)) {
                                    onAction("trade:act:" + idx)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}


@Composable
private fun ChatPanel(
    state: OverlayState,
    onClose: () -> Unit,
    onSend: (String, (String) -> Unit) -> Unit,
    modifier: Modifier = Modifier
) {
    var input by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    var cooldownUntil by remember { mutableStateOf(0L) }
    var nowMs by remember { mutableStateOf(System.currentTimeMillis()) }
    LaunchedEffect(cooldownUntil) {
        while (System.currentTimeMillis() < cooldownUntil) {
            nowMs = System.currentTimeMillis()
            kotlinx.coroutines.delay(250)
        }
        nowMs = System.currentTimeMillis()
    }
    val cooldownLeft = ((cooldownUntil - nowMs + 999) / 1000).coerceAtLeast(0)
    val listState = rememberLazyListState()
    LaunchedEffect(state.chat.size) {
        if (state.chat.isNotEmpty()) listState.scrollToItem(state.chat.size - 1)
    }
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(Color(0xC7181108))
            .border(1.dp, Color(0x8CD8B96A), RoundedCornerShape(12.dp))
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xB8332610))
                .padding(horizontal = 11.dp, vertical = 7.dp)
        ) {
            Text(
                text = "Chat Global",
                color = Cream,
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = if (state.chatConnected) "Terhubung" else "Menghubungkan\u2026",
                color = Color(0xFFC9B183),
                fontSize = 10.sp,
                fontFamily = FontFamily.Monospace,
                modifier = Modifier.weight(1f)
            )
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .clickable { onClose() }
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            ) {
                PlateBackground(accent = false)
                Text(
                    text = "Tutup",
                    color = Cream,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                )
            }
        }
        LazyColumn(
            state = listState,
            verticalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(8.dp)
        ) {
            if (state.chat.isEmpty()) {
                item {
                    Text(
                        text = "Belum ada pesan. Jadilah penyintas pertama yang menyapa.",
                        color = Color(0xFFC9B183),
                        fontSize = 12.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
            items(state.chat) { m ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(8.dp))
                        .background(if (m.mine) Color(0x663A2C1A) else Color(0x33000000))
                        .padding(horizontal = 8.dp, vertical = 5.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = m.name,
                            color = try {
                                Color(android.graphics.Color.parseColor(m.color))
                            } catch (e: Exception) {
                                Gold
                            },
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "Lv ${m.level}" + if (m.faction.isNotEmpty()) " \u00B7 ${m.faction}" else "",
                            color = Color(0xFFC9B183),
                            fontSize = 10.sp,
                            fontFamily = FontFamily.Monospace,
                            modifier = Modifier.weight(1f)
                        )
                        Text(
                            text = m.time,
                            color = Color(0xFFC9B183),
                            fontSize = 10.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                    Text(
                        text = m.text,
                        color = Cream,
                        fontSize = 13.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
        }
        if (error.isNotEmpty()) {
            Text(
                text = error,
                color = Color(0xFFFF9B8A),
                fontSize = 11.sp,
                fontFamily = FontFamily.Monospace,
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 2.dp)
            )
        }
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xB8332610))
                .padding(8.dp)
        ) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(8.dp))
                    .background(Color(0x73000000))
                    .border(1.dp, Color(0x73D8B96A), RoundedCornerShape(8.dp))
                    .padding(horizontal = 8.dp, vertical = 8.dp)
            ) {
                if (input.isEmpty()) {
                    Text(
                        text = "Tulis pesan untuk semua penyintas\u2026",
                        color = Color(0xFF8A7A5C),
                        fontSize = 13.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
                BasicTextField(
                    value = input,
                    onValueChange = { if (it.length <= 200) input = it },
                    singleLine = false,
                    textStyle = TextStyle(
                        color = Color(0xFFFFF3D6),
                        fontSize = 13.sp,
                        fontFamily = FontFamily.Monospace
                    ),
                    cursorBrush = SolidColor(Gold),
                    modifier = Modifier.fillMaxWidth()
                )
            }
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = "${200 - input.length}",
                color = Color(0xFFC9B183),
                fontSize = 10.sp,
                fontFamily = FontFamily.Monospace
            )
            Spacer(modifier = Modifier.width(6.dp))
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .clickable(enabled = cooldownLeft == 0L && input.isNotBlank()) {
                        val text = input
                        onSend(text) { hasil ->
                            if (hasil == "ok") {
                                input = ""
                                error = ""
                                cooldownUntil = System.currentTimeMillis() + 15000
                            } else {
                                error = hasil
                            }
                        }
                    }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                PlateBackground(accent = cooldownLeft == 0L)
                Text(
                    text = if (cooldownLeft > 0) "${cooldownLeft}s" else "Kirim",
                    color = Cream,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                )
            }
        }
    }
}

/** Pemegang state overlay untuk MainActivity. */
class OverlayHolder {
    var state by mutableStateOf(OverlayState())
}

@Composable
private fun PopupButton(
    label: String,
    enabled: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Box(modifier = modifier) {
        PlateBackground(accent = enabled)
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .fillMaxWidth()
                .clickable(enabled = enabled) { onClick() }
                .padding(horizontal = 8.dp, vertical = 6.dp)
        ) {
            Text(
                text = label,
                color = if (enabled) Cream else Color(0xFF8A7A5C),
                fontSize = 11.sp,
                maxLines = 1,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )
        }
    }
}
