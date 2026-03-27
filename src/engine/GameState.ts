// ============================================
// GameState.ts — Gestión del estado del juego
// ============================================
// PATRÓN OBSERVER: Notifica cambios de estado a los suscriptores.
// Coordina tablero, turnos, historial, y detección de jaque/mate.

import { BoardMatrix, GameState, GameStatus, Move, PieceColor, Position, positionKey, AIDifficulty } from './types';
import { createInitialBoard, applyMove, getPieceAt, cloneBoard } from './Board';
import { MoveHistory } from './MoveHistory';
import { getLegalMoves, isInCheck, hasAnyLegalMoves, generateNotation } from './MoveValidator';

/**
 * Tipo de callback para el patrón Observer.
 * Los suscriptores reciben el estado completo cuando cambia.
 */
type StateListener = (state: GameState) => void;

/**
 * PATRÓN OBSERVER: Gestiona el estado del juego de ajedrez.
 * Notifica automáticamente a los componentes React cuando
 * el estado cambia (selección, movimiento, turno, etc.).
 */
export class ChessGameManager {
  private board: BoardMatrix;
  private currentTurn: PieceColor;
  private status: GameStatus;
  private moveHistory: MoveHistory;
  private selectedPosition: Position | null;
  private legalMoves: Set<string>;
  private gameId: string | null;
  private isAgainstAI: boolean;
  private aiDifficulty: AIDifficulty;

  /** PATRÓN OBSERVER: Lista de suscriptores */
  private listeners: StateListener[] = [];

  constructor() {
    this.board = createInitialBoard();
    this.currentTurn = 'white';
    this.status = 'active';
    this.moveHistory = new MoveHistory();
    this.selectedPosition = null;
    this.legalMoves = new Set<string>();
    this.gameId = null;
    this.isAgainstAI = true;
    this.aiDifficulty = 'medium';
  }

