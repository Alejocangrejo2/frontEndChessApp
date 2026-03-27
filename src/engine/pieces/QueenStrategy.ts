// ============================================
// QueenStrategy.ts — Movimientos de la reina
// ============================================
// PATRÓN STRATEGY: La reina combina los movimientos
// de la torre (rectas) y el alfil (diagonales).
// Reutiliza las estrategias existentes (composición).

import { MoveStrategy } from './MoveStrategy';
import { BoardMatrix, Position } from '../types';
import { RookStrategy } from './RookStrategy';
import { BishopStrategy } from './BishopStrategy';

export class QueenStrategy implements MoveStrategy {
  /** Composición: la reina usa las estrategias de torre y alfil */
  private rookStrategy = new RookStrategy();
  private bishopStrategy = new BishopStrategy();

  getValidMoves(board: BoardMatrix, position: Position): Set<string> {
    // Unir movimientos de torre y alfil
    const rookMoves = this.rookStrategy.getValidMoves(board, position);
    const bishopMoves = this.bishopStrategy.getValidMoves(board, position);

    // ESTRUCTURA DE DATOS: Unión de Sets
    const allMoves = new Set<string>(rookMoves);
    for (const move of bishopMoves) {
      allMoves.add(move);
    }

    return allMoves;
  }
}
