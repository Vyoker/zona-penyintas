package com.zonapenyintas

import android.content.Context
import androidx.compose.ui.graphics.Color
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Model spesifikasi battle-ui.json (hasil bedah REA screenshot Day R).
 * Rect memakai fraksi layar 0..1 terhadap referenceSize, jadi skala ke
 * ukuran layar apa pun tanpa melar. Field yang tidak dipakai diabaikan
 * (ignoreUnknownKeys = true).
 */
@Serializable
data class RectF(val x: Float = 0f, val y: Float = 0f, val w: Float = 0f, val h: Float = 0f)

@Serializable
data class RefSize(val width: Int = 1612, val height: Int = 720)

@Serializable
data class ScreenSpec(
    val orientation: String = "landscape",
    val referenceSize: RefSize = RefSize(),
    val background: String = "#0e0c07"
)

@Serializable
data class ThemeColors(
    val panelDark: String = "#1c1b07",
    val panelDark2: String = "#241f13",
    val panelBorder: String = "#5c5138",
    val panelBorderGold: String = "#8a7442",
    val gold: String = "#e8c26a",
    val goldDim: String = "#b3a082",
    val textPrimary: String = "#f2e6cd",
    val textDim: String = "#b3a082",
    val hpGreen: String = "#a8e063",
    val defBlue: String = "#5989ff",
    val fieldKhaki: String = "#c4b183",
    val fieldKhakiDark: String = "#a28a5f",
    val fieldCell: String = "#be9d6a",
    val cellBorder: String = "#4a3f28",
    val highlightMove: String = "rgba(34,197,94,0.45)",
    val highlightAttack: String = "rgba(245,158,11,0.45)",
    val highlightTarget: String = "#ef4444",
    val cardSelectedBorder: String = "#f59e0b",
    val apGold: String = "#f5b301",
    val apEmpty: String = "#4a3f28",
    val dangerRed: String = "#d1543f",
    val buttonGreen: String = "#2f7d32"
)

@Serializable
data class ThemeSpec(val colors: ThemeColors = ThemeColors())

@Serializable
data class RegionSpec(val rect: RectF = RectF())

@Serializable
data class LayoutSpec(
    val leftPanel: RegionSpec = RegionSpec(),
    val field: RegionSpec = RegionSpec(),
    val rightPanel: RegionSpec = RegionSpec(),
    val bottomBar: RegionSpec = RegionSpec()
)

@Serializable
data class DamageRange(val min: Int = 0, val max: Int = 0)

@Serializable
data class ActionCardSpec(
    val id: String = "",
    val type: String = "",
    val title: String = "",
    val icon: String = "",
    val apCost: Int = 0,
    val damage: DamageRange? = null,
    val range: Int = 1,
    val ammo: String? = null,
    val requiresItem: String? = null,
    val effect: String? = null
)

@Serializable
data class ActionCardsSpec(val cards: List<ActionCardSpec> = emptyList())

@Serializable
data class GridSpec(
    val cols: Int = 7,
    val rows: Int = 7,
    val cellGapPx: Int = 2
)

@Serializable
data class EnemyCardSpec(
    val id: String = "",
    val name: String = "",
    val icon: String = "",
    val hp: String = "",
    val def: Int = 0,
    val damage: DamageRange = DamageRange(),
    val xpReward: Int = 0
)

@Serializable
data class EnemyCardsSpec(val cards: List<EnemyCardSpec> = emptyList())

@Serializable
data class RulesSpec(val apMax: Int = 10)

@Serializable
data class BattleUiSpec(
    val screen: ScreenSpec = ScreenSpec(),
    val theme: ThemeSpec = ThemeSpec(),
    val layout: LayoutSpec = LayoutSpec(),
    val actionCards: ActionCardsSpec = ActionCardsSpec(),
    val grid: GridSpec = GridSpec(),
    val enemyCards: EnemyCardsSpec = EnemyCardsSpec(),
    val rules: RulesSpec = RulesSpec()
)

private val specJson = Json { ignoreUnknownKeys = true }

/** Muat battle-ui.json dari assets. null kalau gagal (game fallback ke combat HTML). */
fun loadBattleSpec(context: Context): BattleUiSpec? {
    return try {
        val text = context.assets.open("battle-ui.json").bufferedReader().use { it.readText() }
        specJson.decodeFromString<BattleUiSpec>(text)
    } catch (e: Exception) {
        null
    }
}

/** Parse warna "#rrggbb" atau "rgba(r,g,b,a)" dari JSON jadi Compose Color. */
fun String.toComposeColor(): Color {
    val s = trim()
    return try {
        if (s.startsWith("rgba")) {
            val parts = s.substringAfter("(").substringBefore(")").split(",")
            Color(parts[0].trim().toInt(), parts[1].trim().toInt(), parts[2].trim().toInt(), (parts[3].trim().toFloat() * 255).toInt())
        } else {
            val hex = s.removePrefix("#")
            val v = hex.toLong(16)
            when (hex.length) {
                6 -> Color(((v shr 16) and 0xFF).toInt(), ((v shr 8) and 0xFF).toInt(), (v and 0xFF).toInt())
                8 -> Color(((v shr 16) and 0xFF).toInt(), ((v shr 8) and 0xFF).toInt(), (v and 0xFF).toInt(), ((v shr 24) and 0xFF).toInt())
                else -> Color.White
            }
        }
    } catch (e: Exception) {
        Color.White
    }
}
