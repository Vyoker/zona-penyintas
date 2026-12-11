package com.zonapenyintas

import android.content.Context
import android.graphics.BitmapFactory
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.Image
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/** Root layar battle native: tampil hanya saat combat aktif. */
@Composable
fun BattleScreenRoot(vm: BattleViewModel) {
    val spec by vm.spec.collectAsState()
    val state by vm.state.collectAsState()
    val visible by vm.visible.collectAsState()
    val s = spec
    val st = state
    if (!visible || s == null || st == null) return
    BattleScreen(
        spec = s,
        state = st,
        onAction = { action, arg -> vm.action(action, arg) },
        onMove = { x, y -> vm.actionMove(x, y) }
    )
}

@Composable
fun BattleScreen(
    spec: BattleUiSpec,
    state: CombatSnapshot,
    onAction: (String, String?) -> Unit,
    onMove: (Int, Int) -> Unit
) {
    val colors = spec.theme.colors
    val bg = colors.panelDark.toComposeColor()
    val gold = colors.gold.toComposeColor()
    val textPrimary = colors.textPrimary.toComposeColor()
    val textDim = colors.textDim.toComposeColor()
    val border = colors.panelBorder.toComposeColor()
    val context = LocalContext.current

    var showItems by remember { mutableStateOf(false) }

    fun onCellClick(x: Int, y: Int) {
        if (state.over || state.lock) return
        when (state.pendingAction) {
            "move" -> if (state.moveCells.any { it.x == x && it.y == y && it.cost > 0 }) onMove(x, y)
            "fist", "machete" -> if (x == state.ex && y == state.ey && state.targetable) onAction("attack", null)
        }
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(spec.screen.background.toComposeColor())
    ) {
        val maxW = maxWidth
        val maxH = maxHeight
        val leftRect = spec.layout.leftPanel.rect
        val fieldRect = spec.layout.field.rect
        val rightRect = spec.layout.rightPanel.rect
        val leftW = maxW * leftRect.w
        val leftX = maxW * leftRect.x
        val leftY = maxH * leftRect.y
        val fieldW = maxW * fieldRect.w
        val fieldH = maxH * fieldRect.h
        val boardSize = if (fieldW < fieldH) fieldW else fieldH
        val boardX = maxW * fieldRect.x + (fieldW - boardSize) / 2
        val boardY = maxH * fieldRect.y + (fieldH - boardSize) / 2
        val rightW = maxW * rightRect.w
        val rightX = maxW * rightRect.x
        val rightY = maxH * rightRect.y
        val barH = maxH * spec.layout.bottomBar.rect.h

        // ---- Field / board ----
        Box(
            modifier = Modifier
                .offset { IntOffset(boardX.roundToPx(), boardY.roundToPx()) }
                .size(boardSize)
                .background(
                    Brush.verticalGradient(
                        listOf(colors.fieldKhaki.toComposeColor(), colors.fieldKhakiDark.toComposeColor())
                    )
                )
                .border(2.dp, colors.cellBorder.toComposeColor(), RoundedCornerShape(6.dp))
                .padding(4.dp)
        ) {
            val inner = boardSize - 8.dp - 12.dp
            val innerCell = inner / spec.grid.cols
            val cellStep = innerCell + 2.dp
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                for (y in 0 until spec.grid.rows) {
                    Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                        for (x in 0 until spec.grid.cols) {
                            val tile = state.tiles.firstOrNull { it.x == x && it.y == y }
                            val type = tile?.type ?: "empty"
                            val isPlayer = state.px == x && state.py == y
                            val isEnemy = state.ex == x && state.ey == y
                            val moveCell = state.moveCells.firstOrNull { it.x == x && it.y == y }
                            val isMoveHint = state.pendingAction == "move" && moveCell != null && moveCell.cost > 0 && !isPlayer
                            val isAtkHint = state.pendingAction != null && state.pendingAction != "move" &&
                                !isEnemy && max(kotlin.math.abs(x - state.px), kotlin.math.abs(y - state.py)) <= 1 &&
                                max(kotlin.math.abs(x - state.px), kotlin.math.abs(y - state.py)) > 0
                            val base = if ((x + y) % 2 == 0) colors.fieldCell.toComposeColor() else colors.fieldKhakiDark.toComposeColor()
                            Box(
                                modifier = Modifier
                                    .size(innerCell)
                                    .background(base)
                                    .then(if (isMoveHint) Modifier.background(colors.highlightMove.toComposeColor()) else Modifier)
                                    .then(if (isAtkHint) Modifier.background(colors.highlightAttack.toComposeColor()) else Modifier)
                                    .clickable { onCellClick(x, y) },
                                contentAlignment = Alignment.Center
                            ) {
                                if (type != "empty") TerrainIcon(type, Modifier.size(innerCell * 0.8f))
                                if (isPlayer || isEnemy) {
                                    UnitToken(
                                        state = state,
                                        isPlayer = isPlayer,
                                        spec = spec,
                                        context = context,
                                        size = innerCell * 0.92f,
                                        targetable = isEnemy && state.targetable &&
                                            state.pendingAction != null && state.pendingAction != "move"
                                    )
                                }
                            }
                        }
                    }
                }
            }
            // Damage float (angka melayang), dipicu snapshot.lastFloat
            val fl = state.lastFloat
            if (fl != null) {
                key(fl.id) {
                    val anim = remember { Animatable(0f) }
                    LaunchedEffect(fl.id) {
                        anim.animateTo(1f, tween(900, easing = LinearEasing))
                    }
                    val floatColor = when (fl.cls) {
                        "crit" -> Color(0xFFF59E0B)
                        "miss" -> Color(0xFF9CA3AF)
                        "heal" -> colors.hpGreen.toComposeColor()
                        else -> Color.White
                    }
                    Box(
                        modifier = Modifier
                            .offset {
                                IntOffset(
                                    (4.dp.toPx() + fl.x * cellStep.toPx() + innerCell.toPx() / 2 - 30.dp.toPx()).roundToInt(),
                                    (4.dp.toPx() + fl.y * cellStep.toPx() + innerCell.toPx() / 2 - 10.dp.toPx() - 28.dp.toPx() * anim.value).roundToInt()
                                )
                            }
                            .graphicsLayer { alpha = 1f - anim.value },
                        contentAlignment = Alignment.Center
                    ) {
                        BasicText(
                            fl.text,
                            style = TextStyle(color = floatColor, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                        )
                    }
                }
            }
        }

        // ---- Panel kiri: kartu pemain + giliran + kartu aksi ----
        Column(
            modifier = Modifier
                .offset { IntOffset(leftX.roundToPx(), leftY.roundToPx()) }
                .width(leftW)
                .verticalScroll(rememberScrollState())
        ) {
            PlayerCard(spec = spec, state = state, context = context)
            Spacer(Modifier.height(6.dp))
            val tagText = when {
                state.over -> "Selesai"
                state.lock -> "GILIRAN MUSUH"
                else -> "GILIRANMU"
            }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF3A2F1C), RoundedCornerShape(4.dp))
                    .padding(vertical = 4.dp),
                contentAlignment = Alignment.Center
            ) {
                BasicText(tagText, style = TextStyle(color = gold, fontSize = 15.sp, fontWeight = FontWeight.Bold))
            }
            Spacer(Modifier.height(6.dp))
            for (card in spec.actionCards.cards) {
                ActionCard(
                    spec = spec,
                    card = card,
                    state = state,
                    context = context,
                    onClick = {
                        when (card.id) {
                            "move" -> onAction("selectMove", null)
                            "fist", "machete" -> onAction("selectWeapon", card.id)
                            "defend" -> onAction("defend", null)
                            "useItem" -> { showItems = !showItems }
                        }
                    }
                )
                Spacer(Modifier.height(6.dp))
            }
            if (showItems) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(bg, RoundedCornerShape(6.dp))
                        .border(1.dp, border, RoundedCornerShape(6.dp))
                        .padding(6.dp)
                ) {
                    Column {
                        if (state.consumables.isEmpty()) {
                            BasicText(
                                "Tidak ada barang yang bisa dipakai.",
                                style = TextStyle(color = textDim, fontSize = 13.sp)
                            )
                        } else {
                            for (it in state.consumables) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable {
                                            showItems = false
                                            onAction("useItem", it.id)
                                        }
                                        .padding(vertical = 6.dp)
                                ) {
                                    BasicText(
                                        "${it.name} x${it.qty}",
                                        style = TextStyle(color = textPrimary, fontSize = 14.sp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // ---- Panel kanan: kartu musuh ----
        Column(
            modifier = Modifier
                .offset { IntOffset(rightX.roundToPx(), rightY.roundToPx()) }
                .width(rightW)
        ) {
            BasicText(
                "MUSUH",
                style = TextStyle(color = gold, fontSize = 15.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center),
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(4.dp))
            EnemyCard(
                spec = spec,
                state = state,
                context = context,
                onClick = {
                    if (state.pendingAction != null && state.pendingAction != "move" && state.targetable) {
                        onAction("attack", null)
                    }
                }
            )
        }

        // ---- Bar bawah: log + Kabur + Akhiri Putaran ----
        Row(
            modifier = Modifier
                .offset { IntOffset(0, (maxH - barH).roundToPx()) }
                .fillMaxWidth()
                .height(barH)
                .background(Color(0xFF241F13))
                .border(1.dp, border)
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BasicText(
                state.log,
                style = TextStyle(color = textPrimary, fontSize = 13.sp),
                modifier = Modifier.weight(1f),
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(Modifier.width(8.dp))
            val dis = state.over || state.lock
            Box(
                modifier = Modifier
                    .background(Color(0xFF3A2F1C), RoundedCornerShape(6.dp))
                    .border(1.dp, colors.panelBorderGold.toComposeColor(), RoundedCornerShape(6.dp))
                    .clickable(enabled = !dis) { onAction("flee", null) }
                    .padding(horizontal = 14.dp, vertical = 8.dp),
                contentAlignment = Alignment.Center
            ) {
                BasicText("Kabur", style = TextStyle(color = if (dis) textDim else textPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold))
            }
            Spacer(Modifier.width(8.dp))
            Box(
                modifier = Modifier
                    .background(colors.buttonGreen.toComposeColor(), RoundedCornerShape(6.dp))
                    .border(1.dp, colors.panelBorderGold.toComposeColor(), RoundedCornerShape(6.dp))
                    .clickable(enabled = !dis) { onAction("endTurn", null) }
                    .padding(horizontal = 14.dp, vertical = 8.dp),
                contentAlignment = Alignment.Center
            ) {
                BasicText("Akhiri Putaran", style = TextStyle(color = if (dis) textDim else textPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold))
            }
        }

        // ---- Banner menang/kalah/kabur ----
        if (state.over) {
            val bannerText = when (state.result) {
                "win" -> "Menang!"
                "lose" -> "Kalah..."
                "flee" -> "Berhasil Kabur"
                else -> "Selesai"
            }
            val bannerColor = when (state.result) {
                "win" -> gold
                "lose" -> colors.dangerRed.toComposeColor()
                else -> colors.hpGreen.toComposeColor()
            }
            Box(
                modifier = Modifier.fillMaxSize().background(Color(0xCC14100A)),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    BasicText(
                        bannerText,
                        style = TextStyle(color = bannerColor, fontSize = 34.sp, fontWeight = FontWeight.Bold)
                    )
                    Spacer(Modifier.height(12.dp))
                    Box(
                        modifier = Modifier
                            .background(Color(0xFF3A2F1C), RoundedCornerShape(6.dp))
                            .border(1.dp, colors.panelBorderGold.toComposeColor(), RoundedCornerShape(6.dp))
                            .clickable { onAction("back", null) }
                            .padding(horizontal = 18.dp, vertical = 10.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        BasicText("Kembali ke Lokasi", style = TextStyle(color = textPrimary, fontSize = 16.sp, fontWeight = FontWeight.Bold))
                    }
                }
            }
        }
    }
}

@Composable
fun PlayerCard(spec: BattleUiSpec, state: CombatSnapshot, context: Context) {
    val colors = spec.theme.colors
    val gold = colors.gold.toComposeColor()
    val textPrimary = colors.textPrimary.toComposeColor()
    val avatar = rememberAssetBitmap(context, "www/images/character/paperdoll.webp")
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(colors.panelDark.toComposeColor(), RoundedCornerShape(6.dp))
            .border(1.dp, colors.panelBorder.toComposeColor(), RoundedCornerShape(6.dp))
            .padding(8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(52.dp)
                .clip(CircleShape)
                .border(2.dp, gold, CircleShape)
                .background(Color(0xFF241A10)),
            contentAlignment = Alignment.Center
        ) {
            if (avatar != null) {
                Image(avatar, contentDescription = "Penyintas", modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            } else {
                BasicText("P", style = TextStyle(color = gold, fontSize = 22.sp, fontWeight = FontWeight.Bold))
            }
        }
        Spacer(Modifier.width(8.dp))
        Column(Modifier.weight(1f)) {
            BasicText(state.playerName, style = TextStyle(color = gold, fontSize = 17.sp, fontWeight = FontWeight.Bold))
            Spacer(Modifier.height(4.dp))
            BarRow(label = "HP", value = "${max(0, state.hp)}/${state.maxHp}", pct = state.hp.toFloat() / state.maxHp, fill = colors.hpGreen.toComposeColor())
            Spacer(Modifier.height(3.dp))
            BarRow(label = "DEF", value = "${state.def}", pct = 0f, fill = colors.defBlue.toComposeColor())
            Spacer(Modifier.height(5.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                for (i in 0 until state.maxAp) {
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .clip(CircleShape)
                            .background(if (i < state.ap) colors.apGold.toComposeColor() else Color.Transparent)
                            .border(1.dp, colors.apGold.toComposeColor(), CircleShape)
                    )
                }
            }
        }
    }
}

@Composable
fun BarRow(label: String, value: String, pct: Float, fill: Color) {
    val textDim = Color(0xFFB3A082)
    Row(verticalAlignment = Alignment.CenterVertically) {
        BasicText(label, style = TextStyle(color = textDim, fontSize = 11.sp, fontWeight = FontWeight.Bold), modifier = Modifier.width(26.dp))
        Box(
            modifier = Modifier
                .weight(1f)
                .height(8.dp)
                .background(Color(0xFF3A2F1C), RoundedCornerShape(4.dp))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(max(0f, min(1f, pct)))
                    .height(8.dp)
                    .background(fill, RoundedCornerShape(4.dp))
            )
        }
        Spacer(Modifier.width(4.dp))
        BasicText(value, style = TextStyle(color = Color(0xFFF2E6CD), fontSize = 11.sp))
    }
}

@Composable
fun ActionCard(spec: BattleUiSpec, card: ActionCardSpec, state: CombatSnapshot, context: Context, onClick: () -> Unit) {
    val colors = spec.theme.colors
    val dis = state.over || state.lock ||
        (card.id == "move" && state.ap < 1) ||
        (card.id == "fist" && state.ap < card.apCost) ||
        (card.id == "machete" && (!state.hasMachete || state.ap < card.apCost))
    val active = state.pendingAction == card.id
    val stats = when (card.id) {
        "move" -> "1 AP/petak"
        "fist", "machete" -> {
            val d = card.damage
            if (d == null) ""
            else if (state.enemyDist <= card.range) "${d.min}–${d.max} • ${state.hitChance}% kena"
            else "${d.min}–${d.max} • di luar jangkauan"
        }
        "defend" -> "damage setengah"
        "useItem" -> "consumable"
        else -> ""
    }
    val bgBrush = Brush.verticalGradient(listOf(Color(0xFFD9C9A2), Color(0xFFC2AB7D)))
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(bgBrush, RoundedCornerShape(6.dp))
            .border(
                if (active) 2.dp else 1.dp,
                if (active) colors.cardSelectedBorder.toComposeColor() else colors.panelBorderGold.toComposeColor(),
                RoundedCornerShape(6.dp)
            )
            .clickable(enabled = !dis) { onClick() }
            .padding(7.dp)
            .graphicsLayer { alpha = if (dis) 0.45f else 1f }
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            CardIcon(card = card, context = context)
            Spacer(Modifier.width(8.dp))
            Column(Modifier.weight(1f)) {
                BasicText(card.title, style = TextStyle(color = Color(0xFF3A2F1C), fontSize = 16.sp, fontWeight = FontWeight.Bold))
                BasicText(stats, style = TextStyle(color = Color(0xFF3A2F1C), fontSize = 13.sp))
                if (card.id == "machete" && !state.hasMachete) {
                    BasicText("Butuh parang di Tas", style = TextStyle(color = Color(0xFF8A2F1C), fontSize = 12.sp))
                }
            }
        }
        Box(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .background(Color(0xFF3A2F1C), RoundedCornerShape(4.dp))
                .padding(horizontal = 5.dp, vertical = 2.dp)
        ) {
            BasicText("${card.apCost} AP", style = TextStyle(color = Color(0xFFE8C26A), fontSize = 11.sp, fontWeight = FontWeight.Bold))
        }
    }
}

@Composable
fun CardIcon(card: ActionCardSpec, context: Context) {
    val boxBg = Brush.verticalGradient(listOf(Color(0xFFEFE3C2), Color(0xFFD6C096)))
    Box(
        modifier = Modifier
            .size(36.dp)
            .background(boxBg, RoundedCornerShape(5.dp))
            .border(1.dp, Color(0xFF8A7442), RoundedCornerShape(5.dp)),
        contentAlignment = Alignment.Center
    ) {
        when {
            card.icon.startsWith("images/") -> {
                val bmp = rememberAssetBitmap(context, "www/${card.icon}")
                if (bmp != null) {
                    Image(bmp, contentDescription = card.title, modifier = Modifier.fillMaxSize().padding(3.dp), contentScale = ContentScale.Fit)
                } else {
                    BasicText(card.title.firstOrNull()?.toString() ?: "?", style = TextStyle(color = Color(0xFF4A3A1E), fontSize = 18.sp, fontWeight = FontWeight.Bold))
                }
            }
            card.icon == "runner" -> BasicText("→", style = TextStyle(color = Color(0xFF4A3A1E), fontSize = 22.sp, fontWeight = FontWeight.Bold))
            card.icon == "shield" -> Canvas(Modifier.size(22.dp)) {
                drawPath(
                    Path().apply {
                        moveTo(size.width * 0.5f, 0f)
                        lineTo(size.width, size.height * 0.25f)
                        lineTo(size.width, size.height * 0.55f)
                        cubicTo(size.width, size.height * 0.85f, size.width * 0.7f, size.height * 0.95f, size.width * 0.5f, size.height)
                        cubicTo(size.width * 0.3f, size.height * 0.95f, 0f, size.height * 0.85f, 0f, size.height * 0.55f)
                        lineTo(0f, size.height * 0.25f)
                        close()
                    },
                    Color(0xFF4A3A1E)
                )
            }
            card.icon == "potion" -> BasicText("+", style = TextStyle(color = Color(0xFF4A3A1E), fontSize = 22.sp, fontWeight = FontWeight.Bold))
            else -> BasicText(card.icon, style = TextStyle(color = Color(0xFF4A3A1E), fontSize = 18.sp, fontWeight = FontWeight.Bold))
        }
    }
}

@Composable
fun EnemyCard(spec: BattleUiSpec, state: CombatSnapshot, context: Context, onClick: () -> Unit) {
    val colors = spec.theme.colors
    val gold = colors.gold.toComposeColor()
    val textPrimary = colors.textPrimary.toComposeColor()
    val e = state.enemy
    val pct = if (e.maxHp > 0) e.hp.toFloat() / e.maxHp else 0f
    val bmp = rememberAssetBitmap(context, e.img?.let { "www/$it" })
    val targetable = state.pendingAction != null && state.pendingAction != "move" && state.targetable && !state.over && !state.lock
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(colors.panelDark.toComposeColor(), RoundedCornerShape(6.dp))
            .border(
                if (targetable) 2.dp else 1.dp,
                if (targetable) colors.highlightTarget.toComposeColor() else colors.panelBorder.toComposeColor(),
                RoundedCornerShape(6.dp)
            )
            .clickable { onClick() }
            .padding(8.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(CircleShape)
                    .border(2.dp, Color(0xFF1E3A5F), CircleShape)
                    .background(Color(0xFF241A10)),
                contentAlignment = Alignment.Center
            ) {
                if (bmp != null) {
                    Image(bmp, contentDescription = e.name, modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                } else {
                    BasicText(e.letter, style = TextStyle(color = gold, fontSize = 20.sp, fontWeight = FontWeight.Bold))
                }
            }
            Spacer(Modifier.width(8.dp))
            Column(Modifier.weight(1f)) {
                BasicText(e.name, style = TextStyle(color = gold, fontSize = 15.sp, fontWeight = FontWeight.Bold))
                Spacer(Modifier.height(3.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(8.dp)
                        .background(Color(0xFF3A2F1C), RoundedCornerShape(4.dp))
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(max(0f, min(1f, pct)))
                            .height(8.dp)
                            .background(Color(0xFF22C55E), RoundedCornerShape(4.dp))
                    )
                }
                BasicText(
                    "${max(0, e.hp)}/${e.maxHp}  •  DEF 0  •  Serangan ${e.dmgMin}-${e.dmgMax}",
                    style = TextStyle(color = textPrimary, fontSize = 12.sp)
                )
            }
        }
    }
}

