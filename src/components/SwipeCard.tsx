"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Card, CardBody, Chip, Button } from '@heroui/react';
import { HiHeart, HiXMark, HiMapPin, HiStar, HiChatBubbleLeftRight } from 'react-icons/hi2';
import { GiMilitaryFort } from 'react-icons/gi';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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

interface SwipeCardProps {
  member: Member;
  onSwipeLeft: (memberId: string) => void;
  onSwipeRight: (memberId: string) => void;
  onCardRemove: () => void;
  showChatButton?: boolean;
}

const SwipeCard: React.FC<SwipeCardProps> = ({ member, onSwipeLeft, onSwipeRight, onCardRemove, showChatButton = false }) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        handlePass();
      } else if (event.key === 'ArrowRight') {
        handleLike();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);
  
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const passOpacity = useTransform(x, [-100, 0], [1, 0]);

  const handleDragStart = (event: any, info: PanInfo) => {
    setIsDragging(true);
    setDragStartX(info.point.x);
  };

  const handleDragEnd = (event: any, info: PanInfo) => {
    const swipeThreshold = 100;
    const clickThreshold = 10; // If movement is less than 10px, consider it a click
    const { offset } = info;
    
    // Check if this was actually a click (minimal movement)
    if (Math.abs(offset.x) < clickThreshold && Math.abs(offset.y) < clickThreshold) {
      // Reset dragging state immediately for clicks
      setTimeout(() => setIsDragging(false), 0);
      // This was a click, let the onClick handler deal with it
      return;
    }
    
    if (offset.x > swipeThreshold) {
      // Haptic feedback for mobile devices
      if ('vibrate' in navigator) {
        navigator.vibrate(50);
      }
      // Swipe right - like
      onSwipeRight(member.id);
      onCardRemove();
    } else if (offset.x < -swipeThreshold) {
      // Haptic feedback for mobile devices
      if ('vibrate' in navigator) {
        navigator.vibrate(50);
      }
      // Swipe left - pass
      onSwipeLeft(member.id);
      onCardRemove();
    }
    
    setIsDragging(false);
  };

  const handleLike = () => {
    onSwipeRight(member.id);
    onCardRemove();
  };

  const handlePass = () => {
    onSwipeLeft(member.id);
    onCardRemove();
  };

  const handleChat = () => {
    // Navigate to messages page with this user
    router.push(`/messages?userId=${member.id}`);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent navigation if clicking on buttons or interactive elements
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('.action-button')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    
    // Prevent navigation if dragging
    if (isDragging) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
  };

  const nextPhoto = () => {
    if (member.photos && member.photos.length > 0) {
      setCurrentPhotoIndex((prev) => (prev + 1) % member.photos.length);
    }
  };

  const prevPhoto = () => {
    if (member.photos && member.photos.length > 0) {
      setCurrentPhotoIndex((prev) => (prev - 1 + member.photos.length) % member.photos.length);
    }
  };

  return (
    <motion.div
      ref={cardRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing touch-manipulation"
      style={{ x, rotate, opacity, touchAction: 'pan-x' }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.05 }}
    >
      <Link href={`/public-profile/${member.id}`} onClick={handleCardClick}>
        <Card 
          className="w-full h-full shadow-2xl overflow-hidden max-h-[600px] sm:max-h-[650px] lg:max-h-[700px] cursor-pointer"
        >
        <div className="relative h-full flex flex-col">
          {/* Photo Section */}
          <div className="relative flex-1 overflow-hidden min-h-[300px] sm:min-h-[400px]">
            <img
              src={member.photos && member.photos.length > 0 ? member.photos[currentPhotoIndex] : '/placeholder-avatar.jpg'}
              alt={member.name}
              className="w-full h-full object-cover object-center transition-transform duration-300"
              loading="lazy"
              onError={(e) => {
                console.error('Image failed to load:', member.photos?.[currentPhotoIndex]);
                e.currentTarget.src = '/placeholder-avatar.jpg';
              }}
            />
            
            {/* Photo Navigation */}
            {member.photos && member.photos.length > 1 && (
              <>
                {/* Left navigation button */}
                <button
                  onClick={prevPhoto}
                  className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 bg-black/40 hover:bg-black/60 active:bg-black/70 rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg backdrop-blur-sm z-10 touch-manipulation text-lg sm:text-xl"
                >
                  ‹
                </button>
                {/* Right navigation button */}
                <button
                  onClick={nextPhoto}
                  className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 bg-black/40 hover:bg-black/60 active:bg-black/70 rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg backdrop-blur-sm z-10 touch-manipulation text-lg sm:text-xl"
                >
                  ›
                </button>
                
                {/* Photo indicators */}
                {member.photos && member.photos.length > 1 && (
                  <div className="absolute top-3 sm:top-4 left-1/2 transform -translate-x-1/2 flex space-x-1.5 sm:space-x-2">
                    {member.photos && member.photos.map((_, index) => (
                      <div
                        key={index}
                        className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-200 ${
                          index === currentPhotoIndex ? 'bg-white shadow-md' : 'bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Swipe indicators */}
            <motion.div 
              className="absolute top-1/2 left-4 sm:left-8 transform -translate-y-1/2 bg-red-500 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-full font-bold text-sm sm:text-lg shadow-lg backdrop-blur-sm"
              style={{ opacity: passOpacity }}
            >
              PASS
            </motion.div>
            
            <motion.div 
              className="absolute top-1/2 right-4 sm:right-8 transform -translate-y-1/2 bg-green-500 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-full font-bold text-sm sm:text-lg shadow-lg backdrop-blur-sm"
              style={{ opacity: likeOpacity }}
            >
              LIKE
            </motion.div>

            {/* Status indicators */}
            <div className="absolute top-3 sm:top-4 right-3 sm:right-4 flex space-x-1.5 sm:space-x-2">
              {member.isOnline && (
                <Chip size="sm" className="bg-green-500 text-white text-xs sm:text-sm px-2 py-1">
                  Online
                </Chip>
              )}
              {member.isVerified && (
                <Chip size="sm" className="bg-blue-500 text-white px-2 py-1">
                  <HiStar className="w-3 h-3 sm:w-4 sm:h-4" />
                </Chip>
              )}
            </div>
          </div>

          {/* Info Section */}
          <div className="flex-shrink-0 p-3 sm:p-4 pb-2">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 truncate pr-2">
                {member.name}, {member.age}
              </h3>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-gray-500 hover:text-gray-700 p-1 touch-manipulation min-w-[32px] min-h-[32px] flex items-center justify-center"
              >
                ⓘ
              </button>
            </div>
            
            <div className="flex items-center text-gray-600 mb-1">
              <GiMilitaryFort className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0" />
              <span className="text-sm sm:text-base truncate">{member.rank} • {member.branch}</span>
            </div>
            
            <div className="flex items-center text-gray-600 mb-2">
              <HiMapPin className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0" />
              <span className="text-sm sm:text-base truncate">{member.location}</span>
              {member.distance && <span className="ml-2 text-sm sm:text-base flex-shrink-0">• {member.distance}</span>}
            </div>

            {showDetails ? (
              <div className="space-y-2">
                <p className="text-gray-700 text-sm sm:text-base leading-relaxed">{member.bio}</p>
                <div className="flex flex-wrap gap-1.5">
                  {member.interests.slice(0, 3).map((interest, index) => (
                    <Chip key={index} size="sm" variant="flat" className="bg-green-100 text-green-700 text-xs sm:text-sm px-2 py-1">
                      {interest}
                    </Chip>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-gray-700 text-sm sm:text-base line-clamp-2 leading-relaxed">{member.bio}</p>
            )}
          </div>

          {/* Action Buttons - Fixed at bottom */}
          <div className="flex-shrink-0 p-3 sm:p-4 pt-2">
            <div className={`flex justify-center gap-3 sm:gap-4 ${showChatButton ? 'gap-2.5 sm:gap-3' : ''}`}>
              <Button
                isIconOnly
                size="lg"
                className="bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-600 shadow-lg hover:shadow-xl transition-all duration-200 touch-manipulation min-w-[48px] min-h-[48px] sm:min-w-[56px] sm:min-h-[56px]"
                onClick={handlePass}
              >
                <HiXMark className="w-5 h-5 sm:w-6 sm:h-6" />
              </Button>
              {showChatButton && (
                <Button
                  isIconOnly
                  size="lg"
                  className="bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-xl shadow-lg active:scale-95 transition-all duration-200 touch-manipulation min-w-[48px] min-h-[48px] sm:min-w-[56px] sm:min-h-[56px]"
                  onClick={handleChat}
                >
                  <HiChatBubbleLeftRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </Button>
              )}
              <Button
                isIconOnly
                size="lg"
                className="bg-gradient-to-r from-pink-500 to-red-500 text-white hover:shadow-xl shadow-lg active:scale-95 transition-all duration-200 touch-manipulation min-w-[48px] min-h-[48px] sm:min-w-[56px] sm:min-h-[56px]"
                onClick={handleLike}
              >
                <HiHeart className="w-5 h-5 sm:w-6 sm:h-6" />
              </Button>
            </div>
          </div>
        </div>
      </Card>
      </Link>
    </motion.div>
  );
};

export default SwipeCard;