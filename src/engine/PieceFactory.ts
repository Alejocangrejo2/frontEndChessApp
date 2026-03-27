// ============================================
// PieceFactory.ts — Factory Pattern para piezas
// ============================================
// PATRÓN DE DISEÑO: Factory
// Centraliza la creación de estrategias de movimiento
// para cada tipo de pieza. Evita condicionales dispersos.

import { PieceType } from './types';
import { MoveStrategy } from './pieces/MoveStrategy';
import { PawnStrategy } from './pieces/PawnStrategy';
import { RookStrategy } from './pieces/RookStrategy';
import { KnightStrategy } from './pieces/KnightStrategy';
import { BishopStrategy } from './pieces/BishopStrategy';
import { QueenStrategy } from './pieces/QueenStrategy';
import { KingStrategy } from './pieces/KingStrategy';

/**
 * PATRÓN FACTORY: Mapa de estrategias de movimiento.
 * ESTRUCTURA DE DATOS: HashMap (Map) para acceso O(1) por tipo de pieza.
 */
const strategyMap = new Map<PieceType, MoveStrategy>([
  ['pawn', new PawnStrategy()],
  ['rook', new RookStrategy()],
  ['knight', new KnightStrategy()],
  ['bishop', new BishopStrategy()],
  ['queen', new QueenStrategy()],
  ['king', new KingStrategy()],
]);

/**
 * Obtiene la estrategia de movimiento para un tipo de pieza.
 * Usa el mapa interno para lookup O(1).
 * 
 * @param type - Tipo de pieza (pawn, rook, knight, bishop, queen, king)
 * @returns La estrategia de movimiento correspondiente
 * @throws Error si el tipo de pieza no es válido
 */
export function getStrategy(type: PieceType): MoveStrategy {
  const strategy = strategyMap.get(type);
  if (!strategy) {
    throw new Error(`Estrategia no encontrada para tipo: ${type}`);
  }
  return strategy;
}

/**
 * Mapa de caracteres Unicode para renderizar piezas.
 * Se usa en el componente Piece.tsx para mostrar las piezas.
 */
export const PIECE_SYMBOLS: Record<string, string> = {
  'white-king': '♚',
  'white-queen': '♛',
  'white-rook': '♜',
  'white-bishop': '♝',
  'white-knight': '♞',
  'white-pawn': '♟',
  'black-king': '♚',
  'black-queen': '♛',
  'black-rook': '♜',
  'black-bishop': '♝',
  'black-knight': '♞',
  'black-pawn': '♟',
};

/**
 * Obtiene el símbolo Unicode de una pieza.
 */
export function getPieceSymbol(type: PieceType, color: string): string {
  return PIECE_SYMBOLS[`${color}-${type}`] ?? '?';
}

/**
 * Obtiene la letra de notación algebraica para una pieza.
 * Los peones no tienen letra (convención de ajedrez).
 */
export function getPieceNotation(type: PieceType): string {
  const notationMap: Record<PieceType, string> = {
    pawn: '',
    rook: 'R',
    knight: 'N',
    bishop: 'B',
    queen: 'Q',
    king: 'K',
  };
  return notationMap[type];
}
