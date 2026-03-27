// ============================================
// KingStrategy.ts — Movimientos del rey
// ============================================
// PATRÓN STRATEGY: El rey se mueve una casilla en
// cualquier dirección. Incluye lógica de enroque.

import { MoveStrategy } from './MoveStrategy';
import { BoardMatrix, Position, positionKey } from '../types';
import { getPieceAt, isInBounds } from '../Board';

export class KingStrategy implements MoveStrategy {
  getValidMoves(board: BoardMatrix, position: Position): Set<string> {
    const moves = new Set<string>();
    const piece = getPieceAt(board, position);
    if (!piece) return moves;

    // Las 8 direcciones adyacentes
    const directions: Position[] = [
      { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
      { row: 0, col: -1 },                        { row: 0, col: 1 },
      { row: 1, col: -1 },  { row: 1, col: 0 },  { row: 1, col: 1 },
    ];

    for (const dir of directions) {
      const target: Position = {
        row: position.row + dir.row,
        col: position.col + dir.col,
      };

      if (isInBounds(target)) {
        const targetPiece = getPieceAt(board, target);
        if (!targetPiece || targetPiece.color !== piece.color) {
          moves.add(positionKey(target));
        }
      }
    }

    // === Enroque ===
    // El rey no se debe haber movido y no puede estar en jaque
    // (la verificación de jaque la hace MoveValidator)
    if (!piece.hasMoved) {
      // Enroque corto (kingside) — casillas f y g deben estar vacías
      const kingsideRook = getPieceAt(board, { row: position.row, col: 7 });
      if (
        kingsideRook &&
        kingsideRook.type === 'rook' &&
        !kingsideRook.hasMoved &&
        !getPieceAt(board, { row: position.row, col: 5 }) &&
        !getPieceAt(board, { row: position.row, col: 6 })
      ) {
        moves.add(positionKey({ row: position.row, col: 6 }));
      }

      // Enroque largo (queenside) — casillas b, c, d deben estar vacías
      const queensideRook = getPieceAt(board, { row: position.row, col: 0 });
      if (
        queensideRook &&
        queensideRook.type === 'rook' &&
        !queensideRook.hasMoved &&
        !getPieceAt(board, { row: position.row, col: 1 }) &&
        !getPieceAt(board, { row: position.row, col: 2 }) &&
        !getPieceAt(board, { row: position.row, col: 3 })
      ) {
        moves.add(positionKey({ row: position.row, col: 2 }));
      }
    }

    return moves;
  }
}
