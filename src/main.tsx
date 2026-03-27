// ============================================
// main.tsx — Punto de entrada de la aplicación React
// ============================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Importar estilos en orden
import './styles/index.css';
import './styles/board.css';
import './styles/components.css';

// Montar la aplicación React en el DOM
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento #root en el DOM');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
