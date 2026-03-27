// ============================================
// Piece.tsx — Componente de pieza de ajedrez
// ============================================
// Renderiza una pieza usando caracteres Unicode.

import React from 'react';
import { Piece as PieceType } from '../engine/types';
import { getPieceSymbol } from '../engine/PieceFactory';

interface PieceProps {
  piece: PieceType;
  isNew?: boolean;
}

/**
 * Componente que renderiza una pieza de ajedrez con su símbolo Unicode.
 * Aplica estilos diferentes según el color de la pieza.
 */
export const Piece: React.FC<PieceProps> = React.memo(({ piece, isNew }) => {
  const symbol = getPieceSymbol(piece.type, piece.color);
  const colorClass = piece.color === 'white' ? 'piece--white' : 'piece--black';
  const placedClass = isNew ? 'piece--placed' : '';

  return (
    <span
      className={`piece ${colorClass} ${placedClass}`}
      role="img"
      aria-label={`${piece.color} ${piece.type}`}
    >
      {symbol}
    </span>
  );
});

Piece.displayName = 'Piece';
