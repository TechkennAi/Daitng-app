"use client";

import React, { useEffect } from 'react';
import { Card, CardBody, Button, Avatar, Chip, Progress } from '@heroui/react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HiUsers, HiChatBubbleLeftRight, HiHeart, HiCog6Tooth, HiInformationCircle } from 'react-icons/hi2';
import { GiMilitaryFort, GiMedal } from 'react-icons/gi';
import { FaFlag } from 'react-icons/fa';
import { useProfile } from '@/contexts/ProfileContext';

const Dashboard = () => {
  const { data: session } = useSession();
  const { profile } = useProfile();
  const router = useRouter();

  // Redirect to members page when component mounts
  useEffect(() => {
    if (session) {
      router.push('/members');
    }
  }, [session, router]);

  // Get the main photo from profile photos
  const mainPhoto = profile?.photos?.find(photo => photo.isMain);
  const profileImageSrc = mainPhoto?.url || session?.user?.image || undefined;

  if (!session?.user) {
    return null;
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    if (!profile) return { percentage: 0, incompleteSections: [] };
    
    const sections = {
      basic: {
        weight: 30,
        fields: [profile.firstName, profile.lastName, profile.age, profile.location, profile.bio]
      },
      military: {
        weight: 20,
        fields: [profile.militaryProfile?.rank, profile.militaryProfile?.branch, profile.militaryProfile?.yearsOfService]
      },
      interests: {
        weight: 15,
        fields: [profile.interests && profile.interests.length > 0]
      },
      personality: {
        weight: 15,
        fields: [profile.personalityTraits && profile.personalityTraits.length > 0]
      },
      lifestyle: {
        weight: 10,
        fields: [profile.lifestyle?.drinking, profile.lifestyle?.exercise, profile.lifestyle?.diet]
      },
      preferences: {
        weight: 10,
        fields: [profile.preferences?.ageRangeMin, profile.preferences?.ageRangeMax, profile.preferences?.relationshipType]
      }
    };

    let totalCompletion = 0;
    const incompleteSections: string[] = [];
    
    Object.entries(sections).forEach(([key, section]) => {
      const filledFields = section.fields.filter(field => {
        if (typeof field === 'boolean') return field;
        if (typeof field === 'string') return field.trim() !== '';
        return field !== null && field !== undefined;
      }).length;
      
      const sectionCompletion = (filledFields / section.fields.length) * section.weight;
      totalCompletion += sectionCompletion;
      
      if (filledFields < section.fields.length) {
        incompleteSections.push(key);
      }
    });

    return {
      percentage: Math.round(totalCompletion),
      incompleteSections
    };
  };

  const { percentage: completionPercentage, incompleteSections } = calculateProfileCompletion();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-red-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-r from-green-700 to-yellow-600 rounded-full flex items-center justify-center">
              <GiMilitaryFort className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800">Welcome back, {profile?.firstName ? `${profile.firstName} ${profile.lastName}` : session.user.name}</h1>
              <p className="text-slate-600">Ready to connect with fellow service members?</p>
            </div>
          </div>
          <Button
            onClick={handleSignOut}
            variant="bordered"
            className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
          >
            Sign Out
          </Button>
        </div>

        {/* Profile Card */}
        <Card className="mb-8 backdrop-blur-md bg-white/80 border border-white/20 shadow-xl">
          <CardBody className="p-6">
            <div className="flex items-center space-x-6">
              <Avatar
                src={profileImageSrc}
                name={profile?.firstName ? `${profile.firstName} ${profile.lastName}` : session.user.name || 'User'}
                size="lg"
                className="w-20 h-20"
              />
              <div className="flex-1">
                <h2 className="text-2xl font-semibold text-slate-800 mb-2">{profile?.firstName ? `${profile.firstName} ${profile.lastName}` : session.user.name}</h2>
                <p className="text-slate-600 mb-3">{session.user.email}</p>
                <div className="flex space-x-2">
                  <Chip color="success" variant="flat" startContent={<GiMedal className="w-4 h-4" />}>
                    Verified Service Member
                  </Chip>
                  <Chip color="primary" variant="flat" startContent={<FaFlag className="w-4 h-4" />}>
                    Active Duty
                  </Chip>
                </div>
              </div>
              <Button
                as={Link}
                href="/profile"
                color="primary"
                variant="flat"
                startContent={<HiCog6Tooth className="w-4 h-4" />}
              >
                Edit Profile
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Subtle Profile Completion Warning */}
        {completionPercentage < 80 && incompleteSections.length > 0 && (
          <Card className="mb-6 backdrop-blur-md bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/50 shadow-md">
            <CardBody className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <HiInformationCircle className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-slate-700">Profile {completionPercentage}% Complete</h3>
                    <Button
                      as={Link}
                      href="/profile"
                      size="sm"
                      variant="flat"
                      color="primary"
                      className="text-xs px-3 py-1"
                    >
                      Complete Profile
                    </Button>
                  </div>
                  <Progress
                    value={completionPercentage}
                    className="mb-2"
                    color="primary"
                    size="sm"
                  />
                  <p className="text-xs text-slate-600">
                    Complete profiles get 3x more matches. Add your {incompleteSections.slice(0, 2).join(', ')} info to boost visibility.
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="backdrop-blur-md bg-white/80 border border-white/20 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
            <CardBody className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-700 to-yellow-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <HiUsers className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">Browse Members</h3>
              <p className="text-slate-600 text-sm mb-4">Discover fellow service members</p>
              <Button
                as={Link}
                href="/members"
                size="sm"
                className="bg-gradient-to-r from-green-700 to-yellow-600 text-white"
              >
                Explore
              </Button>
            </CardBody>
          </Card>

          <Card className="backdrop-blur-md bg-white/80 border border-white/20 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
            <CardBody className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-600 to-red-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <HiChatBubbleLeftRight className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">Messages</h3>
              <p className="text-slate-600 text-sm mb-4">Chat with your connections</p>
              <Button
                as={Link}
                href="/messages"
                size="sm"
                className="bg-gradient-to-r from-yellow-600 to-red-600 text-white"
              >
                View All
              </Button>
            </CardBody>
          </Card>

          <Card className="backdrop-blur-md bg-white/80 border border-white/20 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
            <CardBody className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-green-700 rounded-xl flex items-center justify-center mx-auto mb-4">
                <HiHeart className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">Matches</h3>
              <p className="text-slate-600 text-sm mb-4">See who likes you</p>
              <Button
                size="sm"
                className="bg-gradient-to-r from-red-600 to-green-700 text-white"
              >
                View Matches
              </Button>
            </CardBody>
          </Card>

          <Card className="backdrop-blur-md bg-white/80 border border-white/20 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
            <CardBody className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-700 to-yellow-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <GiMilitaryFort className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">Military Hub</h3>
              <p className="text-slate-600 text-sm mb-4">Connect by branch & rank</p>
              <Button
                size="sm"
                className="bg-gradient-to-r from-green-700 to-yellow-600 text-white"
              >
                Explore
              </Button>
            </CardBody>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="backdrop-blur-md bg-white/80 border border-white/20 shadow-xl">
          <CardBody className="p-6">
            <h3 className="text-xl font-semibold text-slate-800 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <HiUsers className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-slate-800 font-medium">Welcome to UniformConnect!</p>
                  <p className="text-slate-600 text-sm">Complete your profile to start connecting with fellow service members</p>
                </div>
              </div>
              <div className="flex items-center space-x-4 p-4 bg-yellow-50 rounded-lg">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <GiMedal className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-slate-800 font-medium">Profile Verification Pending</p>
                  <p className="text-slate-600 text-sm">Upload your military ID for verification to unlock all features</p>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;