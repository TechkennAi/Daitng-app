'use client';

import React, { useState, useEffect } from 'react';
import { Avatar, Button, Input, Spinner, Chip } from '@heroui/react';
import { HiMagnifyingGlass, HiXMark, HiChatBubbleLeft, HiHeart } from 'react-icons/hi2';
import { useRouter } from 'next/navigation';
import { User } from '@/types/chat';

interface MatchedUser {
  id: string;
  matchedAt: string;
  user: User;
}

interface MatchedConnectionsListProps {
  onSelectUser: (user: User) => void;
}

const MatchedConnectionsList: React.FC<MatchedConnectionsListProps> = ({
  onSelectUser,
}) => {
  const [matches, setMatches] = useState<MatchedUser[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<MatchedUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchMatches();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredMatches(matches);
    } else {
      const filtered = matches.filter(match =>
        match.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        match.user.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMatches(filtered);
    }
  }, [searchTerm, matches]);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/matches');
      if (!response.ok) {
        throw new Error('Failed to fetch matches');
      }
      
      const data = await response.json();
      setMatches(Array.isArray(data) ? data : data.matches || []);
    } catch (err) {
      console.error('Error fetching matches:', err);
      setError('Failed to load matches. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = (user: User) => {
    onSelectUser(user);
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return `${Math.floor(diffInHours / 168)}w ago`;
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <h2 className="text-lg font-semibold text-gray-900">
          Your Matches
        </h2>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-gray-100">
        <div className="relative">
          <HiMagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search matches..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            size="sm"
            classNames={{
              input: "text-gray-900 placeholder:text-gray-400",
              inputWrapper: "bg-gray-50 border-gray-200 hover:bg-gray-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-500 focus-within:border-pink-500",
            }}
          />
        </div>
      </div>

      {/* Matches List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center p-8">
            <Spinner size="lg" color="primary" />
            <span className="ml-3 text-gray-600">Loading matches...</span>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <div className="text-red-500 mb-2">⚠️ Error</div>
            <p className="text-gray-600 text-sm">{error}</p>
            <Button
              size="sm"
              color="primary"
              variant="light"
              onClick={fetchMatches}
              className="mt-3"
            >
              Try Again
            </Button>
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-6xl mb-4">💕</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchTerm ? 'No matches found' : 'No matches yet'}
            </h3>
            <p className="text-gray-600 text-sm">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'Keep swiping to find your perfect match!'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredMatches.map((match) => (
              <div
                key={match.id}
                className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => handleSelectUser(match.user.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar
                      src={match.user.image}
                      name={match.user.name}
                      size="md"
                      className="flex-shrink-0"
                    />
                    {match.user.isOnline && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900 truncate">
                        {match.user.name}
                      </h4>
                      {match.user.verified && (
                        <Chip size="sm" color="primary" variant="flat">
                          ✓
                        </Chip>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      {match.user.age && (
                        <span>{match.user.age}</span>
                      )}
                      {match.user.location && (
                        <span>• {match.user.location}</span>
                      )}
                    </div>
                    
                    <p className="text-xs text-gray-500 mt-1">
                      Matched {formatTimeAgo(match.matchedAt)}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      isIconOnly
                      size="sm"
                      color="primary"
                      variant="light"
                      className="flex-shrink-0"
                    >
                      <HiChatBubbleLeft className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <p className="text-xs text-gray-500 text-center">
          💕 {filteredMatches.length} match{filteredMatches.length !== 1 ? 'es' : ''} found
        </p>
      </div>
    </div>
  );
};

export default MatchedConnectionsList;