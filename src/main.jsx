// Import React and ReactDOM client renderer
import React from 'react';
import ReactDOM from 'react-dom/client';

// Import global CSS tokens and base resets first
import './styles/global.css';

// Import the root App component
import { App } from './App';

// Mount the React application into the #root div in index.html
const rootElement = document.getElementById('root');
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
