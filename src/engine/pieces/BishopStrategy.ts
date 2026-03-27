// ============================================
// BishopStrategy.ts — Movimientos del alfil
// ============================================
// PATRÓN STRATEGY: El alfil se mueve en diagonales
// hasta encontrar una pieza o el borde del tablero.

import { MoveStrategy } from './MoveStrategy';
import { BoardMatrix, Position, positionKey } from '../types';
import { getPieceAt, isInBounds } from '../Board';

export class BishopStrategy implements MoveStrategy {
  getValidMoves(board: BoardMatrix, position: Position): Set<string> {
    const moves = new Set<string>();
    const piece = getPieceAt(board, position);
    if (!piece) return moves;

    // Direcciones diagonales
    const directions: Position[] = [
      { row: -1, col: -1 },  // arriba-izquierda
      { row: -1, col: 1 },   // arriba-derecha
      { row: 1, col: -1 },   // abajo-izquierda
      { row: 1, col: 1 },    // abajo-derecha
    ];

    for (const dir of directions) {
      let current: Position = {
        row: position.row + dir.row,
        col: position.col + dir.col,
      };

      while (isInBounds(current)) {
        const targetPiece = getPieceAt(board, current);

        if (!targetPiece) {
          moves.add(positionKey(current));
        } else if (targetPiece.color !== piece.color) {
          moves.add(positionKey(current));
          break;
        } else {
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
