"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardBody, CardHeader, Button, Avatar, Chip, Spinner, Divider, Tabs, Tab } from '@heroui/react';
import { HiMapPin, HiCalendar, HiHeart, HiChatBubbleLeft, HiShare, HiEllipsisHorizontal } from 'react-icons/hi2';
import { GiMilitaryFort, GiMedal } from 'react-icons/gi';
import { FaFlag, FaCamera } from 'react-icons/fa';
import Link from 'next/link';
import Image from 'next/image';

interface PublicUserProfile {
  id: string;
  name: string;
  profile: {
    id: string;
    age: number;
    location: string;
    bio: string;
    verified: boolean;
    isOnline: boolean;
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
    militaryProfile: {
      id: string;
      rank: string;
      branch: string;
      yearsOfService: number;
    } | null;
  } | null;
}

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isMatched, setIsMatched] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);

  const userId = params?.userId as string;

  useEffect(() => {
    if (!userId) {
      setError('Invalid user ID');
      setLoading(false);
      return;
    }

    fetchPublicProfile();
    fetchUserPosts();
  }, [userId]);

  const fetchPublicProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/public-profile/${userId}`);
      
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
    } catch (err) {
      console.error('Error fetching public profile:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      setPostsLoading(true);
      const response = await fetch(`/api/public-profile/${userId}/posts?limit=5`);
      
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Error fetching user posts:', err);
    } finally {
      setPostsLoading(false);
    }
  };

  const nextPhoto = () => {
    if (profile?.profile?.photos && profile.profile.photos.length > 1) {
      setCurrentPhotoIndex((prev) => 
        prev === profile.profile!.photos.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevPhoto = () => {
    if (profile?.profile?.photos && profile.profile.photos.length > 1) {
      setCurrentPhotoIndex((prev) => 
        prev === 0 ? profile.profile!.photos.length - 1 : prev - 1
      );
    }
  };

  const handleLike = () => {
    setIsLiked(true);
    // Simulate a match (in real app, this would check if the other user also liked)
    // For demo purposes, let's say there's a 50% chance of a match
    const isMatch = Math.random() > 0.5;
    if (isMatch) {
      setIsMatched(true);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  const handleMessage = () => {
    if (!isMatched) {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      return;
    }
    // Redirect to login to send message
    router.push('/auth/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <Spinner size="lg" color="primary" />
      </div>
    );
  }

  if (error || !profile?.profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardBody className="text-center py-8">
            <div className="text-6xl mb-4">😔</div>
            <h2 className="text-xl font-semibold mb-2">Profile Not Found</h2>
            <p className="text-gray-600 mb-4">
              {error || 'The profile you\'re looking for doesn\'t exist or couldn\'t be loaded.'}
            </p>
            <div className="space-y-2">
              <Button 
                as={Link}
                href="/"
                color="primary"
                className="w-full"
              >
                Back to Home
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  const mainPhoto = profile.profile.photos?.find(p => p.isMain) || profile.profile.photos?.[0];
  const currentPhoto = profile.profile.photos?.[currentPhotoIndex] || mainPhoto;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-center">
          <h1 className="text-xl font-semibold">{profile?.name || 'Public Profile'}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Cover Photo & Profile Section */}
        <Card className="overflow-hidden mb-6">
          <CardBody className="p-0">
            {/* Cover Photo */}
            <div className="relative h-64 bg-gradient-to-r from-green-500 to-blue-500">
              {profile.profile.photos && profile.profile.photos.length > 1 && (
                <Image
                  src={profile.profile.photos[1]?.url || profile.profile.photos[0]?.url}
                  alt="Cover photo"
                  fill
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/20" />
              
              {/* Profile Picture */}
              <div className="absolute -bottom-16 left-6">
                <div className="relative">
                  <Avatar
                    src={mainPhoto?.url}
                    name={profile.name}
                    className="w-32 h-32 border-4 border-white shadow-lg"
                  />
                  <div className={`absolute bottom-2 right-2 w-6 h-6 rounded-full border-2 border-white ${
                    profile.profile.isOnline ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                </div>
              </div>
            </div>

            {/* Profile Info */}
            <div className="pt-20 pb-6 px-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold">{profile.name}</h1>
                    {profile.profile.verified && (
                      <Chip size="sm" color="primary" variant="flat">
                        Verified
                      </Chip>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 text-gray-600 mb-3">
                    <span className="flex items-center gap-1">
                      <HiCalendar className="w-4 h-4" />
                      {profile.profile.age} years old
                    </span>
                    {profile.profile.location && (
                      <span className="flex items-center gap-1">
                        <HiMapPin className="w-4 h-4" />
                        {profile.profile.location}
                      </span>
                    )}
                  </div>

                  {/* Military Badge */}
                  {profile.profile.militaryProfile && (
                    <Chip
                      startContent={<GiMilitaryFort />}
                      color="success"
                      variant="flat"
                      className="mb-3"
                    >
                      {profile.profile.militaryProfile.rank} • {profile.profile.militaryProfile.branch}
                    </Chip>
                  )}

                  {/* Bio Preview */}
                  {profile.profile.bio && (
                    <p className="text-gray-700 max-w-2xl">
                      {profile.profile.bio.length > 150 
                        ? `${profile.profile.bio.substring(0, 150)}...` 
                        : profile.profile.bio
                      }
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    color={isLiked ? "success" : "primary"}
                    startContent={<HiHeart />}
                    onClick={handleLike}
                    disabled={isLiked}
                  >
                    {isLiked ? "Liked" : "Like"}
                  </Button>
                  <Button
                    color={isMatched ? "primary" : "default"}
                    variant={isMatched ? "solid" : "bordered"}
                    startContent={<HiChatBubbleLeft />}
                    onClick={handleMessage}
                  >
                    Message
                  </Button>
                  <Button
                    variant="light"
                    isIconOnly
                  >
                    <HiEllipsisHorizontal />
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
                  <div className="text-center py-8">
                    <Spinner size="lg" color="primary" />
                    <p className="text-gray-600 mt-2">Loading posts...</p>
                  </div>
                ) : posts.length > 0 ? (
                  posts.map((post) => (
                    <Card key={post.id}>
                      <CardBody className="p-4">
                        <div className="flex items-start gap-3 mb-3">
                          <Avatar 
                            src={post.user?.avatar || mainPhoto?.url} 
                            name={post.user?.name || profile.name} 
                            size="sm" 
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{post.user?.name || profile.name}</span>
                              {post.user?.rank && (
                                <Chip size="sm" color="success" variant="flat">
                                  {post.user.rank}
                                </Chip>
                              )}
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(post.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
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
                              startContent={<HiHeart className="text-red-500" />}
                              className="text-gray-600"
                            >
                              {post.likesCount || 0} Likes
                            </Button>
                            <Button
                              variant="light"
                              size="sm"
                              startContent={<HiChatBubbleLeft />}
                              className="text-gray-600"
                            >
                              {post.commentsCount || 0} Comments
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
                  ))
                ) : (
                  <Card>
                    <CardBody className="text-center py-8">
                      <p className="text-gray-600 mb-4">No posts yet from {profile.name}</p>
                    </CardBody>
                  </Card>
                )}
                
                {/* Sign in to see more posts */}
                <Card className="bg-gray-50">
                  <CardBody className="text-center py-8">
                    <h3 className="text-lg font-semibold mb-2">Want to see more posts?</h3>
                    <p className="text-gray-600 mb-4">Sign in to view all of {profile.name}'s posts and interact with them</p>
                    <Button
                      as={Link}
                      href="/auth/login"
                      color="primary"
                    >
                      Sign In to Continue
                    </Button>
                  </CardBody>
                </Card>
              </div>
            </Tab>

            <Tab key="photos" title="Photos">
              <div className="mt-4">
                {profile.profile.photos && profile.profile.photos.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {profile.profile.photos.map((photo, index) => (
                      <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity">
                        <Image
                          src={photo.url}
                          alt={`${profile.name}'s photo ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                        {photo.isMain && (
                          <div className="absolute top-2 left-2">
                            <Chip size="sm" color="primary" variant="solid">
                              Profile
                            </Chip>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardBody className="text-center py-8">
                      <FaCamera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Photos Yet</h3>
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
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <GiMedal className="w-5 h-5 text-green-600" />
                          <div>
                            <span className="font-medium">Rank:</span>
                            <span className="ml-2">{profile.profile.militaryProfile.rank}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <FaFlag className="w-5 h-5 text-green-600" />
                          <div>
                            <span className="font-medium">Branch:</span>
                            <span className="ml-2">{profile.profile.militaryProfile.branch}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <HiCalendar className="w-5 h-5 text-green-600" />
                          <div>
                            <span className="font-medium">Years of Service:</span>
                            <span className="ml-2">{profile.profile.militaryProfile.yearsOfService} years</span>
                          </div>
                        </div>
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


              </div>
            </Tab>
          </Tabs>
        </div>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50 max-w-sm">
          <div className="flex items-center gap-3">
            {isMatched ? (
              <>
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <HiHeart className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-green-800">It's a Match! 🎉</p>
                  <p className="text-sm text-gray-600">You can now message each other!</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <HiChatBubbleLeft className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <p className="font-semibold text-orange-800">No Match Yet</p>
                  <p className="text-sm text-gray-600">You need to match first to send messages!</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}