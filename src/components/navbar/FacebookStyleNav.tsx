"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from 'next-auth/react';
import { Button } from "@heroui/react";
import { 
  HiHome, 
  HiUsers, 
  HiChatBubbleLeftRight, 
  HiBell, 
  HiHeart,
  HiRss,
  HiFilm,
  HiBars3,
  HiCog6Tooth,
  HiMoon,
  HiSun,
  HiQuestionMarkCircle,
  HiArrowRightOnRectangle,
  HiEye,
  HiPaperAirplane
} from "react-icons/hi2";
import { HiPaperClip, HiEmojiHappy, HiMicrophone } from "react-icons/hi";
import { GiMilitaryFort } from "react-icons/gi";
import { useProfile } from "@/contexts/ProfileContext";
import { useNotifications } from "@/hooks/useNotifications";
import { useTheme } from "@/contexts/ThemeContext";
import NotificationsModal from "@/components/NotificationsModal";

interface FacebookStyleNavProps {
  className?: string;
}

export default function FacebookStyleNav({ className = "" }: FacebookStyleNavProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const { profile } = useProfile();
  const { unreadMessages, unreadNotifications } = useNotifications();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [message, setMessage] = useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (pathname.startsWith('/admin')) {
    return null;
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showDropdown &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        // For now, just show a message that voice note was recorded
        console.log('Voice note recorded:', audioUrl);
        // You can implement actual sending logic here
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  const handleProFeatureClick = (featureName: string) => {
    // You can implement toast notification here
    alert(`${featureName} requires a Pro subscription. Redirecting to upgrade page...`);
    setTimeout(() => {
      router.push('/subscription');
    }, 1500);
  };

  const handleVoiceNote = () => {
    // Check if user has pro version (for now, always show pro feature message)
    handleProFeatureClick('Voice Notes');
    return;
    
    // Original voice note functionality (commented out until pro check is implemented)
    // if (isRecording) {
    //   stopRecording();
    // } else {
    //   startRecording();
    // }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      // Implement message sending logic here
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  const handleLogout = async () => {
    try {
      // Close dropdown immediately for better UX
      setShowDropdown(false);
      
      // Clear browser storage
      if (typeof window !== 'undefined') {
        localStorage.clear();
        sessionStorage.clear();
        
        // Clear any cached data
        if ('caches' in window) {
          const cacheNames = await caches.keys();
          await Promise.all(
            cacheNames.map(cacheName => caches.delete(cacheName))
          );
        }
      }
      
      // Sign out using NextAuth with proper callback
      await signOut({ 
        callbackUrl: '/',
        redirect: false // Handle redirect manually for better control
      });
      
      // Force navigation to home page
      router.push('/');
      
      // Optional: Force page reload after a short delay to ensure clean state
      setTimeout(() => {
        window.location.href = '/';
      }, 100);
      
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: force redirect to home page
      window.location.href = '/';
    }
  };

  if (!mounted) return null;

  const bottomNavItems = [
    {
      id: "home",
      href: "/home",
      icon: <HiHome size={24} />,
      label: "Home",
      badge: 0
    },
    {
      id: "members",
      href: "/members", 
      icon: <HiUsers size={24} />,
      label: "Members",
      badge: 0
    },
    {
      id: "messages",
      href: "/messages",
      icon: <HiChatBubbleLeftRight size={24} />,
      label: "Messages",
      badge: unreadMessages || 0
    },
    {
      id: "notifications",
      href: "/notifications",
      icon: <HiBell size={24} />,
      label: "Notifications",
      badge: unreadNotifications || 0
    },
    {
      id: "matches",
      href: "/matches",
      icon: <HiHeart size={24} />,
      label: "Matches",
      badge: 0
    }
  ];

  return (
    <>
      {/* Top Header */}
      <div className={`fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-md border-b border-gray-700 ${className}`}>
        <div className="flex items-center justify-between px-2 sm:px-4 py-2 sm:py-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="relative text-white text-lg sm:text-2xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-pink-400 to-pink-600 bg-clip-text text-transparent">
                African Uniform
              </span>
              <div className="absolute -top-1 -right-2 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[10px] animate-pulse">
                💕
              </div>
            </div>
          </Link>

          {/* Action Icons - Show different content based on authentication */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-4 relative">
            {session ? (
              // Authenticated user navigation
              <>
                {/* Home Button - Only visible on larger screens */}
                <Link href="/" className="hidden lg:flex flex-col items-center">
                  <Button
                    isIconOnly
                    variant="light"
                    className="bg-gray-700 hover:bg-gray-600 text-white rounded-full w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 min-w-7 sm:min-w-8 md:min-w-10"
                  >
                    <HiHome size={14} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
                  </Button>
                  <span className="text-white text-[9px] sm:text-[10px] mt-1 hidden sm:block">Home</span>
                </Link>
                <Link href="/feed" className="flex flex-col items-center">
                  <Button
                    isIconOnly
                    variant="light"
                    className="bg-gray-700 hover:bg-gray-600 text-white rounded-full w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 min-w-7 sm:min-w-8 md:min-w-10"
                  >
                    <HiRss size={14} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
                  </Button>
                  <span className="text-white text-[9px] sm:text-[10px] mt-1 hidden sm:block">Feed</span>
                </Link>
                <Link href="/military-hub" className="flex flex-col items-center">
                  <Button
                    isIconOnly
                    variant="light"
                    className="bg-gray-700 hover:bg-gray-600 text-white rounded-full w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 min-w-7 sm:min-w-8 md:min-w-10"
                  >
                    <HiFilm size={14} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
                  </Button>
                  <span className="text-white text-[9px] sm:text-[10px] mt-1 hidden sm:block">Hub</span>
                </Link>



                <div className="relative flex flex-col items-center">
                  <Button
                    ref={buttonRef}
                    isIconOnly
                    variant="light"
                    className="bg-gray-700 hover:bg-gray-600 text-white rounded-full w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 min-w-7 sm:min-w-8 md:min-w-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDropdown(!showDropdown);
                    }}
                  >
                    <HiBars3 size={14} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
                  </Button>
                  <span className="text-white text-[9px] sm:text-[10px] mt-1 hidden sm:block">Menu</span>
                  
                  {/* Dropdown Menu */}
                  {showDropdown && (
                    <div 
                      ref={dropdownRef}
                      className="absolute right-0 top-full mt-3 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden transform origin-top-right animate-in fade-in zoom-in-95 duration-200"
                    >
                      {/* User Info Header */}
                      <div className="px-4 py-3 bg-slate-800/50 border-b border-slate-700">
                        <p className="text-sm font-medium text-white truncate">
                          {session?.user?.name || 'User'}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {session?.user?.email}
                        </p>
                      </div>

                      <div className="py-2">
                        <Link 
                          href="/my-posts" 
                          className="w-full px-4 py-3 text-left text-slate-200 hover:bg-slate-800 hover:text-white transition-all duration-150 flex items-center gap-3 group" 
                          onClick={() => setShowDropdown(false)}
                        >
                          <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-blue-600/20 text-blue-400 transition-colors">
                            <HiEye size={18} />
                          </div>
                          <span className="font-medium">View Posts</span>
                        </Link>
                        
                        <Link 
                          href="/settings" 
                          className="w-full px-4 py-3 text-left text-slate-200 hover:bg-slate-800 hover:text-white transition-all duration-150 flex items-center gap-3 group" 
                          onClick={() => setShowDropdown(false)}
                        >
                          <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-purple-600/20 text-purple-400 transition-colors">
                            <HiCog6Tooth size={18} />
                          </div>
                          <span className="font-medium">Settings</span>
                        </Link>
                        
                        <button 
                          className="w-full px-4 py-3 text-left text-slate-200 hover:bg-slate-800 hover:text-white transition-all duration-150 flex items-center gap-3 group" 
                          onClick={() => {
                            toggleDarkMode();
                            // Don't close dropdown so user can see the change immediately
                          }}
                        >
                          <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-yellow-600/20 text-yellow-400 transition-colors">
                            {isDarkMode ? <HiSun size={18} /> : <HiMoon size={18} />}
                          </div>
                          <span className="font-medium">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
                        </button>
                        
                        <Link 
                          href="/support" 
                          className="w-full px-4 py-3 text-left text-slate-200 hover:bg-slate-800 hover:text-white transition-all duration-150 flex items-center gap-3 group" 
                          onClick={() => setShowDropdown(false)}
                        >
                          <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-green-600/20 text-green-400 transition-colors">
                            <HiQuestionMarkCircle size={18} />
                          </div>
                          <span className="font-medium">Support</span>
                        </Link>
                        
                        <div className="border-t border-slate-700 my-1 mx-4"></div>
                        
                        <button 
                          className="w-full px-4 py-3 text-left text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-all duration-150 flex items-center gap-3 group" 
                          onClick={handleLogout}
                        >
                          <div className="p-2 rounded-lg bg-red-950/20 group-hover:bg-red-900/40 transition-colors">
                            <HiArrowRightOnRectangle size={18} />
                          </div>
                          <span className="font-medium">Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              // Unauthenticated user navigation - only Login and Sign Up
              <>
                <Link href="/login">
                  <Button
                    variant="light"
                    className="text-white hover:bg-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all"
                  >
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Input Section - Removed, handled in Chat component */}


      {/* Bottom Navigation Bar */}
      {session && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-md border-t border-gray-700 md:hidden">
          <div className="flex items-center justify-around py-2 px-2">
            {bottomNavItems.map((item) => {
              const isActive = pathname === item.href;
              
              // Handle notifications item specially
              if (item.id === "notifications") {
                return (
                  <button
                    key={item.id}
                    onClick={() => setShowNotificationsModal(true)}
                    className="flex flex-col items-center justify-center py-2 px-1 relative min-w-[50px] max-w-[70px] flex-1 touch-manipulation"
                  >
                    <div className={`relative flex items-center justify-center w-8 h-8 ${
                      showNotificationsModal 
                        ? "text-blue-400" 
                        : "text-gray-400 hover:text-gray-300"
                    } transition-colors duration-200`}>
                      {item.icon}
                      
                      {/* Badge */}
                      {item.badge > 0 && (
                        <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-[16px] flex items-center justify-center font-bold border border-gray-900 leading-none">
                          {item.badge > 99 ? "99+" : item.badge}
                        </div>
                      )}
                    </div>
                    
                    <span className={`text-[10px] mt-1 font-medium leading-tight ${
                      showNotificationsModal 
                        ? "text-blue-400" 
                        : "text-gray-400"
                    } transition-colors duration-200`}>
                      {item.label}
                    </span>
                  </button>
                );
              }
              
              // Regular navigation items
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex flex-col items-center justify-center py-2 px-1 relative min-w-[50px] max-w-[70px] flex-1 touch-manipulation"
                >
                  <div className={`relative flex items-center justify-center w-8 h-8 ${
                    isActive 
                      ? "text-blue-400" 
                      : "text-gray-400 hover:text-gray-300"
                  } transition-colors duration-200`}>
                    {item.icon}
                    
                    {/* Badge */}
                    {item.badge > 0 && (
                      <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-[16px] flex items-center justify-center font-bold border border-gray-900 leading-none">
                        {item.badge > 99 ? "99+" : item.badge}
                      </div>
                    )}
                  </div>
                  
                  <span className={`text-[10px] mt-1 font-medium leading-tight ${
                    isActive 
                      ? "text-blue-400" 
                      : "text-gray-400"
                  } transition-colors duration-200`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}


      
      {/* Notifications Modal */}
      <NotificationsModal 
        isOpen={showNotificationsModal}
        onOpenChange={setShowNotificationsModal}
      />
      

    </>
  );
}
