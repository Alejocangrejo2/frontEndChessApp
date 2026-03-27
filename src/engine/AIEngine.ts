// ============================================
// AIEngine.ts — Motor de IA con Minimax + Alpha-Beta
// ============================================
// ESTRUCTURA DE DATOS: Árbol de decisiones (Minimax Tree)
// ESTRUCTURA DE DATOS: Tabla Hash (Map) para caché de posiciones
// 
// Tres niveles de dificultad:
// - Fácil (depth 1): Minimax sin poda
// - Medio (depth 3): Minimax con alpha-beta pruning
// - Difícil (depth 5): Minimax con alpha-beta + tabla de transposición

import {
  BoardMatrix,
  PieceColor,
  PieceType,
  Position,
  Move,
  AIDifficulty,
} from './types';
import { applyMove, boardHash, getPiecesOfColor } from './Board';
import { getAllLegalMoves, isInCheck } from './MoveValidator';

/**
 * ESTRUCTURA DE DATOS: Tabla de valores de piezas.
 * Se usa para evaluar posiciones del tablero.
 */
const PIECE_VALUES: Record<PieceType, number> = {
  pawn: 100,
  knight: 320,
  bishop: 330,
  rook: 500,
  queen: 900,
  king: 20000,
};

/**
 * Tablas de posición para cada tipo de pieza.
 * Incentivan posiciones estratégicamente fuertes.
 * Valores positivos = buenas posiciones para blancas.
 */
const POSITION_TABLES: Record<PieceType, number[][]> = {
  pawn: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [0,  0,  0, 20, 20,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-20,-20, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0],
  ],
  knight: [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50],
  ],
  bishop: [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0, 10, 10, 10, 10,  0,-10],
    [-10,  5,  5, 10, 10,  5,  5,-10],
    [-10,  0,  5, 10, 10,  5,  0,-10],
    [-10,  5,  5,  5,  5,  5,  5,-10],
    [-10,  5,  0,  0,  0,  0,  5,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20],
  ],
  rook: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [5, 10, 10, 10, 10, 10, 10,  5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [0,  0,  0,  5,  5,  0,  0,  0],
  ],
  queen: [
    [-20,-10,-10, -5, -5,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5,  5,  5,  5,  0,-10],
    [-5,  0,  5,  5,  5,  5,  0, -5],
    [0,  0,  5,  5,  5,  5,  0, -5],
    [-10,  5,  5,  5,  5,  5,  0,-10],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-20,-10,-10, -5, -5,-10,-10,-20],
  ],
  king: [
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-20,-30,-30,-40,-40,-30,-30,-20],
    [-10,-20,-20,-20,-20,-20,-20,-10],
    [20, 20,  0,  0,  0,  0, 20, 20],
    [20, 30, 10,  0,  0, 10, 30, 20],
  ],
};

/**
 * Evalúa el tablero desde la perspectiva del color dado.
 * Valor positivo = ventaja para ese color.
 * 
 * Combina:
 * - Valor material de las piezas
 * - Bonificación posicional (tablas de posición)
 * - Bonificación por movilidad
 */
function evaluateBoard(board: BoardMatrix, color: PieceColor): number {
  let score = 0;
  const enemyColor: PieceColor = color === 'white' ? 'black' : 'white';

  // Evaluar piezas propias
  const myPieces = getPiecesOfColor(board, color);
  for (const { piece, position } of myPieces) {
    // Valor material
    score += PIECE_VALUES[piece.type];

    // Valor posicional
    const table = POSITION_TABLES[piece.type];
    if (table) {
      const row = color === 'white' ? position.row : 7 - position.row;
      score += table[row]?.[position.col] ?? 0;
    }
  }

  // Evaluar piezas enemigas (restar)
  const enemyPieces = getPiecesOfColor(board, enemyColor);
  for (const { piece, position } of enemyPieces) {
    score -= PIECE_VALUES[piece.type];

    const table = POSITION_TABLES[piece.type];
    if (table) {
      const row = enemyColor === 'white' ? position.row : 7 - position.row;
      score -= table[row]?.[position.col] ?? 0;
    }
  }

  // Bonificación por jaque al enemigo
  if (isInCheck(board, enemyColor)) {
    score += 50;
  }

  return score;
}

/**
 * ESTRUCTURA DE DATOS: Tabla Hash (Map) para caché de posiciones evaluadas.
 * Evita recalcular posiciones ya visitadas en el árbol de búsqueda.
 * Se llama "tabla de transposición" en terminología de ajedrez.
 */
type TranspositionTable = Map<string, { score: number; depth: number }>;

/**
 * ESTRUCTURA DE DATOS: Nodo del árbol Minimax.
 * Cada nodo representa una posición del tablero resultante
 * de una secuencia de movimientos.
 * 
 * El algoritmo Minimax explora el árbol de decisiones:
 * - MAX: El jugador de la IA intenta maximizar su puntuación
 * - MIN: El oponente intenta minimizar la puntuación de la IA
 * 
 * Alpha-Beta Pruning: Poda ramas del árbol que no afectarán
 * la decisión final, reduciendo el espacio de búsqueda.
 */
