import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { SecurityProvider } from './context/SecurityContext';

function App() {
  return (
    <BrowserRouter>
      <SecurityProvider>
        <AppRoutes />
      </SecurityProvider>
    </BrowserRouter>
  );
}

export default App;
