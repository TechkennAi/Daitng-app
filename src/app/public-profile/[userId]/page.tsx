"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardBody, CardHeader, Button, Avatar, Chip, Spinner, Divider, Tabs, Tab, Modal, ModalContent, ModalBody, useDisclosure } from '@heroui/react';
import { HiMapPin, HiCalendar, HiHeart, HiChatBubbleLeft, HiShare, HiEllipsisHorizontal, HiXMark, HiChevronLeft, HiChevronRight } from 'react-icons/hi2';
import { GiMilitaryFort, GiMedal } from 'react-icons/gi';
import { FaFlag, FaCamera } from 'react-icons/fa';
import Link from 'next/link';
import Image from 'next/image';

interface Post {
  id: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  user: {
    id: string;
    name: string;
    avatar: string | null;
    rank: string | null;
    branch: string | null;
  };
}

interface PublicUserProfile {
  id: string;
  name: string;
  isMatched: boolean;
  isLiked: boolean;
  canMessage: boolean;
  profile: {
    id: string;
    age: number;
    location: string;
    bio: string;
    height: string;
    relationshipGoals: string;
    verified: boolean;
    isOnline: boolean;
    joinDate: string;
    photos: {
      id: string;
      url: string;
      isMain: boolean;
    }[];
    interests: {
      id: string;
      name: string;
      category: string;
    }[];
    personalityTraits: {
      id: string;
      trait: string;
      percentage: number;
    }[];
    lifestyle: {
      id: string;
      drinking: string;
      smoking: string;
      exercise: string;
      diet: string;
      pets: string;
      socialHabits: string;
      livingSituation: string;
      workSchedule: string;
      travelFrequency: string;
    } | null;
    militaryProfile: {
      id: string;
      rank: string;
      branch: string;
      yearsOfService: number;
      occupation: string;
      education: string;
      specialization: string;
      deployments: number;
      awards: string;
      securityClearance: string;
      currentBase: string;
    } | null;
  } | null;
}

