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
        return '❤️';
      case 'match':
        return '🎉';
      case 'message':
        return '💬';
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
            // Extract senderId from data field
            let senderId = notification.senderId;
            if (!senderId && notification.data) {
              try {
                const parsedData = JSON.parse(notification.data);
                senderId = parsedData.senderId;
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
                {senderId && senderId.length > 10 ? (
                <Link 
                  href={`/public-profile/${senderId}`}
                  className="flex items-start gap-3 cursor-pointer w-full hover:bg-gray-50 transition-colors"
                  onClick={() => {
                    if (!notification.read) {
                      markAsRead(notification.id);
                    }
                  }}
                >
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
                </Link>
              ) : (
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
              )}
              </DropdownItem>
            );
          })
        )}
      </DropdownMenu>
    </Dropdown>
  );
}