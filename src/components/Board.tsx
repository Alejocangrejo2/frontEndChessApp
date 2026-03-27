// ============================================
// Board.tsx — Componente del tablero 8×8
// ============================================
// Renderiza la cuadrícula 8×8 usando el componente Square.
// Conecta clicks de casilla con el GameState manager.

import React from 'react';
import { BoardMatrix, Position, positionKey, Move } from '../engine/types';
import { Square } from './Square';

interface BoardProps {
  board: BoardMatrix;
  selectedPosition: Position | null;
  legalMoves: Set<string>;
  lastMove: Move | null;
  whiteKingInCheck: boolean;
  blackKingInCheck: boolean;
  onSquareClick: (position: Position) => void;
}

/**
 * Componente principal del tablero de ajedrez.
 * ESTRUCTURA DE DATOS: Itera sobre la matriz 8×8 para renderizar.
 */
export const Board: React.FC<BoardProps> = React.memo(({
  board,
  selectedPosition,
  legalMoves,
  lastMove,
  whiteKingInCheck,
  blackKingInCheck,
  onSquareClick,
}) => {
  /**
   * Determina si una casilla contiene un rey en jaque.
   */
  const isKingInCheck = (row: number, col: number): boolean => {
    const piece = board[row]?.[col];
    if (!piece || piece.type !== 'king') return false;

    if (piece.color === 'white' && whiteKingInCheck) return true;
    if (piece.color === 'black' && blackKingInCheck) return true;
    return false;
  };

  /**
   * Determina si una casilla fue parte del último movimiento.
   */
  const isLastMoveSquare = (row: number, col: number): boolean => {
    if (!lastMove) return false;
    return (
      (lastMove.from.row === row && lastMove.from.col === col) ||
      (lastMove.to.row === row && lastMove.to.col === col)
    );
  };

  return (
    <div className="board-container">
      {/* Tablero 8×8 */}
      <div className="board" id="chess-board" role="grid" aria-label="Tablero de ajedrez">
        {board.map((rowData, row) =>
          rowData.map((piece, col) => {
            const key = positionKey({ row, col });
            const isSelected =
              selectedPosition !== null &&
              selectedPosition.row === row &&
              selectedPosition.col === col;

            return (
              <Square
                key={key}
                row={row}
                col={col}
                piece={piece}
                isSelected={isSelected}
                isLegalMove={legalMoves.has(key)}
                isLastMove={isLastMoveSquare(row, col)}
                isInCheck={isKingInCheck(row, col)}
                onClick={onSquareClick}
              />
            );
          })
        )}
      </div>
    </div>
  );
});

Board.displayName = 'Board';
