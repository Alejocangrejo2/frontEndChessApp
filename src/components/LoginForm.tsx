// ============================================
// LoginForm.tsx — Formulario de login/registro
// ============================================
// Manejo de JWT: guarda token en localStorage
// y envía como Bearer token en cada request.

import React, { useState } from 'react';

interface LoginFormProps {
  onLogin: (username: string, token: string) => void;
  onClose: () => void;
}

/**
 * Formulario de autenticación con toggle login/registro.
 * Conecta con el backend Spring Boot para JWT.
 */
export const LoginForm: React.FC<LoginFormProps> = ({ onLogin, onClose }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /** Base URL de la API (vacío en dev, URL completa en producción) */
  const API_BASE = `${(import.meta.env.VITE_API_URL as string) ?? ''}/api/auth`;

  /**
   * Maneja el envío del formulario.
   * POST /api/auth/login o POST /api/auth/register
   * Guarda el JWT token en localStorage.
   */
  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? `${API_BASE}/register` : `${API_BASE}/login`;
      const body = isRegister
        ? { username, email, password }
        : { username, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          (errorData as { message?: string })?.message ??
          `Error ${response.status}: ${response.statusText}`
        );
      }

      const data = await response.json() as { token: string; username: string };

      // Guardar JWT token en localStorage
      localStorage.setItem('chess_jwt_token', data.token);
      localStorage.setItem('chess_username', data.username);

      onLogin(data.username, data.token);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error de conexión';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-card" onClick={(e) => e.stopPropagation()}>
        <h2 className="auth-title gradient-text">
          {isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'}
        </h2>
        <p className="auth-subtitle">
          {isRegister
            ? 'Regístrate para guardar tus partidas'
            : 'Ingresa para continuar jugando'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="auth-username">
              Usuario
            </label>
            <input
              id="auth-username"
              className="form-input"
              type="text"
              placeholder="Tu nombre de usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-email">
                Email
              </label>
              <input
                id="auth-email"
                className="form-input"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Contraseña
            </label>
            <input
              id="auth-password"
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={loading}
          >
            {loading
              ? 'Procesando...'
              : isRegister
                ? 'Registrarse'
                : 'Entrar'}
          </button>
        </form>

        <div className="auth-toggle">
          <button
            className="auth-toggle-btn"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
          >
            {isRegister
              ? '¿Ya tienes cuenta? Inicia sesión'
              : '¿No tienes cuenta? Regístrate'}
          </button>
        </div>
      </div>
    </div>
  );
};
