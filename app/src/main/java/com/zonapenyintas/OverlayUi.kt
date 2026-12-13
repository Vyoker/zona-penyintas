package com.zonapenyintas

import android.graphics.BitmapFactory
import android.webkit.JavascriptInterface
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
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
    val passBadge: String = ""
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
                passBadge = o.optString("passBadge")
            )
        }
    }
}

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
    Box(modifier = modifier.width(56.dp)) {
        PlateBackground(accent = false)
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .fillMaxSize()
                .clickable { onClick() }
                .padding(horizontal = 4.dp, vertical = 1.dp)
        ) {
            AssetIcon(icon, 16)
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
fun MapOverlay(state: OverlayState, onAction: (String) -> Unit) {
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
                .padding(start = 6.dp, top = 46.dp, bottom = 84.dp)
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
    }
}

/** Pemegang state overlay untuk MainActivity. */
class OverlayHolder {
    var state by mutableStateOf(OverlayState())
}