const PublicProfilePage = React.memo(() => {
  const params = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState(0);
  const { isOpen: isLightboxOpen, onOpen: onLightboxOpen, onClose: onLightboxClose } = useDisclosure();

  const userId = React.useMemo(() => params?.userId as string, [params?.userId]);

  // Helper function to format post date
  const formatPostDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  useEffect(() => {
    if (!userId) {
      setError('Invalid user ID');
      setLoading(false);
      return;
    }

    fetchPublicProfile();
  }, [userId]);

  // Memoize the fetch function to prevent unnecessary re-renders
  const fetchPublicProfile = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/public-profile/${userId}`, {
        // Add cache headers for better performance
        headers: {
          'Cache-Control': 'max-age=60', // Cache for 1 minute
        },
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          setError('Profile not found');
        } else {
          setError('Failed to load profile');
        }
        return;
      }

      const data = await response.json();
      setProfile(data);
      
      // Fetch posts after profile is loaded
      fetchUserPosts();
    } catch (err) {
      console.error('Error fetching public profile:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Fetch user posts
  const fetchUserPosts = React.useCallback(async () => {
    try {
      setPostsLoading(true);
      
      const response = await fetch(`/api/posts/user/${userId}`);
      
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      } else {
        console.error('Failed to fetch posts:', response.statusText);
        setPosts([]);
      }
    } catch (err) {
      console.error('Error fetching user posts:', err);
      setPosts([]);
    } finally {
      setPostsLoading(false);
    }
  }, [userId]);



  // Memoize computed values
  const photos = React.useMemo(() => profile?.profile?.photos || [], [profile?.profile?.photos]);
  const hasMultiplePhotos = React.useMemo(() => photos.length > 1, [photos.length]);
  const currentPhoto = React.useMemo(() => photos[currentPhotoIndex], [photos, currentPhotoIndex]);

  const nextPhoto = React.useCallback(() => {
    if (hasMultiplePhotos) {
      setCurrentPhotoIndex((prev) => 
        prev === photos.length - 1 ? 0 : prev + 1
      );
    }
  }, [hasMultiplePhotos, photos.length]);

  const prevPhoto = React.useCallback(() => {
    if (hasMultiplePhotos) {
      setCurrentPhotoIndex((prev) => 
        prev === 0 ? photos.length - 1 : prev - 1
      );
    }
  }, [hasMultiplePhotos, photos.length]);

  const handleLike = React.useCallback(async () => {
    if (!profile || profile.isLiked || likeLoading) return;
    
    setLikeLoading(true);
    
    try {
      const response = await fetch('/api/likes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetUserId: userId
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Optimistically update the UI instead of refetching
        setProfile(prev => prev ? {
          ...prev,
          isLiked: true,
          isMatched: data.isMatch || prev.isMatched,
          canMessage: data.isMatch || prev.canMessage
        } : null);
        
        if (data.isMatch) {
          setShowToast(true);
          setTimeout(() => setShowToast(false), 3000);
        }
      } else {
        console.error('Failed to send like:', data.error);
      }
    } catch (error) {
      console.error('Error sending like:', error);
    } finally {
      setLikeLoading(false);
    }
  }, [profile, likeLoading, userId]);

  const handleMessage = () => {
    if (!profile?.canMessage) {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      return;
    }
    // Redirect to messages page if matched
    router.push(`/messages?userId=${userId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-red-50">
        {/* Optimized loading skeleton */}
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            {/* Header skeleton */}
            <div className="h-8 bg-gray-200 rounded-lg mb-6 w-1/3"></div>
            
            {/* Cover photo skeleton */}
            <div className="h-64 bg-gray-200 rounded-2xl mb-6"></div>
            
            {/* Profile info skeleton */}
            <div className="space-y-4">
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
            
            {/* Action buttons skeleton */}
            <div className="flex gap-4 mt-6">
              <div className="h-12 bg-gray-200 rounded-lg flex-1"></div>
              <div className="h-12 bg-gray-200 rounded-lg flex-1"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile?.profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-red-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto shadow-xl border-0">
          <CardBody className="text-center py-8">
            <div className="text-6xl mb-4">💔</div>
            <h2 className="text-xl font-semibold mb-2 text-gray-800">Profile Not Found</h2>
            <p className="text-gray-600 mb-4">
              {error || 'This beautiful soul seems to have stepped away for now.'}
            </p>
            <Button 
              as={Link}
              href="/"
              color="primary"
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white"
            >
              💕 Find Other Hearts
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  const mainPhoto = profile.profile.photos?.find(p => p.isMain) || profile.profile.photos?.[0];

  // Check if profile is incomplete
  const isProfileIncomplete = !profile.profile.bio || 
    !profile.profile.photos || 
    profile.profile.photos.length === 0 || 
    !profile.profile.interests || 
    profile.profile.interests.length === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-red-50 animate-fade-in">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-md shadow-lg border-b border-pink-200/50 transition-all duration-300">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            variant="light"
            isIconOnly
            onClick={() => router.back()}
            className="hover:bg-pink-100 transition-colors duration-200"
          >
            <HiChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold text-gray-800 flex items-center gap-2 animate-slide-down">
            💖 {profile?.name || 'Beautiful Soul'}
          </h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Profile Completion Warning */}
        {isProfileIncomplete && (
          <Card className="mb-4 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
            <CardBody className="py-4">
              <div className="flex items-center gap-3">
                <div className="text-2xl">⚠️</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-800 mb-1">Profile Needs Some Love</h3>
                  <p className="text-amber-700 text-sm">
                    {profile.name}'s profile is missing some key details. A complete profile gets 5x more connections! 💕
                  </p>
                </div>
                <div className="text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                  Incomplete
                </div>
              </div>
            </CardBody>
          </Card>
        )}
        
        {/* Cover Photo & Profile Section */}
        <Card className="overflow-hidden mb-6 shadow-2xl border-0 animate-slide-up">
          <CardBody className="p-0">
            {/* Cover Photo */}
            <div className="relative h-72 sm:h-80 md:h-96 bg-gradient-to-r from-pink-400 via-rose-400 to-red-400 overflow-hidden group cursor-pointer"
                 onClick={() => {
                   if (profile.profile.photos && profile.profile.photos.length > 1) {
                     setLightboxPhotoIndex(1);
                     onLightboxOpen();
                   } else if (profile.profile.photos && profile.profile.photos.length > 0) {
                     setLightboxPhotoIndex(0);
                     onLightboxOpen();
                   }
                 }}>
              {profile.profile.photos && profile.profile.photos.length > 1 && (
                <Image
                  src={profile.profile.photos[1]?.url || profile.profile.photos[0]?.url}
                  alt="Cover photo"
                  fill
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-110"
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1200px"
                />
              )}
              
              {/* Click overlay hint */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/20 backdrop-blur-sm rounded-full p-3">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                  </svg>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
              
              {/* Floating hearts animation */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-10 left-10 text-pink-300/30 text-2xl animate-float-1">💖</div>
                <div className="absolute top-20 right-16 text-rose-300/30 text-xl animate-float-2">💕</div>
                <div className="absolute bottom-20 left-20 text-red-300/30 text-lg animate-float-3">❤️</div>
              </div>
              
              {/* Profile Picture */}
              <div className="absolute -bottom-16 left-4 sm:left-6">
                <div className="relative group cursor-pointer" onClick={() => {
                  if (profile.profile.photos && profile.profile.photos.length > 0) {
                    setLightboxPhotoIndex(0);
                    onLightboxOpen();
                  }
                }}>
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white shadow-2xl transition-all duration-300 group-hover:scale-105 group-hover:shadow-3xl bg-gray-200">
                    {mainPhoto?.url ? (
                      <Image
                        src={mainPhoto.url}
                        alt={`${profile.name}'s profile picture`}
                        fill
                        className="object-cover object-center transition-transform duration-300 group-hover:scale-110"
                        sizes="(max-width: 640px) 112px, 128px"
                        priority
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white text-2xl font-bold">
                        {profile.name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                    
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <div className={`absolute bottom-2 right-2 w-6 h-6 rounded-full border-3 border-white shadow-lg transition-all duration-300 ${
                    profile.profile.isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                  }`} />
                  {profile.profile.verified && (
                    <div className="absolute -top-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Info */}
            <div className="pt-20 pb-6 px-4 sm:px-6">
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-6">
                <div className="flex-1 animate-slide-up-delayed">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                      {profile.name}
                    </h1>
                    <div className="flex items-center gap-2">
                      {profile.profile.verified && (
                        <Chip size="sm" color="primary" variant="flat" className="animate-bounce-subtle">
                          ✓ Verified
                        </Chip>
                      )}
                      {profile.profile.isOnline && (
                        <Chip size="sm" color="success" variant="flat" className="animate-pulse">
                          🟢 Online
                        </Chip>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-gray-600 mb-4">
                    <span className="flex items-center gap-2 text-sm sm:text-base">
                      <HiCalendar className="w-4 h-4 text-pink-500" />
                      <span className="font-medium">{profile.profile.age} years old</span>
                    </span>
                    {profile.profile.location && (
                      <span className="flex items-center gap-2 text-sm sm:text-base">
                        <HiMapPin className="w-4 h-4 text-pink-500" />
                        <span className="font-medium">{profile.profile.location}</span>
                      </span>
                    )}
                  </div>

                  {/* Military Badge */}
                  {profile.profile.militaryProfile && (
                    <Chip
                      startContent={<GiMilitaryFort />}
                      color="success"
                      variant="flat"
                      className="mb-4 text-sm font-semibold shadow-md hover:shadow-lg transition-shadow duration-300"
                    >
                      {profile.profile.militaryProfile.rank} • {profile.profile.militaryProfile.branch}
                    </Chip>
                  )}

                  {/* Bio Preview */}
                  {profile.profile.bio && (
                    <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-100">
                      <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                        {profile.profile.bio.length > 150 
                          ? `${profile.profile.bio.substring(0, 150)}...` 
                          : profile.profile.bio
                        }
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-2 animate-slide-up-delayed-2">
                  <Button
                    color={profile.isLiked ? "success" : "primary"}
                    startContent={<HiHeart className={likeLoading ? "animate-bounce" : ""} />}
                    onClick={handleLike}
                    disabled={profile.isLiked || likeLoading}
                    isLoading={likeLoading}
                    size="lg"
                    className={`font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 ${
                      profile.isLiked 
                        ? "bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600" 
                        : "bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                    }`}
                  >
                    {likeLoading ? "💕 Sending Love..." : profile.isLiked ? "💖 Loved" : "💕 Send Love"}
                  </Button>
                  <Button
                    color={profile.isMatched ? "primary" : "default"}
                    variant={profile.isMatched ? "solid" : "bordered"}
                    startContent={<HiChatBubbleLeft />}
                    onClick={handleMessage}
                    size="lg"
                    className={`font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 ${
                      profile.isMatched 
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600" 
                        : "border-2 border-pink-300 text-pink-600 hover:bg-pink-50 hover:border-pink-400"
                    }`}
                  >
                    {profile.isMatched ? "💬 Chat" : "💌 Message"}
                  </Button>
                  <Button
                    variant="light"
                    isIconOnly
                    size="lg"
                    className="hover:bg-pink-100 transition-colors duration-200 hover:scale-110 transform"
                  >
                    <HiEllipsisHorizontal className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Content Tabs */}
        <div className="px-4">
          <Tabs aria-label="Profile sections" className="w-full">
            <Tab key="posts" title="Posts">
              <div className="space-y-4 mt-4">
                {postsLoading ? (
                  <div className="flex justify-center py-8">
                    <Spinner size="lg" />
                  </div>
                ) : posts.length > 0 ? (
                  <>
                    {posts.map((post) => (
                      <Card key={post.id}>
                        <CardBody className="p-4">
                          <div className="flex items-start gap-3 mb-3">
                            <Avatar 
                              src={post.user.avatar || mainPhoto?.url} 
                              name={post.user.name} 
                              size="sm" 
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold">{post.user.name}</span>
                                {post.user.rank && (
                                  <Chip size="sm" color="success" variant="flat">
                                    {post.user.rank}
                                  </Chip>
                                )}
                              </div>
                              <span className="text-sm text-gray-500">
                                {formatPostDate(post.createdAt)}
                              </span>
                            </div>
                          </div>
                          
                          <p className="mb-3">{post.content}</p>
                          
                          {post.imageUrl && (
                            <div className="relative h-64 rounded-lg overflow-hidden mb-3">
                              <Image
                                src={post.imageUrl}
                                alt="Post image"
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between pt-3 border-t">
                            <div className="flex items-center gap-4">
                              <Button
                                variant="light"
                                size="sm"
                                startContent={<HiHeart className={post.isLiked ? "text-red-500" : "text-gray-400"} />}
                                className="text-gray-600"
                              >
                                {post.likes} Like{post.likes !== 1 ? 's' : ''}
                              </Button>
                              <Button
                                variant="light"
                                size="sm"
                                startContent={<HiChatBubbleLeft />}
                                className="text-gray-600"
                              >
                                {post.comments} Comment{post.comments !== 1 ? 's' : ''}
                              </Button>
                              <Button
                                variant="light"
                                size="sm"
                                startContent={<HiShare />}
                                className="text-gray-600"
                              >
                                Share
                              </Button>
                            </div>
                          </div>
                        </CardBody>
                      </Card>
                    ))}
                    
                    {/* Romantic encouragement */}
                    <Card className="bg-gradient-to-r from-pink-50 to-rose-50 border-pink-200">
                      <CardBody className="text-center py-8">
                        <div className="text-4xl mb-3">💕</div>
                        <h3 className="text-lg font-semibold mb-2 text-gray-800">Beautiful Moments Shared</h3>
                        <p className="text-gray-600 mb-4">Every story tells a tale of courage, love, and dedication. {profile.name} shares glimpses of their journey.</p>
                      </CardBody>
                    </Card>
                  </>
                ) : (
                  <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <CardBody className="text-center py-12">
                      <div className="text-4xl mb-3">📝</div>
                      <h3 className="text-lg font-semibold mb-2 text-gray-800">No Posts Yet</h3>
                      <p className="text-gray-600">
                        {profile.name} hasn't shared any posts yet. Check back later to see their updates!
                      </p>
                    </CardBody>
                  </Card>
                )}
              </div>
            </Tab>

            <Tab key="photos" title="Photos">
              <div className="mt-4">
                {profile.profile.photos && profile.profile.photos.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                    {profile.profile.photos.map((photo, index) => (
                      <div 
                        key={photo.id} 
                        className="relative aspect-square rounded-xl overflow-hidden cursor-pointer group shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                        onClick={() => {
                          setLightboxPhotoIndex(index);
                          onLightboxOpen();
                        }}
                      >
                        <Image
                          src={photo.url}
                          alt={`${profile.name}'s photo ${index + 1}`}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                          sizes="(max-width: 640px) 50vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        {photo.isMain && (
                          <div className="absolute top-2 left-2">
                            <Chip size="sm" color="primary" variant="solid" className="shadow-lg">
                              ✨ Profile
                            </Chip>
                          </div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
                            <span className="text-lg">🔍</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-lg border-0">
                    <CardBody className="text-center py-12">
                      <div className="text-6xl mb-4">📸</div>
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">No Photos Yet</h3>
                      <p className="text-gray-600">{profile.name} hasn't shared any photos yet.</p>
                    </CardBody>
                  </Card>
                )}
              </div>
            </Tab>

            <Tab key="about" title="About">
              <div className="space-y-6 mt-4">
                {/* Bio */}
                {profile.profile.bio && (
                  <Card>
                    <CardHeader>
                      <h3 className="text-lg font-semibold">About {profile.name}</h3>
                    </CardHeader>
                    <CardBody>
                      <p className="text-gray-700 leading-relaxed">{profile.profile.bio}</p>
                    </CardBody>
                  </Card>
                )}

                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <h3 className="text-lg font-semibold">Basic Information</h3>
                  </CardHeader>
                  <CardBody>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-gray-500">Age</span>
                        <p className="font-medium text-gray-900">{profile.profile.age} years old</p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Location</span>
                        <p className="font-medium text-gray-900">{profile.profile.location}</p>
                      </div>
                      {profile.profile.height && (
                        <div>
                          <span className="text-sm text-gray-500">Height</span>
                          <p className="font-medium text-gray-900">{profile.profile.height}</p>
                        </div>
                      )}
                      {profile.profile.relationshipGoals && (
                        <div>
                          <span className="text-sm text-gray-500">Looking For</span>
                          <p className="font-medium text-gray-900">{profile.profile.relationshipGoals}</p>
                        </div>
                      )}
                      {profile.profile.joinDate && (
                        <div>
                          <span className="text-sm text-gray-500">Member Since</span>
                          <p className="font-medium text-gray-900">
                            {new Date(profile.profile.joinDate).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long' 
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardBody>
                </Card>

                {/* Military Service Details */}
                {profile.profile.militaryProfile && (
                  <Card>
                    <CardHeader>
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <GiMilitaryFort className="w-5 h-5 text-green-600" />
                        Military Service
                      </h3>
                    </CardHeader>
                    <CardBody>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-sm text-gray-500">Rank</span>
                          <p className="font-medium text-gray-900">{profile.profile.militaryProfile.rank}</p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">Branch</span>
                          <p className="font-medium text-gray-900">{profile.profile.militaryProfile.branch}</p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-500">Years of Service</span>
                          <p className="font-medium text-gray-900">{profile.profile.militaryProfile.yearsOfService} years</p>
                        </div>
                        {profile.profile.militaryProfile.occupation && (
                          <div>
                            <span className="text-sm text-gray-500">Occupation</span>
                            <p className="font-medium text-gray-900">{profile.profile.militaryProfile.occupation}</p>
                          </div>
                        )}
                        {profile.profile.militaryProfile.education && (
                          <div>
                            <span className="text-sm text-gray-500">Education</span>
                            <p className="font-medium text-gray-900">{profile.profile.militaryProfile.education}</p>
                          </div>
                        )}
                        {profile.profile.militaryProfile.specialization && (
                          <div>
                            <span className="text-sm text-gray-500">Specialization</span>
                            <p className="font-medium text-gray-900">{profile.profile.militaryProfile.specialization}</p>
                          </div>
                        )}
                        {profile.profile.militaryProfile.currentBase && (
                          <div>
                            <span className="text-sm text-gray-500">Current Base</span>
                            <p className="font-medium text-gray-900">{profile.profile.militaryProfile.currentBase}</p>
                          </div>
                        )}
                        {profile.profile.militaryProfile.deployments > 0 && (
                          <div>
                            <span className="text-sm text-gray-500">Deployments</span>
                            <p className="font-medium text-gray-900">{profile.profile.militaryProfile.deployments}</p>
                          </div>
                        )}
                        {profile.profile.militaryProfile.securityClearance && (
                          <div>
                            <span className="text-sm text-gray-500">Security Clearance</span>
                            <p className="font-medium text-gray-900">{profile.profile.militaryProfile.securityClearance}</p>
                          </div>
                        )}
                        {profile.profile.militaryProfile.awards && (
                          <div className="md:col-span-2">
                            <span className="text-sm text-gray-500">Awards & Honors</span>
                            <p className="font-medium text-gray-900">{profile.profile.militaryProfile.awards}</p>
                          </div>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                )}

                {/* Lifestyle */}
                {profile.profile.lifestyle && (
                  <Card>
                    <CardHeader>
                      <h3 className="text-lg font-semibold">Lifestyle</h3>
                    </CardHeader>
                    <CardBody>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {profile.profile.lifestyle.drinking && (
                          <div>
                            <span className="text-sm text-gray-500">Drinking</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.drinking}</p>
                          </div>
                        )}
                        {profile.profile.lifestyle.smoking && (
                          <div>
                            <span className="text-sm text-gray-500">Smoking</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.smoking}</p>
                          </div>
                        )}
                        {profile.profile.lifestyle.exercise && (
                          <div>
                            <span className="text-sm text-gray-500">Exercise</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.exercise}</p>
                          </div>
                        )}
                        {profile.profile.lifestyle.diet && (
                          <div>
                            <span className="text-sm text-gray-500">Diet</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.diet}</p>
                          </div>
                        )}
                        {profile.profile.lifestyle.pets && (
                          <div>
                            <span className="text-sm text-gray-500">Pets</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.pets}</p>
                          </div>
                        )}
                        {profile.profile.lifestyle.socialHabits && (
                          <div>
                            <span className="text-sm text-gray-500">Social Habits</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.socialHabits}</p>
                          </div>
                        )}
                        {profile.profile.lifestyle.livingSituation && (
                          <div>
                            <span className="text-sm text-gray-500">Living Situation</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.livingSituation}</p>
                          </div>
                        )}
                        {profile.profile.lifestyle.workSchedule && (
                          <div>
                            <span className="text-sm text-gray-500">Work Schedule</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.workSchedule}</p>
                          </div>
                        )}
                        {profile.profile.lifestyle.travelFrequency && (
                          <div>
                            <span className="text-sm text-gray-500">Travel Frequency</span>
                            <p className="font-medium text-gray-900">{profile.profile.lifestyle.travelFrequency}</p>
                          </div>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                )}

                {/* Personality Traits */}
                {profile.profile.personalityTraits && profile.profile.personalityTraits.length > 0 && (
                  <Card>
                    <CardHeader>
                      <h3 className="text-lg font-semibold">Personality</h3>
                    </CardHeader>
                    <CardBody>
                      <div className="space-y-3">
                        {profile.profile.personalityTraits.map((trait) => (
                          <div key={trait.id} className="flex items-center justify-between">
                            <span className="text-gray-700 font-medium">{trait.trait}</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-24 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-pink-500 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${trait.percentage}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-500 w-8">{trait.percentage}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardBody>
                  </Card>
                )}

                {/* Interests */}
                {profile.profile.interests && profile.profile.interests.length > 0 && (
                  <Card>
                    <CardHeader>
                      <h3 className="text-lg font-semibold">Interests</h3>
                    </CardHeader>
                    <CardBody>
                      <div className="flex flex-wrap gap-2">
                        {profile.profile.interests.map((interest) => (
                          <Chip
                            key={interest.id}
                            variant="flat"
                            color="primary"
                            size="sm"
                          >
                            {interest.name}
                          </Chip>
                        ))}
                      </div>
                    </CardBody>
                  </Card>
                )}

                {/* Romantic connection card */}
                <Card className="bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 text-white border-0 shadow-xl">
                  <CardBody className="text-center py-8">
                    <div className="text-5xl mb-4">💖</div>
                    <h2 className="text-2xl font-bold mb-2">A Heart Worth Knowing</h2>
                    <p className="mb-4 opacity-90 text-lg">
                      {profile.name} represents the perfect blend of strength, honor, and love. Every moment shared is a treasure.
                    </p>
                    <div className="flex items-center justify-center gap-2 text-sm opacity-80">
                      <span>✨ Verified Military Professional</span>
                      <span>•</span>
                      <span>💕 Seeking Genuine Connection</span>
                    </div>
                  </CardBody>
                </Card>
              </div>
            </Tab>
          </Tabs>
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      <Modal 
        isOpen={isLightboxOpen} 
        onClose={onLightboxClose}
        size="full"
        classNames={{
          base: "bg-black/95 backdrop-blur-md",
          body: "p-0",
          wrapper: "items-center justify-center"
        }}
      >
        <ModalContent>
          <ModalBody>
            {profile?.profile?.photos && profile.profile.photos.length > 0 && (
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Close Button */}
                <Button
                  isIconOnly
                  variant="light"
                  className="absolute top-4 right-4 z-10 bg-black/50 text-white hover:bg-black/70"
                  onClick={onLightboxClose}
                >
                  <HiXMark className="w-6 h-6" />
                </Button>
                
                {/* Navigation Buttons */}
                {profile.profile.photos.length > 1 && (
                  <>
                    <Button
                      isIconOnly
                      variant="light"
                      className="absolute left-4 z-10 bg-black/50 text-white hover:bg-black/70"
                      onClick={() => setLightboxPhotoIndex(prev => 
                        prev === 0 ? profile.profile!.photos.length - 1 : prev - 1
                      )}
                    >
                      <HiChevronLeft className="w-6 h-6" />
                    </Button>
                    <Button
                      isIconOnly
                      variant="light"
                      className="absolute right-4 z-10 bg-black/50 text-white hover:bg-black/70"
                      onClick={() => setLightboxPhotoIndex(prev => 
                        prev === profile.profile!.photos.length - 1 ? 0 : prev + 1
                      )}
                    >
                      <HiChevronRight className="w-6 h-6" />
                    </Button>
                  </>
                )}
                
                {/* Photo */}
                <div className="relative w-full h-full max-w-4xl max-h-[90vh]">
                  <Image
                    src={profile.profile.photos[lightboxPhotoIndex]?.url}
                    alt={`${profile.name}'s photo ${lightboxPhotoIndex + 1}`}
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
                
                {/* Photo Counter */}
                {profile.profile.photos.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {lightboxPhotoIndex + 1} / {profile.profile.photos.length}
                  </div>
                )}
              </div>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-4 right-4 bg-white/95 backdrop-blur-md border border-pink-200 rounded-xl shadow-2xl p-4 z-50 max-w-sm animate-slide-up">
          <div className="flex items-center gap-3">
            {profile?.isMatched ? (
              <>
                <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center animate-bounce">
                  <HiHeart className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">It's a Match! 🎉</p>
                  <p className="text-sm text-gray-600">You can now send messages!</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-10 h-10 bg-gradient-to-r from-red-400 to-rose-500 rounded-full flex items-center justify-center">
                  <HiXMark className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">No Match Yet</p>
                  <p className="text-sm text-gray-600">You can only message users you've matched with!</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

PublicProfilePage.displayName = 'PublicProfilePage';

export default PublicProfilePage;

{/* Custom CSS Animations */}
<style jsx global>{`
  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes slide-up {
    from { 
      opacity: 0;
      transform: translateY(20px);
    }
    to { 
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes slide-down {
    from { 
      opacity: 0;
      transform: translateY(-20px);
    }
    to { 
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes float-1 {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-10px) rotate(5deg); }
  }
  
  @keyframes float-2 {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-15px) rotate(-3deg); }
  }
  
  @keyframes float-3 {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-8px) rotate(2deg); }
  }
  
  @keyframes bounce-subtle {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-2px); }
  }
  
  .animate-fade-in {
    animation: fade-in 0.6s ease-out;
  }
  
  .animate-slide-up {
    animation: slide-up 0.6s ease-out;
  }
  
  .animate-slide-up-delayed {
    animation: slide-up 0.8s ease-out 0.2s both;
  }
  
  .animate-slide-up-delayed-2 {
    animation: slide-up 0.8s ease-out 0.4s both;
  }
  
  .animate-slide-down {
    animation: slide-down 0.6s ease-out;
  }
  
  .animate-float-1 {
    animation: float-1 3s ease-in-out infinite;
  }
  
  .animate-float-2 {
    animation: float-2 4s ease-in-out infinite;
  }
  
  .animate-float-3 {
    animation: float-3 3.5s ease-in-out infinite;
  }
  
  .animate-bounce-subtle {
    animation: bounce-subtle 2s ease-in-out infinite;
  }
  
  .border-3 {
    border-width: 3px;
  }
  
  .shadow-3xl {
    box-shadow: 0 35px 60px -12px rgba(0, 0, 0, 0.25);
  }
`}</style>