@Composable
fun UnitToken(state: CombatSnapshot, isPlayer: Boolean, spec: BattleUiSpec, context: Context, size: androidx.compose.ui.unit.Dp, targetable: Boolean) {
    val colors = spec.theme.colors
    val ring = when {
        targetable -> colors.highlightTarget.toComposeColor()
        isPlayer -> colors.gold.toComposeColor()
        else -> Color(0xFF1E3A5F)
    }
    val pct = if (isPlayer) state.hp.toFloat() / state.maxHp else state.enemy.hp.toFloat() / state.enemy.maxHp
    val bmp = if (isPlayer) {
        rememberAssetBitmap(context, "www/images/character/paperdoll.webp")
    } else {
        rememberAssetBitmap(context, state.enemy.img?.let { "www/$it" })
    }
    Box(
        modifier = Modifier
            .size(size)
            .clip(CircleShape)
            .border(2.dp, ring, CircleShape)
            .background(Color(0xFF241A10)),
        contentAlignment = Alignment.Center
    ) {
        if (bmp != null) {
            Image(bmp, contentDescription = null, modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        } else {
            val letter = if (isPlayer) "P" else state.enemy.letter
            BasicText(letter, style = TextStyle(color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold))
        }
        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .height(4.dp)
                .background(Color(0xFF3A2F1C))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(max(0f, min(1f, pct)))
                    .height(4.dp)
                    .background(Color(0xFF22C55E))
            )
        }
    }
}

