"use client";
import React from 'react';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';

import { useProfile } from '@/contexts/ProfileContext';

interface AuthenticatedLayoutProps {
  children: React.ReactNode;
}

export default function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { updateProfile, saveProfile } = useProfile();
  
  // Don't show sidebar on login/register pages
  const isAuthPage = pathname === '/login' || pathname === '/register';
  const showSidebar = session && !isAuthPage;

  const handleProfileComplete = async (profileData: any) => {
    try {
      // Batch all profile updates together
      const completeProfileData = {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        age: parseInt(profileData.age) || null,
        location: profileData.location,
        bio: profileData.bio,
        height: profileData.height,
        relationshipGoals: profileData.relationshipGoals,
        militaryProfile: {
          rank: profileData.rank,
          branch: profileData.branch,
          yearsOfService: parseInt(profileData.yearsOfService) || 0,
          occupation: profileData.occupation,
          education: profileData.education,
          securityClearance: profileData.securityClearance
        },
        preferences: {
          ageRangeMin: parseInt(profileData.ageRangeMin) || 18,
          ageRangeMax: parseInt(profileData.ageRangeMax) || 65,
          maxDistance: parseInt(profileData.maxDistance) || 50,
          relationshipType: profileData.relationshipType
        }
      };

      // Update each field individually to ensure proper state updates
      Object.entries(completeProfileData).forEach(([key, value]) => {
        updateProfile(key as keyof typeof completeProfileData, value);
      });

      // Mark profile as completed
      updateProfile('profileCompleted', true);

      // Wait a bit for state updates to complete, then save
      setTimeout(async () => {
        await saveProfile();
        // Profile completed successfully
      }, 100);

    } catch (error) {
      console.error('Error completing profile:', error);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar - only show for authenticated users on non-auth pages and on desktop */}
      {showSidebar && (
        <div className="hidden md:block fixed left-0 top-16 h-[calc(100vh-4rem)] z-30">
          <Sidebar />
        </div>
      )}
      
      {/* Main Content */}
      <main className={`flex-1 min-h-[calc(100vh-4rem)] pt-16 transition-all duration-300 overflow-x-hidden ${
        showSidebar ? 'md:ml-20' : ''
      }`}>
        {children}
      </main>


    </div>
  );
}