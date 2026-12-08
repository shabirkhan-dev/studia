import React from 'react';
import ReactDOM from 'react-dom/client';
import '@/shared/styles/theme.css';
import '@/shared/styles/solid-icons.css';
import App from '@/app/app';
import { initPWA } from '@/app/pwa/register-sw';

initPWA();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
