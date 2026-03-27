// ============================================
// MoveHistory.ts — Historial de movimientos (Pila / Stack)
// ============================================
// ESTRUCTURA DE DATOS: Pila (Stack) — LIFO
// Permite push (agregar movimiento), pop (deshacer último),
// peek (ver último sin quitar), y convertir a lista para display.

import { Move } from './types';

/**
 * ESTRUCTURA DE DATOS: Implementación de Pila (Stack)
 * para el historial de movimientos con capacidad de deshacer.
 * 
 * - push(): Agregar un movimiento al historial (O(1))
 * - pop(): Deshacer el último movimiento (O(1))
 * - peek(): Ver el último movimiento sin eliminarlo (O(1))
 * - toArray(): Obtener todos los movimientos como lista (O(n))
 * - size: Número de movimientos en el historial
 * 
 * Usa un array interno como backing store, aprovechando
 * que Array.push() y Array.pop() en JS son O(1) amortizado.
 */
export class MoveHistory {
  /** Almacenamiento interno de la pila */
  private stack: Move[] = [];

  /**
   * Empuja un movimiento al tope de la pila.
   * Complejidad: O(1) amortizado
   */
  push(move: Move): void {
    this.stack.push(move);
  }

  /**
   * Retira y retorna el último movimiento de la pila.
   * Complejidad: O(1)
   * @returns El último movimiento, o undefined si la pila está vacía
   */
  pop(): Move | undefined {
    return this.stack.pop();
  }

  /**
   * Retorna el último movimiento sin retirarlo de la pila.
   * Complejidad: O(1)
   * @returns El último movimiento, o null si la pila está vacía
   */
  peek(): Move | null {
    if (this.stack.length === 0) return null;
    return this.stack[this.stack.length - 1] ?? null;
  }

  /**
   * Retorna el número de movimientos en el historial.
   */
  get size(): number {
    return this.stack.length;
  }

  /**
   * Verifica si la pila está vacía.
   */
  isEmpty(): boolean {
    return this.stack.length === 0;
  }

  /**
   * Convierte la pila a un array legible (del primero al último).
   * Complejidad: O(n)
   */
  toArray(): Move[] {
    return [...this.stack];
  }

  /**
   * Limpia toda la historia.
   */
  clear(): void {
    this.stack = [];
  }

  /**
   * Obtiene el último movimiento que involucra posiciones from/to.
   * Útil para detectar en passant.
   */
  getLastMove(): { from: { row: number; col: number }; to: { row: number; col: number } } | null {
    const last = this.peek();
    if (!last) return null;
    return { from: last.from, to: last.to };
  }
}
