import { useState, useEffect, useCallback, useRef } from 'react';

const AWAY_TIMEOUT = 60 * 1000; // 1 минута
const OFFLINE_TIMEOUT = 5 * 60 * 1000; // 5 минут

export const useUserActivity = () => {
  const [status, setStatus] = useState('online');
  const activityTimer = useRef(null);

  const resetTimer = useCallback(() => {
    clearTimeout(activityTimer.current);
  }, []);

  const startTimers = useCallback(() => {
    resetTimer();
    activityTimer.current = setTimeout(() => {
      setStatus('away');
      activityTimer.current = setTimeout(() => {
        setStatus('offline');
      }, OFFLINE_TIMEOUT - AWAY_TIMEOUT);
    }, AWAY_TIMEOUT);
  }, [resetTimer]);

  const handleActivity = useCallback(() => {
    setStatus('online');
    startTimers();
  }, [startTimers]);

  useEffect(() => {
    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll'];
    
    activityEvents.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    // Запускаем таймеры при первой загрузке
    handleActivity();

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      resetTimer();
    };
  }, [handleActivity, resetTimer]);

  return status;
};