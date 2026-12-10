/// <reference lib="dom" />
import React from 'react';
import { createRoot } from 'react-dom/client';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import App from '../App';

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <SafeAreaProvider
        initialMetrics={{
          frame: {
            x: 0,
            y: 0,
            width: window.innerWidth,
            height: window.innerHeight,
          },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}>
        <App />
      </SafeAreaProvider>
    </React.StrictMode>,
  );
}
