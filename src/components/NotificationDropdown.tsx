"use client";
import React, { useState } from 'react';
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button, Spinner } from '@heroui/react';
import { HiBell, HiCheckCircle } from 'react-icons/hi2';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  data?: string;
  senderId?: string;
  senderName?: string;
}

interface NotificationDropdownProps {
  unreadCount: number;
  onUnreadCountChange: (count: number) => void;
  sidebarMode?: boolean;
}

export default function NotificationDropdown({ unreadCount, onUnreadCountChange, sidebarMode = false }: NotificationDropdownProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/notifications');
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications || []);
        onUnreadCountChange(data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (notificationId?: string, markAll = false) => {
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notificationId,
          markAllAsRead: markAll
        })
      });

      if (response.ok) {
        if (markAll) {
          setNotifications(prev => prev.map(n => ({ ...n, read: true })));
          onUnreadCountChange(0);
        } else if (notificationId) {
          setNotifications(prev => 
            prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
          );
          onUnreadCountChange(Math.max(0, unreadCount - 1));
        }
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleDropdownOpenChange = (open: boolean) => {
    if (open) {
      fetchNotifications();
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
      case 'comment_like':
        return '❤️';
      case 'comment':
      case 'comment_reply':
        return '💬';
      case 'match':
        return '🎉';
      case 'message':
        return '💬';
      case 'payment_success':
        return '💳';
      case 'subscription':
        return '⭐';
      default:
        return '🔔';
    }
  };



  return (
    <Dropdown 
      placement={sidebarMode ? "right-start" : "bottom-end"} 
      onOpenChange={handleDropdownOpenChange}
    >
      <DropdownTrigger>
        <Button
          isIconOnly
          variant="light"
          className={sidebarMode 
            ? "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 relative text-gray-600 hover:text-green-700 hover:bg-green-50"
            : "p-3 rounded-full hover:bg-gray-100 transition-all duration-300 relative mr-2"
          }
        >
          <div className="relative">
            <HiBell className="w-6 h-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
        </Button>
      </DropdownTrigger>
      <DropdownMenu 
        aria-label="Notifications"
        className="max-h-96 overflow-y-auto"
        closeOnSelect={false}
      >
        <DropdownItem key="header" className="h-14 gap-2" textValue="Notifications Header">
          <div className="flex justify-between items-center w-full">
            <h3 className="font-semibold text-lg">Notifications</h3>
            {unreadCount > 0 && (
              <Button
                size="sm"
                variant="flat"
                color="primary"
                startContent={<HiCheckCircle className="w-4 h-4" />}
                onClick={() => markAsRead(undefined, true)}
              >
                Mark all read
              </Button>
            )}
          </div>
        </DropdownItem>
        
        {isLoading ? (
          <DropdownItem key="loading" textValue="Loading">
            <div className="flex items-center justify-center py-4">
              <Spinner size="sm" />
              <span className="ml-2">Loading notifications...</span>
            </div>
          </DropdownItem>
        ) : notifications.length === 0 ? (
          <DropdownItem key="empty" textValue="No notifications">
            <div className="text-center py-8 text-gray-500">
              <HiBell className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No notifications yet</p>
            </div>
          </DropdownItem>
        ) : (
          notifications.map((notification) => {
            // Extract senderId and postId from data field
            let senderId = notification.senderId;
            let postId: string | undefined;
            let postType: string | undefined;
            if (notification.data) {
              try {
                const parsedData = JSON.parse(notification.data);
                senderId = senderId || parsedData.senderId;
                postId = parsedData.postId;
                postType = parsedData.postType;
              } catch (error) {
                console.error('Error parsing notification data:', error);
              }
            }
            
            return (
              <DropdownItem
                key={notification.id}
                className={`py-3 ${!notification.read ? 'bg-blue-50' : ''}`}
                textValue={notification.title}
              >
                {(() => {
                  const getNotificationLink = () => {
                    // Prefer deep-linking to the specific post when available
                    const commentTypes = ['comment', 'comment_reply', 'comment_like'];
                    const likeTypes = ['like'];

                    if ((likeTypes.includes(notification.type) || commentTypes.includes(notification.type)) && postId) {
                      if (postType === 'group_post') {
                        return `/military-hub/posts/${postId}`;
                      }
                      return `/posts/${postId}`;
                    }
                    if (notification.type === 'message') {
                      return '/messages';
                    } else if (notification.type === 'like' || notification.type === 'match') {
                      return senderId && senderId.length > 10 ? `/public-profile/${senderId}` : '/matches';
                    } else if (senderId && senderId.length > 10) {
                      return `/public-profile/${senderId}`;
                    }
                    return null;
                  };
                  
                  const linkHref = getNotificationLink();
                  
                  const content = (
                    <div className="flex items-start gap-3 w-full">
                      <span className="text-2xl">{getNotificationIcon(notification.type)}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-sm">{notification.title}</h4>
                          {!notification.read && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mt-1">{notification.message}</p>
                        <p className="text-gray-400 text-xs mt-1">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  );
                  
                  return linkHref ? (
                    <Link 
                      href={linkHref}
                      className="cursor-pointer w-full hover:bg-gray-50 transition-colors"
                      onClick={() => {
                        if (!notification.read) {
                          markAsRead(notification.id);
                        }
                      }}
                    >
                      {content}
                    </Link>
                  ) : content;
                })()}
              </DropdownItem>
            );
          })
        )}
      </DropdownMenu>
    </Dropdown>
  );
}