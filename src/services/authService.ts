// ============================================
// authService.ts — Servicio de autenticación
// ============================================
// Maneja login, registro, y estado de sesión JWT.

import { apiPost } from './api';

/** Respuesta del login/register */
interface AuthResponse {
  token: string;
  username: string;
  rating: number;
}

/**
 * Registra un nuevo usuario.
 * POST /api/auth/register
 */
export async function register(
  username: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  return apiPost<AuthResponse>('/api/auth/register', {
    username,
    email,
    password,
  });
}

/**
 * Inicia sesión.
 * POST /api/auth/login
 */
export async function login(
  username: string,
  password: string
): Promise<AuthResponse> {
  return apiPost<AuthResponse>('/api/auth/login', {
    username,
    password,
  });
}
