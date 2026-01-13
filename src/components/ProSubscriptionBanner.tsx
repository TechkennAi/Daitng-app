'use client';

import { useEffect, useState } from 'react';
import { X, Crown, Star, Zap } from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

interface ProSubscriptionBannerProps {
  variant?: 'default' | 'compact';
  className?: string;
}

export default function ProSubscriptionBanner({ 
  variant = 'default', 
  className = '' 
}: ProSubscriptionBannerProps) {
  const [showBanner, setShowBanner] = useState(true);
  const [isPro, setIsPro] = useState<boolean | null>(null);
  const { data: session } = useSession();

  // Determine if the user has an active subscription
  useEffect(() => {
    const checkSubscription = async () => {
      try {
        // Quick client-side check from localStorage set after payment
        const localFlag = typeof window !== 'undefined' 
          ? window.localStorage.getItem('proEnabled') 
          : null;
        if (localFlag === 'true') {
          setIsPro(true);
          return;
        }

        // Server-side authoritative check
        const res = await fetch('/api/subscription/status');
        if (res.ok) {
          const data = await res.json();
          setIsPro(Boolean(data?.isProActive));
        } else {
          setIsPro(false);
        }
      } catch (e) {
        // On error, default to showing the banner
        setIsPro(false);
      }
    };

    checkSubscription();
  }, [session?.user?.id]);

  // Don't show banner if user dismissed it
  if (!showBanner) {
    return null;
  }

  // Avoid flicker and hide entirely for active Pro users
  if (isPro === null || isPro === true) {
    return null;
  }

  const isCompact = variant === 'compact';

  return (
    <div className={`bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-4 shadow-lg border ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-0.5">
          <Crown className={`${isCompact ? 'w-4 h-4' : 'w-6 h-6'} text-yellow-300`} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`${isCompact ? 'text-sm' : 'text-lg'} font-bold text-white mb-1`}>
            {isCompact ? '👑 Upgrade to Pro!' : '👑 Unlock Premium Features!'}
          </h3>
          <p className={`${isCompact ? 'text-xs' : 'text-sm'} text-purple-100 mb-3 leading-relaxed`}>
            {isCompact 
              ? 'Get unlimited matches, advanced filters & more!'
              : 'Get unlimited matches, see who liked you, advanced search filters, and priority support!'
            }
          </p>
          <div className="flex flex-wrap gap-2">
            <Link 
              href="/subscription"
              className={`inline-flex items-center ${isCompact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'} font-medium rounded-lg transition-colors bg-white text-purple-700 hover:bg-purple-50`}
            >
              <Zap className={`${isCompact ? 'w-3 h-3' : 'w-4 h-4'} mr-1`} />
              Upgrade Now
            </Link>
            {!isCompact && (
              <Link 
                href="/subscription"
                className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors bg-purple-500 text-white border border-purple-400 hover:bg-purple-400"
              >
                <Star className="w-4 h-4 mr-1" />
                View Plans
              </Link>
            )}
          </div>
        </div>
        <button
          onClick={() => setShowBanner(false)}
          className="text-purple-200 hover:text-white transition-colors flex-shrink-0"
          aria-label="Dismiss banner"
        >
          <X className={`${isCompact ? 'w-3 h-3' : 'w-4 h-4'}`} />
        </button>
      </div>
      
      {!isCompact && (
        <div className="mt-4 pt-4 border-t border-purple-400/30">
          <div className="flex items-center justify-center space-x-6 text-purple-100">
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-300" />
              <span className="text-xs">Unlimited Matches</span>
            </div>
            <div className="flex items-center space-x-1">
              <Crown className="w-4 h-4 text-yellow-300" />
              <span className="text-xs">Priority Support</span>
            </div>
            <div className="flex items-center space-x-1">
              <Zap className="w-4 h-4 text-yellow-300" />
              <span className="text-xs">Advanced Filters</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}