'use client';

import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Message } from '@/types/chat';
import { useProStatus } from '@/hooks/useProStatus';
import { useToast } from '@/contexts/ToastContext';
import { HiPlay } from 'react-icons/hi2';

interface ChatMessageProps {
  message: Message;
  isOwn?: boolean;
  darkTheme?: boolean;
}

export default function ChatMessage({ message, isOwn: propIsOwn, darkTheme = false }: ChatMessageProps) {
  const { data: session } = useSession();
  const { isPro } = useProStatus();
  const { warning } = useToast();
  const isOwn = propIsOwn !== undefined ? propIsOwn : message.senderId === session?.user?.id;

  const handleProFeatureAccess = (e: React.MouseEvent) => {
    if (!isPro && !isOwn) {
      e.preventDefault();
      warning('Pro Feature', 'You are not yet subscribed to pro');
    }
  };

  return (
    <div className={`flex items-start gap-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className="flex-shrink-0">
        {message.sender.image ? (
          <Image
            src={message.sender.image}
            alt={message.sender.name || 'User'}
            width={32}
            height={32}
            className="rounded-full"
          />
        ) : (
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-gray-600">
              {message.sender.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        )}
      </div>

      {/* Message Content */}
      <div className={`flex flex-col max-w-xs lg:max-w-md ${isOwn ? 'items-end' : 'items-start'}`}>
        {/* Sender Name (only show for other users) */}
        {!isOwn && (
          <span className={`text-xs mb-1 ${
            darkTheme ? 'text-gray-400' : 'text-gray-500'
          }`}>
            {message.sender.name || 'Unknown User'}
          </span>
        )}
        
        {/* Message Bubble */}
        <div
          className={`px-4 py-2 rounded-2xl break-words ${
            isOwn
              ? darkTheme
                ? 'bg-blue-600 text-white rounded-br-md'
                : 'bg-blue-500 text-white rounded-br-md'
              : darkTheme
                ? 'bg-gray-700 text-gray-100 rounded-bl-md'
                : 'bg-gray-100 text-gray-900 rounded-bl-md'
          }`}
        >
          {/^\[voice\]\(.*\)$/.test(message.content) ? (
            <div className="flex items-center gap-3">
              {!isPro && !isOwn ? (
                <button 
                  onClick={handleProFeatureAccess}
                  className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-full transition-colors"
                >
                  <HiPlay className="w-5 h-5" />
                  <span className="font-medium">Play Voice Note</span>
                </button>
              ) : (
                <audio controls src={message.content.match(/^\[voice\]\((.*)\)$/)?.[1] || ''} className="w-48" />
              )}
            </div>
          ) : message.content.includes('🎤 Voice note recorded') ? (
            <div className="flex items-center gap-2">
              <span className="text-2xl">🎤</span>
              <p className="text-sm">Voice note</p>
            </div>
          ) : /^\[call:(audio|video)\]\(.*\)$/.test(message.content) ? (
            <div className="flex flex-col gap-2 min-w-[200px] p-1">
              <div className="flex items-center gap-2 font-semibold text-inherit">
                <span className="text-2xl">
                  {message.content.match(/^\[call:(audio|video)\]/)?.[1] === 'video' ? '📹' : '📞'}
                </span>
                <span>Incoming {message.content.match(/^\[call:(audio|video)\]/)?.[1] === 'video' ? 'Video' : 'Audio'} Call</span>
              </div>
              <a
                href={(!isPro && !isOwn) ? '#' : (message.content.match(/^\[call:(audio|video)\]\((.*)\)$/)?.[2] || '#')}
                onClick={handleProFeatureAccess}
                target={(!isPro && !isOwn) ? undefined : "_blank"}
                rel={(!isPro && !isOwn) ? undefined : "noopener noreferrer"}
                className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg font-medium transition-colors no-underline shadow-sm cursor-pointer"
              >
                <span className="text-lg">📞</span>
                <span>Answer Call</span>
              </a>
            </div>
          ) : (
            <p className="text-sm">{message.content}</p>
          )}
        </div>
        
        {/* Timestamp */}
        <div className={`flex items-center gap-1 text-xs mt-1 ${
          darkTheme ? 'text-gray-500' : 'text-gray-400'
        }`}>
          <span>{formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}</span>
          {isOwn && message.status && (
            <span className={`ml-1 ${
              message.status === 'sending' ? 'text-yellow-500' :
              message.status === 'sent' ? 'text-green-500' :
              message.status === 'failed' ? 'text-red-500' :
              'text-gray-500'
            }`}>
              {message.status === 'sending' && '⏳'}
              {message.status === 'sent' && '✓'}
              {message.status === 'failed' && '✗'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}