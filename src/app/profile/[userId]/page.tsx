"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardBody, CardHeader, Button, Avatar, Chip, Spinner, Divider } from '@heroui/react';
import { HiArrowLeft, HiHeart, HiChatBubbleLeftRight, HiMapPin, HiCalendar } from 'react-icons/hi2';
import { GiMilitaryFort, GiMedal } from 'react-icons/gi';
import { FaFlag } from 'react-icons/fa';
import Link from 'next/link';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  profile: {
    id: string;
    firstName: string;
    lastName: string;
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
      deployments: number;
      specializations: string[];
    } | null;
    personalityTraits: {
      id: string;
      trait: string;
      value: number;
    }[];
  } | null;
}

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = params.userId as string;

  useEffect(() => {
    if (!session) {
      router.push('/login');
      return;
    }

    if (!userId) {
      setError('Invalid user ID');
      setIsLoading(false);
      return;
    }

    fetchUserProfile();
  }, [userId, session, router]);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/profile/${userId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          setError('This user profile no longer exists or has been removed.');
        } else if (response.status === 401) {
          setError('You need to be logged in to view profiles.');
        } else {
          setError('Unable to load this profile. Please try again later.');
        }
        return;
      }

      const data = await response.json();
      setUserProfile(data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setError('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" className="mb-4" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HiArrowLeft className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{error || 'Profile not found'}</h2>
          <p className="text-gray-600 mb-6">The profile you're looking for doesn't exist or couldn't be loaded.</p>
          <Button
            as={Link}
            href="/members"
            color="primary"
            startContent={<HiArrowLeft className="w-4 h-4" />}
          >
            Back to Members
          </Button>
        </div>
      </div>
    );
  }

  const profile = userProfile.profile;
  const mainPhoto = profile?.photos?.find(photo => photo.isMain);
  const profileImageSrc = mainPhoto?.url || '/default-avatar.png';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header with Back Button */}
        <div className="flex items-center mb-6">
          <Button
            isIconOnly
            variant="light"
            onClick={() => router.back()}
            className="mr-4"
          >
            <HiArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-gray-800">Profile</h1>
        </div>

        {/* Main Profile Card */}
        <Card className="mb-6 backdrop-blur-md bg-white/90 border border-white/20 shadow-xl">
          <CardBody className="p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              {/* Profile Image */}
              <div className="relative">
                <Avatar
                  src={profileImageSrc}
                  name={profile?.firstName || userProfile.name}
                  size="lg"
                  className="w-32 h-32"
                />
                {profile?.isOnline && (
                  <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-4 border-white rounded-full"></div>
                )}
              </div>

              {/* Profile Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-bold text-gray-800">
                    {profile?.firstName} {profile?.lastName}
                  </h2>
                  {profile?.verified && (
                    <Chip color="success" variant="flat" startContent={<GiMedal className="w-4 h-4" />}>
                      Verified
                    </Chip>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 mb-4 text-gray-600">
                  {profile?.age && (
                    <div className="flex items-center gap-1">
                      <HiCalendar className="w-4 h-4" />
                      <span>{profile.age} years old</span>
                    </div>
                  )}
                  {profile?.location && (
                    <div className="flex items-center gap-1">
                      <HiMapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                </div>

                {/* Military Info */}
                {profile?.militaryProfile && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Chip color="primary" variant="flat" startContent={<GiMilitaryFort className="w-4 h-4" />}>
                      {profile.militaryProfile.rank}
                    </Chip>
                    <Chip color="secondary" variant="flat" startContent={<FaFlag className="w-4 h-4" />}>
                      {profile.militaryProfile.branch}
                    </Chip>
                    <Chip color="default" variant="flat">
                      {profile.militaryProfile.yearsOfService} years service
                    </Chip>
                  </div>
                )}

                {/* Bio */}
                {profile?.bio && (
                  <p className="text-gray-700 mb-4">{profile.bio}</p>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button
                    color="danger"
                    variant="flat"
                    startContent={<HiHeart className="w-4 h-4" />}
                  >
                    Like
                  </Button>
                  <Button
                    color="primary"
                    startContent={<HiChatBubbleLeftRight className="w-4 h-4" />}
                  >
                    Message
                  </Button>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Additional Photos */}
        {profile?.photos && profile.photos.length > 1 && (
          <Card className="mb-6 backdrop-blur-md bg-white/90 border border-white/20 shadow-xl">
            <CardHeader>
              <h3 className="text-xl font-semibold">Photos</h3>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {profile.photos.map((photo) => (
                  <div key={photo.id} className="aspect-square">
                    <img
                      src={photo.url}
                      alt="Profile photo"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Interests */}
        {profile?.interests && profile.interests.length > 0 && (
          <Card className="mb-6 backdrop-blur-md bg-white/90 border border-white/20 shadow-xl">
            <CardHeader>
              <h3 className="text-xl font-semibold">Interests</h3>
            </CardHeader>
            <CardBody>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest) => (
                  <Chip key={interest.id} variant="flat" color="primary">
                    {interest.name}
                  </Chip>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Military Details */}
        {profile?.militaryProfile && (
          <Card className="mb-6 backdrop-blur-md bg-white/90 border border-white/20 shadow-xl">
            <CardHeader>
              <h3 className="text-xl font-semibold">Military Service</h3>
            </CardHeader>
            <CardBody>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Service Details</h4>
                  <div className="space-y-2 text-gray-600">
                    <p><span className="font-medium">Rank:</span> {profile.militaryProfile.rank}</p>
                    <p><span className="font-medium">Branch:</span> {profile.militaryProfile.branch}</p>
                    <p><span className="font-medium">Years of Service:</span> {profile.militaryProfile.yearsOfService}</p>
                    <p><span className="font-medium">Deployments:</span> {profile.militaryProfile.deployments}</p>
                  </div>
                </div>
                {profile.militaryProfile.specializations && profile.militaryProfile.specializations.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">Specializations</h4>
                    <div className="flex flex-wrap gap-2">
                      {profile.militaryProfile.specializations.map((spec, index) => (
                        <Chip key={index} variant="flat" color="secondary">
                          {spec}
                        </Chip>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}