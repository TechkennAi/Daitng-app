"use client";
import React, { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';

import { useProfile } from '@/contexts/ProfileContext';

interface AuthenticatedLayoutProps {
  children: React.ReactNode;
}

export default function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const { updateProfile, saveProfile } = useProfile();
  
  // Define public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/about',
    '/safety',
    '/success-stories',
    '/help',
    '/contact',
    '/terms',
    '/privacy',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/verify-otp',
    '/admin/login',
    '/admin/dashboard'
  ];
  
  // Check if current route is public
  const isPublicRoute = publicRoutes.some(route => 
    pathname === route
  ) || pathname.startsWith('/(auth)');
  
  // Don't show sidebar on login/register pages
  const isAuthPage = pathname === '/login' || pathname === '/register' || pathname.startsWith('/(auth)') || pathname === '/forgot-password' || pathname === '/reset-password' || pathname === '/verify-otp';
  const isAdminPage = pathname.startsWith('/admin');
  const showSidebar = session && !isAuthPage && !isAdminPage;
  
  // Redirect unauthenticated users away from protected routes
  useEffect(() => {
    if (status === 'loading') return; // Still loading
    
    if (!session && !isPublicRoute) {
      router.push('/login');
    }
  }, [session, status, pathname, isPublicRoute, router]);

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
      {/* Sidebar - only show for authenticated users on non-auth pages and hidden on small screens */}
      {showSidebar && (
        <div className="fixed left-0 top-[52px] sm:top-[60px] h-[calc(100vh-52px)] sm:h-[calc(100vh-60px)] z-30 hidden md:block">
          <Sidebar />
        </div>
      )}
      
      {/* Main Content */}
      <main className={`flex-1 pt-[52px] sm:pt-[60px] pb-[52px] md:pb-0 min-h-screen ${
        showSidebar ? 'md:ml-20' : ''
      }`}>
        {children}
      </main>


    </div>
  );
}
