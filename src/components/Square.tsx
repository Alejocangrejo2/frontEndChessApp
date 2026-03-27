// ============================================
// Square.tsx — Casilla individual del tablero
// ============================================
// Maneja los estados visuales: selección, movimiento legal,
// captura, último movimiento, y jaque.

import React from 'react';
import { Piece as PieceData, Position, positionKey } from '../engine/types';
import { Piece } from './Piece';

interface SquareProps {
  row: number;
  col: number;
  piece: PieceData | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isLastMove: boolean;
  isInCheck: boolean;
  onClick: (position: Position) => void;
}

/**
 * Componente de casilla del tablero.
 * Calcula su color (claro/oscuro) y aplica clases CSS
 * según el estado del juego.
 */
export const Square: React.FC<SquareProps> = React.memo(({
  row,
  col,
  piece,
  isSelected,
  isLegalMove,
  isLastMove,
  isInCheck,
  onClick,
}) => {
  // Color de la casilla: (row + col) par = claro, impar = oscuro
  const isLight = (row + col) % 2 === 0;
  const baseClass = isLight ? 'square--light' : 'square--dark';

  // Determinar si es una captura legal (movimiento legal + hay pieza enemiga)
  const isLegalCapture = isLegalMove && piece !== null;

  // Construir las clases CSS
  const classes = [
    'square',
    baseClass,
    isSelected ? 'square--selected' : '',
    isLegalMove && !isLegalCapture ? 'square--legal-move' : '',
    isLegalCapture ? 'square--legal-capture' : '',
    isLastMove ? 'square--last-move' : '',
    isInCheck ? 'square--in-check' : '',
  ].filter(Boolean).join(' ');

  // Coordenadas en las casillas del borde
  const showFile = row === 7; // Letras a-h en la fila inferior
  const showRank = col === 0; // Números 1-8 en la primera columna

  const handleClick = (): void => {
    onClick({ row, col });
  };

  return (
    <div
      id={`square-${row}-${col}`}
      className={classes}
      onClick={handleClick}
      data-position={positionKey({ row, col })}
    >
      {/* Coordenada de fila (rank) */}
      {showRank && (
        <span className="square-coord square-coord--rank">
          {8 - row}
        </span>
      )}

      {/* Pieza */}
      {piece && <Piece piece={piece} />}

      {/* Coordenada de columna (file) */}
      {showFile && (
        <span className="square-coord square-coord--file">
          {String.fromCharCode(97 + col)}
        </span>
      )}
    </div>
  );
});

Square.displayName = 'Square';
