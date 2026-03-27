// ============================================
// useChessTimer.ts — Hook de reloj de ajedrez
// ============================================
// Timer funcional con soporte para múltiples controles
// de tiempo: Bullet, Blitz, Rapid, Classical.

import { useState, useRef, useCallback, useEffect } from 'react';
import { PieceColor, TimeControl } from '../engine/types';

/** Controles de tiempo disponibles */
export const TIME_CONTROLS: TimeControl[] = [
  { name: 'bullet', label: '1+0', minutes: 1, increment: 0 },
  { name: 'blitz', label: '3+2', minutes: 3, increment: 2 },
  { name: 'rapid', label: '10+0', minutes: 10, increment: 0 },
  { name: 'classical', label: '15+10', minutes: 15, increment: 10 },
];

interface UseChessTimerReturn {
  whiteTime: number;
  blackTime: number;
  activeColor: PieceColor | null;
  selectedTimeControl: TimeControl;
  isTimerRunning: boolean;
  timedOutColor: PieceColor | null;
  formatTime: (seconds: number) => string;
  setTimeControl: (tc: TimeControl) => void;
  startTimer: () => void;
  switchTurn: (newTurn: PieceColor) => void;
  stopTimer: () => void;
  resetTimer: (tc?: TimeControl) => void;
  clearTimeout: () => void;
}

/**
 * Hook que maneja el reloj de ajedrez.
 * Cuando un timer llega a 0, señala timeout.
 */
export function useChessTimer(): UseChessTimerReturn {
  const [selectedTimeControl, setSelectedTimeControl] = useState<TimeControl>(TIME_CONTROLS[1]!);
  const [whiteTime, setWhiteTime] = useState(selectedTimeControl.minutes * 60);
  const [blackTime, setBlackTime] = useState(selectedTimeControl.minutes * 60);
  const [activeColor, setActiveColor] = useState<PieceColor | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timedOutColor, setTimedOutColor] = useState<PieceColor | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const formatTime = useCallback((seconds: number): string => {
    if (seconds < 0) seconds = 0;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const startTimer = useCallback(() => {
    setIsTimerRunning(true);
    setActiveColor('white');
  }, []);

  const switchTurn = useCallback((newTurn: PieceColor) => {
    const justMoved = newTurn === 'white' ? 'black' : 'white';
    if (selectedTimeControl.increment > 0 && isTimerRunning) {
      if (justMoved === 'white') {
        setWhiteTime(prev => prev + selectedTimeControl.increment);
      } else {
        setBlackTime(prev => prev + selectedTimeControl.increment);
      }
    }
    setActiveColor(newTurn);
    if (!isTimerRunning) {
      setIsTimerRunning(true);
    }
  }, [selectedTimeControl, isTimerRunning]);

  const stopTimer = useCallback(() => {
    setIsTimerRunning(false);
    setActiveColor(null);
  }, []);

  const resetTimer = useCallback((tc?: TimeControl) => {
    const timeControl = tc ?? selectedTimeControl;
    setWhiteTime(timeControl.minutes * 60);
    setBlackTime(timeControl.minutes * 60);
    setActiveColor(null);
    setIsTimerRunning(false);
    setTimedOutColor(null);
    if (tc) setSelectedTimeControl(tc);
  }, [selectedTimeControl]);

  const clearTimeoutState = useCallback(() => {
    setTimedOutColor(null);
  }, []);

  /** Interval que decrementa el timer activo cada segundo */
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (isTimerRunning && activeColor) {
      intervalRef.current = setInterval(() => {
        if (activeColor === 'white') {
          setWhiteTime(prev => {
            if (prev <= 1) {
              setIsTimerRunning(false);
              setTimedOutColor('white');
              return 0;
            }
            return prev - 1;
          });
        } else {
          setBlackTime(prev => {
            if (prev <= 1) {
              setIsTimerRunning(false);
              setTimedOutColor('black');
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTimerRunning, activeColor]);

  const handleSetTimeControl = useCallback((tc: TimeControl) => {
    resetTimer(tc);
  }, [resetTimer]);

  return {
    whiteTime,
    blackTime,
    activeColor,
    selectedTimeControl,
    isTimerRunning,
    timedOutColor,
    formatTime,
    setTimeControl: handleSetTimeControl,
    startTimer,
    switchTurn,
    stopTimer,
    resetTimer,
    clearTimeout: clearTimeoutState,
  };
}
