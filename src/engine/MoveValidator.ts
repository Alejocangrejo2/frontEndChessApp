// ============================================
// MoveValidator.ts — Validación de movimientos legales
// ============================================
// ESTRUCTURA DE DATOS: Set<string> para movimientos legales (O(1) lookup)
// Diferencia entre movimientos pseudo-legales y legales:
// - Pseudo-legales: los que la pieza puede hacer según sus reglas
// - Legales: los pseudo-legales que NO dejan al rey propio en jaque

import { BoardMatrix, PieceColor, Position, positionKey, Move, positionToAlgebraic } from './types';
import { applyMove, findKing, getPieceAt, getPiecesOfColor } from './Board';
import { getStrategy, getPieceNotation } from './PieceFactory';

/**
 * Verifica si un rey de determinado color está en jaque.
 * Revisa si alguna pieza enemiga puede atacar la posición del rey.
 * 
 * @param board - Estado actual del tablero
 * @param color - Color del rey a verificar
 * @returns true si el rey está en jaque
 */
export function isInCheck(board: BoardMatrix, color: PieceColor): boolean {
  const kingPos = findKing(board, color);
  if (!kingPos) return false;

  const enemyColor: PieceColor = color === 'white' ? 'black' : 'white';
  const enemyPieces = getPiecesOfColor(board, enemyColor);

  // Verificar si alguna pieza enemiga puede atacar al rey
  for (const { piece, position } of enemyPieces) {
    const strategy = getStrategy(piece.type);
    const pseudoMoves = strategy.getValidMoves(board, position);
    if (pseudoMoves.has(positionKey(kingPos))) {
      return true;
    }
  }

  return false;
}

/**
 * Obtiene todos los movimientos LEGALES para una pieza en una posición.
 * ESTRUCTURA DE DATOS: Retorna un Set<string> (conjunto) de posiciones válidas.
 * 
 * Filtra los movimientos pseudo-legales eliminando aquellos que
 * dejarían al rey propio en jaque.
 * 
 * También valida las reglas del enroque:
 * - El rey no puede enrocar si está en jaque
 * - El rey no puede pasar por casillas atacadas
 * 
 * @param board - Estado actual del tablero
 * @param position - Posición de la pieza
 * @param lastMove - Último movimiento (para en passant)
 * @returns Set de posiciones legales como "row,col"
 */
export function getLegalMoves(
  board: BoardMatrix,
  position: Position,
  lastMove?: { from: Position; to: Position } | null
): Set<string> {
  const piece = getPieceAt(board, position);
  if (!piece) return new Set<string>();

  const strategy = getStrategy(piece.type);
  const pseudoMoves = strategy.getValidMoves(board, position, lastMove);
  const legalMoves = new Set<string>();

  for (const moveKey of pseudoMoves) {
    const [rowStr, colStr] = moveKey.split(',');
    const targetPos: Position = { row: parseInt(rowStr!), col: parseInt(colStr!) };

    // Simular el movimiento y verificar si deja al rey en jaque
    const simulatedBoard = applyMove(board, position, targetPos);

    if (!isInCheck(simulatedBoard, piece.color)) {
      // === Validación extra de enroque ===
      if (piece.type === 'king' && Math.abs(targetPos.col - position.col) === 2) {
        // El rey no puede enrocar si está en jaque
        if (isInCheck(board, piece.color)) continue;

        // El rey no puede pasar por casillas atacadas
        const direction = targetPos.col > position.col ? 1 : -1;
        const throughPos: Position = { row: position.row, col: position.col + direction };
        const throughBoard = applyMove(board, position, throughPos);
        if (isInCheck(throughBoard, piece.color)) continue;
      }

      legalMoves.add(moveKey);
    }
  }

  return legalMoves;
}

/**
 * Verifica si un jugador tiene algún movimiento legal disponible.
 * Se usa para detectar jaque mate y ahogado (stalemate).
 */
export function hasAnyLegalMoves(
  board: BoardMatrix,
  color: PieceColor,
  lastMove?: { from: Position; to: Position } | null
): boolean {
  const pieces = getPiecesOfColor(board, color);

  for (const { position } of pieces) {
    const moves = getLegalMoves(board, position, lastMove);
    if (moves.size > 0) return true;
  }

  return false;
}

/**
 * Genera la notación algebraica de un movimiento.
 * Ejemplo: "e4", "Nf3", "Bxe5", "O-O" (enroque corto)
 */
export function generateNotation(
  board: BoardMatrix,
  from: Position,
  to: Position
): string {
  const piece = getPieceAt(board, from);
  if (!piece) return '???';

  const targetPiece = getPieceAt(board, to);
  const isCapture = targetPiece !== null;

  // Enroque
  if (piece.type === 'king' && Math.abs(to.col - from.col) === 2) {
    return to.col === 6 ? 'O-O' : 'O-O-O';
  }

  let notation = getPieceNotation(piece.type);

  // Para peones que capturan, incluir columna de origen
  if (piece.type === 'pawn' && isCapture) {
    notation += String.fromCharCode(97 + from.col);
  }

  if (isCapture) {
    notation += 'x';
  }

  notation += positionToAlgebraic(to);

  // Verificar si el movimiento produce jaque
  const newBoard = applyMove(board, from, to);
  const enemyColor: PieceColor = piece.color === 'white' ? 'black' : 'white';

  if (isInCheck(newBoard, enemyColor)) {
    if (!hasAnyLegalMoves(newBoard, enemyColor)) {
      notation += '#'; // Jaque mate
    } else {
      notation += '+'; // Jaque
    }
  }

  return notation;
}

/**
 * Obtiene TODOS los movimientos legales de un color dado.
 * Se usa para la IA (explorar todos los movimientos posibles).
 */
export function getAllLegalMoves(
  board: BoardMatrix,
  color: PieceColor,
  lastMove?: { from: Position; to: Position } | null
): Move[] {
  const pieces = getPiecesOfColor(board, color);
  const allMoves: Move[] = [];

  for (const { piece, position } of pieces) {
    const legalMoves = getLegalMoves(board, position, lastMove);

    for (const moveKey of legalMoves) {
      const [rowStr, colStr] = moveKey.split(',');
      const targetPos: Position = { row: parseInt(rowStr!), col: parseInt(colStr!) };
      const capturedPiece = getPieceAt(board, targetPos);
      const notation = generateNotation(board, position, targetPos);

      allMoves.push({
        from: position,
        to: targetPos,
        piece,
        capturedPiece,
        notation,
        moveNumber: 0, // Se asigna al ejecutar
      });
    }
  }

  return allMoves;
}
