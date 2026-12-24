import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import App from './App';
import { cadasTheme } from './theme';
import '@mantine/core/styles.css';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MantineProvider theme={cadasTheme} defaultColorScheme="light">
      <App />
    </MantineProvider>
  </React.StrictMode>,
);
