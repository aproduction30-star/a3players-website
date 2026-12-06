import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource-variable/manrope';
import App from './App.jsx';
import './style.css';

const path = window.location.pathname.replace(/\/+$/, '') || '/';
const identityCallback = /(?:^|[#&])(?:invite_token|recovery_token|confirmation_token|email_change_token|access_token)=/.test(window.location.hash);
if (identityCallback && path !== '/admin') {
  window.location.replace(`/admin${window.location.hash}`);
} else {
  const callbackPromise = path === '/admin' ? import('@netlify/identity').then(({ handleAuthCallback }) => handleAuthCallback()) : null;
  const root = document.getElementById('root');
  const app = <App path={path} callbackPromise={callbackPromise}/>;
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
