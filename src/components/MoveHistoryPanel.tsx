// ============================================
// MoveHistoryPanel.tsx — Panel de historial de movimientos
// ============================================
// ESTRUCTURA DE DATOS: Muestra los datos del Stack de movimientos
// en formato de pares (blancas/negras) como en chess.com.

import React, { useEffect, useRef } from 'react';
import { Move } from '../engine/types';

interface MoveHistoryPanelProps {
  moves: Move[];
}

/**
 * Panel que muestra el historial de movimientos en formato de pares.
 * Los movimientos se obtienen del Stack (MoveHistory) y se
 * agrupan en pares: movimiento de blancas + movimiento de negras.
 */
export const MoveHistoryPanel: React.FC<MoveHistoryPanelProps> = ({ moves }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll al último movimiento
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moves.length]);

  /**
   * Agrupa los movimientos en pares (blancas, negras).
   * Cada par corresponde a un turno completo.
   */
  const movePairs: { number: number; white: Move; black?: Move }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    const white = moves[i];
    const black = moves[i + 1];
    if (white) {
      movePairs.push({
        number: Math.floor(i / 2) + 1,
        white,
        black,
      });
    }
  }

  return (
    <div className="history-panel" id="move-history">
      <div className="history-panel-header">
        <span className="history-panel-title">Movimientos</span>
        <span className="history-panel-count">{moves.length}</span>
      </div>

      <div className="history-moves" ref={scrollRef}>
        {moves.length === 0 ? (
          <div className="history-empty">
            No hay movimientos aún. ¡Las blancas abren!
          </div>
        ) : (
          movePairs.map((pair) => (
            <div key={pair.number} className="history-move-row">
              <span className="history-move-number">{pair.number}.</span>
              <span
                className={`history-move history-move--white ${
                  !pair.black && pair.number === movePairs.length
                    ? 'history-move--latest'
                    : ''
                }`}
              >
                {pair.white.notation}
              </span>
              {pair.black && (
                <span
                  className={`history-move history-move--black ${
                    pair.number === movePairs.length
                      ? 'history-move--latest'
                      : ''
                  }`}
                >
                  {pair.black.notation}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
