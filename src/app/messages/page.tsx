'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Avatar, Input, Button, Chip, Modal, ModalContent, ModalHeader, ModalBody } from '@heroui/react';
import { 
  HiSearch, 
  HiPlus,
} from 'react-icons/hi';
import { 
  HiChatBubbleLeftRight, 
} from 'react-icons/hi2';
import { useRouter, useSearchParams } from 'next/navigation';
import { useChat } from '@/hooks/useChat';
import { refreshNotificationCounts } from '@/hooks/useNotifications';
import FacebookStyleChat from '@/components/chat/FacebookStyleChat';
import ProSubscriptionBanner from '@/components/ProSubscriptionBanner';
import { Conversation, User } from '@/types/chat';
import MatchedConnectionsList from '@/components/MatchedConnectionsList';

const MessagesPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);
  const [targetUserId, setTargetUserId] = useState<string | null>(null);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  
  const { messages, sendMessage, isLoading: isLoadingMessages } = useChat(
    selectedConversation?.otherUser.id
  );

  // Handle URL parameters
  useEffect(() => {
    const userId = searchParams.get('userId');
    if (userId) {
      setTargetUserId(userId);
    }
  }, [searchParams]);

  // Fetch conversations on component mount
  useEffect(() => {
    const fetchConversations = async () => {
      if (!session?.user?.id) return;
      
      try {
        const response = await fetch('/api/conversations');
        if (response.ok) {
          const data = await response.json();
          setConversations(data);
          
          // If there's a target user ID from URL, find and select that conversation
          if (targetUserId) {
            const targetConversation = data.find((conv: Conversation) => 
              conv.otherUser.id === targetUserId
            );
            if (targetConversation) {
              handleConversationSelect(targetConversation);
            } else {
              if (data.length > 0) {
                handleConversationSelect(data[0]);
              }
            }
            setTargetUserId(null);
            router.replace('/messages', { scroll: false });
          } else if (data.length > 0 && !selectedConversation && window.innerWidth >= 768) {
            // Auto-select first conversation on tablet/desktop
            handleConversationSelect(data[0]);
          }
        }
      } catch (error) {
        console.error('Error fetching conversations:', error);
      } finally {
        setIsLoadingConversations(false);
      }
    };

    if (status === 'loading') return;

    // Safety timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      setIsLoadingConversations(false);
    }, 5000);

    if (session?.user?.id) {
      fetchConversations();
    } else {
      setIsLoadingConversations(false);
    }
    
    return () => clearTimeout(timeoutId);
  }, [session?.user?.id, status, targetUserId]);

  // Handle mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 768);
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
      <div className="h-screen bg-slate-50 flex items-center justify-center">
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

  const markMessagesAsRead = async (conversationId: string) => {
    try {
      await fetch('/api/messages/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId }),
      });
      await refreshNotificationCounts();
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const handleConversationSelect = async (conversation: Conversation) => {
    setSelectedConversation(conversation);
    await markMessagesAsRead(conversation.id);
    setConversations(prev => 
      prev.map(conv => 
        conv.id === conversation.id 
          ? { ...conv, unreadCount: 0 }
          : conv
      )
    );
  };

  const handleBackToList = () => {
    setSelectedConversation(null);
  };

  return (
    <div className="fixed inset-0 pt-[52px] sm:pt-[60px] pb-24 md:pb-0 bg-gray-50 md:left-20">
      <div className="h-full max-w-7xl mx-auto flex bg-white shadow-sm overflow-hidden md:rounded-lg md:my-4 md:h-[calc(100%-2rem)] md:border md:border-gray-200">
        
        {/* Sidebar - Conversations List */}
        <div className={`${
          isMobileView && selectedConversation ? 'hidden' : 'flex'
        } flex-col w-full md:w-80 lg:w-96 border-r border-gray-200 bg-white h-full`}>
          
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-100 bg-white">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                   Messages
              </h1>
              <Button
                isIconOnly
                variant="light"
                size="sm"
                className="text-slate-500 hover:text-slate-700"
              >
                <HiPlus className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Search Bar */}
            <div className="relative">
              <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
                classNames={{
                  input: "text-slate-900 placeholder:text-slate-400 pl-8",
                  inputWrapper: "bg-slate-50 border-transparent hover:bg-slate-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-500 focus-within:border-transparent h-10",
                }}
              />
            </div>
          </div>
          
          {/* Pro Subscription Banner */}
          <div className="px-4 py-2 border-b border-gray-100">
            <ProSubscriptionBanner />
          </div>
          
          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {isLoadingConversations ? (
              <div className="p-6 text-center">
                <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-slate-500">Loading...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center h-full text-slate-400">
                <HiChatBubbleLeftRight className="w-12 h-12 mb-2 opacity-50" />
                <p>No conversations yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => handleConversationSelect(conversation)}
                    className={`p-4 cursor-pointer hover:bg-slate-50 transition-colors ${
                      selectedConversation?.id === conversation.id 
                         ? "bg-pink-50 border-l-4 border-pink-500" 
                         : "border-l-4 border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative flex-shrink-0">
                        <Avatar
                          src={conversation.otherUser.image || undefined}
                          name={conversation.otherUser.name?.charAt(0) || 'U'}
                          size="lg"
                        />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-slate-900 truncate">
                            {conversation.otherUser.name || 'Unknown User'}
                          </h3>
                          <span className="text-xs text-slate-500 flex-shrink-0">
                            {conversation.lastMessageAt 
                              ? new Date(conversation.lastMessageAt).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                }) 
                              : ''}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <p className={`text-sm truncate flex-1 ${conversation.unreadCount > 0 ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>
                            {conversation.lastMessage || 'No messages yet'}
                          </p>
                          {conversation.unreadCount > 0 && (
                            <div className="ml-2 bg-pink-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                              {conversation.unreadCount}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Main Chat Area */}
        <div className={`${
          isMobileView && !selectedConversation ? 'hidden' : 'flex'
        } flex-1 flex-col h-full bg-slate-50 relative`}>
          
          {selectedConversation ? (
            <FacebookStyleChat
              conversation={{
                ...selectedConversation,
                currentUserId: session?.user?.id
              }}
              messages={messages}
              onSendMessage={handleSendMessage}
              onBackToList={handleBackToList}
              isLoading={isLoadingMessages}
              isMobileView={isMobileView}
            />
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center bg-slate-50 p-4">
              <div className="text-center max-w-md">
                <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                   <HiChatBubbleLeftRight className="w-10 h-10 text-pink-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  Your Messages
                </h2>
                <p className="text-slate-500">
                  Select a conversation to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal 
        isOpen={showNewChatModal} 
        onOpenChange={setShowNewChatModal}
        size="2xl"
        scrollBehavior="inside"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">New Conversation</ModalHeader>
              <ModalBody className="p-0 h-[60vh]">
                  <MatchedConnectionsList onSelectUser={(user) => handleStartNewConversation(user)} />
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default MessagesPage;