function minimax(
  board: BoardMatrix,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  aiColor: PieceColor,
  useAlphaBeta: boolean,
  transpositionTable: TranspositionTable | null,
  lastMove?: { from: Position; to: Position } | null
): number {
  // === Verificar tabla de transposición ===
  if (transpositionTable) {
    const hash = boardHash(board);
    const cached = transpositionTable.get(hash);
    if (cached && cached.depth >= depth) {
      return cached.score;
    }
  }

  // === Caso base: profundidad 0 o fin del juego ===
  if (depth === 0) {
    const score = evaluateBoard(board, aiColor);
    if (transpositionTable) {
      transpositionTable.set(boardHash(board), { score, depth: 0 });
    }
    return score;
  }

  const currentColor: PieceColor = isMaximizing ? aiColor : (aiColor === 'white' ? 'black' : 'white');
  const moves = getAllLegalMoves(board, currentColor, lastMove);

  // Sin movimientos legales = mate o ahogado
  if (moves.length === 0) {
    if (isInCheck(board, currentColor)) {
      // Jaque mate — peor resultado posible para el lado actual
      return isMaximizing ? -Infinity : Infinity;
    }
    return 0; // Ahogado = tablas
  }

  let bestScore = isMaximizing ? -Infinity : Infinity;

  for (const move of moves) {
    const newBoard = applyMove(board, move.from, move.to);
    const newLastMove = { from: move.from, to: move.to };

    const score = minimax(
      newBoard,
      depth - 1,
      alpha,
      beta,
      !isMaximizing,
      aiColor,
      useAlphaBeta,
      transpositionTable,
      newLastMove
    );

    if (isMaximizing) {
      bestScore = Math.max(bestScore, score);
      if (useAlphaBeta) {
        alpha = Math.max(alpha, score);
        if (beta <= alpha) break; // Poda beta
      }
    } else {
      bestScore = Math.min(bestScore, score);
      if (useAlphaBeta) {
        beta = Math.min(beta, score);
        if (beta <= alpha) break; // Poda alpha
      }
    }
  }

  // Guardar en tabla de transposición
  if (transpositionTable) {
    transpositionTable.set(boardHash(board), { score: bestScore, depth });
  }

  return bestScore;
}

/**
 * Clase principal del motor de IA.
 * Selecciona el mejor movimiento según la dificultad configurada:
 * 
 * - Fácil (depth 1): Minimax básico, sin poda → movimientos débiles
 * - Medio (depth 3): Minimax con alpha-beta pruning → juego decente
 * - Difícil (depth 5): Minimax + alpha-beta + transposition table → juego fuerte
 */
export class AIEngine {
  /**
   * ESTRUCTURA DE DATOS: HashMap (tabla de transposición)
   * Cachea posiciones ya evaluadas para evitar trabajo redundante.
   */
  private transpositionTable: TranspositionTable = new Map();

  /**
   * Calcula el mejor movimiento para la IA.
   * 
   * @param board - Estado actual del tablero
   * @param aiColor - Color que juega la IA
   * @param difficulty - Nivel de dificultad
   * @param lastMove - Último movimiento realizado
   * @returns El mejor movimiento encontrado, o null si no hay movimientos
   */
  getBestMove(
    board: BoardMatrix,
    aiColor: PieceColor,
    difficulty: AIDifficulty,
    lastMove?: { from: Position; to: Position } | null
  ): Move | null {
    const moves = getAllLegalMoves(board, aiColor, lastMove);
    if (moves.length === 0) return null;

    // Configurar según dificultad
    let depth: number;
    let useAlphaBeta: boolean;
    let useTranspositionTable: boolean;

    switch (difficulty) {
      case 'easy':
        depth = 1;
        useAlphaBeta = false;
        useTranspositionTable = false;
        break;
      case 'medium':
        depth = 3;
        useAlphaBeta = true;
        useTranspositionTable = false;
        break;
      case 'hard':
        depth = 5;
        useAlphaBeta = true;
        useTranspositionTable = true;
        break;
    }

    // Limpiar tabla de transposición para nueva búsqueda
    if (useTranspositionTable) {
      this.transpositionTable.clear();
    }

    let bestMove: Move | null = null;
    let bestScore = -Infinity;

    for (const move of moves) {
      const newBoard = applyMove(board, move.from, move.to);
      const newLastMove = { from: move.from, to: move.to };

      const score = minimax(
        newBoard,
        depth - 1,
        -Infinity,
        Infinity,
        false, // El siguiente turno es del oponente (minimizar)
        aiColor,
        useAlphaBeta,
        useTranspositionTable ? this.transpositionTable : null,
        newLastMove
      );

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    // En dificultad fácil, a veces hacer un movimiento aleatorio
    // para que no sea demasiado predecible
    if (difficulty === 'easy' && Math.random() < 0.3 && moves.length > 1) {
      const randomIndex = Math.floor(Math.random() * moves.length);
      return moves[randomIndex] ?? bestMove;
    }

    return bestMove;
  }

  /**
   * Obtiene el tamaño actual de la tabla de transposición.
   * Útil para debugging y estadísticas.
   */
  getTranspositionTableSize(): number {
    return this.transpositionTable.size;
  }
}

/** Instancia singleton del motor de IA */
export const aiEngine = new AIEngine();
