// ============================================
// KnightStrategy.ts — Movimientos del caballo
// ============================================
// PATRÓN STRATEGY: El caballo se mueve en forma de "L"
// y es la única pieza que puede saltar sobre otras.

import { MoveStrategy } from './MoveStrategy';
import { BoardMatrix, Position, positionKey } from '../types';
import { getPieceAt, isInBounds } from '../Board';

export class KnightStrategy implements MoveStrategy {
  getValidMoves(board: BoardMatrix, position: Position): Set<string> {
    const moves = new Set<string>();
    const piece = getPieceAt(board, position);
    if (!piece) return moves;

    // Las 8 posibles posiciones del caballo (forma de L)
    const offsets: Position[] = [
      { row: -2, col: -1 }, { row: -2, col: 1 },
      { row: -1, col: -2 }, { row: -1, col: 2 },
      { row: 1, col: -2 },  { row: 1, col: 2 },
      { row: 2, col: -1 },  { row: 2, col: 1 },
    ];

    for (const offset of offsets) {
      const target: Position = {
        row: position.row + offset.row,
        col: position.col + offset.col,
      };

      if (isInBounds(target)) {
        const targetPiece = getPieceAt(board, target);
        // Puede moverse si la casilla está vacía o tiene pieza enemiga
        if (!targetPiece || targetPiece.color !== piece.color) {
          moves.add(positionKey(target));
        }
      }
    }

    return moves;
  }
}
