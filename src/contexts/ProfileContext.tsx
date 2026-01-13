'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { 
  profileData, 
  photosData,
  interestsData, 
  personalityTraitsData, 
  lifestyleData, 
  militaryProfileData, 
  preferencesData 
} from '@/data/profileData';

interface Photo {
  id: string;
  url: string;
  isMain: boolean;
  file?: File;
}

interface ProfileData {
  firstName?: string;
  lastName?: string;
  bio?: string;
  age?: number;
  location?: string;
  height?: string;
  relationshipGoals?: string;
  profileCompleted?: boolean; // Track if initial profile setup is completed
  photos: Photo[];
  interests: { id: string; name: string; category?: string }[];
  personalityTraits: { id: string; trait: string; percentage: number }[];
  lifestyle?: {
    drinking?: string;
    smoking?: string;
    exercise?: string;
    diet?: string;
    pets?: string;
    socialHabits?: string;
    livingSituation?: string;
    workSchedule?: string;
    travelFrequency?: string;
  };
  militaryProfile?: {
    rank?: string;
    branch?: string;
    yearsOfService?: number;
    deploymentStatus?: string;
    securityClearance?: string;
    isVerified?: boolean;
    occupation?: string;
    education?: string;
  };
  preferences?: {
    ageRangeMin?: number;
    ageRangeMax?: number;
    maxDistance?: number;
    relationshipType?: string;
    dealBreakers?: string[];
    preferredRank?: string;
    preferredBranch?: string;
    wantsChildren?: string;
    religion?: string;
    politicalViews?: string;
  };
}

interface ProfileContextType {
  profile: ProfileData | null;
  loading: boolean;
  updateProfile: (section: keyof ProfileData, data: any) => void;
  saveProfile: () => Promise<boolean>;
  refreshProfile: () => Promise<void>;
  refreshPhotos: () => Promise<void>;
  hasUnsavedChanges: boolean;
  lastSaved: Date | null;
  isProfileComplete: boolean;

