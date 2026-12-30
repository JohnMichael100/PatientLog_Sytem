// Import the defineConfig helper from Vite
import { defineConfig } from 'vite';

// Import the official React plugin for Vite
import react from '@vitejs/plugin-react';

// Export the Vite configuration so the React app runs smoothly in VS Code
export default defineConfig({
  plugins: [react()],
  server: {
    // Default local development port
    port: 5173,
    // Automatically open the browser when running 'npm run dev'
    open: true
  }
});
