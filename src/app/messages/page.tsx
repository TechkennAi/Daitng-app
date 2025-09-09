'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Card, CardBody, Avatar, Input, Button, Chip } from '@heroui/react';
import { 
  HiSearch, 
  HiDotsVertical, 
  HiPhone, 
  HiVideoCamera, 
  HiEye,
  HiPlus,
  HiArrowLeft
} from 'react-icons/hi';
import { 
  HiChatBubbleLeftRight, 
  HiSparkles, 
  HiHeart,
  HiPaperAirplane
} from 'react-icons/hi2';
import { useRouter } from 'next/navigation';
import { useChat } from '@/hooks/useChat';
import ChatMessage from '@/components/chat/ChatMessage';
import ChatInput from '@/components/chat/ChatInput';

interface Conversation {
  id: string;
  otherUser: {
    id: string;
    name: string | null;
    image: string | null;
  };
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
}

const MessagesPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);
  const [hasProAccess, setHasProAccess] = useState(false);
  
  const { messages, sendMessage, isLoading: isLoadingMessages } = useChat(
    selectedConversation?.otherUser.id
  );

  // Check pro access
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

  // Fetch conversations on component mount
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await fetch('/api/conversations');
        if (response.ok) {
          const data = await response.json();
          setConversations(data);
          if (data.length > 0 && !selectedConversation) {
            handleConversationSelect(data[0]);
          }
        }
      } catch (error) {
        console.error('Error fetching conversations:', error);
      } finally {
        setIsLoadingConversations(false);
      }
    };

    if (session?.user?.id) {
      checkProAccess();
      fetchConversations();
    }
  }, [session?.user?.id]);

  // Handle mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 1024);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (status === 'unauthenticated') {
    redirect('/login');
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading messages...</p>
        </div>
      </div>
    );
  }

  const filteredConversations = conversations.filter(conversation =>
    conversation.otherUser.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = async (content: string) => {
    if (selectedConversation) {
      await sendMessage(content, selectedConversation.otherUser.id);
    }
  };

  // Mark messages as read when conversation is selected
  const markMessagesAsRead = async (conversationId: string) => {
    try {
      await fetch('/api/messages/mark-read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ conversationId }),
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  // Handle conversation selection
  const handleConversationSelect = async (conversation: Conversation) => {
    setSelectedConversation(conversation);
    // Mark messages as read when conversation is opened
    await markMessagesAsRead(conversation.id);
    // Update the conversation's unread count in the local state
    setConversations(prev => 
      prev.map(conv => 
        conv.id === conversation.id 
          ? { ...conv, unreadCount: 0 }
          : conv
      )
    );
  };

  const handleViewProfile = () => {
    if (selectedConversation) {
      router.push(`/public-profile/${selectedConversation.otherUser.id}`);
    }
  };

  const handleBackToList = () => {
    setSelectedConversation(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 relative overflow-hidden">
      {/* Floating Hearts Animation */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 text-pink-300 text-2xl animate-bounce" style={{animationDelay: '0s'}}>💕</div>
        <div className="absolute top-20 right-20 text-rose-300 text-xl animate-pulse" style={{animationDelay: '1s'}}>💖</div>
        <div className="absolute top-40 left-1/4 text-pink-200 text-lg animate-bounce" style={{animationDelay: '2s'}}>💗</div>
        <div className="absolute top-60 right-1/3 text-rose-200 text-2xl animate-pulse" style={{animationDelay: '3s'}}>💝</div>
        <div className="absolute bottom-40 left-20 text-pink-300 text-xl animate-bounce" style={{animationDelay: '4s'}}>💘</div>
        <div className="absolute bottom-20 right-10 text-rose-300 text-lg animate-pulse" style={{animationDelay: '5s'}}>💞</div>
      </div>
      
      {/* Romantic Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-rose-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        <div className="absolute top-1/2 right-1/4 w-60 h-60 bg-rose-100 rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-blob animation-delay-6000"></div>
      </div>
      <div className="max-w-7xl mx-auto h-screen flex relative z-10">
        {/* Romantic Border Glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-pink-200 via-rose-200 to-pink-200 rounded-2xl blur-sm opacity-30 -z-10"></div>
        {/* Sidebar - Conversations List */}
        <div className={`${
          isMobileView 
            ? selectedConversation 
              ? 'hidden' 
              : 'w-full'
            : 'w-80'
        } bg-white border-r border-pink-200 flex flex-col`}>
          
          {/* Sidebar Header */}
          <div className="p-6 border-b border-pink-200 bg-gradient-to-r from-pink-25 to-rose-25">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                   <HiChatBubbleLeftRight className="text-pink-500 animate-pulse" />
                   💕 Messages
                 </h1>
              <Button
                isIconOnly
                variant="light"
                className="text-slate-500 hover:text-slate-700"
              >
                <HiPlus className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Search Bar */}
            <div className="relative">
              <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                classNames={{
                  input: "text-slate-900 placeholder:text-slate-400",
                  inputWrapper: "bg-pink-50 border-pink-200 hover:bg-pink-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-500 focus-within:border-pink-500",
                }}
              />
            </div>
          </div>
          
          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {isLoadingConversations ? (
              <div className="p-6 text-center">
                <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-slate-500">Loading conversations...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-6 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <HiChatBubbleLeftRight className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-500">
                  {searchTerm ? 'No conversations found' : 'No conversations yet'}
                </p>
              </div>
            ) : (
              filteredConversations.map((conversation) => (
                <div
                  key={conversation.id}
                  onClick={() => handleConversationSelect(conversation)}
                  className={`p-4 cursor-pointer hover:bg-pink-50 transition-all duration-300 border-b border-pink-100 hover:shadow-md ${
                    selectedConversation?.id === conversation.id 
                       ? "bg-gradient-to-r from-pink-50 to-rose-50 border-l-4 border-l-pink-500 shadow-md" 
                       : "hover:bg-pink-25"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar
                        src={conversation.otherUser.image || undefined}
                        alt={conversation.otherUser.name || 'User'}
                        size="md"
                        className="flex-shrink-0"
                      />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-slate-900 truncate">
                          {conversation.otherUser.name || 'Unknown User'}
                        </h3>
                        <span className="text-xs text-slate-500">
                          {conversation.lastMessageAt 
                            ? new Date(conversation.lastMessageAt).toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              }) 
                            : ''}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-600 truncate flex-1">
                          {conversation.lastMessage || 'No messages yet'}
                        </p>
                        {conversation.unreadCount > 0 && (
                          <Chip
                             size="sm"
                             className="bg-gradient-to-r from-pink-500 to-rose-500 text-white ml-2 animate-bounce"
                           >
                             💖 {conversation.unreadCount}
                           </Chip>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Main Chat Area */}
        <div className={`${
          isMobileView 
            ? selectedConversation 
              ? 'w-full' 
              : 'hidden'
            : 'flex-1'
        } flex flex-col bg-white`}>
          
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-200 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isMobileView && (
                      <Button
                        isIconOnly
                        variant="light"
                        onClick={handleBackToList}
                        className="text-slate-600"
                      >
                        <HiArrowLeft className="w-5 h-5" />
                      </Button>
                    )}
                    
                    <div className="relative">
                      <Avatar
                        src={selectedConversation.otherUser.image || undefined}
                        alt={selectedConversation.otherUser.name || 'User'}
                        size="lg"
                      />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                    
                    <div>
                      <h2 className="font-semibold text-slate-900 text-lg">
                        {selectedConversation.otherUser.name || 'Unknown User'}
                      </h2>
                      <p className="text-sm text-green-600 flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        Online
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      isIconOnly
                      variant="light"
                      onClick={handleViewProfile}
                       className="text-slate-600 hover:text-pink-600 transition-all hover:scale-110"
                    >
                      <HiEye className="w-5 h-5" />
                    </Button>
                    <Button
                      isIconOnly
                      variant="light"
                      className={`text-slate-600 transition-all hover:scale-110 ${
                        hasProAccess ? 'hover:text-pink-600' : 'opacity-50 cursor-not-allowed'
                      }`}
                      onClick={() => {
                        if (!hasProAccess) {
                          alert('Audio calls are a Pro feature. Upgrade to Pro to access this functionality.');
                          return;
                        }
                        // Handle audio call
                      }}
                    >
                      <HiPhone className="w-5 h-5" />
                    </Button>
                    <Button
                      isIconOnly
                      variant="light"
                      className={`text-slate-600 transition-all hover:scale-110 ${
                        hasProAccess ? 'hover:text-green-600' : 'opacity-50 cursor-not-allowed'
                      }`}
                      onClick={() => {
                        if (!hasProAccess) {
                          alert('Video calls are a Pro feature. Upgrade to Pro to access this functionality.');
                          return;
                        }
                        // Handle video call
                      }}
                    >
                      <HiVideoCamera className="w-5 h-5" />
                    </Button>
                    <Button
                      isIconOnly
                      variant="light"
                      className="text-slate-600 hover:text-slate-700"
                    >
                      <HiDotsVertical className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
                {isLoadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                      <p className="text-slate-500">Loading messages...</p>
                    </div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="w-20 h-20 bg-gradient-to-r from-pink-100 to-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                         <HiHeart className="w-10 h-10 text-pink-500 animate-bounce" />
                      </div>
                      <h3 className="text-xl font-semibold text-slate-900 mb-2">💕 No love messages yet 💕</h3>
                      <p className="text-slate-600 mb-4">
                        Start a romantic conversation with someone special! 💖
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <ChatMessage
                        key={message.id}
                        message={message}
                        isOwn={message.senderId === session?.user?.id}
                      />
                    ))}
                  </div>
                )}
              </div>
              
              {/* Message Input */}
              <div className="p-4 border-t border-slate-200 bg-white">
                <ChatInput onSendMessage={handleSendMessage} />
              </div>
            </>
          ) : (
            /* No Conversation Selected */
            <div className="flex-1 flex items-center justify-center bg-slate-50">
              <div className="text-center max-w-md mx-auto p-8">
                <div className="w-24 h-24 bg-gradient-to-r from-pink-100 to-rose-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                   <HiChatBubbleLeftRight className="w-12 h-12 text-pink-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  💕 Welcome to Love Messages 💕
                </h2>
                <p className="text-slate-600 mb-8">
                  Select a conversation from the sidebar to start chatting with your romantic matches! 💖
                </p>
                <div className="flex items-center justify-center gap-2 text-pink-500">
                   <HiSparkles className="w-5 h-5 animate-spin" />
                   <span className="text-sm font-medium animate-pulse">💕 Find your soulmate 💕</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