  checkProfileCompleteness: () => boolean;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {

  const { data: session, status } = useSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [originalProfile, setOriginalProfile] = useState<ProfileData | null>(null);
  const [initialized, setInitialized] = useState(false);

  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Ensure we're on the client side to prevent hydration mismatches
  useEffect(() => {
    setIsClient(true);
  }, []);

  const checkProfileCompleteness = useCallback(() => {
    if (!profile) return false;
    
    // Check if essential profile fields are filled
    const requiredFields = [
      profile.firstName,
      profile.lastName,
      profile.age,
      profile.location,
      profile.bio
    ];
    
    return requiredFields.every(field => {
      if (typeof field === 'string') {
        return field.trim() !== '';
      }
      return field !== null && field !== undefined;
    });
  }, [profile]);

  // Update profile completeness when profile changes
  useEffect(() => {
    if (profile && isClient) {
      setIsProfileComplete(checkProfileCompleteness());
    }
  }, [profile, isClient]);
  


  const loadPhotos = useCallback(async (): Promise<Photo[]> => {
    try {
      const response = await fetch('/api/profile/photos', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const photosData = await response.json();
        return photosData || [];
      } else if (response.status === 401) {
        console.log('User not authenticated for photos');
        return [];
      } else {
        console.error('Error loading photos:', response.status, response.statusText);
        return [];
      }
    } catch (error) {
      console.error('Error loading photos:', error);
      return [];
    }
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      
      // If user is authenticated, load profile from database
      if (session?.user?.id) {
        try {
          const response = await fetch('/api/profile', {
            method: 'GET',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          
          if (response.ok) {
            const dbProfile = await response.json();
            
            // Map database profile to frontend structure
            const mappedProfile = {
              id: dbProfile.id,
              firstName: session.user.name?.split(' ')[0] || '',
              lastName: session.user.name?.split(' ').slice(1).join(' ') || '',
              age: dbProfile.age,
              location: dbProfile.location,
              bio: dbProfile.bio,
              height: dbProfile.height,
              relationshipGoals: dbProfile.relationshipGoals,
              profileCompleted: dbProfile.profileCompleted,
              verified: dbProfile.verified,
              isOnline: dbProfile.isOnline,
              lastSeen: dbProfile.lastSeen,
              joinDate: dbProfile.joinDate,
              photos: dbProfile.photos || [],
              interests: dbProfile.interests || [],
              personalityTraits: dbProfile.personalityTraits || [],
              lifestyle: dbProfile.lifestyle || lifestyleData,
              militaryProfile: dbProfile.militaryProfile || militaryProfileData,
              preferences: dbProfile.preferences || preferencesData
            };
            
            setProfile(mappedProfile);
            setOriginalProfile(mappedProfile);
            setHasUnsavedChanges(false);
            
            console.log('Loaded profile from database:', {
              profileCompleted: mappedProfile.profileCompleted,
              hasRequiredFields: !!(mappedProfile.firstName || session.user.name) && !!mappedProfile.age && !!mappedProfile.location && !!mappedProfile.bio
            });
            
            return;
          } else if (response.status === 401) {
            console.log('User not authenticated for profile');
            // For unauthenticated users, set empty profile
            setProfile(null);
            setOriginalProfile(null);
            setHasUnsavedChanges(false);
          } else {
            console.error('Error loading profile from database:', response.status, response.statusText);
            // On database error, set empty profile
            setProfile(null);
            setOriginalProfile(null);
            setHasUnsavedChanges(false);
          }
        } catch (error) {
          console.error('Error fetching profile from database:', error);
          // On network error, set empty profile
          setProfile(null);
          setOriginalProfile(null);
          setHasUnsavedChanges(false);
        }
      } else {
        // No authenticated user, set empty profile
        setProfile(null);
        setOriginalProfile(null);
        setHasUnsavedChanges(false);
      }
      
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };
  


  // Initialize component
  useEffect(() => {
    // Component initialization
  }, []);

  // Load profile data (check localStorage first, then fallback to hardcoded)
  useEffect(() => {
    // Only initialize once
    if (!initialized && status !== 'loading') {
      loadProfileData();
      setInitialized(true);
    }
  }, [initialized, status, session]);

  // Track unsaved changes
  useEffect(() => {
    if (profile && originalProfile) {
      const hasChanges = JSON.stringify(profile) !== JSON.stringify(originalProfile);
      setHasUnsavedChanges(hasChanges);
    }
  }, [profile, originalProfile]);





  const updateProfile = useCallback((section: keyof ProfileData, data: any) => {
    setProfile(prev => {
      if (!prev) return null;
      
      const updated = {
        ...prev,
        [section]: data
      };
      
      return updated;
    });
  }, []);

  const saveProfile = async (): Promise<boolean> => {
    if (!profile || !hasUnsavedChanges) {
      return true;
    }

    try {
      // If user is authenticated, save to database
      if (session?.user?.id) {
        console.log('Saving profile to database...');
        
        // Save basic profile data
        const basicProfileData = {
          bio: profile.bio,
          age: profile.age,
          location: profile.location,
          height: profile.height,
          relationshipGoals: profile.relationshipGoals,
        };

        const response = await fetch('/api/profile', {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(basicProfileData),
        });

        if (!response.ok) {
          throw new Error(`Failed to save profile: ${response.statusText}`);
        }

        // Save military profile if it exists
        if (profile.militaryProfile) {
          const militaryResponse = await fetch('/api/profile/military', {
            method: 'PUT',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(profile.militaryProfile),
          });

          if (!militaryResponse.ok) {
            console.warn('Failed to save military profile:', militaryResponse.statusText);
          }
        }

        // Save interests if they exist
        if (profile.interests && profile.interests.length > 0) {
          // Transform interests to match API schema
          const interestsData = profile.interests.map(interest => ({
            name: typeof interest === 'string' ? interest : interest.name,
            category: typeof interest === 'string' ? 'General' : (interest.category || 'General')
          }));

          const interestsResponse = await fetch('/api/profile/interests', {
            method: 'PUT',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ interests: interestsData }),
          });

          if (!interestsResponse.ok) {
            console.warn('Failed to save interests:', interestsResponse.statusText);
          }
        }

        // Save lifestyle if it exists
        if (profile.lifestyle) {
          const lifestyleResponse = await fetch('/api/profile/lifestyle', {
            method: 'PUT',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(profile.lifestyle),
          });

          if (!lifestyleResponse.ok) {
            console.warn('Failed to save lifestyle:', lifestyleResponse.statusText);
          }
        }

        console.log('Profile saved to database successfully');
        
        // Update state only after successful database save
        setOriginalProfile(profile);
        setHasUnsavedChanges(false);
        const now = new Date();
        setLastSaved(now);
        
        return true;
      } else {
        // User not authenticated, cannot save to database
        console.warn('Cannot save profile: User not authenticated');
        return false;
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      return false;
    }
  };

  const refreshProfile = async () => {
    await loadProfileData();
  };

  const refreshPhotos = useCallback(async () => {
    if (session?.user?.id && profile) {
      const photos = await loadPhotos();
      setProfile(prev => prev ? { ...prev, photos } : null);
    }
  }, [session?.user?.id, profile, loadPhotos]);

  const value: ProfileContextType = useMemo(() => ({
    profile,
    loading,
    updateProfile,
    saveProfile,
    refreshProfile,
    refreshPhotos,
    hasUnsavedChanges,
    lastSaved,
    isProfileComplete,

    checkProfileCompleteness
  }), [
    profile,
    loading,
    updateProfile,
    saveProfile,
    refreshProfile,
    refreshPhotos,
    hasUnsavedChanges,
    lastSaved,
    isProfileComplete,

    checkProfileCompleteness
  ]);

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}