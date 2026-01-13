'use client';

import { useState } from 'react';
import { X, Star } from 'lucide-react';
import Link from 'next/link';
import { useProfile } from '@/contexts/ProfileContext';

interface NotificationBannerProps {
  className?: string;
}

export default function NotificationBanner({ className = '' }: NotificationBannerProps) {
  const [showBanner, setShowBanner] = useState(true);
  const { isProfileComplete } = useProfile();

  // Don't show banner if profile is complete or user dismissed it
  if (!showBanner || isProfileComplete) {
    return null;
  }

  return (
    <div className={`bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 rounded-xl p-4 mb-6 shadow-sm border ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-0.5">
          <Star className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">
            Complete Your Profile to Stand Out! ⭐
          </h3>
          <p className="text-sm text-gray-700 mb-3 leading-relaxed">
            Members with complete profiles get 5x more matches. Add your military background, interests, and photos to boost your visibility.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link 
              href="/profile"
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors bg-blue-600 hover:bg-blue-700 text-white"
            >
              Complete Profile
            </Link>
            <Link 
              href="/profile"
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors bg-white text-blue-700 border border-blue-300 hover:bg-blue-50"
            >
              View Profile
            </Link>
          </div>
        </div>
        <button
          onClick={() => setShowBanner(false)}
          className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}