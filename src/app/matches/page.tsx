"use client";
import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect, useRouter } from 'next/navigation';

import { Card, CardBody, Avatar, Button, Chip, Spinner, Input } from '@heroui/react';
import { HiHeart, HiChatBubbleLeftRight, HiSparkles, HiMagnifyingGlass } from 'react-icons/hi2';
import { GiMilitaryFort } from 'react-icons/gi';

interface Match {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: string;
  user1: {
    id: string;
    name: string;
    profile: {
      age: number;
      rank: string;
      branch: string;
      location: string;
      bio: string;
      photos: { url: string; isMain: boolean }[];
    };
  };
  user2: {
    id: string;
    name: string;
    profile: {
      age: number;
      rank: string;
      branch: string;
      location: string;
      bio: string;
      photos: { url: string; isMain: boolean }[];
    };
  };
}

const fetchMatches = async () => {
  try {
    const response = await fetch('/api/likes?type=matches', {
      method: 'GET',
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch matches');
    }
    
    const data = await response.json();
    return data.matches || [];
  } catch (error) {
    console.error('Error fetching matches:', error);
    return [];
  }
};

export default function MatchesPage() {
  const { data: session, status } = useSession();
  const [matches, setMatches] = useState<Match[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<Match[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/login');
    }
  }, [status]);

  useEffect(() => {
    const loadMatches = async () => {
      if (status === 'authenticated') {
        setIsLoading(true);
        setError(null);
        try {
          const matchesData = await fetchMatches();
          setMatches(matchesData);
          setFilteredMatches(matchesData);
        } catch (err) {
          setError('Failed to load matches. Please try again.');
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadMatches();
  }, [status]);

  // Filter matches based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredMatches(matches);
    } else {
      const filtered = matches.filter(match => {
        const matchedUser = getMatchedUser(match);
        const searchLower = searchQuery.toLowerCase();
        return (
          matchedUser.name?.toLowerCase().includes(searchLower) ||
          matchedUser.profile?.rank?.toLowerCase().includes(searchLower) ||
          matchedUser.profile?.branch?.toLowerCase().includes(searchLower) ||
          matchedUser.profile?.location?.toLowerCase().includes(searchLower)
        );
      });
      setFilteredMatches(filtered);
    }
  }, [searchQuery, matches]);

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

  const handleStartChat = (matchedUser: any) => {
    router.push(`/messages?userId=${matchedUser.id}`);
  };

  const handleMatchClick = (matchedUser: any) => {
    router.push(`/profile/${matchedUser.id}`);
  };

  const getMatchedUser = (match: Match) => {
    return match.user1Id === session.user?.id ? match.user2 : match.user1;
  };

  const getMainPhoto = (photos: { url: string; isMain: boolean }[]) => {
    const mainPhoto = photos.find(photo => photo.isMain);
    return mainPhoto?.url || photos[0]?.url || '/placeholder-avatar.jpg';
  };

  return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
        {/* Modern Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_50%)] opacity-60"></div>
          <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-r from-blue-200/30 to-indigo-200/30 rounded-full blur-2xl"></div>
          <div className="absolute bottom-32 left-16 w-80 h-80 bg-gradient-to-r from-indigo-200/20 to-purple-200/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10 p-3 sm:p-6">
          {/* Modern Header */}
          <div className="text-center mb-6 sm:mb-8 pt-4 sm:pt-6">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl mb-3 sm:mb-4 shadow-lg">
              <HiHeart className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-gray-800 mb-2 sm:mb-3">
              Your Connections
            </h1>
            <p className="text-gray-600 text-sm sm:text-base font-medium mb-4">
              {filteredMatches.length} of {matches.length} connections
            </p>
            
            {/* Search Input */}
            <div className="max-w-md mx-auto mb-4">
              <Input
                placeholder="Search by name, rank, branch, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                startContent={<HiMagnifyingGlass className="w-4 h-4 text-gray-400" />}
                classNames={{
                  base: "max-w-full",
                  mainWrapper: "h-full",
                  input: "text-sm",
                  inputWrapper: "h-12 bg-white/80 backdrop-blur-sm border border-gray-200 shadow-sm hover:border-blue-300 focus-within:border-blue-500 transition-colors"
                }}
                size="lg"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 sm:px-6 py-4 rounded-xl mb-6 sm:mb-8 max-w-md mx-auto">
              <p className="font-medium text-sm sm:text-base">{error}</p>
              <Button
                onClick={() => window.location.reload()}
                className="mt-3 bg-red-500 text-white shadow-sm hover:shadow-md transition-all duration-300 touch-manipulation"
                size="sm"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Spinner size="lg" className="text-blue-500" />
              <p className="mt-4 text-gray-600 text-base font-medium">Loading your connections...</p>
            </div>
          ) : filteredMatches.length > 0 ? (
            /* Modern Matches Grid */
            <div className="grid gap-3 sm:gap-4 max-w-3xl mx-auto px-3 sm:px-4">
            {filteredMatches.map((match, index) => {
              const matchedUser = getMatchedUser(match);
              const mainPhoto = getMainPhoto(matchedUser.profile?.photos || []);
              
              return (
                <div 
                  key={match.id} 
                  className="group relative overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-300 cursor-pointer touch-manipulation active:scale-[0.98]"
                  onClick={() => handleMatchClick(matchedUser)}
                >
                  <div className="relative p-3 sm:p-4">
                    <div className="flex items-center space-x-3 sm:space-x-4">
                      {/* Compact Avatar */}
                      <div className="relative">
                        <Avatar
                          src={mainPhoto}
                          alt={matchedUser.name || 'User'}
                          className="w-12 h-12 sm:w-14 sm:h-14 ring-2 ring-blue-200 shadow-sm flex-shrink-0"
                        />
                        {/* Online Status */}
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-400 rounded-full border-2 border-white shadow-sm"></div>
                      </div>
                      
                      {/* Compact Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1 sm:mb-2">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-800 truncate">
                            {matchedUser.name || 'Unknown'}
                            {matchedUser.profile?.age && (
                              <span className="text-gray-600">, {matchedUser.profile.age}</span>
                            )}
                          </h3>
                          <HiHeart className="w-4 h-4 text-red-500 flex-shrink-0" />
                        </div>
                        
                        {matchedUser.profile && (
                          <div className="flex items-center text-gray-600 mb-1 sm:mb-2">
                            <GiMilitaryFort className="w-3 h-3 sm:w-4 sm:h-4 mr-1 text-blue-600 flex-shrink-0" />
                            <span className="font-medium text-xs sm:text-sm truncate">{matchedUser.profile.rank}</span>
                            <span className="mx-1 text-gray-400">•</span>
                            <span className="text-xs sm:text-sm truncate">{matchedUser.profile.branch}</span>
                          </div>
                        )}
                        
                        {matchedUser.profile?.location && (
                          <div className="flex items-center text-gray-500">
                            <span className="text-sm mr-1 flex-shrink-0">📍</span>
                            <span className="text-xs sm:text-sm truncate">{matchedUser.profile.location}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Compact Chat Button */}
                      <Button
                        isIconOnly
                        className="bg-blue-500 text-white shadow-sm hover:shadow-md hover:bg-blue-600 transition-all duration-200 w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex-shrink-0 touch-manipulation active:scale-95"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartChat(matchedUser);
                        }}
                      >
                        <HiChatBubbleLeftRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          ) : (
            /* Modern Empty State */
            <div className="text-center py-12 sm:py-16 max-w-lg mx-auto px-4">
              {searchQuery ? (
                <div>
                  <div className="text-4xl sm:text-5xl mb-4">🔍</div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-3">
                    No matches found
                  </h3>
                  <p className="text-gray-600 text-sm sm:text-base mb-6">
                    Try adjusting your search terms or clear the search to see all connections.
                  </p>
                  <Button
                    onClick={() => setSearchQuery('')}
                    className="bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                  >
                    Clear Search
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="text-4xl sm:text-5xl mb-4">💕</div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-3">
                    No connections yet
                  </h3>
                  <p className="text-gray-600 text-sm sm:text-base mb-6">
                    Start exploring profiles to find your perfect match!
                  </p>
                  <Button
                    onClick={() => router.push('/members')}
                    className="bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                    startContent={<HiSparkles className="w-4 h-4" />}
                  >
                    Discover Members
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
  );
}