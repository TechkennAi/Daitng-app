"use client";
import React from 'react';
import Sidebar from './Sidebar';

interface SwipeLayoutProps {
  children: React.ReactNode;
}

export default function SwipeLayout({ children }: SwipeLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gray-50 pt-16">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <main className="flex-1 ml-20 min-h-[calc(100vh-4rem)]">
        {children}
      </main>
    </div>
  );
}