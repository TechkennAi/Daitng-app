"use client";
import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import SwipeCard from '@/components/SwipeCard';
import { Button, Spinner } from '@heroui/react';
import { HiArrowPath, HiCog6Tooth } from 'react-icons/hi2';
import { useToast } from '@/contexts/ToastContext';

interface Member {
  id: string;
  name: string;
  age: number;
  rank: string;
  branch: string;
  location: string;
  bio: string;
  interests: string[];
  photos: string[];
  isOnline: boolean;
  isVerified: boolean;
  distance?: string;
}

// API functions
const fetchDiscoverUsers = async () => {
  try {
    const response = await fetch('/api/discover?limit=100', {
      method: 'GET',
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    
    const data = await response.json();
    return data.members || [];
  } catch (error) {
    console.error('Error fetching discover users:', error);
    return [];
  }
};

const sendLike = async (targetUserId: string) => {
  try {
    const response = await fetch('/api/likes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ targetUserId })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send like');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error sending like:', error);
    throw error;
  }
};

export default function BrowsePage() {
  const { data: session, status } = useSession();
  const { success, error: showError } = useToast();
  const [members, setMembers] = useState<Member[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/login');
    }
  }, [status]);

  // Load users when component mounts and user is authenticated
  useEffect(() => {
    const loadUsers = async () => {
      if (status === 'authenticated') {
        setIsLoading(true);
        setError(null);
        try {
          const users = await fetchDiscoverUsers();
          setMembers(users);
          setCurrentIndex(0);
        } catch (err) {
          setError('Failed to load users. Please try again.');
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadUsers();
  }, [status]);

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const handleSwipeLeft = (memberId: string) => {
    console.log('Passed on:', memberId);
    // For now, just move to next card. Could implement "pass" tracking later
  };

  const handleSwipeRight = async (memberId: string) => {
    try {
      const result = await sendLike(memberId);
      console.log('Like sent:', result);
      
      if (result.isMatch) {
        // Show match notification
        success('🎉 It\'s a Match!', 'You can now start chatting with this person!');
      }
    } catch (err) {
      console.error('Failed to send like:', err);
      showError('Like Failed', 'Failed to send like. Please try again.');
    }
  };

  const handleCardRemove = () => {
    setCurrentIndex(prev => prev + 1);
  };

  const resetStack = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const users = await fetchDiscoverUsers();
      setMembers(users);
      setCurrentIndex(0);
    } catch (err) {
      setError('Failed to load users. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentMember = members[currentIndex];
  const hasMoreMembers = currentIndex < members.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Discover</h1>
          <p className="text-gray-600">Find your perfect military match</p>
        </div>
        <div className="flex space-x-2">
          <Button
            isIconOnly
            variant="light"
            onClick={() => setShowSettings(!showSettings)}
          >
            <HiCog6Tooth className="w-5 h-5" />
          </Button>
          <Button
            isIconOnly
            variant="light"
            onClick={resetStack}
            isLoading={isLoading}
          >
            <HiArrowPath className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg p-4 mb-6 shadow-lg">
          <h3 className="font-semibold mb-3">Discovery Settings</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-gray-600 mb-1">Age Range</label>
              <p className="text-gray-800">22 - 35</p>
            </div>
            <div>
              <label className="block text-gray-600 mb-1">Distance</label>
              <p className="text-gray-800">Within 50 km</p>
            </div>
            <div>
              <label className="block text-gray-600 mb-1">Branch</label>
              <p className="text-gray-800">All Branches</p>
            </div>
            <div>
              <label className="block text-gray-600 mb-1">Rank</label>
              <p className="text-gray-800">All Ranks</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <p>{error}</p>
          <Button
            size="sm"
            className="mt-2 bg-red-600 text-white"
            onClick={resetStack}
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Card Stack */}
      <div className="relative max-w-sm mx-auto h-[600px]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Spinner size="lg" />
            <p className="mt-4 text-gray-600">Loading members...</p>
          </div>
        ) : hasMoreMembers && currentMember ? (
          <>
            {/* Background cards for stack effect */}
            {members.slice(currentIndex + 1, currentIndex + 3).map((member, index) => (
              <div
                key={member.id}
                className="absolute inset-0 bg-white rounded-2xl shadow-lg"
                style={{
                  transform: `scale(${1 - (index + 1) * 0.05}) translateY(${(index + 1) * 10}px)`,
                  zIndex: 10 - index
                }}
              />
            ))}
            
            {/* Active card */}
            <div className="relative z-20">
              <SwipeCard
                member={currentMember}
                onSwipeLeft={handleSwipeLeft}
                onSwipeRight={handleSwipeRight}
                onCardRemove={handleCardRemove}
              />
            </div>
          </>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No members found
            </h3>
            <p className="text-gray-600 mb-4">
              There are no members matching your criteria at the moment. Try adjusting your preferences or check back later.
            </p>
            <Button
              onClick={resetStack}
              className="bg-gradient-to-r from-green-700 to-yellow-600 text-white"
              isLoading={isLoading}
            >
              Refresh
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              You've seen everyone!
            </h3>
            <p className="text-gray-600 mb-4">
              Check back later for new members or expand your search criteria.
            </p>
            <Button
              onClick={resetStack}
              className="bg-gradient-to-r from-green-700 to-yellow-600 text-white"
              isLoading={isLoading}
            >
              Start Over
            </Button>
          </div>
        )}
      </div>

      {/* Instructions */}
      {hasMoreMembers && currentMember && (
        <div className="text-center mt-6 text-gray-600 text-sm">
          <p>Swipe right to like • Swipe left to pass</p>
        </div>
      )}
    </div>
  );
}