// ============================================
// GameControls.tsx — Controles del juego
// ============================================
// Selector de dificultad, nueva partida, deshacer.

import React from 'react';
import { AIDifficulty } from '../engine/types';

interface GameControlsProps {
  aiDifficulty: AIDifficulty;
  canUndo: boolean;
  isAIThinking: boolean;
  onNewGame: (difficulty: AIDifficulty) => void;
  onUndo: () => void;
}

/**
 * Controles del juego: dificultad, nueva partida, deshacer.
 */
export const GameControls: React.FC<GameControlsProps> = ({
  aiDifficulty,
  canUndo,
  isAIThinking,
  onNewGame,
  onUndo,
}) => {
  const difficulties: { key: AIDifficulty; label: string; desc: string }[] = [
    { key: 'easy', label: 'Fácil', desc: 'Depth 1' },
    { key: 'medium', label: 'Medio', desc: 'Depth 3' },
    { key: 'hard', label: 'Difícil', desc: 'Depth 5' },
  ];

  return (
    <div className="game-controls" id="game-controls">
      {/* Selector de dificultad */}
      <div className="difficulty-selector">
        <div className="difficulty-label">Dificultad IA</div>
        <div className="difficulty-options">
          {difficulties.map((d) => (
            <button
              key={d.key}
              id={`difficulty-${d.key}`}
              className={`difficulty-option difficulty-option--${d.key} ${
                aiDifficulty === d.key ? 'difficulty-option--active' : ''
              }`}
              onClick={() => onNewGame(d.key)}
              title={d.desc}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Botones */}
      <button
        id="btn-new-game"
        className="btn btn--primary btn--full"
        onClick={() => onNewGame(aiDifficulty)}
      >
        ♟ Nueva Partida
      </button>

      <button
        id="btn-undo"
        className="btn btn--secondary btn--full"
        onClick={onUndo}
        disabled={!canUndo || isAIThinking}
      >
        ↩ Deshacer
      </button>
    </div>
  );
};
