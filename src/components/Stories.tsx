"use client";

import React, { useState, useEffect } from 'react';
import { Avatar, Button, Modal, ModalContent, ModalBody, Card, CardBody } from '@heroui/react';
import { HiPlus, HiX } from 'react-icons/hi';
import { FaPlay } from 'react-icons/fa';
import Image from 'next/image';

interface Story {
  id: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  createdAt: string;
  expiresAt: string;
}

interface UserStories {
  user: {
    id: string;
    name: string;
    avatar: string | null;
  };
  stories: Story[];
}

interface StoriesProps {
  currentUserId?: string;
  onCreateStory?: () => void;
}

export default function Stories({ currentUserId, onCreateStory }: StoriesProps) {
  const [userStories, setUserStories] = useState<UserStories[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [selectedUserStories, setSelectedUserStories] = useState<UserStories | null>(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await fetch('/api/stories');
      if (response.ok) {
        const data = await response.json();
        setUserStories(data.userStories || []);
      }
    } catch (error) {
      console.error('Error fetching stories:', error);
    } finally {
      setLoading(false);
    }
  };

  const openStoryModal = (userStory: UserStories, storyIndex: number = 0) => {
    setSelectedUserStories(userStory);
    setCurrentStoryIndex(storyIndex);
    setSelectedStory(userStory.stories[storyIndex]);
    setIsModalOpen(true);
  };

  const closeStoryModal = () => {
    setIsModalOpen(false);
    setSelectedStory(null);
    setSelectedUserStories(null);
    setCurrentStoryIndex(0);
  };

  const nextStory = () => {
    if (!selectedUserStories) return;
    
    const nextIndex = currentStoryIndex + 1;
    if (nextIndex < selectedUserStories.stories.length) {
      setCurrentStoryIndex(nextIndex);
      setSelectedStory(selectedUserStories.stories[nextIndex]);
    } else {
      // Move to next user's stories or close
      const currentUserIndex = userStories.findIndex(us => us.user.id === selectedUserStories.user.id);
      const nextUserIndex = currentUserIndex + 1;
      
      if (nextUserIndex < userStories.length) {
        const nextUserStories = userStories[nextUserIndex];
        openStoryModal(nextUserStories, 0);
      } else {
        closeStoryModal();
      }
    }
  };

  const previousStory = () => {
    if (!selectedUserStories) return;
    
    const prevIndex = currentStoryIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStoryIndex(prevIndex);
      setSelectedStory(selectedUserStories.stories[prevIndex]);
    } else {
      // Move to previous user's stories or close
      const currentUserIndex = userStories.findIndex(us => us.user.id === selectedUserStories.user.id);
      const prevUserIndex = currentUserIndex - 1;
      
      if (prevUserIndex >= 0) {
        const prevUserStories = userStories[prevUserIndex];
        openStoryModal(prevUserStories, prevUserStories.stories.length - 1);
      } else {
        closeStoryModal();
      }
    }
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const storyDate = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - storyDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - storyDate.getTime()) / (1000 * 60));
      return `${diffInMinutes}m ago`;
    }
    return `${diffInHours}h ago`;
  };

  if (loading) {
    return (
      <div className="flex space-x-4 p-4 overflow-x-auto">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex-shrink-0">
            <div className="w-16 h-16 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="w-12 h-3 bg-gray-200 rounded mt-2 mx-auto animate-pulse"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="flex space-x-4 p-4 overflow-x-auto scrollbar-hide">
        {/* Add Story Button */}
        {currentUserId && (
          <div className="flex-shrink-0 text-center">
            <Button
              isIconOnly
              className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white"
              onPress={onCreateStory}
            >
              <HiPlus className="w-6 h-6" />
            </Button>
            <p className="text-xs mt-1 text-gray-600">Your Story</p>
          </div>
        )}

        {/* User Stories */}
        {userStories.map((userStory) => (
          <div key={userStory.user.id} className="flex-shrink-0 text-center">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 p-0.5">
                <Button
                  isIconOnly
                  className="w-full h-full rounded-full p-0 bg-white"
                  onPress={() => openStoryModal(userStory)}
                >
                  <Avatar
                    src={userStory.user.avatar || undefined}
                    name={userStory.user.name}
                    className="w-14 h-14"
                  />
                </Button>
              </div>
              {userStory.stories.length > 1 && (
                <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {userStory.stories.length}
                </div>
              )}
            </div>
            <p className="text-xs mt-1 text-gray-600 truncate w-16">
              {userStory.user.name.split(' ')[0]}
            </p>
          </div>
        ))}
      </div>

      {/* Story Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeStoryModal}
        size="full"
        classNames={{
          base: "bg-black",
          backdrop: "bg-black/90"
        }}
      >
        <ModalContent>
          <ModalBody className="p-0 relative">
            {selectedStory && selectedUserStories && (
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Progress bars */}
                <div className="absolute top-4 left-4 right-4 flex space-x-1 z-10">
                  {selectedUserStories.stories.map((_, index) => (
                    <div
                      key={index}
                      className={`h-1 flex-1 rounded-full ${
                        index === currentStoryIndex
                          ? 'bg-white'
                          : index < currentStoryIndex
                          ? 'bg-white/70'
                          : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>

                {/* User info */}
                <div className="absolute top-8 left-4 right-4 flex items-center justify-between z-10">
                  <div className="flex items-center space-x-3">
                    <Avatar
                      src={selectedUserStories.user.avatar || undefined}
                      name={selectedUserStories.user.name}
                      size="sm"
                    />
                    <div>
                      <p className="text-white font-semibold text-sm">
                        {selectedUserStories.user.name}
                      </p>
                      <p className="text-white/70 text-xs">
                        {getTimeAgo(selectedStory.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Button
                    isIconOnly
                    variant="light"
                    className="text-white"
                    onPress={closeStoryModal}
                  >
                    <HiX className="w-6 h-6" />
                  </Button>
                </div>

                {/* Story content */}
                <div className="w-full h-full flex items-center justify-center">
                  {selectedStory.mediaType === 'image' ? (
                    <Image
                      src={selectedStory.mediaUrl}
                      alt="Story"
                      fill
                      className="object-contain"
                    />
                  ) : (
                    <video
                      src={selectedStory.mediaUrl}
                      controls
                      autoPlay
                      className="max-w-full max-h-full"
                    />
                  )}
                </div>

                {/* Caption */}
                {selectedStory.caption && (
                  <div className="absolute bottom-20 left-4 right-4">
                    <p className="text-white text-center bg-black/50 rounded-lg p-3">
                      {selectedStory.caption}
                    </p>
                  </div>
                )}

                {/* Navigation */}
                <div className="absolute inset-0 flex">
                  <div
                    className="w-1/2 h-full cursor-pointer"
                    onClick={previousStory}
                  />
                  <div
                    className="w-1/2 h-full cursor-pointer"
                    onClick={nextStory}
                  />
                </div>
              </div>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}