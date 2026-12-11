package com.zonapenyintas

import kotlinx.serialization.Serializable

/** Snapshot state combat yang dikirim JS (window.ZPCombat.snapshot) ke Kotlin. */
@Serializable
data class CellPos(val x: Int, val y: Int)

@Serializable
data class MoveCell(val x: Int, val y: Int, val cost: Int)

@Serializable
data class EnemyState(
    val name: String,
    val letter: String = "M",
    val img: String? = null,
    val hp: Int,
    val maxHp: Int,
    val dmgMin: Int,
    val dmgMax: Int,
    val xp: Int
)

@Serializable
data class TileState(val x: Int, val y: Int, val type: String)

@Serializable
data class ConsumableState(val id: String, val name: String, val qty: Int)

@Serializable
data class FloatState(val x: Int, val y: Int, val text: String, val cls: String = "", val id: Int)

@Serializable
data class CombatSnapshot(
    val playerName: String,
    val hp: Int,
    val maxHp: Int,
    val def: Int,
    val ap: Int,
    val maxAp: Int,
    val weapon: String,
    val pendingAction: String? = null,
    val over: Boolean,
    val result: String? = null,
    val lock: Boolean,
    val log: String,
    val px: Int,
    val py: Int,
    val ex: Int,
    val ey: Int,
    val enemy: EnemyState,
    val tiles: List<TileState>,
    val moveCells: List<MoveCell> = emptyList(),
    val attackCells: List<CellPos> = emptyList(),
    val targetable: Boolean = false,
    val enemyDist: Int,
    val hitChance: Int,
    val hasMachete: Boolean,
    val consumables: List<ConsumableState> = emptyList(),
    val lastFloat: FloatState? = null
)
