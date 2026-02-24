// Forçar HTTPS em produção
if (location.protocol === 'http:' && location.hostname !== 'localhost' && !location.hostname.includes('127.0.0.1')) {
  location.replace(`https:${location.href.substring(location.protocol.length)}`);
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ClerkProvider } from '@clerk/react-router';
import App from './App.tsx';
import './index.css';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Clerk Publishable Key (VITE_CLERK_PUBLISHABLE_KEY)');
}

const startApp = () => {
  const root = createRoot(document.getElementById("root")!);
  root.render(
    <StrictMode>
      <BrowserRouter>
        <ClerkProvider
          publishableKey={PUBLISHABLE_KEY}
          afterSignOutUrl="/"
          signInUrl="/login"
          signUpUrl="/cadastro"
          signInForceRedirectUrl="/"
          signUpForceRedirectUrl="/"
        >
          <App />
        </ClerkProvider>
      </BrowserRouter>
    </StrictMode>
  );
};

startApp();
