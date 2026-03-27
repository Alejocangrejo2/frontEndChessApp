// ============================================
// gameService.ts — Servicio de comunicación con la API de juego
// ============================================
// Ejemplo de cómo conectar el frontend TS con el backend 
// Spring Boot a través de fetch + JWT.

import { apiGet, apiPost } from './api';
import { AIDifficulty } from '../engine/types';

/** Respuesta al crear una nueva partida */
interface NewGameResponse {
  gameId: number;
  boardState: string; // JSON del board
  status: string;
  currentTurn: string;
}

/** Respuesta al hacer un movimiento */
interface MoveResponse {
  success: boolean;
  boardState: string;
  status: string;
  currentTurn: string;
  notation: string;
}

/** Estado del juego desde el backend */
interface GameStateResponse {
  gameId: number;
  boardState: string;
  status: string;
  currentTurn: string;
  moves: {
    moveNumber: number;
    fromSquare: string;
    toSquare: string;
    pieceType: string;
    pieceColor: string;
    notation: string;
  }[];
}

/**
 * Crea una nueva partida en el backend.
 * POST /api/game/new
 * 
 * @param difficulty - Dificultad de la IA: "easy" | "medium" | "hard"
 * @returns Datos de la nueva partida (ID, tablero inicial, etc.)
 */
export async function createGame(difficulty: AIDifficulty): Promise<NewGameResponse> {
  return apiPost<NewGameResponse>('/api/game/new', { difficulty });
}

/**
 * Registra un movimiento en el backend.
 * POST /api/game/{id}/move
 * 
 * @param gameId - ID de la partida
 * @param from - Casilla de origen (e.g., "e2")
 * @param to - Casilla de destino (e.g., "e4")
 * @returns Estado actualizado del tablero
 */
export async function makeMove(
  gameId: number,
  from: string,
  to: string
): Promise<MoveResponse> {
  return apiPost<MoveResponse>(`/api/game/${gameId}/move`, {
    fromSquare: from,
    toSquare: to,
  });
}

/**
 * Obtiene el estado actual de una partida.
 * GET /api/game/{id}/state
 * 
 * @param gameId - ID de la partida
 * @returns Estado completo del juego (tablero, historial, turno, etc.)
 */
export async function getGameState(gameId: number): Promise<GameStateResponse> {
  return apiGet<GameStateResponse>(`/api/game/${gameId}/state`);
}
