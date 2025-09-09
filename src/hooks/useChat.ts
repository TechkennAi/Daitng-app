'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { pusherClient } from '@/lib/pusher';

interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  sender: {
    id: string;
    name: string | null;
    image: string | null;
  };
  status?: 'sending' | 'sent' | 'failed';
}

interface UseChat {
  messages: Message[];
  sendMessage: (content: string, receiverId: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export function useChat(otherUserId?: string): UseChat {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch existing messages
  const fetchMessages = useCallback(async () => {
    if (!otherUserId || !session?.user?.id) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/messages?userId=${otherUserId}`);
      if (!response.ok) throw new Error('Failed to fetch messages');
      
      const data = await response.json();
      setMessages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch messages');
    } finally {
      setIsLoading(false);
    }
  }, [otherUserId, session?.user?.id]);

  // Send a new message
  const sendMessage = useCallback(async (content: string, receiverId: string) => {
    if (!session?.user?.id) {
      setError('You must be logged in to send messages');
      return;
    }

    if (!content.trim()) return;

    setIsLoading(true);
    
    // Create optimistic message for immediate UI feedback
    const optimisticMessage = {
      id: `temp-${Date.now()}`,
      content: content.trim(),
      senderId: session.user.id,
      createdAt: new Date().toISOString(),
      sender: {
        id: session.user.id,
        name: session.user.name || 'You',
        image: session.user.image
      },
      status: 'sending'
    };
    
    // Add optimistic message immediately
    setMessages(prev => [...prev, optimisticMessage]);

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: content.trim(),
          receiverId,
        }),
      });

      if (!response.ok) throw new Error(`Failed to send message: ${response.status}`);
      
      const newMessage = await response.json();
      
      // Replace optimistic message with real message
      setMessages(prev => 
        prev.map(msg => 
          msg.id === optimisticMessage.id 
            ? { ...newMessage, status: 'sent' }
            : msg
        )
      );
      
      console.log('Message sent successfully:', newMessage);
    } catch (err) {
      console.error('Error sending message:', err);
      
      // Mark optimistic message as failed
      setMessages(prev => 
        prev.map(msg => 
          msg.id === optimisticMessage.id 
            ? { ...msg, status: 'failed' }
            : msg
        )
      );
      
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.id]);

  // Set up Pusher subscription for real-time messages with fallback polling
  useEffect(() => {
    if (!session?.user?.id) return;

    let channel: any;
    let pollingInterval: NodeJS.Timeout;

    try {
      // Try to set up Pusher real-time messaging
      channel = pusherClient.subscribe(`private-chat-${session.user.id}`);
      
      const handleNewMessage = (message: Message) => {
        console.log('Received new message via Pusher:', message);
        setMessages(prev => {
          // Avoid duplicates
          if (prev.some(m => m.id === message.id)) return prev;
          return [...prev, message];
        });
      };

      channel.bind('new-message', handleNewMessage);
      
      // Handle Pusher connection errors
      channel.bind('pusher:subscription_error', (error: any) => {
        console.warn('Pusher subscription error:', error);
      });
    } catch (error) {
      console.warn('Pusher connection failed, falling back to polling:', error);
    }

    // Fallback: Poll for new messages every 30 seconds (reduced frequency)
    pollingInterval = setInterval(async () => {
      if (otherUserId && session?.user?.id) {
        try {
          const response = await fetch(`/api/messages?userId=${otherUserId}`);
          if (response.ok) {
            const data = await response.json();
            // Only update if there are actually new messages
            setMessages(prev => {
              if (JSON.stringify(prev) !== JSON.stringify(data)) {
                return data;
              }
              return prev;
            });
          }
        } catch (error) {
          console.warn('Polling fetch failed:', error);
        }
      }
    }, 30000);

    return () => {
      if (channel) {
        try {
          channel.unbind_all();
          pusherClient.unsubscribe(`private-chat-${session.user.id}`);
        } catch (error) {
          console.warn('Error cleaning up Pusher:', error);
        }
      }
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [session?.user?.id, otherUserId]);

  // Fetch messages when otherUserId changes
  useEffect(() => {
    if (otherUserId && session?.user?.id) {
      fetchMessages();
    }
  }, [otherUserId, session?.user?.id, fetchMessages]);

  return {
    messages,
    sendMessage,
    isLoading,
    error,
  };
}