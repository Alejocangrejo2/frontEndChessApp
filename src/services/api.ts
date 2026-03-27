// ============================================
// api.ts — Cliente base para comunicación con el backend
// ============================================
// Wrapper sobre fetch que agrega automáticamente:
// - JWT token como Bearer en el header Authorization
// - Content-Type: application/json
// - Manejo de errores centralizado

/**
 * Base URL de la API.
 * - En desarrollo: vacío (usa el proxy de Vite → localhost:8080)
 * - En producción: URL completa del backend en Railway
 * 
 * Se configura con la variable de entorno VITE_API_URL.
 */
const API_BASE_URL = import.meta.env.VITE_API_URL as string ?? '';

/**
 * Obtiene el JWT token almacenado en localStorage.
 */
function getAuthToken(): string | null {
  return localStorage.getItem('chess_jwt_token');
}

/**
 * Construye los headers para cada request.
 * Incluye el JWT token si existe.
 */
function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const token = getAuthToken();
  if (token) {
    // Enviar JWT como Bearer token
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Realiza una petición GET al backend.
 * 
 * @param path - Ruta relativa (e.g., "/api/game/123/state")
 * @returns Datos de la respuesta parseados como JSON
 */
export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: buildHeaders(),
  });

  if (!response.ok) {
    await handleApiError(response);
  }

  return response.json() as Promise<T>;
}

/**
 * Realiza una petición POST al backend.
 * 
 * @param path - Ruta relativa
 * @param body - Cuerpo de la petición (se serializa a JSON)
 * @returns Datos de la respuesta parseados como JSON
 */
export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: buildHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    await handleApiError(response);
  }

  return response.json() as Promise<T>;
}

/**
 * Maneja errores de la API de forma centralizada.
 * Si el token ha expirado (401), limpia localStorage.
 */
async function handleApiError(response: Response): Promise<never> {
  // Si el token expiró, limpiar sesión
  if (response.status === 401) {
    localStorage.removeItem('chess_jwt_token');
    localStorage.removeItem('chess_username');
  }

  let message = `Error ${response.status}: ${response.statusText}`;

  try {
    const errorBody = await response.json() as { message?: string };
    if (errorBody.message) {
      message = errorBody.message;
    }
  } catch {
    // Si no se puede parsear el body, usar el mensaje por defecto
  }

  throw new Error(message);
}

/**
 * Verifica si el usuario está autenticado (tiene token).
 */
export function isAuthenticated(): boolean {
  return getAuthToken() !== null;
}

/**
 * Cierra sesión eliminando el token de localStorage.
 */
export function logout(): void {
  localStorage.removeItem('chess_jwt_token');
  localStorage.removeItem('chess_username');
}

/**
 * Obtiene el nombre de usuario almacenado.
 */
export function getStoredUsername(): string | null {
  return localStorage.getItem('chess_username');
}
