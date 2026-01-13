"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HiUsers, HiChatBubbleLeftRight, HiHeart, HiBell } from 'react-icons/hi2';
import { GiMilitaryFort } from 'react-icons/gi';
import { Tooltip } from '@heroui/react';
import { useSession } from 'next-auth/react';
import NotificationDropdown from './NotificationDropdown';
import { useNotifications } from '../hooks/useNotifications';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
}

const sidebarItems: SidebarItem[] = [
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
    id: 'members',
    label: 'Members',
    icon: <HiUsers className="w-6 h-6" />,
    href: '/members'
  },
  {
    id: 'military-hub',
    label: 'Military Hub',
    icon: <GiMilitaryFort className="w-6 h-6" />,
    href: '/military-hub'
  }
];

export default function Sidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { unreadMessages, unreadNotifications } = useNotifications();

  // Notification counts are now handled by the centralized useNotifications hook

  return (
    <div className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-20 bg-white/90 backdrop-blur-md border-r border-gray-200 shadow-lg z-30 flex flex-col items-center py-6">
      {/* Logo */}
      <div className="mb-6">
        <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl flex items-center justify-center">
          <GiMilitaryFort className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* Notifications - positioned right after logo */}
      {session && (
        <div className="mb-6">
          <Tooltip content="Notifications" placement="right">
            <div className="relative">
              <NotificationDropdown 
                unreadCount={unreadNotifications} 
                onUnreadCountChange={() => {}} // No longer needed with centralized hook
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
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg scale-110'
                      : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50 hover:scale-105'
                  }
                `}
              >
                {item.icon}
                {/* Show badge for messages with unread count */}
                {item.id === 'messages' && unreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium shadow-lg z-10">
                    {unreadMessages > 99 ? '99+' : unreadMessages}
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