@Composable
fun TerrainIcon(type: String, modifier: Modifier) {
    Canvas(modifier) {
        val w = size.width
        val h = size.height
        when (type) {
            "rock" -> drawPath(
                Path().apply {
                    moveTo(0.12f * w, 0.8f * h)
                    lineTo(0.3f * w, 0.25f * h)
                    lineTo(0.6f * w, 0.15f * h)
                    lineTo(0.88f * w, 0.5f * h)
                    lineTo(0.8f * w, 0.82f * h)
                    close()
                },
                Color(0xFF6E6252)
            )
            "tree" -> {
                drawPath(
                    Path().apply {
                        moveTo(0.5f * w, 0.05f * h)
                        lineTo(0.85f * w, 0.65f * h)
                        lineTo(0.6f * w, 0.65f * h)
                        lineTo(0.8f * w, 0.85f * h)
                        lineTo(0.2f * w, 0.85f * h)
                        lineTo(0.4f * w, 0.65f * h)
                        lineTo(0.15f * w, 0.65f * h)
                        close()
                    },
                    Color(0xFF3F5A26)
                )
                drawRect(Color(0xFF5C4A28), Offset(0.45f * w, 0.82f * h), Size(0.1f * w, 0.18f * h))
            }
            "stump" -> {
                drawRect(Color(0xFF7A5F38), Offset(0.2f * w, 0.35f * h), Size(0.6f * w, 0.55f * h))
                drawOval(Color(0xFFA8895C), Offset(0.2f * w, 0.28f * h), Size(0.6f * w, 0.2f * h))
            }
            "bush" -> {
                drawCircle(Color(0xFF4A6B2F), 0.22f * w, Offset(0.32f * w, 0.6f * h))
                drawCircle(Color(0xFF557A33), 0.25f * w, Offset(0.62f * w, 0.5f * h))
                drawCircle(Color(0xFF3F5A26), 0.2f * w, Offset(0.5f * w, 0.72f * h))
            }
            "log" -> drawRoundRect(
                Color(0xFF7A5F38),
                Offset(0.05f * w, 0.4f * h),
                Size(0.9f * w, 0.22f * h),
                CornerRadius(0.1f * w)
            )
            "hut" -> {
                drawPath(
                    Path().apply {
                        moveTo(0.5f * w, 0.1f * h)
                        lineTo(0.9f * w, 0.6f * h)
                        lineTo(0.1f * w, 0.6f * h)
                        close()
                    },
                    Color(0xFF6B4A2A)
                )
                drawRect(Color(0xFF5C4A28), Offset(0.3f * w, 0.55f * h), Size(0.4f * w, 0.35f * h))
            }
            "mound" -> drawArc(
                Color(0xFF8A6B45), 180f, 180f, true,
                Offset(0.15f * w, 0.35f * h), Size(0.7f * w, 0.6f * h)
            )
            "snake" -> drawPath(
                Path().apply {
                    moveTo(0.2f * w, 0.3f * h)
                    cubicTo(0.5f * w, 0.1f * h, 0.5f * w, 0.6f * h, 0.8f * w, 0.4f * h)
                    cubicTo(0.9f * w, 0.35f * h, 0.9f * w, 0.7f * h, 0.7f * w, 0.75f * h)
                },
                Color(0xFFC98A2E),
                style = Stroke(width = 0.08f * w)
            )
            "exit" -> {
                drawRect(Color(0xFF3A2F1C), Offset(0.3f * w, 0.15f * h), Size(0.4f * w, 0.7f * h))
                drawLine(
                    Color.White,
                    Offset(0.38f * w, 0.5f * h),
                    Offset(0.62f * w, 0.5f * h),
                    strokeWidth = 0.06f * w
                )
                drawLine(
                    Color.White,
                    Offset(0.62f * w, 0.5f * h),
                    Offset(0.52f * w, 0.4f * h),
                    strokeWidth = 0.06f * w
                )
                drawLine(
                    Color.White,
                    Offset(0.62f * w, 0.5f * h),
                    Offset(0.52f * w, 0.6f * h),
                    strokeWidth = 0.06f * w
                )
            }
        }
    }
}

/** Muat bitmap dari assets (paperdoll, ikon item, gambar musuh). null kalau gagal. */
@Composable
fun rememberAssetBitmap(context: Context, path: String?): androidx.compose.ui.graphics.ImageBitmap? {
    return remember(path) {
        try {
            if (path == null) null
            else BitmapFactory.decodeStream(context.assets.open(path))?.asImageBitmap()
        } catch (e: Exception) {
            null
        }
    }
}
