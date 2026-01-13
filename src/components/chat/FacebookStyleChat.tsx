'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HiArrowLeft, HiPhone, HiVideoCamera, HiCog6Tooth } from 'react-icons/hi2';
import { HiMicrophone, HiPaperClip, HiEmojiHappy, HiThumbUp, HiPaperAirplane, HiCheck } from 'react-icons/hi';
import { useToast } from '@/contexts/ToastContext';
import ChatMessage from './ChatMessage';
import Image from 'next/image';
import MatchedConnectionsList from '../MatchedConnectionsList';
import { useProStatus } from '@/hooks/useProStatus';
import { Conversation, Message } from '@/types/chat';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from "@heroui/react";

interface FacebookStyleChatProps {
  conversation: Conversation;
  messages: Message[];
  onSendMessage: (content: string) => void;
  onBackToList: () => void;
  isLoading?: boolean;
  isMobileView?: boolean;
}

export default function FacebookStyleChat({
  conversation,
  messages,
  onSendMessage,
  onBackToList,
  isLoading = false,
  isMobileView = false
}: FacebookStyleChatProps) {
  const [message, setMessage] = useState('');
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMatchedConnections, setShowMatchedConnections] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [showCallModal, setShowCallModal] = useState(false);
  const [callType, setCallType] = useState<'video' | 'audio'>('video');
  const router = useRouter();
  const { warning, success } = useToast();
  const { isPro, loading: proLoading } = useProStatus();
  const settingsRef = useRef<HTMLDivElement>(null);
  const emojiRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initiateCall = (type: 'video' | 'audio') => {
    if (!requirePro(`${type === 'video' ? 'Video' : 'Audio'} Call`)) return;
    setCallType(type);
    setShowCallModal(true);
  };

  const handleConfirmCall = () => {
    setShowCallModal(false);
    success(`${callType === 'video' ? 'Video' : 'Audio'} Call`, 'Calling...');
    
    if (conversation?.id) {
      const roomName = `AfricanUniformSingles-${conversation.id}-${Date.now()}`;
      const callUrl = callType === 'video' 
        ? `https://meet.jit.si/${roomName}`
        : `https://meet.jit.si/${roomName}#config.startWithVideoMuted=true`;
        
      try {
        onSendMessage(`[call:${callType}](${callUrl})`);
        window.open(callUrl, '_blank');
      } catch {}
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleProFeatureClick = (featureName: string) => {
    warning('Pro Feature', `${featureName} requires a Pro subscription. Redirecting to upgrade page...`);
    setTimeout(() => {
      router.push('/subscription');
    }, 800);
  };

  const requirePro = (featureName: string) => {
    if (proLoading) {
      warning('Checking Subscription', 'Please wait a moment and try again.');
      return false;
    }
    if (!isPro) {
      handleProFeatureClick(featureName);
      return false;
    }
    return true;
  };

  const handleViewProfile = () => {
    if (conversation?.otherUser?.id) {
      router.push(`/public-profile/${conversation.otherUser.id}`);
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleThumbsUp = () => {
    onSendMessage('👍');
  };

  const handleAttachment = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/*,audio/*,.pdf,.doc,.docx';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        onSendMessage(`📎 ${file.name}`);
      }
    };
    input.click();
  };

  const handleBackArrowClick = () => {
    if (isMobileView) {
      onBackToList();
    } else {
      onBackToList();
    }
  };

  const handleSelectUser = (user: { id: string }) => {
    router.push(`/messages?userId=${user.id}`);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettingsDropdown(false);
      }
      if (emojiRef.current && !emojiRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = async () => {
        try {
          const audioBlob = new Blob(audioChunks, { type: (audioChunks as any).type || 'audio/webm' });
          const formData = new FormData();
          formData.append('file', audioBlob, 'voice-note.webm');
          const res = await fetch('/api/voice/upload', { method: 'POST', body: formData });
          if (res.ok) {
            const data = await res.json();
            if (data.url) {
              onSendMessage(`[voice](${data.url})`);
              success('Voice Note', 'Uploaded successfully.');
            } else {
              onSendMessage('🎤 Voice note recorded');
            }
          } else {
            onSendMessage('🎤 Voice note recorded');
            warning('Upload Failed', 'Could not upload voice note.');
          }
        } catch (err) {
          console.error('Voice upload error:', err);
          onSendMessage('🎤 Voice note recorded');
        } finally {
          stream.getTracks().forEach(track => track.stop());
        }
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      warning('Microphone Error', 'Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  const handleVoiceNote = () => {
    if (!requirePro('Voice Notes')) return;
    if (isRecording) {
      stopRecording();
      success('Voice Note', 'Recording stopped and voice note saved.');
    } else {
      startRecording();
      success('Voice Note', 'Recording started. Tap again to stop.');
    }
  };

  const commonEmojis = ['😀', '😂', '😍', '😘', '😊', '😉', '😎', '😢', '😡', '👍', '👎', '❤️', '💕', '🔥', '💯'];

  if (showMatchedConnections) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowMatchedConnections(false)}
              className="text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
            >
              <HiArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Select a Connection</h1>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <MatchedConnectionsList onSelectUser={handleSelectUser} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 text-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 shadow-sm flex-shrink-0 z-10">
        <div className="flex items-center gap-3">
          {isMobileView && (
            <button
              onClick={handleBackArrowClick}
              className="text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
            >
              <HiArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="relative">
            {conversation?.otherUser?.image ? (
              <Image
                src={conversation.otherUser.image}
                alt={conversation.otherUser.name || 'User'}
                width={40}
                height={40}
                className="rounded-full"
              />
            ) : (
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-gray-700 text-sm font-medium">
                  {conversation?.otherUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            )}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-gray-900 leading-tight">
              {conversation?.otherUser?.name || 'Unknown User'}
            </span>
            <span className="text-xs text-green-600 font-medium">Online</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1 md:gap-2">
          <button 
            onClick={() => initiateCall('audio')}
            className="text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
            title="Audio Call"
          >
            <HiPhone className="w-5 h-5" />
          </button>
          <button 
            onClick={() => initiateCall('video')}
            className="text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
            title="Video Call"
          >
            <HiVideoCamera className="w-5 h-5" />
          </button>
          <div className="relative" ref={settingsRef}>
            <button 
              onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
              className="text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
            >
              <HiCog6Tooth className="w-5 h-5" />
            </button>
            {showSettingsDropdown && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                <button
                  onClick={() => {
                    handleViewProfile();
                    setShowSettingsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors"
                >
                  View Profile
                </button>
                <button
                  onClick={() => {
                    warning('Feature Coming Soon', 'Block User feature will be available soon!');
                    setShowSettingsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors text-red-600"
                >
                  Block User
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto bg-slate-50 p-4">
        <div className="flex flex-col space-y-4 min-h-full justify-end">
          {/* Welcome/Profile Card at the top of conversation */}
          <div className="flex flex-col items-center justify-center py-8 pb-4 text-center">
             <div className="w-20 h-20 bg-gray-200 rounded-full mb-3 relative overflow-hidden">
                {conversation?.otherUser?.image ? (
                  <Image
                    src={conversation.otherUser.image}
                    alt={conversation.otherUser.name || 'User'}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <span className="text-2xl font-bold">
                      {conversation?.otherUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  </div>
                )}
             </div>
             <h3 className="text-lg font-bold text-gray-900">
               {conversation?.otherUser?.name || 'Unknown User'}
             </h3>
             <p className="text-sm text-gray-500 mb-4">
               You are friends on African Uniform Singles
             </p>
             <button
               className="bg-white border border-gray-300 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium hover:bg-gray-50"
               onClick={handleViewProfile}
             >
               View Profile
             </button>
          </div>

          {/* Messages */}
          {messages.map((msg) => (
            <ChatMessage 
              key={msg.id}
              message={msg} 
              darkTheme={false}
              isOwn={msg.senderId === conversation?.currentUserId}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 shadow-lg z-20">
        {/* Emoji Picker */}
        {showEmojiPicker && (
          <div ref={emojiRef} className="absolute bottom-full mb-3 left-3 right-3 md:left-6 md:right-auto md:w-80 bg-white border border-gray-200 rounded-2xl shadow-2xl p-4 z-50">
            <div className="grid grid-cols-6 md:grid-cols-8 gap-3">
              {commonEmojis.map((emoji, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-2xl hover:bg-gray-100 p-2 rounded-lg transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Input Form */}
        <div className="px-2 py-2 md:px-4 md:py-3">
          <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-4xl mx-auto">
            <button 
              type="button" 
              onClick={handleAttachment}
              className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
              title="Attach file"
            >
              <HiPaperClip className="w-6 h-6" />
            </button>

            <div className="flex-1 relative">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="w-full px-4 py-2.5 bg-gray-100 border-transparent focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 rounded-full text-gray-900 placeholder-gray-500 transition-all outline-none"
              />
              <button 
                type="button" 
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <HiEmojiHappy className="w-5 h-5" />
              </button>
            </div>

            {message.trim() ? (
              <button 
                type="submit" 
                className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-sm transition-colors"
                title="Send message"
              >
                <HiPaperAirplane className="w-5 h-5" />
              </button>
            ) : (
              <>
                <button 
                  type="button" 
                  onClick={handleVoiceNote}
                  className={`p-2 rounded-full transition-colors ${
                    isRecording 
                      ? 'bg-red-100 text-red-600 animate-pulse' 
                      : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
                  }`}
                  title={isRecording ? "Stop recording" : "Record voice note"}
                >
                  <HiMicrophone className="w-6 h-6" />
                </button>
                <button 
                  type="button" 
                  onClick={handleThumbsUp}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                  title="Send thumbs up"
                >
                  <HiThumbUp className="w-6 h-6" />
                </button>
              </>
            )}
          </form>
        </div>
      </div>
      {/* Call Instructions Modal */}
      <Modal 
        isOpen={showCallModal} 
        onClose={() => setShowCallModal(false)}
        size="md"
        placement="center"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1 text-black">
                Start {callType === 'video' ? 'Video' : 'Audio'} Call
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Please follow these steps to start your call:
                  </p>
                  <div className="flex flex-col gap-4">
                    <div className="flex gap-3 items-start">
                      <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 text-sm font-bold">1</div>
                      <div>
                        <p className="font-medium text-gray-900">Redirect to Meeting Room</p>
                        <p className="text-sm text-gray-500">You will be redirected to the secure Jitsi meeting interface.</p>
                      </div>
                    </div>
                    <div className="flex gap-3 items-start">
                      <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 text-sm font-bold">2</div>
                      <div>
                        <p className="font-medium text-gray-900">Join the Meeting</p>
                        <p className="text-sm text-gray-500">Click the "Join meeting" button when you are ready.</p>
                      </div>
                    </div>
                    <div className="flex gap-3 items-start">
                      <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 text-sm font-bold">3</div>
                      <div>
                        <p className="font-medium text-gray-900">Login as Moderator</p>
                        <p className="text-sm text-gray-500">
                          <span className="font-semibold text-red-500">Required:</span> You must login via Google to become the moderator and start the call.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-sm text-blue-800 mt-2">
                    <p>The call link will be automatically sent to {conversation?.otherUser?.name || 'the user'} once you proceed.</p>
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onClick={onClose}>
                  Cancel
                </Button>
                <Button color="primary" onClick={handleConfirmCall}>
                  I Understand, Start Call
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