  /**
   * PATRÓN OBSERVER: Suscribirse a cambios de estado.
   * Retorna una función para desuscribirse.
   */
  subscribe(listener: StateListener): () => void {
    this.listeners.push(listener);
    // Emitir estado actual inmediatamente
    listener(this.getState());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /** PATRÓN OBSERVER: Notificar cambios a todos los suscriptores */
  private notifyListeners(): void {
    const state = this.getState();
    for (const listener of this.listeners) {
      listener(state);
    }
  }

  /** Obtiene el estado actual como objeto inmutable */
  getState(): GameState {
    return {
      board: this.board.map(row => [...row]),
      currentTurn: this.currentTurn,
      status: this.status,
      moveHistory: this.moveHistory.toArray(),
      selectedPosition: this.selectedPosition,
      legalMoves: new Set(this.legalMoves),
      gameId: this.gameId,
      isAgainstAI: this.isAgainstAI,
      aiDifficulty: this.aiDifficulty,
      whiteKingInCheck: isInCheck(this.board, 'white'),
      blackKingInCheck: isInCheck(this.board, 'black'),
    };
  }

  /** Inicia una nueva partida */
  newGame(againstAI: boolean = true, difficulty: AIDifficulty = 'medium'): void {
    this.board = createInitialBoard();
    this.currentTurn = 'white';
    this.status = 'active';
    this.moveHistory = new MoveHistory();
    this.selectedPosition = null;
    this.legalMoves = new Set<string>();
    this.isAgainstAI = againstAI;
    this.aiDifficulty = difficulty;
    this.notifyListeners();
  }

  /** Establece el ID de la partida (del backend) */
  setGameId(id: string): void {
    this.gameId = id;
  }

  /**
   * Maneja el click en una casilla del tablero.
   * - Si no hay pieza seleccionada: selecciona si hay una pieza del turno actual
   * - Si hay pieza seleccionada: intenta mover a la casilla clickeada
   */
  handleSquareClick(position: Position): boolean {
    if (this.status === 'checkmate' || this.status === 'stalemate' || this.status === 'timeout') {
      return false;
    }

    const clickedPiece = getPieceAt(this.board, position);

    // === Caso 1: No hay pieza seleccionada ===
    if (!this.selectedPosition) {
      if (clickedPiece && clickedPiece.color === this.currentTurn) {
        this.selectPiece(position);
      }
      return false;
    }

    // === Caso 2: Click en otra pieza del mismo color → cambiar selección ===
    if (clickedPiece && clickedPiece.color === this.currentTurn) {
      this.selectPiece(position);
      return false;
    }

    // === Caso 3: Click en un movimiento legal → ejecutar movimiento ===
    if (this.legalMoves.has(positionKey(position))) {
      this.executeMove(this.selectedPosition, position);
      return true;
    }

    // === Caso 4: Click en casilla inválida → deseleccionar ===
    this.deselectPiece();
    return false;
  }

  /** Selecciona una pieza y calcula sus movimientos legales */
  private selectPiece(position: Position): void {
    this.selectedPosition = position;
    const lastMove = this.moveHistory.getLastMove();
    // ESTRUCTURA DE DATOS: Set<string> de movimientos legales
    this.legalMoves = getLegalMoves(this.board, position, lastMove);
    this.notifyListeners();
  }

  /** Deselecciona la pieza actual */
  private deselectPiece(): void {
    this.selectedPosition = null;
    this.legalMoves = new Set<string>();
    this.notifyListeners();
  }

  /**
   * Ejecuta un movimiento en el tablero.
   * Actualiza el historial (Stack push), cambia el turno,
   * y verifica jaque/mate.
   */
  executeMove(from: Position, to: Position): void {
    const piece = getPieceAt(this.board, from);
    if (!piece) return;

    const capturedPiece = getPieceAt(this.board, to);
    const notation = generateNotation(this.board, from, to);

    // ESTRUCTURA DE DATOS: Push al Stack de historial
    const move: Move = {
      from,
      to,
      piece: { ...piece },
      capturedPiece: capturedPiece ? { ...capturedPiece } : null,
      notation,
      moveNumber: this.moveHistory.size + 1,
    };
    this.moveHistory.push(move);

    // Aplicar el movimiento al tablero
    this.board = applyMove(this.board, from, to);

    // Cambiar turno
    this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';

    // Deseleccionar
    this.selectedPosition = null;
    this.legalMoves = new Set<string>();

    // Verificar estado del juego
    this.updateGameStatus();
    this.notifyListeners();
  }

  /** Verifica y actualiza el estado del juego (jaque, mate, ahogado) */
  private updateGameStatus(): void {
    const lastMove = this.moveHistory.getLastMove();
    const canMove = hasAnyLegalMoves(this.board, this.currentTurn, lastMove);
    const inCheck = isInCheck(this.board, this.currentTurn);

    if (!canMove) {
      if (inCheck) {
        this.status = 'checkmate';
      } else {
        this.status = 'stalemate';
      }
    } else if (inCheck) {
      this.status = 'check';
    } else {
      this.status = 'active';
    }
  }

  /**
   * Deshace el último movimiento.
   * ESTRUCTURA DE DATOS: Pop del Stack de historial.
   * Para juegos contra IA, deshace dos movimientos (el del jugador y el de la IA).
   */
  undoMove(): void {
    if (this.moveHistory.isEmpty()) return;

    // Si jugamos contra IA, deshacer 2 movimientos
    const movesToUndo = this.isAgainstAI ? 2 : 1;

    // Guard: no deshacer más movimientos de los que hay
    const totalMoves = this.moveHistory.size;
    const actualUndo = Math.min(movesToUndo, totalMoves);

    try {
      // Reconstruir el tablero desde cero
      this.board = createInitialBoard();
      this.currentTurn = 'white';
      this.status = 'active';

      const allMoves = this.moveHistory.toArray();
      const keepMoves = allMoves.slice(0, Math.max(0, totalMoves - actualUndo));

      this.moveHistory.clear();

      // Re-aplicar todos los movimientos excepto los últimos
      for (const move of keepMoves) {
        this.board = applyMove(this.board, move.from, move.to);
        this.moveHistory.push(move);
        this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';
      }

      this.selectedPosition = null;
      this.legalMoves = new Set<string>();
      this.updateGameStatus();
    } catch (error) {
      // Si algo falla, resetear a un estado limpio
      console.error('Error during undo, resetting game:', error);
      this.board = createInitialBoard();
      this.currentTurn = 'white';
      this.status = 'active';
      this.moveHistory.clear();
      this.selectedPosition = null;
      this.legalMoves = new Set<string>();
    }

    this.notifyListeners();
  }

  /** Obtiene el tablero actual (para la IA) */
  getBoard(): BoardMatrix {
    return cloneBoard(this.board);
  }

  /** Obtiene el turno actual */
  getCurrentTurn(): PieceColor {
    return this.currentTurn;
  }

  /** Obtiene la dificultad de la IA */
  getAIDifficulty(): AIDifficulty {
    return this.aiDifficulty;
  }

  /** Obtiene el último movimiento */
  getLastMove(): { from: Position; to: Position } | null {
    return this.moveHistory.getLastMove();
  }

  /** Termina la partida (por timeout u otro motivo) */
  setGameOver(status: GameStatus): void {
    this.status = status;
    this.selectedPosition = null;
    this.legalMoves = new Set<string>();
    this.notifyListeners();
  }
}

/** Instancia singleton del juego */
export const gameManager = new ChessGameManager();
