"use client";
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';
import { HiChatBubbleLeftRight, HiHeart, HiXMark } from 'react-icons/hi2';

interface Member {
  id: string;
  name: string;
  age: number;
  rank?: string;
  branch?: string;
  location?: string;
  bio?: string;
  interests?: string[];
  photos?: string[];
  isOnline?: boolean;
  isVerified?: boolean;
  distance?: string;
}

interface InfiniteSwipeCardProps {
  members: Member[];
  currentIndex: number;
  onSwipeLeft: (memberId: string) => void;
  onSwipeRight: (memberId: string) => void;
  onNextMember: () => void;
}

const InfiniteSwipeCard: React.FC<InfiniteSwipeCardProps> = ({ 
  members, 
  currentIndex,
  onSwipeLeft, 
  onSwipeRight, 
  onNextMember
}) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [transform, setTransform] = useState('translateX(0px) rotate(0deg)');
  const [isAnimating, setIsAnimating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { success, error, warning } = useToast();

  // Get current member
  const member = members[currentIndex];

  // Handle case when no members or member is undefined
  if (!members || members.length === 0 || !member) {
    return (
      <div className="w-full max-w-sm mx-auto bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="text-gray-500">Loading members...</div>
      </div>
    );
  }

  // Reset photo index when member changes
  useEffect(() => {
    setCurrentPhotoIndex(0);
    setTransform('translateX(0px) rotate(0deg)');
  }, [member.id]);

  const handleSwipeAction = (direction: 'left' | 'right') => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    
    // Animate card out
    const exitTransform = direction === 'left' 
      ? 'translateX(-100vw) rotate(-30deg)' 
      : 'translateX(100vw) rotate(30deg)';
    
    setTransform(exitTransform);
    
    // Execute swipe action
    setTimeout(() => {
      if (direction === 'left') {
        onSwipeLeft(member.id);
      } else {
        onSwipeRight(member.id);
      }
      
      // Move to next member
      onNextMember();
      
      // Reset card position and animation state
      setTimeout(() => {
        setTransform('translateX(0px) rotate(0deg)');
        setIsAnimating(false);
      }, 50);
    }, 300);
  };

  // Touch/Mouse handlers
  const handleStart = (clientX: number) => {
    if (isAnimating) return;
    setIsDragging(true);
    setStartX(clientX);
    setCurrentX(clientX);
  };

  const handleMove = (clientX: number) => {
    if (!isDragging || isAnimating) return;
    
    setCurrentX(clientX);
    const deltaX = clientX - startX;
    const rotation = deltaX * 0.1; // Subtle rotation
    
    setTransform(`translateX(${deltaX}px) rotate(${rotation}deg)`);
  };

  const handleEnd = () => {
    if (!isDragging || isAnimating) return;
    
    setIsDragging(false);
    const deltaX = currentX - startX;
    const threshold = 100;
    
    if (Math.abs(deltaX) > threshold) {
      // Trigger swipe
      handleSwipeAction(deltaX > 0 ? 'right' : 'left');
    } else {
      // Snap back
      setTransform('translateX(0px) rotate(0deg)');
    }
  };

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleStart(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX);
  };

  const handleMouseUp = () => {
    handleEnd();
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    handleStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    handleEnd();
  };

  // Button handlers
  const handleLike = () => {
    handleSwipeAction('right');
  };

  const handlePass = () => {
    handleSwipeAction('left');
  };

  const handleMessage = () => {
    router.push(`/messages?userId=${member.id}`);
  };

  // Photo navigation
  const nextPhoto = () => {
    if (member.photos && member.photos.length > 1) {
      setCurrentPhotoIndex((prev) => (prev + 1) % member.photos!.length);
    }
  };

  const prevPhoto = () => {
    if (member.photos && member.photos.length > 1) {
      setCurrentPhotoIndex((prev) => (prev - 1 + member.photos!.length) % member.photos!.length);
    }
  };

  const currentPhoto = member.photos && member.photos.length > 0 
    ? member.photos[currentPhotoIndex] 
    : '/uploads/default-avatar.png';

  return (
    <div className="w-full max-w-sm mx-auto">
      <div
        ref={cardRef}
        className={`relative bg-white rounded-2xl shadow-lg overflow-hidden cursor-grab select-none transition-transform duration-300 ${
          isDragging ? 'cursor-grabbing' : ''
        }`}
        style={{ 
          transform,
          transition: isDragging ? 'none' : 'transform 0.3s ease-out'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Photo Section */}
        <div className="relative h-96 bg-gray-200">
          <img
            src={currentPhoto}
            alt={member.name}
            className="w-full h-full object-cover"
            draggable={false}
          />
          
          {/* Photo Navigation */}
          {member.photos && member.photos.length > 1 && (
            <>
              <button
                onClick={prevPhoto}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white rounded-full w-8 h-8 flex items-center justify-center"
              >
                ‹
              </button>
              <button
                onClick={nextPhoto}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white rounded-full w-8 h-8 flex items-center justify-center"
              >
                ›
              </button>
              
              {/* Photo Indicators */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1">
                {member.photos.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      index === currentPhotoIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Online Status */}
          {member.isOnline && (
            <div className="absolute top-4 right-4 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
              Online
            </div>
          )}
        </div>

        {/* Member Info */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-gray-800">
              {member.name}, {member.age}
            </h3>
            {member.isVerified && (
              <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                ✓ Verified
              </div>
            )}
          </div>

          {member.rank && member.branch && (
            <p className="text-gray-600 text-sm mb-1">
              {member.rank} • {member.branch}
            </p>
          )}

          {member.location && (
            <p className="text-gray-500 text-sm mb-2">
              📍 {member.location}
              {member.distance && ` • ${member.distance}`}
            </p>
          )}

          {member.bio && (
            <p className="text-gray-700 text-sm mb-3 line-clamp-2">
              {member.bio}
            </p>
          )}

          {member.interests && member.interests.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {member.interests.slice(0, 3).map((interest, index) => (
                <span
                  key={index}
                  className="bg-pink-100 text-pink-600 text-xs px-2 py-1 rounded-full"
                >
                  {interest}
                </span>
              ))}
              {member.interests.length > 3 && (
                <span className="text-gray-500 text-xs">
                  +{member.interests.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4 p-4 bg-gray-50">
          <button
            onClick={handlePass}
            className="bg-gray-200 hover:bg-gray-300 text-gray-600 rounded-full p-3 transition-colors"
            disabled={isAnimating}
          >
            <HiXMark className="w-6 h-6" />
          </button>
          
          <button
            onClick={handleMessage}
            className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-3 transition-colors"
            disabled={isAnimating}
          >
            <HiChatBubbleLeftRight className="w-6 h-6" />
          </button>
          
          <button
            onClick={handleLike}
            className="bg-pink-500 hover:bg-pink-600 text-white rounded-full p-3 transition-colors"
            disabled={isAnimating}
          >
            <HiHeart className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InfiniteSwipeCard;