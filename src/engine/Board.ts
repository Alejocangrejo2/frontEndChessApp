// ============================================
// Board.ts — Representación del tablero de ajedrez
// ============================================
// ESTRUCTURA DE DATOS: Matriz 8×8 (Array bidimensional)
// Cada celda contiene una Pieza o null.
// PATRÓN: Inmutabilidad — cada operación retorna un nuevo tablero.

import { BoardMatrix, Piece, PieceColor, PieceType, Position } from './types';

/**
 * Crea el tablero inicial con todas las piezas en su posición estándar.
 * ESTRUCTURA DE DATOS: Inicialización de la matriz 8×8.
 */
export function createInitialBoard(): BoardMatrix {
  const board: BoardMatrix = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );

  // Orden de piezas en la fila trasera
  const backRow: PieceType[] = [
    'rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook',
  ];

  // Colocar piezas negras (filas 0 y 1)
  for (let col = 0; col < 8; col++) {
    board[0]![col] = { type: backRow[col]!, color: 'black', hasMoved: false };
    board[1]![col] = { type: 'pawn', color: 'black', hasMoved: false };
  }

  // Colocar piezas blancas (filas 6 y 7)
  for (let col = 0; col < 8; col++) {
    board[7]![col] = { type: backRow[col]!, color: 'white', hasMoved: false };
    board[6]![col] = { type: 'pawn', color: 'white', hasMoved: false };
  }

  return board;
}

/**
 * Clona el tablero para crear una copia inmutable.
 * Esto es esencial para la IA (explorar movimientos sin mutar el estado).
 */
export function cloneBoard(board: BoardMatrix): BoardMatrix {
  return board.map(row =>
    row.map(cell => (cell ? { ...cell } : null))
  );
}

/**
 * Obtiene la pieza en una posición dada del tablero.
 * Retorna null si la posición está vacía o fuera de rango.
 */
export function getPieceAt(board: BoardMatrix, pos: Position): Piece | null {
  if (!isInBounds(pos)) return null;
  return board[pos.row]?.[pos.col] ?? null;
}

/**
 * Coloca una pieza en una posición del tablero (retorna nuevo tablero).
 */
export function setPieceAt(
  board: BoardMatrix,
  pos: Position,
  piece: Piece | null
): BoardMatrix {
  const newBoard = cloneBoard(board);
  if (newBoard[pos.row]) {
    newBoard[pos.row]![pos.col] = piece;
  }
  return newBoard;
}

/**
 * Aplica un movimiento al tablero y retorna el nuevo estado.
 * Maneja movimientos especiales como enroque y promoción.
 */
export function applyMove(
  board: BoardMatrix,
  from: Position,
  to: Position
): BoardMatrix {
  const newBoard = cloneBoard(board);
  const piece = newBoard[from.row]?.[from.col];

  if (!piece) return newBoard;

  // Mover la pieza
  newBoard[to.row]![to.col] = { ...piece, hasMoved: true };
  newBoard[from.row]![from.col] = null;

  // === Enroque ===
  if (piece.type === 'king' && Math.abs(to.col - from.col) === 2) {
    if (to.col === 6) {
      // Enroque corto (kingside): mover torre de col 7 a col 5
      const rook = newBoard[from.row]![7];
      if (rook) {
        newBoard[from.row]![5] = { ...rook, hasMoved: true };
        newBoard[from.row]![7] = null;
      }
    } else if (to.col === 2) {
      // Enroque largo (queenside): mover torre de col 0 a col 3
      const rook = newBoard[from.row]![0];
      if (rook) {
        newBoard[from.row]![3] = { ...rook, hasMoved: true };
        newBoard[from.row]![0] = null;
      }
    }
  }

  // === Promoción de peón (automática a reina) ===
  if (piece.type === 'pawn') {
    if ((piece.color === 'white' && to.row === 0) ||
        (piece.color === 'black' && to.row === 7)) {
      newBoard[to.row]![to.col] = { type: 'queen', color: piece.color, hasMoved: true };
    }
  }

  // === En passant ===
  if (piece.type === 'pawn' && from.col !== to.col) {
    const targetPiece = board[to.row]?.[to.col];
    if (!targetPiece) {
      // Captura en passant — eliminar el peón adyacente
      newBoard[from.row]![to.col] = null;
    }
  }

  return newBoard;
}

/** Verifica si una posición está dentro del tablero 8×8 */
export function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8;
}

/**
 * Encuentra la posición del rey de un color dado.
 * Esencial para detectar jaque y jaque mate.
 */
export function findKing(board: BoardMatrix, color: PieceColor): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row]?.[col];
      if (piece && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}

/**
 * Obtiene todas las piezas de un color dado con sus posiciones.
 * ESTRUCTURA DE DATOS: Retorna un Array (lista) de piezas activas.
 */
export function getPiecesOfColor(
  board: BoardMatrix,
  color: PieceColor
): { piece: Piece; position: Position }[] {
  const pieces: { piece: Piece; position: Position }[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row]?.[col];
      if (piece && piece.color === color) {
        pieces.push({ piece, position: { row, col } });
      }
    }
  }
  return pieces;
}

/**
 * Genera una clave hash del estado del tablero para la tabla de transposición.
 * ESTRUCTURA DE DATOS: Función hash para la HashMap de la IA.
 */
export function boardHash(board: BoardMatrix): string {
  const pieceAbbrev: Record<string, string> = {
    pawn: 'P', rook: 'R', knight: 'N', bishop: 'B', queen: 'Q', king: 'K',
  };
  let hash = '';
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row]?.[col];
      if (piece) {
        hash += `${piece.color[0]}${pieceAbbrev[piece.type] ?? '?'}${row}${col}`;
      }
    }
  }
  return hash;
}
