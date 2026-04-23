/**
 * @file Root application component
 * @description Wraps the application with routing and global providers
 * @module App
 */

import { BrowserRouter } from 'react-router-dom';
import AppRouter from '@routes/AppRouter';

/**
 * Main application component
 * Provides routing context and renders the app router
 */
function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;
