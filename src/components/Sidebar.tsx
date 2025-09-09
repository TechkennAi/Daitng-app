"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HiUsers, HiChatBubbleLeftRight, HiHeart, HiBell } from 'react-icons/hi2';
import { GiMilitaryFort } from 'react-icons/gi';
import { Tooltip } from '@heroui/react';
import { useSession } from 'next-auth/react';
import NotificationDropdown from './NotificationDropdown';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
}

const sidebarItems: SidebarItem[] = [
  {
    id: 'browse',
    label: 'Browse Members',
    icon: <HiUsers className="w-6 h-6" />,
    href: '/browse'
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: <HiChatBubbleLeftRight className="w-6 h-6" />,
    href: '/messages'
  },
  {
    id: 'matches',
    label: 'Matches',
    icon: <HiHeart className="w-6 h-6" />,
    href: '/matches'
  },
  {
    id: 'military-hub',
    label: 'Military Hub',
    icon: <GiMilitaryFort className="w-6 h-6" />,
    href: '/military-hub'
  }
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  // Fetch unread message count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (session?.user) {
        try {
          const response = await fetch('/api/messages/unread-count');
          if (response.ok) {
            const data = await response.json();
            setUnreadMessageCount(data.unreadCount || 0);
          }
        } catch (error) {
          console.error('Error fetching unread message count:', error);
        }
      }
    };

    fetchUnreadCount();
    
    // Poll for new messages every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    
    return () => clearInterval(interval);
  }, [session]);

  // Fetch notification count
  useEffect(() => {
    const fetchNotificationCount = async () => {
      if (session?.user) {
        try {
          const response = await fetch('/api/notifications');
          if (response.ok) {
            const data = await response.json();
            setUnreadNotificationCount(data.unreadCount || 0);
          }
        } catch (error) {
          console.error('Error fetching notifications:', error);
        }
      }
    };

    fetchNotificationCount();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotificationCount, 30000);
    
    return () => clearInterval(interval);
  }, [session]);

  return (
    <div className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-20 bg-white/90 backdrop-blur-md border-r border-gray-200 shadow-lg z-30 flex flex-col items-center py-6">
      {/* Logo */}
      <div className="mb-6">
        <div className="w-12 h-12 bg-gradient-to-r from-green-700 to-yellow-600 rounded-xl flex items-center justify-center">
          <GiMilitaryFort className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* Notifications - positioned right after logo */}
      {session && (
        <div className="mb-6">
          <Tooltip content="Notifications" placement="right">
            <div className="relative">
              <NotificationDropdown 
                unreadCount={unreadNotificationCount} 
                onUnreadCountChange={setUnreadNotificationCount}
                sidebarMode={true}
              />
            </div>
          </Tooltip>
        </div>
      )}

      {/* Navigation Items */}
      <nav className="flex flex-col space-y-4 flex-1">
        {sidebarItems.map((item) => {
          const isActive = pathname === item.href || (item.href === '/browse' && pathname === '/');
          
          return (
            <Tooltip key={item.id} content={item.label} placement="right">
              <Link
                href={item.href}
                className={`
                  w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 relative
                  ${
                    isActive
                      ? 'bg-gradient-to-r from-green-700 to-yellow-600 text-white shadow-lg scale-110'
                      : 'text-gray-600 hover:text-green-700 hover:bg-green-50 hover:scale-105'
                  }
                `}
              >
                {item.icon}
                {/* Show badge for messages with unread count */}
                {item.id === 'messages' && unreadMessageCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium shadow-lg z-10">
                    {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                  </span>
                )}
              </Link>
            </Tooltip>
          );
        })}
      </nav>

      {/* Bottom spacer */}
      <div className="mt-auto mb-4" />
    </div>
  );
}