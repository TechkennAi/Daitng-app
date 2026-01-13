"use client";
import React, { useState, useEffect } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, Button, Avatar, Chip } from '@heroui/react';
import { HiBell, HiHeart, HiChatBubbleLeftRight, HiUserPlus, HiStar, HiCheckCircle } from 'react-icons/hi2';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';

interface Notification {
  id: string;
  type: 'like' | 'message' | 'match' | 'profile_view' | 'comment' | 'payment_success' | 'subscription';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  senderId?: string;
  data?: string;
}

interface NotificationsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const NotificationsModal: React.FC<NotificationsModalProps> = ({ isOpen, onOpenChange }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/notifications');
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications || []);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId?: string, markAll: boolean = false) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notificationId,
          markAllAsRead: markAll
        }),
      });

      if (response.ok) {
        if (markAll) {
          setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        } else if (notificationId) {
          setNotifications(prev =>
            prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
          );
        }
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read if unread
    if (!notification.read) {
      await markAsRead(notification.id);
    }

    // Extract postId and postType from data when present
    let postId: string | undefined;
    let postType: string | undefined;
    if (notification.data) {
      try {
        const parsed = JSON.parse(notification.data);
        if (parsed && typeof parsed.postId === 'string') {
          postId = parsed.postId;
        }
        if (parsed && typeof parsed.postType === 'string') {
          postType = parsed.postType;
        }
      } catch (e) {
        console.warn('Failed to parse notification data', e);
      }
    }

    // Navigate based on notification type
    switch (notification.type) {
      case 'message':
        if (notification.senderId) {
          router.push(`/messages?userId=${notification.senderId}`);
        } else {
          router.push('/messages');
        }
        break;
      case 'like':
        // Prefer navigating to the post if available
        if (postId) {
          if (postType === 'group_post') {
            router.push(`/military-hub/posts/${postId}`);
          } else {
            router.push(`/posts/${postId}`);
          }
        } else if (notification.senderId) {
          router.push(`/public-profile/${notification.senderId}`);
        } else {
          router.push('/matches');
        }
        break;
      case 'comment':
      case 'comment_reply':
      case 'comment_like':
        if (postType === 'group_post' && postId) {
          router.push(`/military-hub/posts/${postId}`);
        } else {
          router.push(postId ? `/posts/${postId}` : '/feed');
        }
        break;
      case 'profile_view':
        if (notification.senderId) {
          router.push(`/public-profile/${notification.senderId}`);
        } else {
          router.push('/matches');
        }
        break;
      case 'match':
        router.push('/matches');
        break;
      default:
        // For unknown types, go to home
        router.push('/home');
        break;
    }

    // Close the modal after navigation
    onOpenChange(false);
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <HiHeart className="w-5 h-5 text-red-500" />;
      case 'message':
        return <HiChatBubbleLeftRight className="w-5 h-5 text-blue-500" />;
      case 'comment':
      case 'comment_reply':
        return <HiChatBubbleLeftRight className="w-5 h-5 text-gray-700" />;
      case 'comment_like':
        return <HiHeart className="w-5 h-5 text-red-500" />;
      case 'match':
        return <HiStar className="w-5 h-5 text-yellow-500" />;
      case 'profile_view':
        return <HiUserPlus className="w-5 h-5 text-green-500" />;
      case 'payment_success':
        return <HiStar className="w-5 h-5 text-green-600" />;
      case 'subscription':
        return <HiStar className="w-5 h-5 text-purple-500" />;
      default:
        return <HiBell className="w-5 h-5 text-gray-500" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Modal 
      isOpen={isOpen} 
      onOpenChange={onOpenChange}
      size="md"
      scrollBehavior="inside"
      placement="top"
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center justify-between gap-2 pr-8">
              <div className="flex items-center gap-2">
                <HiBell className="w-5 h-5" />
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <Chip size="sm" color="danger" variant="solid">
                    {unreadCount}
                  </Chip>
                )}
              </div>
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="light"
                  color="primary"
                  startContent={<HiCheckCircle className="w-4 h-4" />}
                  onPress={() => markAsRead(undefined, true)}
                >
                  Mark all read
                </Button>
              )}
            </ModalHeader>
            <ModalBody className="p-0">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                  <p>Loading notifications...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                  <HiBell className="w-12 h-12 mb-2 opacity-50" />
                  <p>No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                        !notification.read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                      }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar
                          src="/placeholder-avatar.jpg"
                          alt="User"
                          size="sm"
                          className="flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {getNotificationIcon(notification.type)}
                            <h4 className="text-sm font-semibold text-gray-900 truncate">
                              {notification.title}
                            </h4>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default NotificationsModal;