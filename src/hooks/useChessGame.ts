// ============================================
// useChessGame.ts — Hook principal del juego de ajedrez
// ============================================
// Conecta el motor del juego (GameState) con React.
// PATRÓN OBSERVER: Se suscribe a cambios del GameState.
// Integra timer funcional con detección de timeout.

import { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Position, AIDifficulty, TimeControl, PieceColor } from '../engine/types';
import { ChessGameManager } from '../engine/GameState';
import { AIEngine } from '../engine/AIEngine';
import { useChessTimer, TIME_CONTROLS } from './useChessTimer';

interface UseChessGameReturn {
  state: GameState;
  isAIThinking: boolean;
  handleSquareClick: (position: Position) => void;
  newGame: (difficulty: AIDifficulty) => void;
  undoMove: () => void;
  // Timer
  whiteTime: number;
  blackTime: number;
  formatTime: (s: number) => string;
  selectedTimeControl: TimeControl;
  setTimeControl: (tc: TimeControl) => void;
  timeControls: TimeControl[];
  timedOutColor: PieceColor | null;
}

/**
 * Hook personalizado que integra el motor de ajedrez con React.
 */
export function useChessGame(): UseChessGameReturn {
  const gameManagerRef = useRef<ChessGameManager>(new ChessGameManager());
  const aiEngineRef = useRef<AIEngine>(new AIEngine());

  const [state, setState] = useState<GameState>(gameManagerRef.current.getState());
  const [isAIThinking, setIsAIThinking] = useState(false);

  const timer = useChessTimer();
  const prevTurnRef = useRef(state.currentTurn);

  // PATRÓN OBSERVER: Suscribirse a cambios del GameManager
  useEffect(() => {
    const unsubscribe = gameManagerRef.current.subscribe((newState) => {
      setState(newState);
    });
    return unsubscribe;
  }, []);

  // When turn changes, switch the timer
  useEffect(() => {
    if (state.currentTurn !== prevTurnRef.current) {
      prevTurnRef.current = state.currentTurn;
      if (state.status === 'active' || state.status === 'check') {
        timer.switchTurn(state.currentTurn);
      }
    }

    // Stop timer on game over
    if (state.status === 'checkmate' || state.status === 'stalemate' || state.status === 'timeout') {
      timer.stopTimer();
    }
  }, [state.currentTurn, state.status]);

  // === TIMEOUT DETECTION ===
  // When a player's time runs out, end the game immediately
  useEffect(() => {
    if (timer.timedOutColor && state.status !== 'timeout' && state.status !== 'checkmate') {
      gameManagerRef.current.setGameOver('timeout');
      timer.stopTimer();
    }
  }, [timer.timedOutColor, state.status]);

  /**
   * Ejecuta el movimiento de la IA después de un breve delay.
   */
  const executeAIMove = useCallback(() => {
    const manager = gameManagerRef.current;
    const ai = aiEngineRef.current;
    const currentState = manager.getState();

    if (
      currentState.status === 'checkmate' ||
      currentState.status === 'stalemate' ||
      currentState.status === 'timeout' ||
      currentState.currentTurn === 'white' ||
      !currentState.isAgainstAI
    ) {
      return;
    }

    setIsAIThinking(true);

    setTimeout(() => {
      try {
        // Check again in case timeout happened during delay
        const freshState = manager.getState();
        if (freshState.status === 'timeout' || freshState.status === 'checkmate') {
          setIsAIThinking(false);
          return;
        }

        const board = manager.getBoard();
        const lastMove = manager.getLastMove();
        const difficulty = manager.getAIDifficulty();

        const bestMove = ai.getBestMove(board, 'black', difficulty, lastMove);

        if (bestMove) {
          manager.executeMove(bestMove.from, bestMove.to);
        }
      } catch (error) {
        console.error('AI error:', error);
      }

      setIsAIThinking(false);
    }, 300);
  }, []);

  const handleSquareClick = useCallback((position: Position) => {
    if (isAIThinking) return;

    const manager = gameManagerRef.current;
    const currentState = manager.getState();

    // Block clicks if game is over (including timeout)
    if (currentState.status === 'timeout') return;

    // Block clicks during AI turn
    if (currentState.isAgainstAI && currentState.currentTurn === 'black') return;

    const moveExecuted = manager.handleSquareClick(position);

    if (moveExecuted && currentState.isAgainstAI) {
      executeAIMove();
    }
  }, [isAIThinking, executeAIMove]);

  const newGame = useCallback((difficulty: AIDifficulty) => {
    gameManagerRef.current.newGame(true, difficulty);
    setIsAIThinking(false);
    timer.resetTimer();
    timer.clearTimeout();
    prevTurnRef.current = 'white';
  }, [timer]);

  const undoMove = useCallback(() => {
    if (isAIThinking) return;
    // Don't allow undo if game is over by timeout
    const currentState = gameManagerRef.current.getState();
    if (currentState.status === 'timeout') return;
    gameManagerRef.current.undoMove();
  }, [isAIThinking]);

  return {
    state,
    isAIThinking,
    handleSquareClick,
    newGame,
    undoMove,
    whiteTime: timer.whiteTime,
    blackTime: timer.blackTime,
    formatTime: timer.formatTime,
    selectedTimeControl: timer.selectedTimeControl,
    setTimeControl: timer.setTimeControl,
    timeControls: TIME_CONTROLS,
    timedOutColor: timer.timedOutColor,
  };
}
