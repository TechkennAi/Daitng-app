'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Edit3, Save, X, Plus, Trash2, MapPin, Calendar, Shield, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { useProfile } from '@/contexts/ProfileContext';
import dynamic from 'next/dynamic';

// Dynamically import PhotoUpload component for code splitting
const PhotoUpload = dynamic(() => import('@/components/PhotoUpload'), {
  loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>,
  ssr: false
});

interface Profile {
  id: string;
  firstName?: string;
  lastName?: string;
  age?: number;
  location?: string;
  bio?: string;

  height?: string;
  relationshipGoals?: string;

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

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const { profile, refreshProfile, updateProfile, saveProfile, refreshPhotos } = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [saving, setSaving] = useState(false);


  // Form states
  const [basicInfo, setBasicInfo] = useState({
    firstName: '',
    lastName: '',
    age: '',
    location: '',
    bio: '',
    occupation: '',
    education: '',
    height: '',
    relationshipGoals: ''
  });

  const [militaryInfo, setMilitaryInfo] = useState({
    rank: '',
    branch: '',
    yearsOfService: '',
    deploymentStatus: '',
    securityClearance: ''
  });
  
  const [interests, setInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState('');

  const [personalityTraits, setPersonalityTraits] = useState<{trait: string; percentage: number}[]>([]);

  const [lifestyle, setLifestyle] = useState({
    drinking: '',
    smoking: '',
    exercise: '',
    diet: '',
    pets: '',
    socialHabits: '',
    livingSituation: '',
    workSchedule: '',
    travelFrequency: ''
  });

  const [preferences, setPreferences] = useState({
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

  // Track initial load to prevent infinite loops
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Populate form data when profile changes
  useEffect(() => {
    if (profile?.id) {
      populateFormData(profile as Profile);
    }
  }, [profile]);

  const populateFormData = (profileData: Profile) => {
    
    setBasicInfo({
      firstName: profileData.firstName || '',
      lastName: profileData.lastName || '',
      age: profileData.age?.toString() || '',
      location: profileData.location || '',
      bio: profileData.bio || '',
      occupation: profileData.militaryProfile?.occupation || '',
      education: profileData.militaryProfile?.education || '',
      height: profileData.height || '',
      relationshipGoals: profileData.relationshipGoals || ''
    });

    setMilitaryInfo({
      rank: profileData.militaryProfile?.rank || '',
      branch: profileData.militaryProfile?.branch || '',
      yearsOfService: profileData.militaryProfile?.yearsOfService?.toString() || '',
      deploymentStatus: profileData.militaryProfile?.deploymentStatus || '',
      securityClearance: profileData.militaryProfile?.securityClearance || ''
    });

    // Photos are managed by PhotoUpload component, don't set them here to avoid infinite loop
    setInterests(profileData.interests?.map(i => i.name) || []);
    setPersonalityTraits(profileData.personalityTraits || []);
    setLifestyle({
      drinking: profileData.lifestyle?.drinking || '',
      smoking: profileData.lifestyle?.smoking || '',
      exercise: profileData.lifestyle?.exercise || '',
      diet: profileData.lifestyle?.diet || '',
      pets: profileData.lifestyle?.pets || '',
      socialHabits: profileData.lifestyle?.socialHabits || '',
      livingSituation: profileData.lifestyle?.livingSituation || '',
      workSchedule: profileData.lifestyle?.workSchedule || '',
      travelFrequency: profileData.lifestyle?.travelFrequency || ''
    });
    setPreferences({
      ageRangeMin: profileData.preferences?.ageRangeMin?.toString() || '',
      ageRangeMax: profileData.preferences?.ageRangeMax?.toString() || '',
      maxDistance: profileData.preferences?.maxDistance?.toString() || '',
      relationshipType: profileData.preferences?.relationshipType || '',
      dealBreakers: profileData.preferences?.dealBreakers || [],
      preferredRank: profileData.preferences?.preferredRank || '',
      preferredBranch: profileData.preferences?.preferredBranch || '',
      wantsChildren: profileData.preferences?.wantsChildren || '',
      religion: profileData.preferences?.religion || '',
      politicalViews: profileData.preferences?.politicalViews || ''
    });
  };



  const handleSave = async () => {
    setSaving(true);
    try {
      // Update profile context with form data (no API calls)
      updateProfile('firstName', basicInfo.firstName);
      updateProfile('lastName', basicInfo.lastName);
      updateProfile('age', parseInt(basicInfo.age) || undefined);
      updateProfile('location', basicInfo.location);
      updateProfile('bio', basicInfo.bio);
      // Update military profile with occupation and education
      updateProfile('militaryProfile', {
        ...profile?.militaryProfile,
        ...militaryInfo,
        occupation: basicInfo.occupation,
        education: basicInfo.education,
        yearsOfService: parseInt(militaryInfo.yearsOfService) || undefined
      });
      updateProfile('height', basicInfo.height);
      updateProfile('relationshipGoals', basicInfo.relationshipGoals);
      
      // Photos are managed by PhotoUpload component, no need to update here
      updateProfile('interests', interests.map((name, index) => ({ id: `int${index + 1}`, name, category: 'User Added' })));
      updateProfile('personalityTraits', personalityTraits);
      updateProfile('lifestyle', lifestyle);
      updateProfile('preferences', {
        ...preferences,
        ageRangeMin: parseInt(preferences.ageRangeMin) || undefined,
        ageRangeMax: parseInt(preferences.ageRangeMax) || undefined,
        maxDistance: parseInt(preferences.maxDistance) || undefined
      });
      
      // Save using ProfileContext (localStorage only)
      await saveProfile();
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile locally:', error);
    } finally {
      setSaving(false);
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()]);
      setNewInterest('');
    }
  };

  const removeInterest = (index: number) => {
    setInterests(interests.filter((_, i) => i !== index));
  };

  const addPersonalityTrait = () => {
    setPersonalityTraits([...personalityTraits, { trait: '', percentage: 50 }]);
  };

  const updatePersonalityTrait = (index: number, field: 'trait' | 'percentage', value: string | number) => {
    const updated = [...personalityTraits];
    updated[index] = { ...updated[index], [field]: value };
    setPersonalityTraits(updated);
  };

  const removePersonalityTrait = (index: number) => {
    setPersonalityTraits(personalityTraits.filter((_, i) => i !== index));
  };

  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    if (!profile) return 0;
    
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
    
    Object.values(sections).forEach(section => {
      const filledFields = section.fields.filter(field => {
        if (typeof field === 'boolean') return field;
        if (typeof field === 'string') return field.trim() !== '';
        return field !== null && field !== undefined;
      }).length;
      
      const sectionCompletion = (filledFields / section.fields.length) * section.weight;
      totalCompletion += sectionCompletion;
    });

    return Math.round(totalCompletion);
  };

