import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';
import { AuthProvider } from './shared/context/AuthContext'; 
import { ActivityProvider } from './shared/context/ActivityContext';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import './index.css';

const stripePromise = loadStripe('pk_test_51SNcDWCEHO7zBNtYVLZojtod7QQw3cL3V9LjksFRF9qHq6JmxacZzHn3N0Jm4QTsmBlTsmIXneQJbobE0L123eQX00Ydl8FaUf');
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AuthProvider>
    <Elements stripe={stripePromise}>
      <ActivityProvider>
        <RouterProvider router={router} />
      </ActivityProvider>
      </Elements>
    </AuthProvider>
  </React.StrictMode>
);