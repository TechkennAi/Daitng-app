"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

interface NotificationCounts {
  unreadMessages: number;
  unreadNotifications: number;
}

// Centralized notification hook to prevent multiple polling
let globalPollingInterval: ReturnType<typeof setInterval> | null = null;
const subscribers: Set<(counts: NotificationCounts) => void> = new Set();
let currentCounts: NotificationCounts = { unreadMessages: 0, unreadNotifications: 0 };

const fetchNotificationCounts = async (): Promise<NotificationCounts> => {
  try {
    const [messagesResponse, notificationsResponse] = await Promise.all([
      fetch('/api/messages/unread-count'),
      fetch('/api/notifications')
    ]);

    const messagesData = messagesResponse.ok ? await messagesResponse.json() : { count: 0 };
    const notificationsData = notificationsResponse.ok ? await notificationsResponse.json() : { unreadCount: 0 };

    return {
      unreadMessages: messagesData.count || 0,
      unreadNotifications: notificationsData.unreadCount || 0
    };
  } catch (error) {
    console.error('Error fetching notification counts:', error);
    return { unreadMessages: 0, unreadNotifications: 0 };
  }
};

const notifySubscribers = (counts: NotificationCounts) => {
  currentCounts = counts;
  subscribers.forEach(callback => callback(counts));
};

const startGlobalPolling = () => {
  if (globalPollingInterval) return;

  const POLL_INTERVAL_MS = 30000; // 30s to reduce server load

  const tick = async () => {
    // Pause polling when tab is hidden to cut queries
    if (document.visibilityState === 'hidden') return;

    if (subscribers.size > 0) {
      const counts = await fetchNotificationCounts();
      notifySubscribers(counts);
    }
  };

  globalPollingInterval = setInterval(tick, POLL_INTERVAL_MS);
};

const stopGlobalPolling = () => {
  if (globalPollingInterval) {
    clearInterval(globalPollingInterval);
    globalPollingInterval = null;
  }
};

// Global refresh function that can be called from anywhere
export const refreshNotificationCounts = async () => {
  const newCounts = await fetchNotificationCounts();
  notifySubscribers(newCounts);
  return newCounts;
};

export const useNotifications = () => {
  const { data: session } = useSession();
  const [counts, setCounts] = useState<NotificationCounts>(currentCounts);

  const updateCounts = useCallback((newCounts: NotificationCounts) => {
    setCounts(newCounts);
  }, []);

  const refreshCounts = useCallback(async () => {
    if (session?.user) {
      return await refreshNotificationCounts();
    }
  }, [session?.user]);

  useEffect(() => {
    if (!session?.user) {
      setCounts({ unreadMessages: 0, unreadNotifications: 0 });
      return;
    }

    // Subscribe to global notifications
    subscribers.add(updateCounts);
    
    // Initial fetch
    refreshCounts();
    
    // Start global polling if not already started
    startGlobalPolling();

    return () => {
      subscribers.delete(updateCounts);
      
      // Stop polling if no more subscribers
      if (subscribers.size === 0) {
        stopGlobalPolling();
      }
    };
  }, [session?.user, updateCounts, refreshCounts]);

  return {
    unreadMessages: counts.unreadMessages,
    unreadNotifications: counts.unreadNotifications,
    refreshCounts
  };
};
