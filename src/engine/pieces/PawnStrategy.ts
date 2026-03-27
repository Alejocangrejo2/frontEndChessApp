// ============================================
// PawnStrategy.ts — Movimientos del peón
// ============================================
// PATRÓN STRATEGY: Implementa los movimientos del peón:
// - Avance simple (1 casilla)
// - Avance doble (2 casillas desde posición inicial)
// - Captura diagonal
// - En passant

import { MoveStrategy } from './MoveStrategy';
import { BoardMatrix, Position, positionKey } from '../types';
import { getPieceAt, isInBounds } from '../Board';

export class PawnStrategy implements MoveStrategy {
  getValidMoves(
    board: BoardMatrix,
    position: Position,
    lastMove?: { from: Position; to: Position } | null
  ): Set<string> {
    const moves = new Set<string>();
    const piece = getPieceAt(board, position);
    if (!piece) return moves;

    // Dirección: blancas suben (-1), negras bajan (+1)
    const direction = piece.color === 'white' ? -1 : 1;
    const startRow = piece.color === 'white' ? 6 : 1;

    // === Avance simple (1 casilla) ===
    const oneStep: Position = { row: position.row + direction, col: position.col };
    if (isInBounds(oneStep) && !getPieceAt(board, oneStep)) {
      moves.add(positionKey(oneStep));

      // === Avance doble (2 casillas desde posición inicial) ===
      if (position.row === startRow) {
        const twoStep: Position = { row: position.row + 2 * direction, col: position.col };
        if (isInBounds(twoStep) && !getPieceAt(board, twoStep)) {
          moves.add(positionKey(twoStep));
        }
      }
    }

    // === Capturas diagonales ===
    for (const colOffset of [-1, 1]) {
      const capturePos: Position = {
        row: position.row + direction,
        col: position.col + colOffset,
      };
      if (isInBounds(capturePos)) {
        const targetPiece = getPieceAt(board, capturePos);
        if (targetPiece && targetPiece.color !== piece.color) {
          moves.add(positionKey(capturePos));
        }

        // === En passant ===
        if (lastMove) {
          const lastMovedPiece = getPieceAt(board, lastMove.to);
          if (
            lastMovedPiece &&
            lastMovedPiece.type === 'pawn' &&
            lastMovedPiece.color !== piece.color &&
            Math.abs(lastMove.from.row - lastMove.to.row) === 2 &&
            lastMove.to.row === position.row &&
            lastMove.to.col === position.col + colOffset
          ) {
            moves.add(positionKey(capturePos));
          }
        }
      }
    }

    return moves;
  }
}