  const completionPercentage = calculateProfileCompletion();
  const incompleteSections = [];
  
  if (!profile?.interests || profile.interests.length === 0) incompleteSections.push('Interests');
  if (!profile?.personalityTraits || profile.personalityTraits.length === 0) incompleteSections.push('Personality');
  if (!profile?.lifestyle?.drinking || !profile?.lifestyle?.exercise) incompleteSections.push('Lifestyle');
  if (!profile?.preferences?.relationshipType) incompleteSections.push('Dating Preferences');



  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-lg p-8 max-w-md mx-4">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Please Sign In</h2>
          <p className="text-gray-600 mb-4">You need to be signed in to view your profile.</p>
          <button 
            onClick={() => window.location.href = '/login'}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg mb-6 overflow-hidden">
          <div className="relative">
            {/* Header Section */}
            <div className="relative h-32 bg-gradient-to-r from-blue-600 to-indigo-600">
              {/* Edit button */}
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-colors"
              >
                {isEditing ? <X className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Profile Info Header */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {profile?.firstName} {profile?.lastName}
                  {profile?.militaryProfile?.isVerified && (
                    <Shield className="inline w-6 h-6 text-blue-600 ml-2" />
                  )}
                </h1>
                <div className="flex items-center text-gray-600 mt-1">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{profile?.location}</span>
                  <span className="mx-2">•</span>
                  <span>{profile?.age} years old</span>
                </div>
              </div>
              

            </div>

            {/* Military Info */}
            {profile?.militaryProfile && (
              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-blue-900">
                      {profile.militaryProfile.rank} - {profile.militaryProfile.branch}
                    </p>
                    <p className="text-blue-700">
                      {profile.militaryProfile.yearsOfService} years of service
                    </p>
                  </div>
                  {profile.militaryProfile.isVerified && (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Profile Completion Warning */}
        {completionPercentage < 80 && incompleteSections.length > 0 && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl shadow-lg mb-6 p-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-amber-800">
                    Complete Your Profile
                  </h3>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-medium text-amber-700">
                      {completionPercentage}% Complete
                    </span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="w-full bg-amber-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${completionPercentage}%` }}
                    ></div>
                  </div>
                </div>
                
                <p className="text-amber-700 mb-3">
                  A complete profile helps you find better matches and increases your visibility to other members.
                </p>
                
                <div className="mb-4">
                  <p className="text-sm font-medium text-amber-800 mb-2">Missing sections:</p>
                  <div className="flex flex-wrap gap-2">
                    {incompleteSections.map((section, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          const sectionMap: { [key: string]: string } = {
                            'Interests': 'interests',
                            'Personality': 'personality', 
                            'Lifestyle': 'lifestyle',
                            'Dating Preferences': 'preferences'
                          };
                          setActiveTab(sectionMap[section] || 'basic');
                        }}
                        className="bg-amber-100 hover:bg-amber-200 text-amber-800 px-3 py-1 rounded-full text-sm font-medium transition-colors cursor-pointer border border-amber-300"
                      >
                        {section}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <p className="text-sm text-amber-600">
                    💡 Tip: Complete profiles get 3x more matches!
                  </p>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Complete Now</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'basic', label: 'Basic Info' },
                { id: 'photos', label: 'Photos' },
                { id: 'military', label: 'Service Info' },
                { id: 'interests', label: 'Interests' },
                { id: 'personality', label: 'Personality' },
                { id: 'lifestyle', label: 'Lifestyle' },
                { id: 'preferences', label: 'Looking For' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                      <input
                        type="text"
                        value={basicInfo.firstName}
                        onChange={(e) => setBasicInfo({...basicInfo, firstName: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter your first name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                      <input
                        type="text"
                        value={basicInfo.lastName}
                        onChange={(e) => setBasicInfo({...basicInfo, lastName: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter your last name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                      <input
                        type="number"
                        value={basicInfo.age}
                        onChange={(e) => setBasicInfo({...basicInfo, age: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter your age"
                        min="18"
                        max="100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                      <input
                        type="text"
                        value={basicInfo.location}
                        onChange={(e) => setBasicInfo({...basicInfo, location: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Fort Bragg, NC"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                      <textarea
                        value={basicInfo.bio}
                        onChange={(e) => setBasicInfo({...basicInfo, bio: e.target.value})}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Tell us about yourself..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Occupation</label>
                      <input
                        type="text"
                        value={basicInfo.occupation}
                        onChange={(e) => setBasicInfo({...basicInfo, occupation: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Infantry Officer, Medic, Engineer"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Education</label>
                      <input
                        type="text"
                        value={basicInfo.education}
                        onChange={(e) => setBasicInfo({...basicInfo, education: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Bachelor's in Military Science, High School"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Height</label>
                      <input
                        type="text"
                        value={basicInfo.height}
                        onChange={(e) => setBasicInfo({...basicInfo, height: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 5'10&quot;"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Relationship Goals</label>
                      <select
                        value={basicInfo.relationshipGoals}
                        onChange={(e) => setBasicInfo({...basicInfo, relationshipGoals: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select...</option>
                        <option value="serious">Serious Relationship</option>
                        <option value="casual">Casual Dating</option>
                        <option value="friendship">Friendship</option>
                        <option value="marriage">Marriage</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">About Me</h3>
                      <p className="text-gray-700">{profile?.bio || 'No bio available'}</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Occupation</p>
                        <p className="font-medium">{profile?.militaryProfile?.occupation || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Education</p>
                        <p className="font-medium">{profile?.militaryProfile?.education || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Height</p>
                        <p className="font-medium">{profile?.height || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Looking For</p>
                        <p className="font-medium">{profile?.relationshipGoals || 'Not specified'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Photos Tab */}
            {activeTab === 'photos' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Photo Gallery</h3>
                <PhotoUpload 
                  photos={profile?.photos || []}
                  onPhotosChange={(updatedPhotos) => updateProfile('photos', updatedPhotos)}
                  type="gallery"
                />
              </div>
            )}

            {/* Military Info Tab */}
            {activeTab === 'military' && (
              <div className="space-y-6">
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Rank</label>
                      <input
                        type="text"
                        value={militaryInfo.rank}
                        onChange={(e) => setMilitaryInfo({...militaryInfo, rank: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Captain, Sergeant, Lieutenant"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Branch</label>
                      <select
                        value={militaryInfo.branch}
                        onChange={(e) => setMilitaryInfo({...militaryInfo, branch: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Branch...</option>
                        <option value="Army">Army</option>
                        <option value="Navy">Navy</option>
                        <option value="Air Force">Air Force</option>
                        <option value="Marines">Marines</option>
                        <option value="Coast Guard">Coast Guard</option>
                        <option value="Space Force">Space Force</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Years of Service</label>
                      <input
                        type="number"
                        value={militaryInfo.yearsOfService}
                        onChange={(e) => setMilitaryInfo({...militaryInfo, yearsOfService: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 5"
                        min="0"
                        max="50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Deployment Status</label>
                      <select
                        value={militaryInfo.deploymentStatus}
                        onChange={(e) => setMilitaryInfo({...militaryInfo, deploymentStatus: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Status...</option>
                        <option value="Active Duty">Active Duty</option>
                        <option value="Reserve">Reserve</option>
                        <option value="National Guard">National Guard</option>
                        <option value="Veteran">Veteran</option>
                        <option value="Retired">Retired</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Security Clearance</label>
                      <select
                        value={militaryInfo.securityClearance}
                        onChange={(e) => setMilitaryInfo({...militaryInfo, securityClearance: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Clearance...</option>
                        <option value="None">None</option>
                        <option value="Confidential">Confidential</option>
                        <option value="Secret">Secret</option>
                        <option value="Top Secret">Top Secret</option>
                        <option value="Top Secret/SCI">Top Secret/SCI</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-gray-500">Rank</p>
                        <p className="font-medium text-lg">{profile?.militaryProfile?.rank || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Branch</p>
                        <p className="font-medium text-lg">{profile?.militaryProfile?.branch || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Years of Service</p>
                        <p className="font-medium text-lg">{profile?.militaryProfile?.yearsOfService || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <p className="font-medium text-lg">{profile?.militaryProfile?.deploymentStatus || 'Not specified'}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-500">Security Clearance</p>
                        <p className="font-medium text-lg">{profile?.militaryProfile?.securityClearance || 'Not specified'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Interests Tab */}
            {activeTab === 'interests' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Interests & Hobbies</h3>
                {isEditing ? (
                  <div>
                    <div className="flex gap-2 mb-4">
                      <input
                        type="text"
                        value={newInterest}
                        onChange={(e) => setNewInterest(e.target.value)}
                        placeholder="Add an interest..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                      />
                      <button
                        onClick={addInterest}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {interests.map((interest, index) => (
                        <span
                          key={index}
                          className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                        >
                          {interest}
                          <button
                            onClick={() => removeInterest(index)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile?.interests?.map((interest) => (
                      <span
                        key={interest.id}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                      >
                        {interest.name}
                      </span>
                    )) || <p className="text-gray-500">No interests added yet</p>}
                  </div>
                )}
              </div>
            )}

            {/* Personality Tab */}
            {activeTab === 'personality' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Personality Traits</h3>
                {isEditing ? (
                  <div>
                    <button
                      onClick={addPersonalityTrait}
                      className="mb-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Trait
                    </button>
                    <div className="space-y-4">
                      {personalityTraits.map((trait, index) => (
                        <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                          <input
                            type="text"
                            value={trait.trait}
                            onChange={(e) => updatePersonalityTrait(index, 'trait', e.target.value)}
                            placeholder="Trait name..."
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={trait.percentage}
                              onChange={(e) => updatePersonalityTrait(index, 'percentage', parseInt(e.target.value))}
                              className="w-24"
                            />
                            <span className="text-sm font-medium w-12">{trait.percentage}%</span>
                          </div>
                          <button
                            onClick={() => removePersonalityTrait(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {profile?.personalityTraits?.map((trait) => (
                      <div key={trait.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <span className="font-medium">{trait.trait}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${trait.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium w-12">{trait.percentage}%</span>
                        </div>
                      </div>
                    )) || <p className="text-gray-500">No personality traits added yet</p>}
                  </div>
                )}
              </div>
            )}

            {/* Lifestyle Tab */}
            {activeTab === 'lifestyle' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Lifestyle</h3>
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { key: 'drinking', label: 'Drinking', options: ['Never', 'Rarely', 'Socially', 'Regularly'] },
                      { key: 'smoking', label: 'Smoking', options: ['Never', 'Rarely', 'Socially', 'Regularly'] },
                      { key: 'exercise', label: 'Exercise', options: ['Never', 'Rarely', 'Sometimes', 'Regularly', 'Daily'] },
                      { key: 'diet', label: 'Diet', options: ['Omnivore', 'Vegetarian', 'Vegan', 'Pescatarian', 'Keto', 'Other'] },
                      { key: 'pets', label: 'Pets', options: ['None', 'Dog', 'Cat', 'Both', 'Other'] },
                      { key: 'socialHabits', label: 'Social Habits', options: ['Introvert', 'Extrovert', 'Ambivert'] },
                      { key: 'livingSituation', label: 'Living Situation', options: ['Alone', 'Roommates', 'Family', 'Partner'] },
                      { key: 'workSchedule', label: 'Work Schedule', options: ['Day Shift', 'Night Shift', 'Rotating', 'Flexible'] },
                      { key: 'travelFrequency', label: 'Travel Frequency', options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'] }
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{field.label}</label>
                        <select
                          value={lifestyle[field.key as keyof typeof lifestyle] || ''}
                          onChange={(e) => setLifestyle({...lifestyle, [field.key]: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select...</option>
                          {field.options.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { key: 'drinking', label: 'Drinking' },
                      { key: 'smoking', label: 'Smoking' },
                      { key: 'exercise', label: 'Exercise' },
                      { key: 'diet', label: 'Diet' },
                      { key: 'pets', label: 'Pets' },
                      { key: 'socialHabits', label: 'Social Habits' },
                      { key: 'livingSituation', label: 'Living Situation' },
                      { key: 'workSchedule', label: 'Work Schedule' },
                      { key: 'travelFrequency', label: 'Travel Frequency' }
                    ].map((field) => (
                      <div key={field.key}>
                        <p className="text-sm text-gray-500">{field.label}</p>
                        <p className="font-medium">
                          {profile?.lifestyle?.[field.key as keyof typeof profile.lifestyle] || 'Not specified'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">What I'm Looking For</h3>
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Age Range (Min)</label>
                      <input
                        type="number"
                        value={preferences.ageRangeMin}
                        onChange={(e) => setPreferences({...preferences, ageRangeMin: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 25"
                        min="18"
                        max="100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Age Range (Max)</label>
                      <input
                        type="number"
                        value={preferences.ageRangeMax}
                        onChange={(e) => setPreferences({...preferences, ageRangeMax: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 35"
                        min="18"
                        max="100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Distance (miles)</label>
                      <input
                        type="number"
                        value={preferences.maxDistance}
                        onChange={(e) => setPreferences({...preferences, maxDistance: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 50"
                        min="1"
                        max="500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Relationship Type</label>
                      <select
                        value={preferences.relationshipType}
                        onChange={(e) => setPreferences({...preferences, relationshipType: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select...</option>
                        <option value="serious">Serious Relationship</option>
                        <option value="casual">Casual Dating</option>
                        <option value="friendship">Friendship</option>
                        <option value="marriage">Marriage</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Rank</label>
                      <input
                        type="text"
                        value={preferences.preferredRank}
                        onChange={(e) => setPreferences({...preferences, preferredRank: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Any rank preference..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Branch</label>
                      <select
                        value={preferences.preferredBranch}
                        onChange={(e) => setPreferences({...preferences, preferredBranch: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">No preference</option>
                        <option value="Army">Army</option>
                        <option value="Navy">Navy</option>
                        <option value="Air Force">Air Force</option>
                        <option value="Marines">Marines</option>
                        <option value="Coast Guard">Coast Guard</option>
                        <option value="Space Force">Space Force</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Wants Children</label>
                      <select
                        value={preferences.wantsChildren}
                        onChange={(e) => setPreferences({...preferences, wantsChildren: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select...</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                        <option value="maybe">Maybe</option>
                        <option value="have_kids">Already have kids</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Religion</label>
                      <input
                        type="text"
                        value={preferences.religion}
                        onChange={(e) => setPreferences({...preferences, religion: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Religious preference..."
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Political Views</label>
                      <select
                        value={preferences.politicalViews}
                        onChange={(e) => setPreferences({...preferences, politicalViews: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select...</option>
                        <option value="liberal">Liberal</option>
                        <option value="moderate">Moderate</option>
                        <option value="conservative">Conservative</option>
                        <option value="apolitical">Not Political</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-500">Age Range</p>
                      <p className="font-medium">
                        {profile?.preferences?.ageRangeMin && profile?.preferences?.ageRangeMax
                          ? `${profile.preferences.ageRangeMin} - ${profile.preferences.ageRangeMax} years`
                          : 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Max Distance</p>
                      <p className="font-medium">
                        {profile?.preferences?.maxDistance ? `${profile.preferences.maxDistance} miles` : 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Relationship Type</p>
                      <p className="font-medium">{profile?.preferences?.relationshipType || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Preferred Branch</p>
                      <p className="font-medium">{profile?.preferences?.preferredBranch || 'No preference'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Wants Children</p>
                      <p className="font-medium">{profile?.preferences?.wantsChildren || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Religion</p>
                      <p className="font-medium">{profile?.preferences?.religion || 'Not specified'}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Political Views</p>
                      <p className="font-medium">{profile?.preferences?.politicalViews || 'Not specified'}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Save Button */}
          {isEditing && (
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}