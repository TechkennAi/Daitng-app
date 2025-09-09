"use client";
import React, { useState, useRef } from 'react';
import { Card, CardBody, Chip, Button } from '@heroui/react';
import { HiHeart, HiXMark, HiMapPin, HiStar, HiChatBubbleLeftRight } from 'react-icons/hi2';
import { GiMilitaryFort } from 'react-icons/gi';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { useRouter } from 'next/navigation';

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
  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const handleDragEnd = (event: any, info: PanInfo) => {
    const threshold = 100;
    
    if (info.offset.x > threshold) {
      // Swipe right - like
      onSwipeRight(member.id);
      onCardRemove();
    } else if (info.offset.x < -threshold) {
      // Swipe left - pass
      onSwipeLeft(member.id);
      onCardRemove();
    }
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

  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % member.photos.length);
  };

  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + member.photos.length) % member.photos.length);
  };

  return (
    <motion.div
      ref={cardRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{ x, rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.05 }}
    >
      <Card className="w-full h-full shadow-2xl overflow-hidden">
        <div className="relative h-full">
          {/* Photo Section */}
          <div className="relative h-3/5 overflow-hidden">
            <img
              src={member.photos[currentPhotoIndex] || '/placeholder-avatar.jpg'}
              alt={member.name}
              className="w-full h-full object-cover"
            />
            
            {/* Photo Navigation */}
            {member.photos.length > 1 && (
              <>
                <button
                  onClick={prevPhoto}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-black/30 rounded-full flex items-center justify-center text-white"
                >
                  ‹
                </button>
                <button
                  onClick={nextPhoto}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-black/30 rounded-full flex items-center justify-center text-white"
                >
                  ›
                </button>
                
                {/* Photo indicators */}
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex space-x-1">
                  {member.photos.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full ${
                        index === currentPhotoIndex ? 'bg-white' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Status indicators */}
            <div className="absolute top-4 right-4 flex space-x-2">
              {member.isOnline && (
                <Chip size="sm" className="bg-green-500 text-white">
                  Online
                </Chip>
              )}
              {member.isVerified && (
                <Chip size="sm" className="bg-blue-500 text-white">
                  <HiStar className="w-3 h-3" />
                </Chip>
              )}
            </div>
          </div>

          {/* Info Section */}
          <CardBody className="h-2/5 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-2xl font-bold text-gray-800">
                  {member.name}, {member.age}
                </h3>
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ⓘ
                </button>
              </div>
              
              <div className="flex items-center text-gray-600 mb-2">
                <GiMilitaryFort className="w-4 h-4 mr-2" />
                <span>{member.rank} • {member.branch}</span>
              </div>
              
              <div className="flex items-center text-gray-600 mb-3">
                <HiMapPin className="w-4 h-4 mr-2" />
                <span>{member.location}</span>
                {member.distance && <span className="ml-2">• {member.distance}</span>}
              </div>

              {showDetails ? (
                <div className="space-y-2">
                  <p className="text-gray-700 text-sm">{member.bio}</p>
                  <div className="flex flex-wrap gap-1">
                    {member.interests.slice(0, 3).map((interest, index) => (
                      <Chip key={index} size="sm" variant="flat" className="bg-green-100 text-green-700">
                        {interest}
                      </Chip>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-gray-700 text-sm line-clamp-2">{member.bio}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className={`flex justify-center space-x-4 mt-4 ${showChatButton ? 'space-x-3' : ''}`}>
              <Button
                isIconOnly
                size="lg"
                className="bg-gray-100 hover:bg-gray-200 text-gray-600"
                onClick={handlePass}
              >
                <HiXMark className="w-6 h-6" />
              </Button>
              {showChatButton && (
                <Button
                  isIconOnly
                  size="lg"
                  className="bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg"
                  onClick={handleChat}
                >
                  <HiChatBubbleLeftRight className="w-6 h-6" />
                </Button>
              )}
              <Button
                isIconOnly
                size="lg"
                className="bg-gradient-to-r from-pink-500 to-red-500 text-white hover:shadow-lg"
                onClick={handleLike}
              >
                <HiHeart className="w-6 h-6" />
              </Button>
            </div>
          </CardBody>
        </div>
      </Card>
    </motion.div>
  );
};

export default SwipeCard;