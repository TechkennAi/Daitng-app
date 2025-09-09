'use client';

import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';

interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  sender: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface ChatMessageProps {
  message: Message & {
    status?: 'sending' | 'sent' | 'failed';
  };
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const { data: session } = useSession();
  const isOwn = message.senderId === session?.user?.id;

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
          <span className="text-xs text-gray-500 mb-1">
            {message.sender.name || 'Unknown User'}
          </span>
        )}
        
        {/* Message Bubble */}
        <div
          className={`px-4 py-2 rounded-2xl break-words ${
            isOwn
              ? 'bg-blue-500 text-white rounded-br-md'
              : 'bg-gray-100 text-gray-900 rounded-bl-md'
          }`}
        >
          <p className="text-sm">{message.content}</p>
        </div>
        
        {/* Timestamp */}
        <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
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