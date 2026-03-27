// ============================================
// RookStrategy.ts — Movimientos de la torre
// ============================================
// PATRÓN STRATEGY: La torre se mueve en líneas rectas
// (horizontal y vertical) hasta encontrar una pieza o borde.

import { MoveStrategy } from './MoveStrategy';
import { BoardMatrix, Position, positionKey } from '../types';
import { getPieceAt, isInBounds } from '../Board';

export class RookStrategy implements MoveStrategy {
  getValidMoves(board: BoardMatrix, position: Position): Set<string> {
    const moves = new Set<string>();
    const piece = getPieceAt(board, position);
    if (!piece) return moves;

    // Direcciones: arriba, abajo, izquierda, derecha
    const directions: Position[] = [
      { row: -1, col: 0 },  // arriba
      { row: 1, col: 0 },   // abajo
      { row: 0, col: -1 },  // izquierda
      { row: 0, col: 1 },   // derecha
    ];

    for (const dir of directions) {
      let current: Position = {
        row: position.row + dir.row,
        col: position.col + dir.col,
      };

      while (isInBounds(current)) {
        const targetPiece = getPieceAt(board, current);

        if (!targetPiece) {
          // Casilla vacía — puede moverse aquí
          moves.add(positionKey(current));
        } else if (targetPiece.color !== piece.color) {
          // Pieza enemiga — puede capturar, pero no seguir
          moves.add(positionKey(current));
          break;
        } else {
          // Pieza propia — bloqueada
          break;
        }

        current = {
          row: current.row + dir.row,
          col: current.col + dir.col,
        };
      }
    }

    return moves;
  }
}
