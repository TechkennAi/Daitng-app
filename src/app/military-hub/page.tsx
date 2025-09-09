'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { PlusIcon, MagnifyingGlassIcon, UserGroupIcon, GlobeAltIcon, LockClosedIcon, UsersIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { FaMessage, FaHeart } from 'react-icons/fa6';
import { useProfile } from '@/contexts/ProfileContext';
import { Crown } from 'lucide-react';

interface MilitaryGroup {
  id: string;
  name: string;
  description?: string;
  branch?: string;
  category?: string;
  imageUrl?: string;
  isPublic: boolean;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  _count: {
    members: number;
    posts: number;
  };
}

export default function MilitaryHubPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [groups, setGroups] = useState<MilitaryGroup[]>([]);
  const [myGroups, setMyGroups] = useState<MilitaryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
  const { profile, isProfileComplete } = useProfile();
  const [hasProAccess, setHasProAccess] = useState(false);
  const [filters, setFilters] = useState({
    branch: '',
    category: ''
  });

  const handleGroupCreated = () => {
    fetchGroups();
  };

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/auth/signin');
      return;
    }
    checkProAccess();
    fetchGroups();
  }, [session, status, router]);

  const checkProAccess = async () => {
    try {
      const response = await fetch('/api/subscription/check-pro');
      if (response.ok) {
        const data = await response.json();
        setHasProAccess(data.hasProAccess);
      }
    } catch (error) {
      console.error('Error checking pro access:', error);
    }
  };

  const fetchGroups = async () => {
    try {
      setLoading(true);
      
      // Fetch all public groups
      const allGroupsRes = await fetch('/api/military-hub/groups');
      if (allGroupsRes.ok) {
        const allGroupsData = await allGroupsRes.json();
        setGroups(allGroupsData.groups);
      }

      // Fetch user's groups
      const myGroupsRes = await fetch('/api/military-hub/groups?my=true');
      if (myGroupsRes.ok) {
        const myGroupsData = await myGroupsRes.json();
        setMyGroups(myGroupsData.groups);
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast.error('Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    try {
      const response = await fetch(`/api/military-hub/groups/${groupId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        toast.success('Successfully joined the group!');
        fetchGroups(); // Refresh groups
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to join group');
      }
    } catch (error) {
      console.error('Error joining group:', error);
      toast.error('Failed to join group');
    }
  };

  const filteredGroups = groups.filter(group => {
    if (filters.branch && group.branch !== filters.branch) return false;
    if (filters.category && group.category !== filters.category) return false;
    return true;
  });

  const displayGroups = activeTab === 'all' ? filteredGroups : myGroups;

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!hasProAccess) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <Crown className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Military Hub - Pro Feature</h1>
            <p className="text-gray-600 mb-6">
              Connect with fellow service members, join military groups, and access exclusive military content.
              This feature is available for Pro subscribers only.
            </p>
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Pro Features Include:</h3>
              <ul className="text-left text-gray-700 space-y-2">
                <li className="flex items-center"><UserGroupIcon className="w-4 h-4 mr-2 text-green-500" />Access to Military Hub</li>
                <li className="flex items-center"><UsersIcon className="w-4 h-4 mr-2 text-green-500" />Join exclusive military groups</li>
                <li className="flex items-center"><FaMessage className="w-4 h-4 mr-2 text-green-500" />Video and audio calls</li>
                <li className="flex items-center"><Crown className="w-4 h-4 mr-2 text-green-500" />Priority support</li>
              </ul>
            </div>
            <button className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-yellow-600 hover:to-orange-600 transition-all">
              Upgrade to Pro
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 mb-1">Military Hub</h1>
              <p className="text-slate-600 text-sm">Connect with fellow service members and share experiences</p>
            </div>
            {isProfileComplete ? (
              <button
                onClick={() => toast.info('Group creation feature coming soon!')}
                className="bg-slate-900 text-white px-3 py-2 rounded-md hover:bg-slate-800 flex items-center gap-2 text-sm font-medium transition-colors"
              >
                <PlusIcon className="h-4 w-4" />
                Create Group
              </button>
            ) : (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-md text-sm">
                Complete your profile to create groups
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-5">
          <div className="border-b border-slate-200">
            <nav className="-mb-px flex space-x-6">
              <button
                onClick={() => setActiveTab('all')}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'all'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                All Groups ({groups.length})
              </button>
              <button
                onClick={() => setActiveTab('my')}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'my'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                My Groups ({myGroups.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Filters (only show for 'all' tab) */}
        {activeTab === 'all' && (
          <div className="mb-5 bg-white p-4 rounded-lg border border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Branch</label>
                <select
                  value={filters.branch}
                  onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500"
                >
                  <option value="">All Branches</option>
                  <option value="Army">Army</option>
                  <option value="Navy">Navy</option>
                  <option value="Air Force">Air Force</option>
                  <option value="Marines">Marines</option>
                  <option value="Coast Guard">Coast Guard</option>
                  <option value="Space Force">Space Force</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500"
                >
                  <option value="">All Categories</option>
                  <option value="Unit">Unit</option>
                  <option value="Base">Base</option>
                  <option value="General">General Discussion</option>
                  <option value="Veterans">Veterans</option>
                  <option value="Support">Support</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Groups Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {displayGroups.map((group) => {
            const isMyGroup = myGroups.some(mg => mg.id === group.id);
            
            return (
              <div key={group.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
                {/* Main Image */}
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    src={group.imageUrl || "/default-group.png"}
                    alt={group.name}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Public/Private Badge */}
                  <div className="absolute top-2 right-2">
                    {group.isPublic ? (
                      <div className="bg-green-500 text-white font-bold shadow-lg px-2 py-1 rounded-full text-xs">
                        ✓ Public
                      </div>
                    ) : (
                      <div className="bg-gray-500 text-white font-bold shadow-lg px-2 py-1 rounded-full text-xs">
                        🔒 Private
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Card Info Section */}
                <div className="p-3">
                  <h3 className="text-sm font-bold mb-1 text-gray-900 truncate">{group.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-600 mb-3">
                    <UsersIcon className="w-3 h-3" />
                    <span>{group._count.members}</span>
                    {group.branch && (
                      <>
                        <span>•</span>
                        <span className="truncate">{group.branch}</span>
                      </>
                    )}
                  </div>
                  
                  {/* Chat and Like Buttons */}
                  <div className="flex gap-2">
                    <button
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-2 px-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-1 text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/military-hub/groups/${group.id}/chat`);
                      }}
                    >
                      <FaMessage className="w-3 h-3" />
                      Chat
                    </button>
                    <button
                      className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white p-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJoinGroup(group.id);
                      }}
                    >
                      <FaHeart className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {displayGroups.length === 0 && (
          <div className="text-center py-8 col-span-full">
            <UserGroupIcon className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-2 text-sm font-medium text-slate-900">
              {activeTab === 'all' ? 'No groups found' : 'No groups joined yet'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {activeTab === 'all' 
                ? 'Try adjusting your filters or create a new group.' 
                : 'Join some groups to see them here.'}
            </p>
          </div>
        )}
      </div>

      {/* Profile Completion Notification */}
      {!isProfileComplete && (
        <div className="fixed bottom-4 right-4 bg-amber-50 border border-amber-200 rounded-lg p-3 shadow-lg max-w-xs">
          <div className="flex items-start space-x-2">
            <div className="flex-shrink-0">
              <svg className="h-4 w-4 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-xs font-medium text-amber-800">
                Complete Your Profile
              </h3>
              <p className="mt-1 text-xs text-amber-700 leading-relaxed">
                Finish setting up your profile to unlock all Military Hub features.
              </p>
              <div className="mt-2">
                <button
                  onClick={() => router.push('/profile')}
                  className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded hover:bg-amber-300 transition-colors font-medium"
                >
                  Complete Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}