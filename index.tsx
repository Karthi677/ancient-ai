import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundarySimple } from './components/ErrorBoundarySimple';
import { OfflineModeProvider } from './contexts/OfflineModeContext';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Could not find root element to mount to");

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundarySimple>
      <OfflineModeProvider>
        <App />
      </OfflineModeProvider>
    </ErrorBoundarySimple>
  </React.StrictMode>
);


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then(reg => console.log('SW registered:', reg.scope))
      .catch(err => console.log('SW failed:', err));
  });
}
