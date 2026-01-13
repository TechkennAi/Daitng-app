'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button, Input, Textarea, Card, CardBody, Avatar, Chip, Select, SelectItem } from '@heroui/react';
import { HiCamera, HiPencil, HiCheck, HiXMark } from 'react-icons/hi2';
import { useToast } from '@/contexts/ToastContext';
import LocationAutocomplete from '@/components/LocationAutocomplete';

interface Profile {
  id?: string;
  bio?: string;
  age?: number;
  location?: string;
  height?: string;
  relationshipGoals?: string;
  militaryProfile?: {
    rank?: string;
    branch?: string;
    yearsOfService?: number;
    occupation?: string;
    education?: string;
    specialization?: string;
    deployments?: number;
    securityClearance?: string;
  };
  interests?: { id: string; name: string; category?: string }[];
  personalityTraits?: { id: string; trait: string; percentage: number }[];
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

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { success, error } = useToast();
  const [profile, setProfile] = useState<Profile>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [saving, setSaving] = useState(false);

  // Form data state
  const [formData, setFormData] = useState({
    // Basic Information
    name: '',
    age: '',
    height: '',
    location: '',
    relationshipGoals: '',
    bio: '',
    
    // Military Profile
    rank: '',
    branch: '',
    yearsOfService: '',
    occupation: '',
    education: '',
    specialization: '',
    deployments: '',
    securityClearance: '',
    
    // Interests
    interests: [] as string[],
    
    // Personality
    personalityTraits: [] as { trait: string; percentage: number }[],
    
    // Lifestyle
    drinking: '',
    smoking: '',
    exercise: '',
    diet: '',
    pets: '',
    socialHabits: '',
    livingSituation: '',
    workSchedule: '',
    travelFrequency: '',
    
    // Preferences
    ageRangeMin: '',
    ageRangeMax: '',
    maxDistance: '',
    relationshipType: '',
    dealBreakers: [] as string[],
    preferredRank: '',
    preferredBranch: '',
    wantsChildren: '',
    religion: '',
    politicalViews: ''
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch profile data
  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/profile');
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        
        // Populate form data
        setFormData({
          name: session?.user?.name || '',
          age: data.age?.toString() || '',
          height: data.height || '',
          location: data.location || '',
          relationshipGoals: data.relationshipGoals || '',
          bio: data.bio || '',
          
          rank: data.militaryProfile?.rank || '',
          branch: data.militaryProfile?.branch || '',
          yearsOfService: data.militaryProfile?.yearsOfService?.toString() || '',
          occupation: data.militaryProfile?.occupation || '',
          education: data.militaryProfile?.education || '',
          specialization: data.militaryProfile?.specialization || '',
          deployments: data.militaryProfile?.deployments?.toString() || '',
          securityClearance: data.militaryProfile?.securityClearance || '',
          
          interests: data.interests?.map((i: any) => i.name) || [],
          personalityTraits: data.personalityTraits || [],
          
          drinking: data.lifestyle?.drinking || '',
          smoking: data.lifestyle?.smoking || '',
          exercise: data.lifestyle?.exercise || '',
          diet: data.lifestyle?.diet || '',
          pets: data.lifestyle?.pets || '',
          socialHabits: data.lifestyle?.socialHabits || '',
          livingSituation: data.lifestyle?.livingSituation || '',
          workSchedule: data.lifestyle?.workSchedule || '',
          travelFrequency: data.lifestyle?.travelFrequency || '',
          
          ageRangeMin: data.preferences?.ageRangeMin?.toString() || '',
          ageRangeMax: data.preferences?.ageRangeMax?.toString() || '',
          maxDistance: data.preferences?.maxDistance?.toString() || '',
          relationshipType: data.preferences?.relationshipType || '',
          dealBreakers: data.preferences?.dealBreakers || [],
          preferredRank: data.preferences?.preferredRank || '',
          preferredBranch: data.preferences?.preferredBranch || '',
          wantsChildren: data.preferences?.wantsChildren || '',
          religion: data.preferences?.religion || '',
          politicalViews: data.preferences?.politicalViews || ''
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchProfile();
    }
  }, [status]);

  // Handle form input changes
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Save profile
  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Save basic profile data first
      const basicProfileData = {
        age: formData.age ? parseInt(formData.age) : undefined,
        height: formData.height,
        location: formData.location,
        relationshipGoals: formData.relationshipGoals,
        bio: formData.bio,
      };

      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(basicProfileData),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { message: `HTTP ${response.status}: ${response.statusText}` };
        }
        console.error('Error saving basic profile:', errorData);
        console.error('Response status:', response.status);
        console.error('Response statusText:', response.statusText);
        error('Profile Save Failed', `Failed to save profile: ${errorData.message || errorData.error || 'Unknown error'}. Please try again.`);
        return;
      }

      // Save military profile data
      const militaryData = {
        rank: formData.rank,
        branch: formData.branch,
        yearsOfService: formData.yearsOfService ? parseInt(formData.yearsOfService) : undefined,
        occupation: formData.occupation,
        education: formData.education,
        specialization: formData.specialization,
        deployments: formData.deployments ? parseInt(formData.deployments) : undefined,
        securityClearance: formData.securityClearance,
      };

      const militaryResponse = await fetch('/api/profile/military', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(militaryData),
      });

      if (!militaryResponse.ok) {
        console.warn('Failed to save military profile');
      }

      // Save lifestyle data
      const lifestyleData = {
        drinking: formData.drinking,
        smoking: formData.smoking,
        exercise: formData.exercise,
        diet: formData.diet,
        pets: formData.pets,
        socialHabits: formData.socialHabits,
        livingSituation: formData.livingSituation,
        workSchedule: formData.workSchedule,
        travelFrequency: formData.travelFrequency,
      };

      const lifestyleResponse = await fetch('/api/profile/lifestyle', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(lifestyleData),
      });

      if (!lifestyleResponse.ok) {
        console.warn('Failed to save lifestyle data');
      }

      // Save preferences data
      const preferencesData = {
        ageRangeMin: formData.ageRangeMin ? parseInt(formData.ageRangeMin) : undefined,
        ageRangeMax: formData.ageRangeMax ? parseInt(formData.ageRangeMax) : undefined,
        maxDistance: formData.maxDistance ? parseInt(formData.maxDistance) : undefined,
        relationshipType: formData.relationshipType,
        preferredRank: formData.preferredRank,
        preferredBranch: formData.preferredBranch,
        wantsChildren: formData.wantsChildren,
        religion: formData.religion,
        politicalViews: formData.politicalViews,
      };

      const preferencesResponse = await fetch('/api/profile/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferencesData),
      });

      if (!preferencesResponse.ok) {
        console.warn('Failed to save preferences data');
      }

      // Refresh profile data and exit edit mode
      await fetchProfile();
      setIsEditing(false);
      
      // Show success notification
      success('Profile Saved Successfully!', 'Your profile has been updated and saved.');
    } catch (err) {
      console.error('Error saving profile:', err);
      error('Profile Save Failed', 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="text-gray-600 hover:text-gray-800"
              >
                ←
              </button>
              <div className="flex items-center space-x-3">
                <Avatar
                  src={session?.user?.image || undefined}
                  name={session?.user?.name || 'User'}
                  size="md"
                />
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">
                    {session?.user?.name || 'Your Profile'}
                  </h1>
                  <p className="text-sm text-gray-500">
                    {formData.location || 'Location not set'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {isEditing ? (
                <>
                  <Button
                     size="sm"
                     variant="light"
                     onClick={() => setIsEditing(false)}
                     startContent={<HiXMark className="w-4 h-4" />}
                   >
                     Cancel
                   </Button>
                  <Button
                    size="sm"
                    color="primary"
                    onClick={handleSave}
                    isLoading={saving}
                    startContent={<HiCheck className="w-4 h-4" />}
                  >
                    Save
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  color="primary"
                  onClick={() => setIsEditing(true)}
                  startContent={<HiPencil className="w-4 h-4" />}
                >
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {/* Collapsible Sections */}
          <div className="divide-y divide-gray-200">
            {/* Basic Info Section */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">👤</span>
                  <h3 className="text-lg font-semibold text-gray-900">Basic info</h3>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  ▼
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        First Name
                      </label>
                      <Input
                        value={session?.user?.name?.split(' ')[0] || ''}
                        disabled={!isEditing}
                        variant="bordered"
                        size="sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Last Name
                      </label>
                      <Input
                        value={session?.user?.name?.split(' ').slice(1).join(' ') || ''}
                        disabled={!isEditing}
                        variant="bordered"
                        size="sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Age
                      </label>
                      <Input
                        type="number"
                        value={formData.age}
                        onChange={(e) => handleInputChange('age', e.target.value)}
                        disabled={!isEditing}
                        variant="bordered"
                        size="sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Height
                      </label>
                      {isEditing ? (
                        <Select
                          value={formData.height}
                          onChange={(e) => handleInputChange('height', e.target.value)}
                          variant="bordered"
                          size="sm"
                          placeholder="Select height"
                        >
                          <SelectItem key="4'10&quot;" value="4'10&quot;">4'10"</SelectItem>
                          <SelectItem key="4'11&quot;" value="4'11&quot;">4'11"</SelectItem>
                          <SelectItem key="5'0&quot;" value="5'0&quot;">5'0"</SelectItem>
                          <SelectItem key="5'1&quot;" value="5'1&quot;">5'1"</SelectItem>
                          <SelectItem key="5'2&quot;" value="5'2&quot;">5'2"</SelectItem>
                          <SelectItem key="5'3&quot;" value="5'3&quot;">5'3"</SelectItem>
                          <SelectItem key="5'4&quot;" value="5'4&quot;">5'4"</SelectItem>
                          <SelectItem key="5'5&quot;" value="5'5&quot;">5'5"</SelectItem>
                          <SelectItem key="5'6&quot;" value="5'6&quot;">5'6"</SelectItem>
                          <SelectItem key="5'7&quot;" value="5'7&quot;">5'7"</SelectItem>
                          <SelectItem key="5'8&quot;" value="5'8&quot;">5'8"</SelectItem>
                          <SelectItem key="5'9&quot;" value="5'9&quot;">5'9"</SelectItem>
                          <SelectItem key="5'10&quot;" value="5'10&quot;">5'10"</SelectItem>
                          <SelectItem key="5'11&quot;" value="5'11&quot;">5'11"</SelectItem>
                          <SelectItem key="6'0&quot;" value="6'0&quot;">6'0"</SelectItem>
                          <SelectItem key="6'1&quot;" value="6'1&quot;">6'1"</SelectItem>
                          <SelectItem key="6'2&quot;" value="6'2&quot;">6'2"</SelectItem>
                          <SelectItem key="6'3&quot;" value="6'3&quot;">6'3"</SelectItem>
                          <SelectItem key="6'4&quot;" value="6'4&quot;">6'4"</SelectItem>
                          <SelectItem key="6'5&quot;" value="6'5&quot;">6'5"</SelectItem>
                          <SelectItem key="6'6&quot;" value="6'6&quot;">6'6"</SelectItem>
                          <SelectItem key="6'7&quot;" value="6'7&quot;">6'7"</SelectItem>
                        </Select>
                      ) : (
                        <Input
                          value={formData.height}
                          disabled={true}
                          variant="bordered"
                          size="sm"
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    {isEditing ? (
                      <LocationAutocomplete
                        value={formData.location}
                        onChange={(location) => handleInputChange('location', location)}
                        placeholder="Search for your city or location"
                        className="w-full"
                      />
                    ) : (
                      <Input
                        value={formData.location}
                        disabled={true}
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bio
                    </label>
                    <Textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      minRows={3}
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Personal Info Section */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">📝</span>
                  <h3 className="text-lg font-semibold text-gray-900">Personal info</h3>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  ▼
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rank
                    </label>
                    {isEditing ? (
                      <Select
                        value={formData.rank}
                        onChange={(e) => handleInputChange('rank', e.target.value)}
                        variant="bordered"
                        size="sm"
                        placeholder="Select rank"
                      >
                        <SelectItem key="E-1" value="E-1">E-1 Private/Seaman Recruit/Airman Basic</SelectItem>
                        <SelectItem key="E-2" value="E-2">E-2 Private/Seaman Apprentice/Airman</SelectItem>
                        <SelectItem key="E-3" value="E-3">E-3 Private First Class/Seaman/Airman First Class</SelectItem>
                        <SelectItem key="E-4" value="E-4">E-4 Specialist/Corporal/Petty Officer 3rd Class/Senior Airman</SelectItem>
                        <SelectItem key="E-5" value="E-5">E-5 Sergeant/Petty Officer 2nd Class/Staff Sergeant</SelectItem>
                        <SelectItem key="E-6" value="E-6">E-6 Staff Sergeant/Petty Officer 1st Class/Technical Sergeant</SelectItem>
                        <SelectItem key="E-7" value="E-7">E-7 Sergeant First Class/Chief Petty Officer/Master Sergeant</SelectItem>
                        <SelectItem key="E-8" value="E-8">E-8 Master Sergeant/Senior Chief Petty Officer/Senior Master Sergeant</SelectItem>
                        <SelectItem key="E-9" value="E-9">E-9 Sergeant Major/Master Chief Petty Officer/Chief Master Sergeant</SelectItem>
                        <SelectItem key="O-1" value="O-1">O-1 Second Lieutenant/Ensign</SelectItem>
                        <SelectItem key="O-2" value="O-2">O-2 First Lieutenant/Lieutenant Junior Grade</SelectItem>
                        <SelectItem key="O-3" value="O-3">O-3 Captain/Lieutenant</SelectItem>
                        <SelectItem key="O-4" value="O-4">O-4 Major/Lieutenant Commander</SelectItem>
                        <SelectItem key="O-5" value="O-5">O-5 Lieutenant Colonel/Commander</SelectItem>
                        <SelectItem key="O-6" value="O-6">O-6 Colonel/Captain</SelectItem>
                        <SelectItem key="O-7" value="O-7">O-7 Brigadier General/Rear Admiral</SelectItem>
                        <SelectItem key="O-8" value="O-8">O-8 Major General/Rear Admiral</SelectItem>
                        <SelectItem key="O-9" value="O-9">O-9 Lieutenant General/Vice Admiral</SelectItem>
                        <SelectItem key="O-10" value="O-10">O-10 General/Admiral</SelectItem>
                      </Select>
                    ) : (
                      <Input
                        value={formData.rank}
                        disabled={true}
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Branch
                    </label>
                    {isEditing ? (
                      <Select
                        value={formData.branch}
                        onChange={(e) => handleInputChange('branch', e.target.value)}
                        variant="bordered"
                        size="sm"
                        placeholder="Select branch"
                      >
                        <SelectItem key="Army" value="Army">Army</SelectItem>
                        <SelectItem key="Navy" value="Navy">Navy</SelectItem>
                        <SelectItem key="Air Force" value="Air Force">Air Force</SelectItem>
                        <SelectItem key="Marines" value="Marines">Marines</SelectItem>
                        <SelectItem key="Coast Guard" value="Coast Guard">Coast Guard</SelectItem>
                        <SelectItem key="Space Force" value="Space Force">Space Force</SelectItem>
                        <SelectItem key="National Guard" value="National Guard">National Guard</SelectItem>
                        <SelectItem key="Reserves" value="Reserves">Reserves</SelectItem>
                        <SelectItem key="Veteran" value="Veteran">Veteran</SelectItem>
                      </Select>
                    ) : (
                      <Input
                        value={formData.branch}
                        disabled={true}
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Years of Service
                    </label>
                    <Input
                      type="number"
                      value={formData.yearsOfService}
                      onChange={(e) => handleInputChange('yearsOfService', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Occupation
                    </label>
                    <Input
                      value={formData.occupation}
                      onChange={(e) => handleInputChange('occupation', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Education
                    </label>
                    {isEditing ? (
                      <Select
                        value={formData.education}
                        onChange={(e) => handleInputChange('education', e.target.value)}
                        variant="bordered"
                        size="sm"
                        placeholder="Select education level"
                      >
                        <SelectItem key="High School" value="High School">High School</SelectItem>
                        <SelectItem key="Some College" value="Some College">Some College</SelectItem>
                        <SelectItem key="Associate Degree" value="Associate Degree">Associate Degree</SelectItem>
                        <SelectItem key="Bachelor's Degree" value="Bachelor's Degree">Bachelor's Degree</SelectItem>
                        <SelectItem key="Master's Degree" value="Master's Degree">Master's Degree</SelectItem>
                        <SelectItem key="Doctorate" value="Doctorate">Doctorate</SelectItem>
                        <SelectItem key="Professional Degree" value="Professional Degree">Professional Degree</SelectItem>
                        <SelectItem key="Trade School" value="Trade School">Trade School</SelectItem>
                        <SelectItem key="Military Academy" value="Military Academy">Military Academy</SelectItem>
                      </Select>
                    ) : (
                      <Input
                        value={formData.education}
                        disabled={true}
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Security Clearance
                    </label>
                    {isEditing ? (
                      <Select
                        value={formData.securityClearance}
                        onChange={(e) => handleInputChange('securityClearance', e.target.value)}
                        variant="bordered"
                        size="sm"
                        placeholder="Select security clearance"
                      >
                        <SelectItem key="None" value="None">None</SelectItem>
                        <SelectItem key="Public Trust" value="Public Trust">Public Trust</SelectItem>
                        <SelectItem key="Confidential" value="Confidential">Confidential</SelectItem>
                        <SelectItem key="Secret" value="Secret">Secret</SelectItem>
                        <SelectItem key="Top Secret" value="Top Secret">Top Secret</SelectItem>
                        <SelectItem key="Top Secret/SCI" value="Top Secret/SCI">Top Secret/SCI</SelectItem>
                        <SelectItem key="Q Clearance" value="Q Clearance">Q Clearance (DOE)</SelectItem>
                        <SelectItem key="L Clearance" value="L Clearance">L Clearance (DOE)</SelectItem>
                      </Select>
                    ) : (
                      <Input
                        value={formData.securityClearance}
                        disabled={true}
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Looking For Section */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">💕</span>
                  <h3 className="text-lg font-semibold text-gray-900">Looking for</h3>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  ▼
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Age Range (Min)
                    </label>
                    <Input
                      type="number"
                      value={formData.ageRangeMin}
                      onChange={(e) => handleInputChange('ageRangeMin', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Age Range (Max)
                    </label>
                    <Input
                      type="number"
                      value={formData.ageRangeMax}
                      onChange={(e) => handleInputChange('ageRangeMax', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Relationship Type
                    </label>
                    {isEditing ? (
                      <Select
                        value={formData.relationshipType}
                        onChange={(e) => handleInputChange('relationshipType', e.target.value)}
                        variant="bordered"
                        size="sm"
                        placeholder="Select relationship type"
                      >
                        <SelectItem key="Serious Relationship" value="Serious Relationship">Serious Relationship</SelectItem>
                        <SelectItem key="Casual Dating" value="Casual Dating">Casual Dating</SelectItem>
                        <SelectItem key="Marriage" value="Marriage">Marriage</SelectItem>
                        <SelectItem key="Friendship" value="Friendship">Friendship</SelectItem>
                        <SelectItem key="Open to Anything" value="Open to Anything">Open to Anything</SelectItem>
                      </Select>
                    ) : (
                      <Input
                        value={formData.relationshipType}
                        disabled={true}
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Distance (miles)
                    </label>
                    <Input
                      type="number"
                      value={formData.maxDistance}
                      onChange={(e) => handleInputChange('maxDistance', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preferred Branch
                    </label>
                    <Input
                      value={formData.preferredBranch}
                      onChange={(e) => handleInputChange('preferredBranch', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Wants Children
                    </label>
                    <Input
                      value={formData.wantsChildren}
                      onChange={(e) => handleInputChange('wantsChildren', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Info Section */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">ℹ️</span>
                  <h3 className="text-lg font-semibold text-gray-900">Additional info</h3>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  ▼
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Drinking
                    </label>
                    <Input
                      value={formData.drinking}
                      onChange={(e) => handleInputChange('drinking', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Smoking
                    </label>
                    <Input
                      value={formData.smoking}
                      onChange={(e) => handleInputChange('smoking', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Exercise
                    </label>
                    <Input
                      value={formData.exercise}
                      onChange={(e) => handleInputChange('exercise', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Diet
                    </label>
                    <Input
                      value={formData.diet}
                      onChange={(e) => handleInputChange('diet', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pets
                    </label>
                    <Input
                      value={formData.pets}
                      onChange={(e) => handleInputChange('pets', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Living Situation
                    </label>
                    <Input
                      value={formData.livingSituation}
                      onChange={(e) => handleInputChange('livingSituation', e.target.value)}
                      disabled={!isEditing}
                      variant="bordered"
                      size="sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-xs text-gray-500">
          © Copyright 2024. This domain is owned by Ashanti Services Limited Registration number - HE422200
        </div>
      </div>
    </div>
  );
}