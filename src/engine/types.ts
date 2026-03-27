// ============================================
// types.ts — Tipos fundamentales del motor de ajedrez
// ============================================
// ESTRUCTURA DE DATOS: Define los tipos base que representan
// el dominio del ajedrez de forma type-safe con TypeScript estricto.

/** Colores de las piezas */
export type PieceColor = 'white' | 'black';

/** Tipos de piezas de ajedrez */
export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

/** Representa una pieza en el tablero */
export interface Piece {
  type: PieceType;
  color: PieceColor;
  /** Si la pieza se ha movido (necesario para enroque y peón doble) */
  hasMoved: boolean;
}

/** Posición en el tablero (fila 0-7, columna 0-7) */
export interface Position {
  row: number;
  col: number;
}

/** Representa un movimiento de una pieza */
export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  capturedPiece: Piece | null;
  /** Notación algebraica del movimiento (e.g., "e4", "Nf3") */
  notation: string;
  /** Número de movimiento en la partida */
  moveNumber: number;
  /** Tipo especial de movimiento */
  specialMove?: 'castleKingside' | 'castleQueenside' | 'enPassant' | 'promotion';
  /** Pieza promovida (si aplica) */
  promotionPiece?: PieceType;
}

/**
 * ESTRUCTURA DE DATOS: Matriz 8×8 (Array bidimensional)
 * Representa el tablero como un array de arrays.
 * Cada celda puede tener una pieza o ser null (vacía).
 */
export type BoardMatrix = (Piece | null)[][];

/** Estado del juego */
export type GameStatus = 'active' | 'check' | 'checkmate' | 'stalemate' | 'draw' | 'timeout';

/** Niveles de dificultad de la IA */
export type AIDifficulty = 'easy' | 'medium' | 'hard';

/** Control de tiempo */
export interface TimeControl {
  name: string;
  label: string;
  minutes: number;
  increment: number;
}

/** Estado completo de una partida */
export interface GameState {
  board: BoardMatrix;
  currentTurn: PieceColor;
  status: GameStatus;
  moveHistory: Move[];
  selectedPosition: Position | null;
  legalMoves: Set<string>;
  gameId: string | null;
  isAgainstAI: boolean;
  aiDifficulty: AIDifficulty;
  whiteKingInCheck: boolean;
  blackKingInCheck: boolean;
}

/** Convierte Position a notación algebraica (e.g., {row:6, col:4} → "e2") */
export function positionToAlgebraic(pos: Position): string {
  const file = String.fromCharCode(97 + pos.col); // a-h
  const rank = (8 - pos.row).toString();           // 1-8
  return file + rank;
}

/** Convierte notación algebraica a Position (e.g., "e2" → {row:6, col:4}) */
export function algebraicToPosition(notation: string): Position {
  const file = notation.charCodeAt(0) - 97; // a=0, b=1, ..., h=7
  const rank = 8 - parseInt(notation[1]!);   // 1=7, 2=6, ..., 8=0
  return { row: rank, col: file };
}

/** Crea una clave única para una posición (para usar en Set/Map) */
export function positionKey(pos: Position): string {
  return `${pos.row},${pos.col}`;
}
