import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';
import { AuthProvider } from './shared/context/AuthContext'; 
import { ActivityProvider } from './shared/context/ActivityContext';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AuthProvider>
      <ActivityProvider>
        <RouterProvider router={router} />
      </ActivityProvider>
    </AuthProvider>
  </React.StrictMode>
);