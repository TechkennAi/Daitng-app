"use client";
import React, { useState, useEffect } from "react";
import { Card, CardBody, Button, Chip, Avatar, Input, Slider, useDisclosure } from "@heroui/react";
import { FaHeart, FaMessage, FaMagnifyingGlass, FaImages, FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { FaTimes } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import { fetchDiscoverUsers } from "@/data/discover";
import { useToast } from "@/contexts/ToastContext";

// Dynamically import Modal components for code splitting
const Modal = dynamic(() => import("@heroui/react").then(mod => ({ default: mod.Modal })), {
  loading: () => <div className="fixed inset-0 bg-black/50 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div></div>,
  ssr: false
});
const ModalContent = dynamic(() => import("@heroui/react").then(mod => ({ default: mod.ModalContent })), { ssr: false });
const ModalHeader = dynamic(() => import("@heroui/react").then(mod => ({ default: mod.ModalHeader })), { ssr: false });
const ModalBody = dynamic(() => import("@heroui/react").then(mod => ({ default: mod.ModalBody })), { ssr: false });
const ModalFooter = dynamic(() => import("@heroui/react").then(mod => ({ default: mod.ModalFooter })), { ssr: false });

// API function for sending likes
const sendLike = async (targetUserId) => {
  try {
    const response = await fetch('/api/likes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ targetUserId })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send like');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error sending like:', error);
    throw error;
  }
};

const MembersPage = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const { success, error: showError } = useToast();
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [ageRange, setAgeRange] = useState([18, 65]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [maxDistance, setMaxDistance] = useState(100);
  const [selectedMember, setSelectedMember] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const branches = ["Nigerian Army", "Nigerian Navy", "Nigerian Air Force", "Army", "Navy", "Air Force", "Marines", "Military Police", "Special Forces"];

  useEffect(() => {
    const loadMembers = async () => {
      if (!session) {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        const data = await fetchDiscoverUsers();
        console.log('Loaded members:', data);
        setMembers(data || []);
        setFilteredMembers(data || []);
      } catch (error) {
        console.error("Error loading members:", error);
        setMembers([]);
        setFilteredMembers([]);
      } finally {
        setLoading(false);
      }
    };

    if (session) {
      loadMembers();
    } else {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    let filtered = members.filter(member => {
      const matchesSearch = member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           member.bio?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesAge = member.age >= ageRange[0] && member.age <= ageRange[1];
      const matchesBranch = !selectedBranch || 
        member.branch === selectedBranch ||
        (selectedBranch === "Nigerian Army" && member.branch === "Army") ||
        (selectedBranch === "Army" && member.branch === "Nigerian Army") ||
        (selectedBranch === "Nigerian Navy" && member.branch === "Navy") ||
        (selectedBranch === "Navy" && member.branch === "Nigerian Navy") ||
        (selectedBranch === "Nigerian Air Force" && member.branch === "Air Force") ||
        (selectedBranch === "Air Force" && member.branch === "Nigerian Air Force");
      
      return matchesSearch && matchesAge && matchesBranch;
    });
    
    setFilteredMembers(filtered);
  }, [members, searchTerm, ageRange, selectedBranch]);

  const clearFilters = () => {
    setSearchTerm("");
    setAgeRange([18, 65]);
    setSelectedBranch("");
    setMaxDistance(100);
  };

  const openGallery = (member, event) => {
    event.stopPropagation();
    setSelectedMember(member);
    setCurrentImageIndex(0);
    onOpen();
  };

  const handleMemberClick = (memberId) => {
    router.push(`/profile/${memberId}`);
  };

  const handleLike = async (memberId) => {
    try {
      const result = await sendLike(memberId);
      console.log('Like sent:', result);
      
      if (result.isMatch) {
        // Show match notification
        success('🎉 It\'s a Match!', 'You can now start chatting with this person!');
      } else {
        // Show like sent notification
        success('❤️ Like Sent!', 'Your like has been sent successfully!');
      }
    } catch (err) {
      console.error('Failed to send like:', err);
      showError('Like Failed', 'Failed to send like. Please try again.');
    }
  };

  const nextImage = () => {
    if (selectedMember && selectedMember.photos) {
      setCurrentImageIndex((prev) => 
        prev < selectedMember.photos.length - 1 ? prev + 1 : 0
      );
    }
  };

  const prevImage = () => {
    if (selectedMember && selectedMember.photos) {
      setCurrentImageIndex((prev) => 
        prev > 0 ? prev - 1 : selectedMember.photos.length - 1
      );
    }
  };

  // Handle keyboard navigation and touch events
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (isOpen) {
        if (e.key === 'ArrowRight') {
          nextImage();
        } else if (e.key === 'ArrowLeft') {
          prevImage();
        } else if (e.key === 'Escape') {
          onOpenChange(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isOpen, selectedMember]);

  // Touch/swipe handling
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextImage();
    } else if (isRightSwipe) {
      prevImage();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-orange-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading members...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-orange-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-20">
            <Card className="backdrop-blur-md bg-white/80 border border-white/20 shadow-xl max-w-md mx-auto">
              <CardBody className="p-8">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">Authentication Required</h2>
                <p className="text-slate-600 mb-6">Please sign in to view and connect with fellow service members.</p>
                <Button 
                  color="primary" 
                  size="lg" 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onPress={() => window.location.href = '/login'}
                >
                  Sign In
                </Button>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Modern Hero Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl mb-4 sm:mb-6 shadow-lg">
            <FaHeart className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent mb-3 sm:mb-4">
            Discover Members
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed px-4">
            Connect with fellow service members and find meaningful relationships in our exclusive military community
          </p>
        </div>
        
        {/* Modern Search and Filters */}
        <div className="mb-8 sm:mb-12 space-y-6 sm:space-y-8">
          {/* Enhanced Search Bar */}
          <div className="flex justify-center px-2">
            <div className="relative w-full max-w-2xl">
              <Input
                placeholder="Search by name, location, or interests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                startContent={<FaMagnifyingGlass className="text-purple-400" />}
                classNames={{
                  base: "w-full",
                  mainWrapper: "h-12 sm:h-14",
                  input: "text-base sm:text-lg",
                  inputWrapper: "h-12 sm:h-14 bg-white/10 backdrop-blur-xl border border-white/20 hover:border-purple-400/50 focus-within:border-purple-400 transition-all duration-300"
                }}
                className="text-white placeholder:text-gray-400"
              />
            </div>
          </div>
          
          {/* Redesigned Filter Panel */}
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl border border-white/10 hover:border-white/20 transition-all duration-300">
            {/* Modern Branch Filter */}
            <div className="mb-6 sm:mb-8">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3">
                <div className="w-1.5 sm:w-2 h-6 sm:h-8 bg-gradient-to-b from-purple-400 to-pink-400 rounded-full"></div>
                Military Branch
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3">
                <Button
                  variant={selectedBranch === "" ? "solid" : "bordered"}
                  color={selectedBranch === "" ? "secondary" : "default"}
                  size="md"
                  onClick={() => setSelectedBranch("")}
                  className={`h-10 sm:h-12 text-sm sm:text-base font-semibold transition-all duration-300 transform hover:scale-105 ${
                    selectedBranch === ""
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25"
                      : "bg-white/10 border-white/20 text-gray-300 hover:bg-white/20 hover:border-white/40"
                  }`}
                >
                  All Branches
                </Button>
                {branches.map((branch) => (
                  <Button
                    key={branch}
                    variant={selectedBranch === branch ? "solid" : "bordered"}
                    color={selectedBranch === branch ? "secondary" : "default"}
                    size="md"
                    onClick={() => setSelectedBranch(branch)}
                    className={`h-10 sm:h-12 text-sm sm:text-base font-semibold transition-all duration-300 transform hover:scale-105 ${
                      selectedBranch === branch
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25"
                        : "bg-white/10 border-white/20 text-gray-300 hover:bg-white/20 hover:border-white/40"
                    }`}
                  >
                    {branch}
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Modern Age Range Slider */}
            <div className="mb-6 sm:mb-8">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3">
                <div className="w-1.5 sm:w-2 h-6 sm:h-8 bg-gradient-to-b from-blue-400 to-cyan-400 rounded-full"></div>
                <span className="text-sm sm:text-base lg:text-xl">Age Range: {ageRange[0]} - {ageRange[1]} years</span>
              </h3>
              <div className="bg-white/5 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10">
                <Slider
                  label="Age Range"
                  step={1}
                  minValue={18}
                  maxValue={65}
                  value={ageRange}
                  onChange={setAgeRange}
                  className="max-w-full"
                  color="secondary"
                  classNames={{
                    base: "max-w-full",
                    track: "bg-white/20",
                    filler: "bg-gradient-to-r from-purple-500 to-pink-500",
                    thumb: "bg-white shadow-lg border-2 border-purple-400"
                  }}
                />
              </div>
            </div>
            
            {/* Modern Distance Slider */}
            <div className="mb-6 sm:mb-8">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3">
                <div className="w-1.5 sm:w-2 h-6 sm:h-8 bg-gradient-to-b from-green-400 to-emerald-400 rounded-full"></div>
                <span className="text-sm sm:text-base lg:text-xl">Maximum Distance: {maxDistance} km</span>
              </h3>
              <div className="bg-white/5 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10">
                <Slider
                  label="Distance"
                  step={5}
                  minValue={5}
                  maxValue={500}
                  value={maxDistance}
                  onChange={setMaxDistance}
                  className="max-w-full"
                  color="secondary"
                  classNames={{
                    base: "max-w-full",
                    track: "bg-white/20",
                    filler: "bg-gradient-to-r from-green-500 to-emerald-500",
                    thumb: "bg-white shadow-lg border-2 border-green-400"
                  }}
                />
              </div>
            </div>
            
            {/* Modern Clear Filters Button */}
            <div className="flex justify-center pt-2 sm:pt-4">
              <Button
                color="warning"
                variant="flat"
                onClick={clearFilters}
                className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-400/30 text-orange-300 hover:bg-gradient-to-r hover:from-orange-500/30 hover:to-red-500/30 hover:border-orange-400/50 transition-all duration-300 font-semibold px-6 sm:px-8 py-2 sm:py-3 h-10 sm:h-12 text-sm sm:text-base"
              >
                Clear All Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Modern Results Section */}
        <div className="mb-6 sm:mb-8">
          <div className="bg-white/5 backdrop-blur-xl rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10 text-center">
            <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-1 sm:mb-2">
              {filteredMembers.length} <span className="text-purple-400">Members Found</span>
            </p>
            <p className="text-sm sm:text-base text-gray-400">
              Out of {members.length} total members in our community
            </p>
          </div>
        </div>

        {/* Modern Members Grid */}
        {filteredMembers.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-12 border border-white/10 max-w-md mx-auto">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaHeart className="w-8 h-8 text-purple-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">No Members Found</h3>
              <p className="text-gray-400 text-lg mb-6">No members found matching your criteria. Try adjusting your filters.</p>
              <Button
                color="primary"
                variant="solid"
                onClick={clearFilters}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 font-semibold px-8 py-3 h-12"
              >
                Clear All Filters
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {filteredMembers.map((member) => (
              <div key={member.id} className="relative group cursor-pointer" onClick={() => handleMemberClick(member.id)}>
                <Card className="overflow-hidden bg-white/10 backdrop-blur-xl shadow-2xl hover:shadow-purple-500/25 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 border border-white/20 hover:border-purple-400/50 rounded-2xl sm:rounded-3xl">
                  {/* Main Image */}
                  <div className="relative h-80 sm:h-96 w-full overflow-hidden">
                    <Image
                      src={member.photos?.[0] || "/default-avatar.png"}
                      alt={member.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      priority={false}
                      loading="lazy"
                    />
                    

                    
                    {/* Modern Verified Badge */}
                    {member.isVerified && (
                      <div className="absolute top-4 right-4">
                        <Chip 
                          color="success" 
                          variant="solid" 
                          size="sm" 
                          className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold shadow-lg"
                        >
                          ✓ Verified
                        </Chip>
                      </div>
                    )}
                    
                    {/* Enhanced Online Status */}
                    {member.isOnline && (
                      <div className="absolute top-4 left-4">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 px-3 py-1 rounded-full shadow-lg">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                          <span className="text-white text-xs font-bold">Online</span>
                        </div>
                      </div>
                    )}
                    

                  </div>
                  
                  {/* Card Body - Hidden by default, shown on hover */}
                  <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center p-6 text-white">
                    {member.bio && (
                      <p className="text-sm text-center mb-4 line-clamp-4">
                        {member.bio}
                      </p>
                    )}
                    
                    {member.interests && member.interests.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4 justify-center">
                        {member.interests.slice(0, 4).map((interest, index) => (
                          <Chip key={index} size="sm" variant="flat" color="primary" className="text-xs">
                            {interest}
                          </Chip>
                        ))}
                        {member.interests.length > 4 && (
                          <Chip size="sm" variant="flat" color="default" className="text-xs">
                            +{member.interests.length - 4}
                          </Chip>
                        )}
                      </div>
                    )}
                    
                    {member.photos && member.photos.length > 1 && (
                      <Button
                        color="secondary"
                        variant="solid"
                        size="md"
                        className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 font-semibold h-12 rounded-xl shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
                        startContent={<FaImages className="w-4 h-4" />}
                        onClick={(e) => openGallery(member, e)}
                      >
                        View Gallery ({member.photos.length})
                      </Button>
                    )}
                  </div>
                  
                  {/* Member Info and Action Buttons - Always visible */}
                  <CardBody className="p-0">
                    <div className="bg-white/10 backdrop-blur-xl p-3 sm:p-4 border-t border-white/20">
                      <div className="text-center mb-2 sm:mb-3">
                        <h3 className="text-lg sm:text-xl font-bold text-white mb-1">{member.name}</h3>
                        <div className="flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-300">
                          {member.age && <span>{member.age} years old</span>}
                          {member.age && member.branch && <span>•</span>}
                          {member.branch && <span className="truncate">{member.branch}</span>}
                        </div>
                      </div>
                      
                      <div className="flex gap-2 sm:gap-3">
                        <Button
                          color="primary"
                          variant="solid"
                          size="sm"
                          className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 font-semibold h-10 sm:h-12 rounded-lg sm:rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all duration-300 text-xs sm:text-sm"
                          startContent={<FaMessage className="w-3 h-3 sm:w-4 sm:h-4" />}
                          onClick={(e) => {
                            e.stopPropagation();
                            // Add chat functionality here
                          }}
                        >
                          Chat
                        </Button>
                        <Button
                          color="danger"
                          variant="solid"
                          size="sm"
                          className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 font-semibold h-10 sm:h-12 rounded-lg sm:rounded-xl shadow-lg hover:shadow-red-500/25 transition-all duration-300 text-xs sm:text-sm"
                          startContent={<FaHeart className="w-3 h-3 sm:w-4 sm:h-4" />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLike(member.id);
                          }}
                        >
                          Like
                        </Button>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </div>
            ))}
          </div>
        )}
        
        {/* Image Gallery Modal */}
        <Modal 
          isOpen={isOpen} 
          onOpenChange={onOpenChange}
          size="full"
          classNames={{
            base: "bg-black/95 sm:size-5xl",
            backdrop: "bg-black/80"
          }}
        >
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader className="flex flex-col gap-1 text-white p-3 sm:p-6">
                  <div className="flex items-center justify-between w-full">
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold">{selectedMember?.name}'s Photos</h3>
                      <p className="text-xs sm:text-sm opacity-80">
                        {currentImageIndex + 1} of {selectedMember?.photos?.length || 0}
                      </p>
                    </div>
                    <Button
                      isIconOnly
                      variant="light"
                      onPress={onClose}
                      className="text-white min-w-8 w-8 h-8 sm:min-w-10 sm:w-10 sm:h-10"
                      size="sm"
                    >
                      <FaTimes className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Button>
                  </div>
                </ModalHeader>
                <ModalBody className="p-0">
                   <div 
                     className="relative flex items-center justify-center h-[60vh] sm:h-[70vh] touch-pan-y"
                     onTouchStart={onTouchStart}
                     onTouchMove={onTouchMove}
                     onTouchEnd={onTouchEnd}
                   >
                     {selectedMember?.photos && selectedMember.photos.length > 0 && (
                       <>
                         <div className="relative w-full h-full flex items-center justify-center">
                           <Image
                             src={selectedMember.photos[currentImageIndex]}
                             alt={`${selectedMember.name} - Photo ${currentImageIndex + 1}`}
                             fill
                             sizes="100vw"
                             className="object-contain select-none"
                             draggable={false}
                             priority={true}
                           />
                           
                           {/* Swipe indicator for mobile */}
                           {selectedMember.photos.length > 1 && (
                             <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm md:hidden">
                               Swipe to navigate
                             </div>
                           )}
                         </div>
                         
                         {selectedMember.photos.length > 1 && (
                           <>
                             <Button
                               isIconOnly
                               variant="solid"
                               color="primary"
                               className="absolute left-2 sm:left-4 top-1/2 transform -translate-y-1/2 z-10 hidden md:flex"
                               onClick={prevImage}
                               size="sm"
                             >
                               <FaChevronLeft className="w-4 h-4" />
                             </Button>
                             <Button
                               isIconOnly
                               variant="solid"
                               color="primary"
                               className="absolute right-2 sm:right-4 top-1/2 transform -translate-y-1/2 z-10 hidden md:flex"
                               onClick={nextImage}
                               size="sm"
                             >
                               <FaChevronRight className="w-4 h-4" />
                             </Button>
                           </>
                         )}
                       </>
                     )}
                   </div>
                 </ModalBody>
                <ModalFooter className="justify-center p-2 sm:p-4">
                  <div className="flex gap-1 sm:gap-2">
                    {selectedMember?.photos?.map((_, index) => (
                      <button
                        key={index}
                        className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all ${
                          index === currentImageIndex ? 'bg-primary' : 'bg-gray-400'
                        }`}
                        onClick={() => setCurrentImageIndex(index)}
                      />
                    ))}
                  </div>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>
      </div>
    </div>
  );
};

export default MembersPage;
