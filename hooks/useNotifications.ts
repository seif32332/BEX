import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { socketService } from '../services/socketService';
import type { Notification } from '../types';

export const useNotifications = () => {
  const [data, setData] = useState<Notification[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Fetch initial data
    api.fetchNotifications()
      .then(notifications => {
        if (isMounted) setData(notifications);
      })
      .catch(err => {
        if (isMounted) setError("Failed to fetch notifications");
        console.error(err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    const handleNotificationsUpdate = (updatedNotifications: Notification[]) => {
        if(isMounted) {
            setData(updatedNotifications);
        }
    };
    socketService.on('notifications-updated', handleNotificationsUpdate);

    return () => {
      isMounted = false;
      socketService.off('notifications-updated', handleNotificationsUpdate);
    };
  }, []);

  return { data, isLoading, error };
};