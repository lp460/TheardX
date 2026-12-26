import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/styles/globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { WebI18nProvider } from '@/web/i18n';
import { PrivacyPage } from '@/web/PrivacyPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <WebI18nProvider>
        <PrivacyPage />
      </WebI18nProvider>
    </ErrorBoundary>
  </StrictMode>,
);
