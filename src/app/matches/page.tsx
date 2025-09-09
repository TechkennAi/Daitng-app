"use client";
import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect, useRouter } from 'next/navigation';

import { Card, CardBody, Avatar, Button, Chip, Spinner } from '@heroui/react';
import { HiHeart, HiChatBubbleLeftRight, HiSparkles } from 'react-icons/hi2';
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
        } catch (err) {
          setError('Failed to load matches. Please try again.');
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadMatches();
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
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-pink-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-red-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>
        
        <div className="relative z-10 p-6">
          {/* Enhanced Header */}
          <div className="text-center mb-12 pt-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-pink-500 to-red-500 rounded-full mb-6 shadow-2xl animate-bounce">
              <HiHeart className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-pink-300 via-purple-300 to-red-300 bg-clip-text text-transparent mb-4 animate-fade-in">
              Your Connections
            </h1>
            <p className="text-pink-200 text-lg font-medium animate-fade-in-delay">
              ✨ Hearts that found their way to each other ✨
            </p>
            <div className="mt-4 flex justify-center">
              <div className="bg-white/10 backdrop-blur-sm rounded-full px-6 py-2 border border-white/20">
                <span className="text-white font-semibold">{matches.length} Active Connections</span>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/20 backdrop-blur-sm border border-red-400/30 text-red-200 px-6 py-4 rounded-2xl mb-8 max-w-md mx-auto">
              <p className="font-medium">{error}</p>
              <Button
                onClick={() => window.location.reload()}
                className="mt-3 bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                size="sm"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <Spinner size="lg" className="text-pink-400" />
                <div className="absolute inset-0 animate-ping">
                  <div className="w-12 h-12 border-4 border-pink-400/30 rounded-full"></div>
                </div>
              </div>
              <p className="mt-6 text-pink-200 text-lg font-medium animate-pulse">Discovering your connections...</p>
            </div>
          ) : matches.length > 0 ? (
            /* Enhanced Matches Grid */
            <div className="grid gap-6 max-w-4xl mx-auto">
            {matches.map((match, index) => {
              const matchedUser = getMatchedUser(match);
              const mainPhoto = getMainPhoto(matchedUser.profile?.photos || []);
              
              return (
                <div 
                  key={match.id} 
                  className="group relative overflow-hidden rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-500 cursor-pointer transform hover:scale-[1.02] hover:shadow-2xl animate-slide-up animate-pulse-glow"
                  style={{ animationDelay: `${index * 0.1}s` }}
                  onClick={() => handleMatchClick(matchedUser)}
                >
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  {/* Floating sparkles */}
                  <div className="absolute top-4 right-4 text-yellow-300 animate-sparkle opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <HiSparkles className="w-5 h-5" />
                  </div>
                  
                  <div className="relative p-6">
                    <div className="flex items-center space-x-6">
                      {/* Enhanced Avatar */}
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-red-400 rounded-full animate-pulse opacity-75"></div>
                        <Avatar
                          src={mainPhoto}
                          alt={matchedUser.name || 'User'}
                          className="w-20 h-20 relative z-10 ring-4 ring-white/30 shadow-xl"
                        />
                        {/* Online Status */}
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-3 border-white shadow-lg animate-bounce"></div>
                      </div>
                      
                      {/* Enhanced Content */}
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <h3 className="text-2xl font-bold text-white">
                            {matchedUser.name || 'Unknown'}
                            {matchedUser.profile?.age && (
                              <span className="text-pink-300">, {matchedUser.profile.age}</span>
                            )}
                          </h3>
                          <div className="flex items-center space-x-1">
                            <HiHeart className="w-5 h-5 text-pink-400 animate-pulse" />
                            <HiSparkles className="w-4 h-4 text-yellow-400 animate-spin" />
                          </div>
                        </div>
                        
                        {matchedUser.profile && (
                          <div className="flex items-center text-purple-200 mb-3">
                            <GiMilitaryFort className="w-5 h-5 mr-2 text-yellow-400" />
                            <span className="font-semibold">{matchedUser.profile.rank}</span>
                            <span className="mx-2 text-pink-300">•</span>
                            <span className="text-pink-200">{matchedUser.profile.branch}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between mb-2">
                          <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-1">
                            <span className="text-white text-sm font-medium">
                              💕 Matched {new Date(match.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        
                        {matchedUser.profile?.location && (
                          <div className="flex items-center text-pink-200">
                            <span className="text-lg mr-2">📍</span>
                            <span className="font-medium">{matchedUser.profile.location}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Enhanced Chat Button */}
                      <Button
                        isIconOnly
                        className="bg-gradient-to-r from-pink-500 to-red-500 text-white shadow-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-300 w-14 h-14 rounded-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartChat(matchedUser);
                        }}
                      >
                        <HiChatBubbleLeftRight className="w-6 h-6" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          ) : (
            /* Enhanced Empty State */
            <div className="text-center py-20 max-w-2xl mx-auto">
              <div className="relative mb-8">
                <div className="text-8xl mb-4 animate-bounce">💕</div>
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-32 bg-pink-500/20 rounded-full blur-3xl animate-pulse"></div>
              </div>
              
              <h3 className="text-4xl font-bold text-white mb-4 animate-fade-in">
                Your Love Story Awaits
              </h3>
              <p className="text-pink-200 text-lg mb-8 leading-relaxed animate-fade-in-delay">
                ✨ Every great connection starts with a single heart ✨<br/>
                Discover amazing military singles who are waiting to meet someone like you!
              </p>
              
              <div className="space-y-4">
                <Button
                  onClick={() => router.push('/members')}
                  className="bg-gradient-to-r from-pink-500 via-purple-500 to-red-500 text-white text-lg px-8 py-6 rounded-2xl shadow-2xl hover:shadow-pink-500/25 transform hover:scale-105 transition-all duration-300 font-semibold"
                  startContent={<HiSparkles className="w-6 h-6 animate-spin" />}
                >
                  Start Your Journey
                </Button>
                
                <div className="flex justify-center space-x-8 mt-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                      <HiHeart className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-pink-200 text-sm font-medium">Like Profiles</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                      <HiSparkles className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-pink-200 text-sm font-medium">Get Matches</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mb-2 mx-auto">
                      <HiChatBubbleLeftRight className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-pink-200 text-sm font-medium">Start Chatting</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
}