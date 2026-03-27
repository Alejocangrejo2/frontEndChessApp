// ============================================
// MoveStrategy.ts — Interfaz Strategy para movimientos
// ============================================
// PATRÓN DE DISEÑO: Strategy
// Define una interfaz común para la validación de movimientos
// de cada tipo de pieza. Cada pieza implementa su propia
// estrategia de movimiento.

import { BoardMatrix, Position } from '../types';

/**
 * PATRÓN STRATEGY: Interfaz que define cómo cada pieza
 * calcula sus movimientos válidos (pseudo-legales).
 * Las piezas concretas implementan esta interfaz.
 */
export interface MoveStrategy {
  /**
   * Retorna todas las posiciones a las que se puede mover la pieza.
   * ESTRUCTURA DE DATOS: Retorna un Set<string> para búsqueda O(1).
   * Las posiciones se representan como "row,col".
   * 
   * NOTA: Estos son movimientos pseudo-legales. No verifican
   * si dejan al rey propio en jaque (eso lo hace MoveValidator).
   * 
   * @param board - Estado actual del tablero (matriz 8×8)
   * @param position - Posición actual de la pieza
   * @param lastMove - Último movimiento (necesario para en passant)
   */
  getValidMoves(
    board: BoardMatrix,
    position: Position,
    lastMove?: { from: Position; to: Position } | null
  ): Set<string>;
}
