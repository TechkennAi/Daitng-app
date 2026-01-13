'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Plus, Trash2, Upload } from 'lucide-react';
import { useProfile } from '@/contexts/ProfileContext';
import { toast } from 'react-hot-toast';
import dynamic from 'next/dynamic';
import LocationAutocomplete from '@/components/LocationAutocomplete';

// Dynamically import PhotoUpload component
const PhotoUpload = dynamic(() => import('@/components/PhotoUpload'), {
  loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>,
  ssr: false
});

export default function EditProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { profile, updateProfile, saveProfile, refreshPhotos } = useProfile();
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  // Form states
  const [basicInfo, setBasicInfo] = useState({
    firstName: '',
    lastName: '',
    age: '',
    location: '',
    bio: '',
    height: '',
    relationshipGoals: ''
  });

  const [militaryInfo, setMilitaryInfo] = useState({
    rank: '',
    branch: '',
    yearsOfService: '',
    deploymentStatus: '',
    securityClearance: '',
    occupation: '',
    education: ''
  });

  const [interests, setInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState('');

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
    preferredRank: '',
    preferredBranch: '',
    wantsChildren: '',
    religion: '',
    politicalViews: ''
  });

  // Populate form data when profile loads
  useEffect(() => {
    if (profile?.id) {
      setBasicInfo({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        age: profile.age?.toString() || '',
        location: profile.location || '',
        bio: profile.bio || '',
        height: profile.height || '',
        relationshipGoals: profile.relationshipGoals || ''
      });

      setMilitaryInfo({
        rank: profile.militaryProfile?.rank || '',
        branch: profile.militaryProfile?.branch || '',
        yearsOfService: profile.militaryProfile?.yearsOfService?.toString() || '',
        deploymentStatus: profile.militaryProfile?.deploymentStatus || '',
        securityClearance: profile.militaryProfile?.securityClearance || '',
        occupation: profile.militaryProfile?.occupation || '',
        education: profile.militaryProfile?.education || ''
      });

      setInterests(profile.interests?.map(i => i.name) || []);

      setLifestyle({
        drinking: profile.lifestyle?.drinking || '',
        smoking: profile.lifestyle?.smoking || '',
        exercise: profile.lifestyle?.exercise || '',
        diet: profile.lifestyle?.diet || '',
        pets: profile.lifestyle?.pets || '',
        socialHabits: profile.lifestyle?.socialHabits || '',
        livingSituation: profile.lifestyle?.livingSituation || '',
        workSchedule: profile.lifestyle?.workSchedule || '',
        travelFrequency: profile.lifestyle?.travelFrequency || ''
      });

      setPreferences({
        ageRangeMin: profile.preferences?.ageRangeMin?.toString() || '',
        ageRangeMax: profile.preferences?.ageRangeMax?.toString() || '',
        maxDistance: profile.preferences?.maxDistance?.toString() || '',
        relationshipType: profile.preferences?.relationshipType || '',
        preferredRank: profile.preferences?.preferredRank || '',
        preferredBranch: profile.preferences?.preferredBranch || '',
        wantsChildren: profile.preferences?.wantsChildren || '',
        religion: profile.preferences?.religion || '',
        politicalViews: profile.preferences?.politicalViews || ''
      });
    }
  }, [profile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updatedProfile = {
        ...basicInfo,
        age: parseInt(basicInfo.age) || undefined,
        interests: interests.map(name => ({ name, category: 'general' })),
        lifestyle,
        militaryProfile: {
          ...militaryInfo,
          yearsOfService: parseInt(militaryInfo.yearsOfService) || undefined
        },
        preferences: {
          ...preferences,
          ageRangeMin: parseInt(preferences.ageRangeMin) || undefined,
          ageRangeMax: parseInt(preferences.ageRangeMax) || undefined,
          maxDistance: parseInt(preferences.maxDistance) || undefined
        }
      };

      await updateProfile(updatedProfile);
      await saveProfile();
      toast.success('Profile updated successfully! 💖');
      router.push('/profile');
    } catch (error) {
      toast.error('Failed to update profile');
      console.error('Error updating profile:', error);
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

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  const tabs = [
    { id: 'basic', label: '💖 Basic Info', icon: '👤' },
    { id: 'military', label: '🎖️ Military', icon: '⚔️' },
    { id: 'interests', label: '💕 Interests', icon: '🎯' },
    { id: 'lifestyle', label: '🌟 Lifestyle', icon: '🏃' },
    { id: 'preferences', label: '💝 Preferences', icon: '⚙️' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-full bg-white/80 backdrop-blur-sm border border-pink-200 hover:bg-pink-50 transition-all duration-300"
              >
                <ArrowLeft className="w-5 h-5 text-pink-600" />
              </button>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  💖 Edit Your Profile
                </h1>
                <p className="text-gray-600 mt-1">Make your heart shine brighter</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full hover:from-pink-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-8 p-2 bg-white/60 backdrop-blur-sm rounded-2xl border border-pink-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-pink-50 hover:text-pink-600'
                }`}
              >
                <span>{tab.icon}</span>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-pink-200 shadow-xl p-8">
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">👤 Basic Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                    <input
                      type="text"
                      value={basicInfo.firstName}
                      onChange={(e) => setBasicInfo({...basicInfo, firstName: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Your first name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      value={basicInfo.lastName}
                      onChange={(e) => setBasicInfo({...basicInfo, lastName: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Your last name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                    <input
                      type="number"
                      value={basicInfo.age}
                      onChange={(e) => setBasicInfo({...basicInfo, age: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Your age"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Height</label>
                    <select
                      value={basicInfo.height}
                      onChange={(e) => setBasicInfo({...basicInfo, height: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select height</option>
                      <option value="5'0&quot;">5'0"</option>
                      <option value="5'1&quot;">5'1"</option>
                      <option value="5'2&quot;">5'2"</option>
                      <option value="5'3&quot;">5'3"</option>
                      <option value="5'4&quot;">5'4"</option>
                      <option value="5'5&quot;">5'5"</option>
                      <option value="5'6&quot;">5'6"</option>
                      <option value="5'7&quot;">5'7"</option>
                      <option value="5'8&quot;">5'8"</option>
                      <option value="5'9&quot;">5'9"</option>
                      <option value="5'10&quot;">5'10"</option>
                      <option value="5'11&quot;">5'11"</option>
                      <option value="6'0&quot;">6'0"</option>
                      <option value="6'1&quot;">6'1"</option>
                      <option value="6'2&quot;">6'2"</option>
                      <option value="6'3&quot;">6'3"</option>
                      <option value="6'4&quot;">6'4"</option>
                      <option value="6'5&quot;">6'5"</option>
                      <option value="6'6&quot;">6'6"</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                    <LocationAutocomplete
                      value={basicInfo.location}
                      onLocationSelect={(location) => setBasicInfo({...basicInfo, location})}
                      placeholder="Search for your city or location"
                      className="w-full"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Relationship Goals</label>
                    <select
                      value={basicInfo.relationshipGoals}
                      onChange={(e) => setBasicInfo({...basicInfo, relationshipGoals: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select your goals</option>
                      <option value="serious-relationship">Serious Relationship</option>
                      <option value="marriage">Marriage</option>
                      <option value="dating">Dating</option>
                      <option value="friendship">Friendship</option>
                      <option value="casual">Casual</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                    <textarea
                      value={basicInfo.bio}
                      onChange={(e) => setBasicInfo({...basicInfo, bio: e.target.value})}
                      rows={4}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'military' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">🎖️ Military Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Branch</label>
                    <select
                      value={militaryInfo.branch}
                      onChange={(e) => setMilitaryInfo({...militaryInfo, branch: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select branch</option>
                      <option value="army">Army</option>
                      <option value="navy">Navy</option>
                      <option value="air-force">Air Force</option>
                      <option value="marines">Marines</option>
                      <option value="coast-guard">Coast Guard</option>
                      <option value="space-force">Space Force</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Rank</label>
                    <input
                      type="text"
                      value={militaryInfo.rank}
                      onChange={(e) => setMilitaryInfo({...militaryInfo, rank: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Your rank"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Years of Service</label>
                    <input
                      type="number"
                      value={militaryInfo.yearsOfService}
                      onChange={(e) => setMilitaryInfo({...militaryInfo, yearsOfService: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Years served"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Deployment Status</label>
                    <select
                      value={militaryInfo.deploymentStatus}
                      onChange={(e) => setMilitaryInfo({...militaryInfo, deploymentStatus: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select status</option>
                      <option value="active">Active Duty</option>
                      <option value="reserve">Reserve</option>
                      <option value="guard">National Guard</option>
                      <option value="veteran">Veteran</option>
                      <option value="retired">Retired</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Security Clearance</label>
                    <select
                      value={militaryInfo.securityClearance}
                      onChange={(e) => setMilitaryInfo({...militaryInfo, securityClearance: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select clearance</option>
                      <option value="none">None</option>
                      <option value="confidential">Confidential</option>
                      <option value="secret">Secret</option>
                      <option value="top-secret">Top Secret</option>
                      <option value="ts-sci">TS/SCI</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Occupation/MOS</label>
                    <input
                      type="text"
                      value={militaryInfo.occupation}
                      onChange={(e) => setMilitaryInfo({...militaryInfo, occupation: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Your military occupation"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Education</label>
                    <input
                      type="text"
                      value={militaryInfo.education}
                      onChange={(e) => setMilitaryInfo({...militaryInfo, education: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Your education background"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'interests' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">💕 Interests & Hobbies</h2>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newInterest}
                      onChange={(e) => setNewInterest(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                      className="flex-1 px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="Add an interest or hobby"
                    />
                    <button
                      onClick={addInterest}
                      className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {interests.map((interest, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-100 to-purple-100 border border-pink-200 rounded-full"
                      >
                        <span className="text-gray-700">{interest}</span>
                        <button
                          onClick={() => removeInterest(index)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {interests.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No interests added yet. Add some to help others get to know you better! 💖</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'lifestyle' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">🌟 Lifestyle</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Drinking</label>
                    <select
                      value={lifestyle.drinking}
                      onChange={(e) => setLifestyle({...lifestyle, drinking: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select preference</option>
                      <option value="never">Never</option>
                      <option value="rarely">Rarely</option>
                      <option value="socially">Socially</option>
                      <option value="regularly">Regularly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Smoking</label>
                    <select
                      value={lifestyle.smoking}
                      onChange={(e) => setLifestyle({...lifestyle, smoking: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select preference</option>
                      <option value="never">Never</option>
                      <option value="rarely">Rarely</option>
                      <option value="socially">Socially</option>
                      <option value="regularly">Regularly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Exercise</label>
                    <select
                      value={lifestyle.exercise}
                      onChange={(e) => setLifestyle({...lifestyle, exercise: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select frequency</option>
                      <option value="never">Never</option>
                      <option value="rarely">Rarely</option>
                      <option value="sometimes">Sometimes</option>
                      <option value="regularly">Regularly</option>
                      <option value="daily">Daily</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Diet</label>
                    <select
                      value={lifestyle.diet}
                      onChange={(e) => setLifestyle({...lifestyle, diet: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select diet type</option>
                      <option value="omnivore">Omnivore</option>
                      <option value="vegetarian">Vegetarian</option>
                      <option value="vegan">Vegan</option>
                      <option value="pescatarian">Pescatarian</option>
                      <option value="keto">Keto</option>
                      <option value="paleo">Paleo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Pets</label>
                    <select
                      value={lifestyle.pets}
                      onChange={(e) => setLifestyle({...lifestyle, pets: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select preference</option>
                      <option value="love-pets">Love Pets</option>
                      <option value="have-pets">Have Pets</option>
                      <option value="allergic">Allergic to Pets</option>
                      <option value="no-pets">No Pets</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Living Situation</label>
                    <select
                      value={lifestyle.livingSituation}
                      onChange={(e) => setLifestyle({...lifestyle, livingSituation: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select situation</option>
                      <option value="alone">Live Alone</option>
                      <option value="roommates">With Roommates</option>
                      <option value="family">With Family</option>
                      <option value="barracks">Military Barracks</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">💝 Dating Preferences</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Age Range (Min)</label>
                    <input
                      type="number"
                      value={preferences.ageRangeMin}
                      onChange={(e) => setPreferences({...preferences, ageRangeMin: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="18"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Age Range (Max)</label>
                    <input
                      type="number"
                      value={preferences.ageRangeMax}
                      onChange={(e) => setPreferences({...preferences, ageRangeMax: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="65"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Distance (miles)</label>
                    <input
                      type="number"
                      value={preferences.maxDistance}
                      onChange={(e) => setPreferences({...preferences, maxDistance: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                      placeholder="50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Relationship Type</label>
                    <select
                      value={preferences.relationshipType}
                      onChange={(e) => setPreferences({...preferences, relationshipType: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select type</option>
                      <option value="serious">Serious Relationship</option>
                      <option value="casual">Casual Dating</option>
                      <option value="friendship">Friendship</option>
                      <option value="marriage">Marriage</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Branch</label>
                    <select
                      value={preferences.preferredBranch}
                      onChange={(e) => setPreferences({...preferences, preferredBranch: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">No preference</option>
                      <option value="army">Army</option>
                      <option value="navy">Navy</option>
                      <option value="air-force">Air Force</option>
                      <option value="marines">Marines</option>
                      <option value="coast-guard">Coast Guard</option>
                      <option value="space-force">Space Force</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Want Children</label>
                    <select
                      value={preferences.wantsChildren}
                      onChange={(e) => setPreferences({...preferences, wantsChildren: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select preference</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                      <option value="maybe">Maybe</option>
                      <option value="have-kids">Already Have Kids</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Religion</label>
                    <select
                      value={preferences.religion}
                      onChange={(e) => setPreferences({...preferences, religion: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select religion</option>
                      <option value="christian">Christian</option>
                      <option value="catholic">Catholic</option>
                      <option value="jewish">Jewish</option>
                      <option value="muslim">Muslim</option>
                      <option value="hindu">Hindu</option>
                      <option value="buddhist">Buddhist</option>
                      <option value="spiritual">Spiritual</option>
                      <option value="agnostic">Agnostic</option>
                      <option value="atheist">Atheist</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Political Views</label>
                    <select
                      value={preferences.politicalViews}
                      onChange={(e) => setPreferences({...preferences, politicalViews: e.target.value})}
                      className="w-full px-4 py-3 border border-pink-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                    >
                      <option value="">Select views</option>
                      <option value="liberal">Liberal</option>
                      <option value="moderate">Moderate</option>
                      <option value="conservative">Conservative</option>
                      <option value="libertarian">Libertarian</option>
                      <option value="apolitical">Not Political</option>
                    </select>
                  </div>
                </div>
              </div>
            )}


          </div>
        </div>
      </div>
    </div>
  );
}