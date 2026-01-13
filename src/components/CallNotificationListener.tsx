'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { pusherClient } from '@/lib/pusher';
import { HiPhone, HiVideoCamera, HiX } from 'react-icons/hi';

export default function CallNotificationListener() {
  const { data: session } = useSession();
  const [incomingCall, setIncomingCall] = useState<{
    callerName: string;
    callUrl: string;
    mode: 'audio' | 'video';
  } | null>(null);

  useEffect(() => {
    if (!session?.user?.id) return;

    const channelName = `private-chat-${session.user.id}`;
    const channel = pusherClient.subscribe(channelName);

    const handleNewMessage = (data: any) => {
      if (!data?.content || typeof data.content !== 'string') return;
      if (!data.content.startsWith('[call:')) return;

      const matches = data.content.match(/^\[call:(audio|video)\]\((.*)\)$/);
      if (!matches) return;

      const createdAtMs = new Date(data.createdAt).getTime();
      if (Number.isFinite(createdAtMs) && Date.now() - createdAtMs > 30000) return;

      const mode = matches[1] as 'audio' | 'video';
      const url = matches[2];

      setIncomingCall({
        callerName: data?.sender?.name || 'Unknown',
        callUrl: url,
        mode,
      });
    };

    channel.bind('new-message', handleNewMessage);

    return () => {
      pusherClient.unsubscribe(channelName);
      channel.unbind('new-message', handleNewMessage);
    };
  }, [session?.user?.id]);

  const handleDecline = () => {
    setIncomingCall(null);
  };

  const handleAnswer = () => {
    if (incomingCall) {
      window.open(incomingCall.callUrl, '_blank');
    }
    setIncomingCall(null);
  };

  if (!incomingCall) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
       <div className="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-sm w-full mx-4 border border-gray-100">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            {incomingCall.mode === 'video' ? (
              <HiVideoCamera className="w-12 h-12 text-blue-600" />
            ) : (
              <HiPhone className="w-12 h-12 text-blue-600" />
            )}
          </div>
          
          <h3 className="text-2xl font-bold mb-2 text-gray-900">Incoming {incomingCall.mode === 'video' ? 'Video' : 'Audio'} Call</h3>
          <p className="mb-8 text-gray-600 text-lg">{incomingCall.callerName} is calling...</p>
          
          <div className="flex gap-6 justify-center">
             <button 
               onClick={handleDecline} 
               className="flex flex-col items-center gap-2 group"
             >
               <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center group-hover:bg-red-200 transition-colors">
                 <HiX className="w-8 h-8 text-red-600" />
               </div>
               <span className="text-sm font-medium text-gray-600">Decline</span>
             </button>

             <button 
               onClick={handleAnswer} 
               className="flex flex-col items-center gap-2 group"
             >
               <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition-colors animate-bounce">
                 <HiPhone className="w-8 h-8 text-green-600" />
               </div>
               <span className="text-sm font-medium text-gray-600">Answer</span>
             </button>
          </div>
       </div>
    </div>
  );
}
