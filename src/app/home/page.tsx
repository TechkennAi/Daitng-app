"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardBody, CardHeader, Progress, Button, Chip } from "@heroui/react";
import { FaUsers, FaEye, FaHeart, FaComments, FaUserCheck, FaMedal, FaImages } from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { BiMessageSquareDetail } from "react-icons/bi";
import { GiMilitaryFort } from "react-icons/gi";
import { HiSparkles } from "react-icons/hi2";
import NotificationBanner from '@/components/NotificationBanner';


interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  age: number;
  location: string;
  photos: string[];
  militaryProfile: any;
  interests: string[];
  personalityTraits: string[];
  lifestyle: any;
  preferences: any;
  profileComplete: number;
  profileViews: number;
  matches: number;
  messages: number;
  likesSent: number;
  messagesToday: number;
}

const HomePage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [matchCount, setMatchCount] = useState(0);

  useEffect(() => {
    if (status === "loading") return;
    
    if (!session) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
          <Card className="w-full max-w-md">
            <CardBody className="text-center p-8">
              <MdDashboard className="mx-auto mb-4 text-4xl text-blue-600" />
              <h2 className="text-2xl font-bold mb-2">Access Restricted</h2>
              <p className="text-gray-600">Please log in to access your home page.</p>
            </CardBody>
          </Card>
        </div>
      );
    }

    // Fetch user profile data
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/profile');
        if (response.ok) {
          const data = await response.json();
          setProfile({
            id: data.id,
            name: data.name || 'User',
            email: data.email || '',
            bio: data.bio || '',
            age: data.age || 0,
            location: data.location || '',
            photos: data.photos?.map(photo => photo.url) || [],
            militaryProfile: data.militaryProfile || null,
            interests: data.interests || [],
            personalityTraits: data.personalityTraits || [],
            lifestyle: data.lifestyle || null,
            preferences: data.preferences || null,
            profileComplete: calculateProfileCompletion(data),
            profileViews: data.profileViews || 0,
            matches: matchCount,
            messages: data.unreadMessages || 0,
            likesSent: data.likesSent || 0,
            messagesToday: data.messagesToday || 0
          });
        } else {
          setError('Failed to load profile');
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        setError('An error occurred while loading your profile');
      } finally {
        setLoading(false);
      }
    };

    const fetchMatches = async () => {
      try {
        const response = await fetch('/api/likes?type=matches');
        if (response.ok) {
          const data = await response.json();
          setMatchCount(data.matches?.length || 0);
        }
      } catch (err) {
        console.error('Error fetching matches:', err);
      }
    };

    if (session) {
      fetchMatches().then(() => {
        fetchProfile();
      });
    }
  }, [session, status, matchCount]);

  const calculateProfileCompletion = (data: any) => {
    let completion = 0;
    const fields = ['name', 'age', 'bio', 'location', 'branch', 'rank'];
    fields.forEach(field => {
      if (data[field]) completion += 16.67;
    });
    return Math.round(completion);
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-full max-w-md">
          <CardBody className="text-center p-8">
            <MdDashboard className="mx-auto mb-4 text-4xl text-blue-600" />
            <h2 className="text-2xl font-bold mb-2">Access Restricted</h2>
            <p className="text-gray-600">Please log in to access your home page.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* User Profile Header */}
        <div className="mb-8 sm:mb-10">
          <Card className="bg-white/80 backdrop-blur-md border border-gray-200 shadow-lg">
            <CardBody className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
                    Welcome back, {profile?.name || session.user?.name}!
                  </h1>
                  <p className="text-base sm:text-lg text-gray-600">
                    Your command center for military dating
                  </p>
                </div>
                <div className="flex-shrink-0 ml-6">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center overflow-hidden">
                    {profile?.photos && profile.photos.length > 0 ? (
                      <img 
                        src={profile.photos[0]} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-xl sm:text-2xl lg:text-3xl font-bold">
                        {(profile?.name || session.user?.name || 'U').charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Notification Banner */}
        <NotificationBanner className="mb-8 sm:mb-10" />

        {/* Stats and Actions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-10">
          {/* Matches Card */}
          <Link href="/matches" className="block">
            <Card className="hover:shadow-lg transition-all duration-300 transform hover:scale-105 bg-gradient-to-br from-pink-50 to-red-50 border border-pink-200 cursor-pointer">
              <CardBody className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-gray-600 text-base sm:text-lg font-medium">Matches</p>
                    <p className="text-3xl sm:text-4xl font-bold text-pink-600">{matchCount}</p>
                    <p className="text-sm sm:text-base text-gray-500 mt-1">Click to view your matches</p>
                  </div>
                  <FaHeart className="text-3xl sm:text-4xl text-pink-500" />
                </div>
              </CardBody>
            </Card>
          </Link>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <Link href="/members" className="block">
              <Card className="hover:shadow-lg transition-all duration-300 transform hover:scale-105 cursor-pointer bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 touch-manipulation">
                <CardBody className="p-4 sm:p-6 text-center">
                  <HiSparkles className="mx-auto mb-3 sm:mb-4 text-4xl sm:text-5xl text-blue-600" />
                  <h3 className="text-sm sm:text-lg font-semibold mb-2 leading-tight">Discover</h3>
                  <p className="text-gray-600 text-xs sm:text-sm">Find new connections</p>
                </CardBody>
              </Card>
            </Link>

            <Link href="/messages" className="block">
              <Card className="hover:shadow-lg transition-all duration-300 transform hover:scale-105 cursor-pointer bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 touch-manipulation">
                <CardBody className="p-4 sm:p-6 text-center">
                  <BiMessageSquareDetail className="mx-auto mb-3 sm:mb-4 text-4xl sm:text-5xl text-green-600" />
                  <h3 className="text-sm sm:text-lg font-semibold mb-2 leading-tight">Messages</h3>
                  <p className="text-gray-600 text-xs sm:text-sm">Chat with your matches</p>
                </CardBody>
              </Card>
            </Link>

            <Link href="/matches" className="block">
              <Card className="hover:shadow-lg transition-all duration-300 transform hover:scale-105 cursor-pointer bg-gradient-to-br from-red-50 to-pink-50 border border-red-200 touch-manipulation">
                <CardBody className="p-4 sm:p-6 text-center">
                  <FaHeart className="mx-auto mb-3 sm:mb-4 text-4xl sm:text-5xl text-red-600" />
                  <h3 className="text-sm sm:text-lg font-semibold mb-2 leading-tight">Matches</h3>
                  <p className="text-gray-600 text-xs sm:text-sm">View your matches</p>
                </CardBody>
              </Card>
            </Link>

            <Link href="/upload-photos" className="block">
              <Card className="hover:shadow-lg transition-all duration-300 transform hover:scale-105 cursor-pointer bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200 touch-manipulation">
                <CardBody className="p-4 sm:p-6 text-center">
                  <FaImages className="mx-auto mb-3 sm:mb-4 text-4xl sm:text-5xl text-purple-600" />
                  <h3 className="text-sm sm:text-lg font-semibold mb-2 leading-tight">Add Photos</h3>
                  <p className="text-gray-600 text-xs sm:text-sm">Upload your photos</p>
                </CardBody>
              </Card>
            </Link>
          </div>
        </div>

        {/* Recent Activity & Tips Section */}
        <div className="w-full">
          {/* Profile Tips Card */}
          <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 shadow-lg">
            <CardBody className="p-6 sm:p-8">
              <div className="flex items-center mb-4">
                <HiSparkles className="text-3xl text-purple-600 mr-3" />
                <h3 className="text-xl sm:text-2xl font-bold text-purple-800">Profile Tips</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center text-gray-700">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                  <p className="text-sm sm:text-base">Add more photos to increase matches</p>
                </div>
                <div className="flex items-center text-gray-700">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                  <p className="text-sm sm:text-base">Complete your military service details</p>
                </div>
                <div className="flex items-center text-gray-700">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                  <p className="text-sm sm:text-base">Write a compelling bio</p>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default HomePage;