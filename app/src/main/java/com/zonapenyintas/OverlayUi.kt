package com.zonapenyintas

import android.graphics.BitmapFactory
import android.webkit.JavascriptInterface
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONObject
import kotlin.math.PI
import kotlin.math.sin

/** State overlay peta yang dikirim JavaScript (publishOverlayState). */
data class OverlayState(
    val visible: Boolean = false,
    val globe: Boolean = false,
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
    val trade: TradePanel = TradePanel(),
    val sosial: SosialState = SosialState(),
    val event: EventState = EventState(),
    val promoOpen: Boolean = false,
    val update: UpdateState = UpdateState()
) {
    companion object {
        fun fromJson(json: String): OverlayState {
            val o = JSONObject(json)
            return OverlayState(
                visible = o.optBoolean("visible"),
                globe = o.optBoolean("globe"),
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
                        canTrade = pl.optBoolean("canTrade"),
                        canAddFriend = pl.optBoolean("canAddFriend"),
                        isFriend = pl.optBoolean("isFriend")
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
                                sel = it.optBoolean("sel"),
                                rarityLabel = it.optString("rarityLabel"),
                                rarityColor = it.optString("rarityColor")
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
                sosial = run {
                    val so = o.optJSONObject("sosial") ?: JSONObject()
                    val friendArr = so.optJSONArray("friends")
                    val mailArr = so.optJSONArray("mails")
                    val comp = so.optJSONObject("compose") ?: JSONObject()
                    val compItemArr = comp.optJSONArray("items")
                    SosialState(
                        open = so.optBoolean("open"),
                        tab = so.optString("tab", "mail"),
                        unread = so.optInt("unread"),
                        msg = so.optString("msg"),
                        friends = if (friendArr == null) emptyList() else List(friendArr.length()) { i ->
                            val f = friendArr.optJSONObject(i) ?: JSONObject()
                            SosialFriend(
                                uid = f.optString("uid"),
                                name = f.optString("name"),
                                level = f.optInt("level", 1),
                                online = f.optBoolean("online")
                            )
                        },
                        mails = if (mailArr == null) emptyList() else List(mailArr.length()) { i ->
                            val m = mailArr.optJSONObject(i) ?: JSONObject()
                            SosialMail(
                                id = m.optString("id"),
                                fromName = m.optString("fromName"),
                                text = m.optString("text"),
                                itemName = m.optString("itemName"),
                                itemIcon = m.optString("itemIcon"),
                                qty = m.optInt("qty"),
                                rarityLabel = m.optString("rarityLabel"),
                                rarityColor = m.optString("rarityColor"),
                                status = m.optString("status"),
                                expired = m.optBoolean("expired"),
                                time = m.optString("time")
                            )
                        },
                        compose = SosialCompose(
                            open = comp.optBoolean("open"),
                            toName = comp.optString("toName"),
                            qty = comp.optInt("qty", 1),
                            items = if (compItemArr == null) emptyList() else List(compItemArr.length()) { i ->
                                val it = compItemArr.optJSONObject(i) ?: JSONObject()
                                SosialItem(
                                    id = it.optString("id"),
                                    name = it.optString("name"),
                                    icon = it.optString("icon"),
                                    qty = it.optInt("qty"),
                                    sel = it.optBoolean("sel"),
                                    rarityLabel = it.optString("rarityLabel"),
                                    rarityColor = it.optString("rarityColor")
                                )
                            }
                        )
                    )
                },
                promoOpen = o.optJSONObject("promo")?.optBoolean("open") ?: false,
                update = run {
                    val u = o.optJSONObject("update") ?: JSONObject()
                    UpdateState(
                        open = u.optBoolean("open"),
                        dari = u.optString("dari"),
                        ke = u.optString("ke"),
                        notes = u.optString("notes"),
                        sizeMb = u.optDouble("sizeMb"),
                        progress = u.optInt("progress", -3),
                        error = u.optString("error")
                    )
                },
                event = run {
                    val ev = o.optJSONObject("event") ?: JSONObject()
                    val chestArr = ev.optJSONArray("chests")
                    val poolArr = ev.optJSONArray("pool")
                    val res = ev.optJSONObject("result") ?: JSONObject()
                    EventState(
                        active = ev.optBoolean("active"),
                        open = ev.optBoolean("open"),
                        snowballs = ev.optInt("snowballs"),
                        chest = ev.optString("chest", "salju"),
                        msg = ev.optString("msg"),
                        watchLeft = ev.optInt("watchLeft"),
                        watchBusy = ev.optBoolean("watchBusy"),
                        pityRare = ev.optInt("pityRare"),
                        pityEpic = ev.optInt("pityEpic"),
                        chests = if (chestArr == null) emptyList() else List(chestArr.length()) { i ->
                            val c = chestArr.optJSONObject(i) ?: JSONObject()
                            EventChest(
                                id = c.optString("id"),
                                name = c.optString("name"),
                                cost = c.optInt("cost"),
                                icon = c.optString("icon"),
                                sel = c.optBoolean("sel"),
                                canAfford = c.optBoolean("canAfford")
                            )
                        },
                        pool = if (poolArr == null) emptyList() else List(poolArr.length()) { i ->
                            val it = poolArr.optJSONObject(i) ?: JSONObject()
                            EventPoolItem(
                                id = it.optString("id"),
                                name = it.optString("name"),
                                icon = it.optString("icon"),
                                qty = it.optInt("qty", 1),
                                pct = it.optDouble("pct"),
                                rarityLabel = it.optString("rarityLabel"),
                                rarityColor = it.optString("rarityColor")
                            )
                        },
                        result = EventResult(
                            tx = res.optString("tx"),
                            tier = res.optString("tier"),
                            chestIcon = res.optString("chestIcon"),
                            name = res.optString("name"),
                            icon = res.optString("icon"),
                            qty = res.optInt("qty"),
                            rarityLabel = res.optString("rarityLabel"),
                            rarityColor = res.optString("rarityColor"),
                            chest = res.optString("chest")
                        )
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

data class UpdateState(
    val open: Boolean = false,
    val dari: String = "",
    val ke: String = "",
    val notes: String = "",
    val sizeMb: Double = 0.0,
    val progress: Int = -3,
    val error: String = ""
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
    val canTrade: Boolean = false,
    val canAddFriend: Boolean = false,
    val isFriend: Boolean = false
)

data class TradeItem(
    val id: String = "",
    val name: String = "",
    val icon: String = "",
    val qty: Int = 0,
    val sel: Boolean = false,
    val rarityLabel: String = "",
    val rarityColor: String = ""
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

data class SosialFriend(
    val uid: String = "",
    val name: String = "",
    val level: Int = 1,
    val online: Boolean = false
)

data class SosialMail(
    val id: String = "",
    val fromName: String = "",
    val text: String = "",
    val itemName: String = "",
    val itemIcon: String = "",
    val qty: Int = 0,
    val rarityLabel: String = "",
    val rarityColor: String = "",
    val status: String = "",
    val expired: Boolean = false,
    val time: String = ""
)

data class SosialItem(
    val id: String = "",
    val name: String = "",
    val icon: String = "",
    val qty: Int = 0,
    val sel: Boolean = false,
    val rarityLabel: String = "",
    val rarityColor: String = ""
)

data class SosialCompose(
    val open: Boolean = false,
    val toName: String = "",
    val qty: Int = 1,
    val items: List<SosialItem> = emptyList()
)

data class SosialState(
    val open: Boolean = false,
    val tab: String = "mail",
    val unread: Int = 0,
    val msg: String = "",
    val friends: List<SosialFriend> = emptyList(),
    val mails: List<SosialMail> = emptyList(),
    val compose: SosialCompose = SosialCompose()
)

data class EventChest(
    val id: String = "",
    val name: String = "",
    val cost: Int = 0,
    val icon: String = "",
    val sel: Boolean = false,
    val canAfford: Boolean = false
)

data class EventPoolItem(
    val id: String = "",
    val name: String = "",
    val icon: String = "",
    val qty: Int = 1,
    val pct: Double = 0.0,
    val rarityLabel: String = "",
    val rarityColor: String = ""
)

data class EventResult(
    val tx: String = "",
    val tier: String = "",
    val chestIcon: String = "",
    val name: String = "",
    val icon: String = "",
    val qty: Int = 0,
    val rarityLabel: String = "",
    val rarityColor: String = "",
    val chest: String = ""
)

data class EventState(
    val active: Boolean = false,
    val open: Boolean = false,
    val snowballs: Int = 0,
    val chest: String = "salju",
    val msg: String = "",
    val watchLeft: Int = 0,
    val watchBusy: Boolean = false,
    val pityRare: Int = 0,
    val pityEpic: Int = 0,
    val chests: List<EventChest> = emptyList(),
    val pool: List<EventPoolItem> = emptyList(),
    val result: EventResult = EventResult()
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

/** Parse hex "#RRGGBB" dari JS dengan aman; gagal/kosong memakai fallback. */
private fun parseHexColor(hex: String, fallback: Color): Color {
    return try {
        if (hex.isEmpty()) fallback
        else Color(android.graphics.Color.parseColor(hex))
    } catch (e: Exception) {
        fallback
    }
}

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
    onChatOpen: (Boolean) -> Unit = {},
    onMailSend: (String, (String) -> Unit) -> Unit = { _, cb -> cb("ok") }
) {
    if (!state.visible) {
        if (state.update.open) {
            Box(modifier = Modifier.fillMaxSize()) {
                UpdatePanel(state = state, onAction = onAction)
            }
        }
        return
    }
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
        // 6 tombol pinggir kiri, tersebar merata (sembunyi di peta global). v0.4.8 Radiasi pindah ke tombol Promo kanan
        if (!state.globe) Column(
            verticalArrangement = Arrangement.spacedBy(3.dp),
            modifier = Modifier
                .align(Alignment.CenterStart)
                .fillMaxHeight()
                .padding(start = 6.dp, top = 46.dp, bottom = 78.dp)
        ) {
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
            if (!state.globe && state.online.isNotEmpty()) {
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
            if (!state.globe) FloatButton(
                "profil",
                "Sosial",
                if (state.sosial.unread > 0) "${state.sosial.unread}" else "",
                Modifier.height(38.dp)
            ) { onAction("sosial:open") }
            if (!state.globe) {
                // v0.4.8 satu tombol Promo: popup Zirah Radiasi + Event Natal
                FloatButton(
                    "event",
                    "Promo",
                    if (state.event.active && state.event.snowballs > 0) "${state.event.snowballs}" else "",
                    Modifier.height(38.dp)
                ) { onAction("promo:open") }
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

        // Popup Promo gabungan native (v0.4.8): Zirah Radiasi + Event Natal
        if (state.promoOpen) {
            PromoPanel(state = state, onAction = onAction)
        }
        if (state.update.open) {
            UpdatePanel(state = state, onAction = onAction)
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
                if (state.player.canAddFriend) {
                    Spacer(modifier = Modifier.height(6.dp))
                    PopupButton("Tambah Teman", true) { onAction("player:addfriend") }
                } else if (state.player.isFriend) {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Sudah berteman",
                        color = Color(0xFFB7E28A),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
        }

        // Mini chat + panel chat native (sembunyi di peta global)
        var chatOpen by remember { mutableStateOf(false) }
        if (!state.globe && !chatOpen) {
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
        } else if (!state.globe) {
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
                                                if (item.sel) Gold
                                                else parseHexColor(item.rarityColor, Color(0x59D8B96A)),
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
                                        if (item.rarityLabel.isNotEmpty()) {
                                            Text(
                                                text = item.rarityLabel,
                                                color = parseHexColor(item.rarityColor, Cream),
                                                fontSize = 9.sp,
                                                lineHeight = 11.sp,
                                                maxLines = 1,
                                                fontWeight = FontWeight.Bold,
                                                fontFamily = FontFamily.Monospace
                                            )
                                        }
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

        // Panel Sosial native: mail + teman (v0.3.1)
        if (state.sosial.open) {
            SosialPanel(
                state = state,
                onAction = onAction,
                onMailSend = onMailSend
            )
        }

        // Panel Event Gacha Bola Salju native (v0.3.3)
        if (state.event.open) {
            EventPanel(state = state, onAction = onAction)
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

/** Tombol tab Sosial: meniru PopupButton, accent mengikuti tab aktif. */
@Composable
private fun SosialTabButton(
    label: String,
    active: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Box(modifier = modifier) {
        PlateBackground(accent = active)
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .fillMaxWidth()
                .clickable { onClick() }
                .padding(horizontal = 8.dp, vertical = 6.dp)
        ) {
            Text(
                text = label,
                color = if (active) Cream else Color(0xFFC9B183),
                fontSize = 11.sp,
                maxLines = 1,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )
        }
    }
}

/** Panel Sosial native: tab Mail + Teman + compose kirim mail (v0.3.1). */
@Composable
private fun SosialPanel(
    state: OverlayState,
    onAction: (String) -> Unit,
    onMailSend: (String, (String) -> Unit) -> Unit
) {
    val sosial = state.sosial
    var input by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .align(Alignment.Center)
                .fillMaxWidth(0.78f)
                .widthIn(max = 460.dp)
                .heightIn(max = maxHeight * 0.82f)
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xE6181108))
                .border(1.dp, Color(0x8CD8B96A), RoundedCornerShape(12.dp))
                .padding(8.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "Sosial",
                    color = Gold,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.weight(1f)
                )
                PopupButton("Tutup", true, Modifier.width(64.dp)) { onAction("sosial:close") }
            }
            if (sosial.msg.isNotEmpty()) {
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = sosial.msg,
                    color = Color(0xFFB7E28A),
                    fontSize = 11.sp,
                    lineHeight = 14.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            if (sosial.compose.open) {
                // Compose kirim mail
                Text(
                    text = "Kirim Mail ke ${sosial.compose.toName}",
                    color = Cream,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
                Spacer(modifier = Modifier.height(6.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(8.dp))
                        .background(Color(0x73000000))
                        .border(1.dp, Color(0x73D8B96A), RoundedCornerShape(8.dp))
                        .padding(horizontal = 8.dp, vertical = 8.dp)
                ) {
                    if (input.isEmpty()) {
                        Text(
                            text = "Tulis pesan untuk temanmu\u2026",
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
                Row(modifier = Modifier.fillMaxWidth()) {
                    Spacer(modifier = Modifier.weight(1f))
                    Text(
                        text = "${200 - input.length}",
                        color = Color(0xFFC9B183),
                        fontSize = 10.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
                if (error.isNotEmpty()) {
                    Text(
                        text = error,
                        color = Color(0xFFFF9B8A),
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                }
                Text(
                    text = "Lampiran barang (opsional):",
                    color = Color(0xFFE8DCC0),
                    fontSize = 12.sp,
                    fontFamily = FontFamily.Monospace
                )
                Spacer(modifier = Modifier.height(6.dp))
                if (sosial.compose.items.isEmpty()) {
                    Text(
                        text = "Tidak ada barang yang bisa dilampirkan.",
                        color = Color(0xFFC9B183),
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                } else {
                    sosial.compose.items.chunked(4).forEach { baris ->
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
                                            if (item.sel) Gold
                                            else parseHexColor(item.rarityColor, Color(0x59D8B96A)),
                                            RoundedCornerShape(8.dp)
                                        )
                                        .clickable { onAction("sosial:compose:item:" + item.id) }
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
                                    if (item.rarityLabel.isNotEmpty()) {
                                        Text(
                                            text = item.rarityLabel,
                                            color = parseHexColor(item.rarityColor, Cream),
                                            fontSize = 9.sp,
                                            lineHeight = 11.sp,
                                            maxLines = 1,
                                            fontWeight = FontWeight.Bold,
                                            fontFamily = FontFamily.Monospace
                                        )
                                    }
                                }
                            }
                            repeat(4 - baris.size) {
                                Spacer(modifier = Modifier.weight(1f))
                            }
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                    }
                }
                PopupButton("Tanpa Barang", true) { onAction("sosial:compose:none") }
                if (sosial.compose.items.any { it.sel }) {
                    Spacer(modifier = Modifier.height(8.dp))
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
                        PopupButton("-", true, Modifier.width(44.dp)) { onAction("sosial:compose:minus") }
                        Text(
                            text = "${sosial.compose.qty}",
                            color = Cream,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                        PopupButton("+", true, Modifier.width(44.dp)) { onAction("sosial:compose:plus") }
                    }
                }
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    PopupButton("Kirim", true, Modifier.width(96.dp)) {
                        val text = input
                        onMailSend(text) { hasil ->
                            if (hasil == "ok") {
                                input = ""
                                error = ""
                            } else {
                                error = hasil
                            }
                        }
                    }
                    PopupButton("Batal", true, Modifier.width(80.dp)) { onAction("sosial:compose:cancel") }
                }
            } else {
                // Tab Mail / Teman
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    SosialTabButton(
                        label = if (sosial.unread > 0) "Mail (${sosial.unread})" else "Mail",
                        active = sosial.tab != "teman",
                        modifier = Modifier.width(110.dp)
                    ) { onAction("sosial:tab:mail") }
                    SosialTabButton(
                        label = "Teman",
                        active = sosial.tab == "teman",
                        modifier = Modifier.width(110.dp)
                    ) { onAction("sosial:tab:teman") }
                }
                Spacer(modifier = Modifier.height(8.dp))
                if (sosial.tab == "teman") {
                    if (sosial.friends.isEmpty()) {
                        Text(
                            text = "Belum ada teman. Ketuk marker pemain online di peta, lalu Tambah Teman.",
                            color = Color(0xFFC9B183),
                            fontSize = 12.sp,
                            lineHeight = 16.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    } else {
                        sosial.friends.forEach { teman ->
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0x33000000))
                                    .border(1.dp, Color(0x59D8B96A), RoundedCornerShape(8.dp))
                                    .padding(horizontal = 8.dp, vertical = 6.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Box(
                                        modifier = Modifier
                                            .size(8.dp)
                                            .clip(CircleShape)
                                            .background(
                                                if (teman.online) Color(0xFF7EE787)
                                                else Color(0xFF8A7A5C)
                                            )
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = "${teman.name} \u2014 Lv ${teman.level}",
                                        color = Cream,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace,
                                        modifier = Modifier.weight(1f)
                                    )
                                    Text(
                                        text = if (teman.online) "Online" else "Offline",
                                        color = if (teman.online) Color(0xFFB7E28A)
                                            else Color(0xFFC9B183),
                                        fontSize = 10.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                }
                                Spacer(modifier = Modifier.height(6.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    PopupButton("Kirim Mail", true, Modifier.width(96.dp)) {
                                        onAction("sosial:friend:mail:" + teman.uid)
                                    }
                                    PopupButton("Hapus", true, Modifier.width(64.dp)) {
                                        onAction("sosial:friend:remove:" + teman.uid)
                                    }
                                }
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                        }
                    }
                } else {
                    if (sosial.mails.isEmpty()) {
                        Text(
                            text = "Belum ada mail. Mail dari teman akan masuk di sini; barang lampiran bisa diklaim sebelum kedaluwarsa. Kirim mail lewat tab Teman.",
                            color = Color(0xFFC9B183),
                            fontSize = 12.sp,
                            lineHeight = 16.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    } else {
                        sosial.mails.forEach { mail ->
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0x33000000))
                                    .border(1.dp, Color(0x59D8B96A), RoundedCornerShape(8.dp))
                                    .padding(horizontal = 8.dp, vertical = 6.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(
                                        text = mail.fromName,
                                        color = Gold,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace,
                                        modifier = Modifier.weight(1f)
                                    )
                                    if (mail.time.isNotEmpty()) {
                                        Text(
                                            text = mail.time,
                                            color = Color(0xFFC9B183),
                                            fontSize = 10.sp,
                                            fontFamily = FontFamily.Monospace
                                        )
                                    }
                                }
                                if (mail.text.isNotEmpty()) {
                                    Spacer(modifier = Modifier.height(2.dp))
                                    Text(
                                        text = mail.text,
                                        color = Cream,
                                        fontSize = 12.sp,
                                        lineHeight = 16.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                }
                                if (mail.itemName.isNotEmpty() || mail.qty > 0) {
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        val ikon = if (mail.itemIcon.isEmpty()) null
                                            else rememberAssetBitmap("www/images/items/" + mail.itemIcon)
                                        if (ikon != null) {
                                            Image(
                                                bitmap = ikon,
                                                contentDescription = mail.itemName,
                                                contentScale = ContentScale.Fit,
                                                modifier = Modifier.size(40.dp)
                                            )
                                        } else {
                                            Spacer(modifier = Modifier.size(40.dp))
                                        }
                                        Spacer(modifier = Modifier.width(8.dp))
                                        Column {
                                            Text(
                                                text = "${mail.itemName} x${mail.qty}",
                                                color = Cream,
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Bold,
                                                fontFamily = FontFamily.Monospace
                                            )
                                            if (mail.rarityLabel.isNotEmpty()) {
                                                Text(
                                                    text = mail.rarityLabel,
                                                    color = parseHexColor(mail.rarityColor, Cream),
                                                    fontSize = 10.sp,
                                                    fontWeight = FontWeight.Bold,
                                                    fontFamily = FontFamily.Monospace
                                                )
                                            }
                                        }
                                    }
                                }
                                Spacer(modifier = Modifier.height(6.dp))
                                when {
                                    mail.status == "claimed" -> Text(
                                        text = "Sudah diklaim",
                                        color = Color(0xFFB7E28A),
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace
                                    )
                                    mail.status == "declined" -> Text(
                                        text = "Ditolak",
                                        color = Color(0xFFFF9B8A),
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace
                                    )
                                    mail.expired || mail.status == "expired" -> Text(
                                        text = "Kedaluwarsa",
                                        color = Color(0xFFC9B183),
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace
                                    )
                                    mail.status == "sent" -> Row(
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        PopupButton("Klaim", true, Modifier.weight(1f)) {
                                            onAction("sosial:mail:claim:" + mail.id)
                                        }
                                        PopupButton("Tolak", true, Modifier.weight(1f)) {
                                            onAction("sosial:mail:reject:" + mail.id)
                                        }
                                    }
                                    mail.status.isNotEmpty() -> Text(
                                        text = mail.status,
                                        color = Color(0xFFC9B183),
                                        fontSize = 11.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                        }
                    }
                }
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

/** Popup Update Tersedia (v0.5.0): versi, catatan, progres unduh.
 *  Unduh+instal dikerjakan UpdateBridge Kotlin. */
@Composable
private fun UpdatePanel(
    state: OverlayState,
    onAction: (String) -> Unit
) {
    val u = state.update
    val mengunduh = u.progress in 0..99
    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .align(Alignment.Center)
                .fillMaxWidth(0.72f)
                .widthIn(max = 520.dp)
                .heightIn(max = maxHeight * 0.92f)
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xF7181108))
                .border(1.dp, Color(0xBFFFD98A), RoundedCornerShape(12.dp))
                .padding(14.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Text(
                text = "UPDATE TERSEDIA",
                color = Color(0xFFFFD98A),
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )
            Spacer(modifier = Modifier.height(6.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "v${u.dari}  ->  v${u.ke}",
                    color = Cream,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.weight(1f)
                )
                if (u.sizeMb > 0) {
                    Text(
                        text = "Ukuran ${"%.0f".format(u.sizeMb)} MB",
                        color = Color(0xFFC9B183),
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
            if (u.notes.isNotEmpty()) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = u.notes,
                    color = Color(0xFFEEF5DD),
                    fontSize = 11.sp,
                    lineHeight = 15.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
            if (mengunduh || u.progress >= 100) {
                Spacer(modifier = Modifier.height(10.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(14.dp)
                        .clip(RoundedCornerShape(999.dp))
                        .background(Color(0xFF060C14))
                        .border(1.dp, Color(0x8C7FD4FF), RoundedCornerShape(999.dp))
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth((u.progress.coerceIn(0, 100)) / 100f)
                            .height(14.dp)
                            .background(Color(0xFF7FD4FF))
                    )
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = if (u.progress >= 100) {
                        "Unduhan selesai, installer dibuka."
                    } else {
                        "Mengunduh update v${u.ke}: ${u.progress}%"
                    },
                    color = Color(0xFFBFE6FF),
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
            if (u.error.isNotEmpty()) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = u.error,
                    color = Color(0xFFFFB27F),
                    fontSize = 11.sp,
                    lineHeight = 14.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
            Spacer(modifier = Modifier.height(12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PopupButton(
                    if (mengunduh) "Mengunduh..." else "Update Sekarang",
                    !mengunduh,
                    Modifier.weight(2f)
                ) { onAction("update:now") }
                PopupButton("Nanti", !mengunduh, Modifier.weight(1f)) { onAction("update:nanti") }
            }
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Save aman, game tertimpa versi baru. Izin instal diminta sekali saja.",
                color = Color(0xFFA8D97A),
                fontSize = 10.sp,
                fontFamily = FontFamily.Monospace
            )
        }
    }
}

/** Popup Promo gabungan (v0.4.8): dua kartu sekaligus tanpa tab.
 *  Kiri promo item Zirah Radiasi, kanan Event Gacha Bola Salju.
 *  Tombol Peti membuka panel Event lengkap, Tonton memakai aksi
 *  Hadiah Tontonan yang sama. Logika beli/gacha tetap di JS. */
@Composable
private fun PromoPanel(
    state: OverlayState,
    onAction: (String) -> Unit
) {
    val event = state.event
    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .align(Alignment.Center)
                .fillMaxWidth(0.88f)
                .widthIn(max = 680.dp)
                .heightIn(max = maxHeight * 0.92f)
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xF2181108))
                .border(1.dp, Color(0xBFD8B96A), RoundedCornerShape(12.dp))
                .padding(10.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "PROMO",
                    color = Gold,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.weight(1f)
                )
                PopupButton("Tutup", true, Modifier.width(64.dp)) { onAction("promo:close") }
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                // Kartu promo item: Zirah Radiasi
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xE610180A))
                        .border(1.dp, Color(0x8C8CC85A), RoundedCornerShape(10.dp))
                        .padding(8.dp)
                ) {
                    Row {
                        val poster = rememberAssetBitmap("www/images/zirah-radiasi-poster.webp")
                        if (poster != null) {
                            Image(
                                bitmap = poster,
                                contentDescription = "Zirah Radiasi",
                                contentScale = ContentScale.Fit,
                                modifier = Modifier.width(70.dp).height(94.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0xD9080C04))
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Zirah Radiasi",
                                color = Color(0xFFB7E28A),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                text = state.radiasi.desc,
                                color = Color(0xFFEEF5DD),
                                fontSize = 10.sp,
                                lineHeight = 13.sp,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    PopupButton(state.radiasi.buy, !state.radiasi.owned, Modifier.fillMaxWidth()) { onAction("radiasi:buy") }
                }
                // Kartu Event Natal (disembunyikan saat saklar server tutup)
                if (event.active) Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xE60A141E))
                        .border(1.dp, Color(0x8C7FD4FF), RoundedCornerShape(10.dp))
                        .padding(8.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "Event Gacha Bola Salju",
                            color = Color(0xFFBFE6FF),
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            modifier = Modifier.weight(1f)
                        )
                        val bola = rememberAssetBitmap("www/images/items/bola_salju.webp")
                        if (bola != null) {
                            Image(bitmap = bola, contentDescription = null, modifier = Modifier.size(20.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                        }
                        Text(
                            text = "${event.snowballs}",
                            color = Color(0xFFBFE6FF),
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                    Text(
                        text = if (event.active) {
                            "Kumpulkan Bola Salju dari Cari Barang dan berburu, lalu tukar dengan Peti Salju."
                        } else {
                            "Event Gacha Bola Salju sudah selesai. Bola Saljumu tetap tersimpan."
                        },
                        color = Color(0xFFD6ECFF),
                        fontSize = 10.sp,
                        lineHeight = 13.sp,
                        fontFamily = FontFamily.Monospace
                    )
                    if (event.active) {
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            PopupButton("Peti Salju - 30 Bola", true, Modifier.weight(1f)) { onAction("promo:peti") }
                            PopupButton(
                                when {
                                    event.watchBusy -> "Memuat..."
                                    event.watchLeft != 0 -> "Menunggu"
                                    else -> "Tonton +150"
                                },
                                !event.watchBusy && event.watchLeft == 0,
                                Modifier.weight(1f)
                            ) { onAction("event:watch") }
                        }
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        val ikonEvent = listOf(
                            "zirah_raja_badai_salju" to "Zirah Raja",
                            "mantel_serigala_malam_natal" to "Mantel",
                            "kapak_pemecah_danau_beku" to "Kapak",
                            "pistol_lonceng_kematian" to "Pistol",
                            "senapan_kembang_api" to "Senapan"
                        )
                        ikonEvent.forEach { (id, label) ->
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier.weight(1f)
                            ) {
                                val bmp = rememberAssetBitmap("www/images/items/$id.webp")
                                if (bmp != null) {
                                    Image(bitmap = bmp, contentDescription = label, modifier = Modifier.size(32.dp))
                                }
                                Text(
                                    text = label,
                                    color = Color(0xFFCFEAFF),
                                    fontSize = 7.sp,
                                    fontFamily = FontFamily.Monospace,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

/** Panel Event Gacha Bola Salju native (v0.3.3): saldo bola, daftar
 *  peti kiri, grid isi peti + persen peluang, Hadiah Tontonan dengan
 *  hitung mundur, hasil bukaan. Logika undian/pity di JS. */
@Composable
private fun EventPanel(
    state: OverlayState,
    onAction: (String) -> Unit
) {
    val event = state.event
    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .align(Alignment.Center)
                .fillMaxWidth(0.94f)
                .widthIn(max = 640.dp)
                .heightIn(max = maxHeight * 0.88f)
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xE6181108))
                .border(1.dp, Color(0x8CD8B96A), RoundedCornerShape(12.dp))
                .padding(10.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "Event Gacha Bola Salju",
                    color = Gold,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.weight(1f)
                )
                val bola = rememberAssetBitmap("www/images/items/bola_salju.webp")
                if (bola != null) {
                    Image(bitmap = bola, contentDescription = null, modifier = Modifier.size(22.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                }
                Text(
                    text = "${event.snowballs}",
                    color = Color(0xFFBFE6FF),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
                Spacer(modifier = Modifier.width(8.dp))
                PopupButton("Tutup", event.result.tx.isEmpty(), Modifier.width(64.dp)) { onAction("event:close") }
            }
            Spacer(modifier = Modifier.height(4.dp))
            if (!event.active) {
                Text(
                    text = "Event Gacha Bola Salju sudah selesai. Bola Saljumu tetap tersimpan, terima kasih sudah ikut merayakan.",
                    color = Cream,
                    fontSize = 11.sp,
                    lineHeight = 14.sp,
                    fontFamily = FontFamily.Monospace
                )
            } else {
                Text(
                    text = "Kumpulkan Bola Salju dari Cari Barang dan berburu, lalu tukar dengan peti gacha.",
                    color = Color(0xFFC9B183),
                    fontSize = 10.sp,
                    lineHeight = 13.sp,
                    fontFamily = FontFamily.Monospace
                )
                Spacer(modifier = Modifier.height(6.dp))
                // Hadiah Tontonan + hitung mundur
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Hadiah Tontonan",
                            color = Cream,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                        Text(
                            text = if (event.watchBusy) {
                                "Memuat iklan..."
                            } else if (event.watchLeft < 0) {
                                "Menunggu koneksi waktu server..."
                            } else if (event.watchLeft > 0) {
                                val j = event.watchLeft / 3600
                                val m = (event.watchLeft % 3600) / 60
                                val d = event.watchLeft % 60
                                "Berikutnya dalam %02d:%02d:%02d".format(j, m, d)
                            } else {
                                "Tonton iklan sampai selesai: +150 Bola Salju"
                            },
                            color = Color(0xFFBFE6FF),
                            fontSize = 10.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                    PopupButton(
                        when {
                            event.watchBusy -> "Memuat..."
                            event.watchLeft != 0 -> "Menunggu"
                            else -> "Tonton +150"
                        },
                        !event.watchBusy && event.watchLeft == 0 && event.result.tx.isEmpty(),
                        Modifier.width(110.dp)
                    ) { onAction("event:watch") }
                }
                if (event.msg.isNotEmpty()) {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = event.msg,
                        color = Color(0xFFB7E28A),
                        fontSize = 11.sp,
                        lineHeight = 14.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    // Daftar peti kiri
                    Column(
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.width(150.dp)
                    ) {
                        event.chests.forEach { peti ->
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color(0xCC241A10))
                                    .border(
                                        if (peti.sel) 2.dp else 1.dp,
                                        if (peti.sel) Gold else PlateBorder,
                                        RoundedCornerShape(10.dp)
                                    )
                                    .clickable { onAction("event:chest:" + peti.id) }
                                    .padding(8.dp)
                            ) {
                                val ikonPeti = rememberAssetBitmap("www/" + peti.icon)
                                if (ikonPeti != null) {
                                    Image(
                                        bitmap = ikonPeti,
                                        contentDescription = null,
                                        modifier = Modifier.size(64.dp)
                                    )
                                }
                                Text(
                                    text = peti.name,
                                    color = Cream,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                                Text(
                                    text = "${peti.cost} Bola Salju",
                                    color = Color(0xFFBFE6FF),
                                    fontSize = 10.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                PopupButton("Buka", peti.canAfford && event.result.tx.isEmpty(), Modifier.fillMaxWidth()) {
                                    onAction("event:open:" + peti.id)
                                }
                            }
                        }
                        Text(
                            text = "Jaminan: item Langka tiap 20 bukaan (${event.pityRare}/20), item Epik tiap 50 bukaan (${event.pityEpic}/50).",
                            color = Color(0xFFC9B183),
                            fontSize = 9.sp,
                            lineHeight = 12.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                    // Grid isi peti terpilih + persen peluang
                    Column(
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        event.pool.chunked(4).forEach { baris ->
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                baris.forEach { item ->
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xCC241A10))
                                            .border(
                                                1.dp,
                                                parseHexColor(item.rarityColor, PlateBorder),
                                                RoundedCornerShape(8.dp)
                                            )
                                            .padding(horizontal = 3.dp, vertical = 5.dp)
                                    ) {
                                        val ikonItem = rememberAssetBitmap("www/" + item.icon)
                                        if (ikonItem != null) {
                                            Image(
                                                bitmap = ikonItem,
                                                contentDescription = null,
                                                modifier = Modifier.size(38.dp)
                                            )
                                        }
                                        Text(
                                            text = if (item.qty > 1) "${item.name} x${item.qty}" else item.name,
                                            color = Cream,
                                            fontSize = 8.sp,
                                            lineHeight = 10.sp,
                                            maxLines = 2,
                                            fontFamily = FontFamily.Monospace
                                        )
                                        Text(
                                            text = item.rarityLabel,
                                            color = parseHexColor(item.rarityColor, Color(0xFFC9B183)),
                                            fontSize = 8.sp,
                                            lineHeight = 10.sp,
                                            fontWeight = FontWeight.Bold,
                                            fontFamily = FontFamily.Monospace
                                        )
                                        Text(
                                            text = "%.1f%%".format(item.pct).replace(".", ","),
                                            color = Color(0xFFC9B183),
                                            fontSize = 9.sp,
                                            lineHeight = 11.sp,
                                            fontFamily = FontFamily.Monospace
                                        )
                                    }
                                }
                                repeat(4 - baris.size) { Spacer(modifier = Modifier.weight(1f)) }
                            }
                        }
                    }
                }
            }
        }
        if (event.result.tx.isNotEmpty()) {
            GachaReveal(event = event, onAction = onAction)
        }
    }
}

/** Animasi buka peti: peti bergetar membesar, cahaya menyembur,
 *  item popup bounce ease-out-back, bingkai rarity menyala, partikel
 *  salju untuk Epik/Mitos. Item sudah masuk Tas di JS sebelum
 *  animasi ini jalan, jadi animasi gagal pun item tidak hilang. */
@Composable
private fun GachaReveal(event: EventState, onAction: (String) -> Unit) {
    val result = event.result
    val progress = remember(result.tx) { Animatable(0f) }
    LaunchedEffect(result.tx) {
        progress.snapTo(0f)
        progress.animateTo(1f, tween(durationMillis = 1900))
    }
    val p = progress.value
    val rarity = parseHexColor(result.rarityColor, Gold)
    val heboh = result.tier == "mythic" || result.tier == "epic"
    Box(
        modifier = Modifier.fillMaxSize().background(Color(0xB3000000)),
        contentAlignment = Alignment.Center
    ) {
        // Cahaya menyembur dari peti
        if (p in 0.30f..0.75f) {
            val flash = sin(((p - 0.30f) / 0.45f) * PI).toFloat()
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawCircle(
                    color = rarity.copy(alpha = 0.35f * flash),
                    radius = size.minDimension * (0.18f + 0.55f * flash),
                    center = center
                )
            }
        }
        // Partikel salju
        if (heboh && p > 0.45f) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val seed = result.tx.hashCode()
                for (i in 0 until 70) {
                    val rx = ((seed * (i + 7) * 1103515245) ushr 8) % 1000 / 1000f
                    val ry = ((seed * (i + 13) * 12345) ushr 8) % 1000 / 1000f
                    val fall = ((ry + (p - 0.45f) * (0.4f + rx * 0.6f)) % 1f)
                    drawCircle(
                        color = Color.White.copy(alpha = 0.75f),
                        radius = 2f + rx * 5f,
                        center = Offset(size.width * rx, size.height * fall)
                    )
                }
            }
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            if (p < 0.55f) {
                val shake = sin(p * 90f) * (1f - p) * 14f
                val chestScale = 0.7f + p * 1.1f
                val peti = rememberAssetBitmap("www/" + result.chestIcon)
                if (peti != null) {
                    Image(
                        bitmap = peti,
                        contentDescription = null,
                        modifier = Modifier.size(150.dp).offset(x = shake.dp)
                            .graphicsLayer { scaleX = chestScale; scaleY = chestScale }
                    )
                }
                Text(
                    text = result.chest + " terbuka...",
                    color = Cream, fontSize = 13.sp, fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
            } else {
                val q = ((p - 0.55f) / 0.45f).coerceIn(0f, 1f)
                val c1 = 1.70158f; val c3 = c1 + 1f
                val back = 1f + c3 * (q - 1f) * (q - 1f) * (q - 1f) + c1 * (q - 1f) * (q - 1f)
                val glow = 0.55f + 0.45f * sin(p * 22f)
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .graphicsLayer { scaleX = back; scaleY = back; alpha = q }
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xF0241A10))
                        .border((2f + 3f * glow).dp, rarity.copy(alpha = glow), RoundedCornerShape(14.dp))
                        .padding(horizontal = 26.dp, vertical = 18.dp)
                ) {
                    val hasil = rememberAssetBitmap("www/" + result.icon)
                    if (hasil != null) {
                        Image(bitmap = hasil, contentDescription = null, modifier = Modifier.size(110.dp))
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = result.name + if (result.qty > 1) " x" + result.qty else "",
                        color = Cream, fontSize = 16.sp, fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                    Text(
                        text = result.rarityLabel,
                        color = rarity, fontSize = 12.sp, fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                    Text(
                        text = "Sudah masuk Tas",
                        color = Color(0xFFB7E28A), fontSize = 10.sp,
                        fontFamily = FontFamily.Monospace
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    PopupButton("Ambil", p > 0.8f, Modifier.width(120.dp)) { onAction("event:claim") }
                }
            }
        }
    }
}
