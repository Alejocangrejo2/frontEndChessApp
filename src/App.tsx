// ============================================
// App.tsx — Componente raíz con layout clásico
// ============================================
// Layout: player bars + tablero + panel lateral
// Estilo club de ajedrez con timers funcionales.

import React, { useState, useCallback } from 'react';
import { Board } from './components/Board';
import { GameControls } from './components/GameControls';
import { MoveHistoryPanel } from './components/MoveHistoryPanel';
import { LoginForm } from './components/LoginForm';
import { useChessGame } from './hooks/useChessGame';
import { getStoredUsername, logout } from './services/api';
import { getPieceSymbol } from './engine/PieceFactory';

const App: React.FC = () => {
  const {
    state,
    isAIThinking,
    handleSquareClick,
    newGame,
    undoMove,
    whiteTime,
    blackTime,
    formatTime,
    selectedTimeControl,
    setTimeControl,
    timeControls,
    timedOutColor,
  } = useChessGame();

  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState<string | null>(getStoredUsername());

  const handleLogin = useCallback((name: string, _token: string) => {
    setUsername(name);
    setShowLogin(false);
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    setUsername(null);
  }, []);

  const lastMove = state.moveHistory.length > 0
    ? state.moveHistory[state.moveHistory.length - 1] ?? null
    : null;

  /** Piezas capturadas por blancas (piezas negras tomadas) */
  const capturedByWhite = state.moveHistory
    .filter(m => m.piece.color === 'white' && m.capturedPiece)
    .map(m => m.capturedPiece!);

  /** Piezas capturadas por negras (piezas blancas tomadas) */
  const capturedByBlack = state.moveHistory
    .filter(m => m.piece.color === 'black' && m.capturedPiece)
    .map(m => m.capturedPiece!);

  const getStatusText = (): string => {
    switch (state.status) {
      case 'check':
        return state.currentTurn === 'white' ? '¡Jaque al rey blanco!' : '¡Jaque al rey negro!';
      case 'checkmate': {
        const winner = state.currentTurn === 'white' ? 'Negras' : 'Blancas';
        return `¡Jaque Mate! ${winner} ganan`;
      }
      case 'stalemate':
        return 'Tablas — Ahogado';
      case 'timeout': {
        const winner = timedOutColor === 'white' ? 'Negras' : 'Blancas';
        return `⏱ ¡Tiempo agotado! ${winner} ganan`;
      }
      default:
        if (isAIThinking) return 'IA pensando...';
        return state.currentTurn === 'white' ? 'Turno de las Blancas' : 'Turno de las Negras';
    }
  };

  const getStatusClass = (): string => {
    switch (state.status) {
      case 'check': return 'status-bar--check';
      case 'checkmate': return 'status-bar--checkmate';
      case 'timeout': return 'status-bar--checkmate';
      case 'stalemate': return 'status-bar--stalemate';
      default: return 'status-bar--active';
    }
  };

  /** Clase CSS del timer según el tiempo restante */
  const getTimerClass = (time: number, isActive: boolean): string => {
    if (time <= 0) return 'player-timer player-timer--timeout';
    if (time <= 30 && isActive) return 'player-timer player-timer--low';
    return `player-timer ${isActive ? 'player-timer--active' : 'player-timer--inactive'}`;
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="app-logo">
          <span className="app-logo-icon">♔</span>
          <span className="app-logo-text">Chess Master</span>
        </div>

        <div className="app-header-actions">
          {username ? (
            <div className="user-badge">
              <div className="user-badge-avatar">
                {username[0]?.toUpperCase() ?? '?'}
              </div>
              <span className="user-badge-name">{username}</span>
              <span className="user-badge-rating">1200</span>
              <button className="btn btn--sm btn--secondary" onClick={handleLogout}>
                Salir
              </button>
            </div>
          ) : (
            <button className="btn btn--sm btn--primary" onClick={() => setShowLogin(true)} id="btn-login">
              Iniciar Sesión
            </button>
          )}
        </div>
      </header>

      {/* Main */}
      <main className="app-main">
        <div className="game-area">
          {/* Player bar — Negro (arriba) */}
          <div className={`player-bar ${state.currentTurn === 'black' ? 'player-bar--active' : ''}`}>
            <div className="player-info">
              {state.currentTurn === 'black' && <div className="turn-marker" />}
              <div className="player-avatar player-avatar--black">IA</div>
              <span className="player-name">
                {state.isAgainstAI ? `IA (${state.aiDifficulty})` : 'Negras'}
              </span>
            </div>
            <div className="player-captured">
              {capturedByBlack.map((piece, i) => (
                <span key={`cb-${i}`}>{getPieceSymbol(piece.type, piece.color)}</span>
              ))}
            </div>
            <div className={getTimerClass(blackTime, state.currentTurn === 'black')}>
              {formatTime(blackTime)}
            </div>
          </div>

          {/* Tablero */}
          <Board
            board={state.board}
            selectedPosition={state.selectedPosition}
            legalMoves={state.legalMoves}
            lastMove={lastMove}
            whiteKingInCheck={state.whiteKingInCheck}
            blackKingInCheck={state.blackKingInCheck}
            onSquareClick={handleSquareClick}
          />

          {/* Player bar — Blanco (abajo) */}
          <div className={`player-bar ${state.currentTurn === 'white' ? 'player-bar--active' : ''}`}>
            <div className="player-info">
              {state.currentTurn === 'white' && <div className="turn-marker" />}
              <div className="player-avatar player-avatar--white">
                {username ? username[0]?.toUpperCase() ?? 'J' : 'J'}
              </div>
              <span className="player-name">{username ?? 'Jugador'}</span>
            </div>
            <div className="player-captured">
              {capturedByWhite.map((piece, i) => (
                <span key={`cw-${i}`}>{getPieceSymbol(piece.type, piece.color)}</span>
              ))}
            </div>
            <div className={getTimerClass(whiteTime, state.currentTurn === 'white')}>
              {formatTime(whiteTime)}
            </div>
          </div>
        </div>

        {/* Panel lateral */}
        <aside className="side-panel">
          {/* Status */}
          <div className={`status-bar ${getStatusClass()}`}>
            {getStatusText()}
          </div>

          {/* Time control selector */}
          <div className="difficulty-selector">
            <div className="difficulty-label">Control de Tiempo</div>
            <div className="difficulty-options">
              {timeControls.map((tc) => (
                <button
                  key={tc.name}
                  id={`time-${tc.name}`}
                  className={`difficulty-option ${
                    selectedTimeControl.name === tc.name ? 'difficulty-option--active' : ''
                  }`}
                  onClick={() => setTimeControl(tc)}
                  title={`${tc.minutes} min + ${tc.increment}s`}
                >
                  {tc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Controles */}
          <GameControls
            aiDifficulty={state.aiDifficulty}
            canUndo={state.moveHistory.length > 0}
            isAIThinking={isAIThinking}
            onNewGame={newGame}
            onUndo={undoMove}
          />

          {/* Historial */}
          <MoveHistoryPanel moves={state.moveHistory} />
        </aside>
      </main>

      {/* Login */}
      {showLogin && (
        <LoginForm
          onLogin={handleLogin}
          onClose={() => setShowLogin(false)}
        />
      )}
    </div>
  );
};

export default App;
