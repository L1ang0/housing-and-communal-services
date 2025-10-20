import React, { createContext, useContext } from 'react';
import { useUserActivity } from '../hooks/useUserActivity';
import { useAuth } from '../hooks/useAuth';

const ActivityContext = createContext('offline');

export const ActivityProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const status = useUserActivity();

  // Статус отслеживается только для залогиненных пользователей
  const providedStatus = isAuthenticated ? status : 'offline';

  return (
    <ActivityContext.Provider value={providedStatus}>
      {children}
    </ActivityContext.Provider>
  );
};

export const useActivity = () => useContext(ActivityContext);