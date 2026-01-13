'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect, useRouter } from 'next/navigation';
import { Card, CardBody, Button, Avatar, Select, SelectItem, Slider, Chip, Switch } from '@heroui/react';
import Link from 'next/link';
import { HiHeart, HiXMark, HiArrowPath, HiChatBubbleLeft, HiAdjustmentsHorizontal } from 'react-icons/hi2';
import InfiniteSwipeCard from '@/components/InfiniteSwipeCard';
import { useToast } from '@/contexts/ToastContext';

import MobileFilters, { SimpleMobileFilters } from '@/components/MobileFilters';
import LocationAutocomplete from '@/components/LocationAutocomplete';
import ProSubscriptionBanner from '@/components/ProSubscriptionBanner';

interface Member {
  id: string;
  name: string;
  age: number;
  photos: string[];
  isOnline: boolean;
  isVerified: boolean;
  rank?: string;
  branch?: string;
  location?: string;
}

export default function MembersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [ageRange, setAgeRange] = useState<{min: number, max: number}>({min: 18, max: 80});
  const [ageFilterEnabled, setAgeFilterEnabled] = useState<boolean>(false);
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [locationSearchValue, setLocationSearchValue] = useState<string>('');


  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [mobileFilters, setMobileFilters] = useState<SimpleMobileFilters>({
    ageRange: { min: 18, max: 80 },
    branch: 'all',
    location: 'all',
    height: { min: 150, max: 200 },
    wantChildren: 'any',
    relationshipGoals: 'any',
    withPhoto: false,
    onlineOnly: false,
    verifiedOnly: false
  });

  const { success, error: showError, warning } = useToast();

  // Military branches for filtering
  const militaryBranches = [
    { key: 'all', label: 'All Branches' },
    { key: 'navy', label: 'Navy' },
    { key: 'army', label: 'Army' },
    { key: 'air-force', label: 'Air Force' },
    { key: 'police', label: 'Police' },
    { key: 'immigration', label: 'Immigration' },
    { key: 'customs', label: 'Customs' }
  ];

  // Location options for filtering
  const locationOptions = [
    { key: 'all', label: 'All Locations' },
    { key: 'lagos', label: 'Lagos' },
    { key: 'abuja', label: 'Abuja' },
    { key: 'kano', label: 'Kano' },
    { key: 'port-harcourt', label: 'Port Harcourt' },
    { key: 'ibadan', label: 'Ibadan' },
    { key: 'kaduna', label: 'Kaduna' },
    { key: 'benin', label: 'Benin City' },
    { key: 'jos', label: 'Jos' },
    { key: 'maiduguri', label: 'Maiduguri' },
    { key: 'enugu', label: 'Enugu' }
  ];



  // Mobile filter handlers
  const handleMobileFiltersChange = (newFilters: SimpleMobileFilters) => {
    setMobileFilters(newFilters);
  };

  const handleApplyMobileFilters = () => {
    // Sync basic filters with mobile filters
    setSelectedBranch(mobileFilters.branch);
    setAgeRange(mobileFilters.ageRange);
    setSelectedLocation(mobileFilters.location);
    setIsMobileFilterOpen(false);
  };

  const handleResetMobileFilters = () => {
    const defaultFilters: SimpleMobileFilters = {
      ageRange: { min: 18, max: 80 },
      branch: 'all',
      location: 'all',
      height: { min: 150, max: 200 },
      wantChildren: 'any',
      relationshipGoals: 'any',
      withPhoto: false,
      onlineOnly: false,
      verifiedOnly: false
    };
    setMobileFilters(defaultFilters);
    setSelectedBranch('all');
    setAgeRange({ min: 18, max: 80 });
    setAgeFilterEnabled(false);
    setSelectedLocation('all');
  };



  const handleResetFilters = () => {
    setSelectedBranch('all');
    setAgeRange({min: 18, max: 80});
    setAgeFilterEnabled(false);
    setSelectedLocation('all');
    setLocationSearchValue('');
  };

  // Filter members based on selected criteria
  useEffect(() => {
    let filtered = [...members];

    // Filter by branch (only filter if branch is available and filter is not 'all')
    if (selectedBranch !== 'all') {
      filtered = filtered.filter(member => {
        if (!member.branch) {
          return true; // Include members with missing branch data
        }
        return member.branch.toLowerCase() === selectedBranch.toLowerCase();
      });
    }

    // Filter by age range (only filter if age is available AND age filter is enabled)
    if (ageFilterEnabled) {
      filtered = filtered.filter(member => {
        if (member.age === null || member.age === undefined) {
          return false; // Exclude members with missing age data when filter is enabled
        }
        return member.age >= ageRange.min && member.age <= ageRange.max;
      });
    }

    // Filter by location
    if (selectedLocation !== 'all' && selectedLocation.trim() !== '') {
      filtered = filtered.filter(member => 
        member.location?.toLowerCase().includes(selectedLocation.toLowerCase())
      );
    }

    // Filter by with photo (from mobile filters)
    if (mobileFilters.withPhoto) {
      filtered = filtered.filter(member => member.photos && member.photos.length > 0);
    }

    // Mobile-specific filters
    if (mobileFilters.onlineOnly) {
      filtered = filtered.filter(member => member.isOnline);
    }

    if (mobileFilters.verifiedOnly) {
      filtered = filtered.filter(member => member.isVerified);
    }

    console.log('Filtering members:', {
      totalMembers: members.length,
      filteredMembers: filtered.length,
      filters: {
        selectedBranch,
        ageRange,
        selectedLocation,
        mobileFilters
      }
    });
    
    setFilteredMembers(filtered);
  }, [members, mobileFilters, selectedLocation, selectedBranch, ageRange, ageFilterEnabled]);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch members
  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching members...');
      const response = await fetch('/api/discover');
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch members: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('API Response:', data);
      console.log('Members count:', data.members?.length || 0);
      
      setMembers(data.members || []);
      setFilteredMembers(data.members || []);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchMembers();
    } else if (status === 'unauthenticated') {
      // If not authenticated, redirect to login
      router.push('/login');
    }
  }, [status, router]);

  const handleSwipeRight = async (memberId: string) => {
    try {
      const response = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: memberId }),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        if (result.isMatch) {
          // Show match notification
          success('🎉 It\'s a Match!', result.message || 'You can now start chatting!');
        } else {
          // Show regular like notification
          success('💖 Like Sent!', result.message || 'Your like has been sent successfully');
        }
        // Index will be advanced by InfiniteSwipeCard through onNextMember
      } else {
        // Handle different error scenarios
        if (response.status === 400 && result.error === 'Already liked this user') {
          warning('Already Liked', 'You have already liked this person');
          // Index will be advanced by InfiniteSwipeCard through onNextMember
        } else if (response.status === 400 && result.error === 'Cannot like yourself') {
          showError('Invalid Action', 'You cannot like yourself');
          // Index will be advanced by InfiniteSwipeCard through onNextMember
        } else {
          showError('Like Failed', result.error || 'Failed to send like. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error liking member:', error);
      showError('Network Error', 'Failed to send like. Please check your connection.');
    }
  };

  const handleSwipeLeft = (memberId: string) => {
    console.log('Passed on member:', memberId);
    // Index will be advanced by InfiniteSwipeCard through onNextMember
  };

  const handleNextMember = () => {
    setCurrentIndex(prev => {
      const nextIndex = prev + 1;
      return nextIndex >= filteredMembers.length ? 0 : nextIndex;
    });
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <HiArrowPath className="w-8 h-8 animate-spin text-pink-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading authentication...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Please log in to view members</p>
          <Button 
            onClick={() => router.push('/login')}
            className="bg-pink-500 text-white"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <HiArrowPath className="w-8 h-8 animate-spin text-pink-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading members...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error: {error}</p>
          <Button 
            onClick={fetchMembers}
            className="bg-pink-500 text-white"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const currentMember = filteredMembers[currentIndex];

  // Only show "No more profiles" if we have no members at all AND we're not loading
  if (!loading && filteredMembers.length === 0 && !isMobile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">No members found!</h2>
          <p className="text-gray-600 mb-6">No members match your current filters. Try adjusting your search criteria.</p>
          <Button 
            onClick={() => {
              handleResetFilters();
              fetchMembers();
            }}
            className="bg-pink-500 text-white"
          >
            Reset Filters & Refresh
          </Button>
        </div>
      </div>
    );
  }

  // If we have members but currentIndex is out of bounds, reset to 0
  if (filteredMembers.length > 0 && !currentMember) {
    setCurrentIndex(0);
    return null; // Will re-render with correct index
  }

  // Mobile: Show single card swipe, Desktop: Show grid layout
  if (isMobile) {
    // If no members available and not loading, show no members message
    if (filteredMembers.length === 0 && !loading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-4">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">No members found!</h2>
            <p className="text-gray-600 mb-6">No members match your current filters. Try adjusting your search criteria.</p>
            <Button 
              onClick={() => {
                handleResetFilters();
                fetchMembers();
              }}
              className="bg-pink-500 text-white"
            >
              Reset Filters & Refresh
            </Button>
          </div>
        </div>
      );
    }
    
    // If still loading, show loading state
    if (loading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
          <div className="text-center">
            <HiArrowPath className="w-8 h-8 animate-spin text-pink-500 mx-auto mb-4" />
            <p className="text-gray-600">Loading members...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Discover Members</h1>
            
            {/* Pro Subscription Banner for Mobile */}
            <div className="mb-4">
              <ProSubscriptionBanner variant="compact" />
            </div>
            <div className="flex justify-center gap-2 mt-4">
              <Button
                onPress={() => setIsMobileFilterOpen(true)}
                startContent={<HiAdjustmentsHorizontal className="w-4 h-4" />}
                variant="bordered"
                size="sm"
                className="bg-white"
              >
                Filters
              </Button>
              <Button
                onPress={handleResetMobileFilters}
                variant="light"
                size="sm"
                className="bg-white"
              >
                Reset
              </Button>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              Showing {filteredMembers.length} members
            </div>
          </div>
          
          <InfiniteSwipeCard
              members={filteredMembers}
              currentIndex={currentIndex}
              onSwipeLeft={handleSwipeLeft}
              onSwipeRight={handleSwipeRight}
              onNextMember={handleNextMember}
            />
          
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>💡 Swipe right to like, left to pass</p>
            <p>Or use the buttons on the card</p>
          </div>
        </div>
      </div>
    );
  }

  // Desktop: Grid layout interface
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Discover Members</h1>
        
        {/* Pro Subscription Banner */}
        <div className="mb-6">
          <ProSubscriptionBanner />
        </div>
        
        {/* Filter Controls */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-6 max-w-6xl mx-auto">
          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <h2 className="text-lg font-semibold text-gray-900 text-center sm:text-left">Search Filters</h2>
            <div className="flex gap-2 w-full sm:w-auto">
              {/* Mobile Filter Button - Only show on mobile screens */}
              <Button
                onPress={() => setIsMobileFilterOpen(true)}
                startContent={<HiAdjustmentsHorizontal className="w-4 h-4" />}
                variant="bordered"
                size="sm"
                className="flex-1 sm:hidden"
              >
                Filters
              </Button>

              <Button
                onPress={handleResetFilters}
                variant="light"
                size="sm"
                className="flex-1 sm:flex-none"
              >
                Reset
              </Button>
            </div>
          </div>

          {/* Quick Filters - Mobile Responsive */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 justify-items-center max-w-4xl mx-auto">
            {/* Military Branch Filter */}
            <div className="w-full max-w-xs">
              <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                Military Branch
              </label>
              <Select
                selectedKeys={[selectedBranch]}
                onSelectionChange={(keys) => setSelectedBranch(Array.from(keys)[0] as string)}
                placeholder="All Branches"
                className="w-full"
                size="sm"
              >
                {militaryBranches.map((branch) => (
                  <SelectItem key={branch.key} value={branch.key}>
                    {branch.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {/* Age Range Filter */}
            <div className="w-full max-w-xs">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  Age Range: {ageRange.min} - {ageRange.max}
                </label>
                <Switch
                  size="sm"
                  isSelected={ageFilterEnabled}
                  onValueChange={setAgeFilterEnabled}
                  color="primary"
                />
              </div>
              <div className="space-y-2">
                <Slider
                  value={[ageRange.min, ageRange.max]}
                  onChange={(value) => setAgeRange({ min: value[0], max: value[1] })}
                  minValue={18}
                  maxValue={80}
                  step={1}
                  className="w-full"
                  size="sm"
                  isDisabled={!ageFilterEnabled}
                />
              </div>
            </div>

            {/* Location Filter */}
            <div className="w-full max-w-xs">
              <LocationAutocomplete
                value={locationSearchValue}
                onChange={(location, placeDetails) => {
                  setLocationSearchValue(location);
                  setSelectedLocation(location || 'all');
                }}
                placeholder="Search location..."
                label="Location"
                size="sm"
                className="w-full"
              />
            </div>


          </div>

          {/* Active Filters Summary */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm text-gray-600">Active filters:</span>
              {selectedBranch !== 'all' && (
                <Chip size="sm" variant="flat" color="primary">
                  {militaryBranches.find(b => b.key === selectedBranch)?.label || selectedBranch}
                </Chip>
              )}
              {(ageRange.min !== 18 || ageRange.max !== 80) && (
                <Chip size="sm" variant="flat" color="primary">
                  Age: {ageRange.min}-{ageRange.max}
                </Chip>
              )}
              {selectedLocation !== 'all' && selectedLocation.trim() !== '' && (
                <Chip size="sm" variant="flat" color="primary">
                  {selectedLocation}
                </Chip>
              )}


            </div>
          </div>
        </div>
        
        <div className="flex justify-center mt-4 text-sm">
          <span className="text-blue-600">Showing: {filteredMembers.length} members</span>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredMembers.map((member) => (
            <MobileCard
              key={member.id}
              member={member}
              onLike={handleSwipeRight}
              onChat={(memberId) => {
                router.push(`/messages?userId=${memberId}`);
              }}
            />
          ))}
        </div>
      </div>



      {/* Mobile Filters Modal */}
      <MobileFilters
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        filters={mobileFilters}
        onFiltersChange={handleMobileFiltersChange}
        onApply={handleApplyMobileFilters}
        onReset={handleResetMobileFilters}
      />
    </div>
  );
}

// Mobile Card Component for Grid Layout
interface MobileCardProps {
  member: Member;
  onLike: (memberId: string) => void;
  onChat: (memberId: string) => void;
}

const MobileCard: React.FC<MobileCardProps> = ({ member, onLike, onChat }) => {
  const router = useRouter();

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent navigation if clicking on buttons
    const target = e.target as HTMLElement;
    if (target.closest('button')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
  };

  return (
    <Link href={`/public-profile/${member.id}`} onClick={handleCardClick}>
      <Card 
        className="w-full aspect-[3/4] shadow-lg hover:shadow-xl transition-shadow duration-300 cursor-pointer m-1"
      >
      <CardBody className="p-0 relative overflow-hidden">
        {/* Main Photo */}
        <div className="relative h-full bg-gradient-to-br from-pink-100 to-purple-100">
          {member.photos && member.photos.length > 0 ? (
            <img
              src={member.photos[0]}
              alt={member.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Avatar
                name={member.name}
                size="lg"
                className="w-16 h-16"
              />
            </div>
          )}
          
          {/* Online Status */}
          {member.isOnline && (
            <div className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          )}
          
          {/* Verified Badge */}
          {member.isVerified && (
            <div className="absolute top-2 left-2 bg-blue-500 text-white px-1 py-0.5 rounded text-xs font-medium">
              ✓
            </div>
          )}

          {/* Member Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2">
            <div className="text-white">
              <h3 className="font-bold text-xs truncate">
                {member.name} {member.age}
              </h3>
              <p className="text-xs opacity-90 truncate">
                {member.rank || 'Not specified'} • {member.branch || 'NGA'}
              </p>
              <p className="text-xs opacity-75 truncate">
                📍 {member.location || 'Location not specified'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="absolute bottom-2 right-2 flex space-x-1">
            <Button
              isIconOnly
              size="sm"
              className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 min-w-6 h-6"
              onClick={(e) => {
                e.stopPropagation();
                onChat(member.id);
              }}
            >
              <HiChatBubbleLeft className="w-3 h-3" />
            </Button>
            <Button
              isIconOnly
              size="sm"
              className="bg-pink-500/80 backdrop-blur-sm text-white hover:bg-pink-600/80 min-w-6 h-6"
              onClick={(e) => {
                e.stopPropagation();
                onLike(member.id);
              }}
            >
              <HiHeart className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
    </Link>
  );
};