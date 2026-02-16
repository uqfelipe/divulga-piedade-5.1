// Forçar HTTPS em produção
if (location.protocol === 'http:' && location.hostname !== 'localhost' && !location.hostname.includes('127.0.0.1')) {
  location.replace(`https:${location.href.substring(location.protocol.length)}`);
}

import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { periodicCleanup } from './utils/cleanLogout';

// Function to report web vitals
const reportWebVitals = (metric: any) => {
  if (import.meta.env.DEV) {
    console.log(metric);
  }
};


// Configurar limpeza periódica de armazenamento
setInterval(async () => {
  await periodicCleanup();
}, 60 * 60 * 1000); // A cada 1 hora

// Executar limpeza ao carregar
window.addEventListener('load', async () => {
  await periodicCleanup();
});

// Usar uma função para iniciar a aplicação no momento certo
const startApp = () => {
  // Create root and render the app
  const root = createRoot(document.getElementById("root")!);
  root.render(<App />);
  
  // Adicionar monitoramento de performance após o carregamento
  window.addEventListener('load', () => {
    // Use requestIdleCallback to measure after page load
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(() => {
        const { performance } = window;
        if (performance) {
          const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          if (navEntry) {
            // Report TTI (Time to Interactive)
            const tti = navEntry.domInteractive;
            reportWebVitals({ name: 'tti', value: tti });
            
            // Report LCP (Largest Contentful Paint)
            const lcpEntries = performance.getEntriesByType('paint');
            const lcpEntry = lcpEntries.find(entry => entry.name === 'largest-contentful-paint');
            if (lcpEntry) {
              reportWebVitals({ name: 'lcp', value: lcpEntry.startTime });
            }
          }
        }
      });
    }
  });
};

// Iniciar o aplicativo
startApp();
