'use client';

import { useState, useEffect } from 'react';
import { useChat } from '@/hooks/useChat';
import ChatMessage from '@/components/chat/ChatMessage';
import ChatInput from '@/components/chat/ChatInput';

// Mock session for testing
const mockSession = {
  user: {
    id: 'test-user-1',
    name: 'John Smith',
    email: 'john@example.com'
  }
};

export default function TestMessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState('test-conversation-1');
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { messages, sendMessage, isLoading } = useChat(selectedConversation);

  useEffect(() => {
    // Fetch conversations
    const fetchConversations = async () => {
      try {
        const response = await fetch('/api/conversations');
        if (response.ok) {
          const data = await response.json();
          setConversations(data);
        }
      } catch (error) {
        console.error('Error fetching conversations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  const handleSendMessage = async (content: string) => {
    await sendMessage(content, mockSession.user.id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading conversations...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-blue-600 text-white p-4">
            <h1 className="text-xl font-bold">Test Messaging System</h1>
            <p className="text-blue-100">Testing as: {mockSession.user.name} ({mockSession.user.email})</p>
          </div>
          
          <div className="flex h-96">
            {/* Conversations List */}
            <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
              <div className="p-4">
                <h2 className="font-semibold text-gray-800 mb-3">Conversations</h2>
                {conversations.length === 0 ? (
                  <p className="text-gray-500 text-sm">No conversations found</p>
                ) : (
                  conversations.map((conv: any) => (
                    <div
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv.id)}
                      className={`p-3 rounded-lg cursor-pointer mb-2 transition-colors ${
                        selectedConversation === conv.id
                          ? 'bg-blue-100 border-blue-300'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="font-medium text-sm">{conv.otherParticipant?.name || 'Unknown User'}</div>
                      <div className="text-xs text-gray-500 truncate">{conv.lastMessage}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.length === 0 ? (
                      <div className="text-center text-gray-500 mt-8">
                        No messages yet. Start the conversation!
                      </div>
                    ) : (
                      messages.map((message) => (
                        <ChatMessage
                          key={message.id}
                          message={message}
                          isOwn={message.senderId === mockSession.user.id}
                        />
                      ))
                    )}
                    {isLoading && (
                      <div className="text-center text-gray-500">
                        Loading messages...
                      </div>
                    )}
                  </div>
                  
                  {/* Message Input */}
                  <div className="border-t border-gray-200 p-4">
                    <ChatInput
                      onSendMessage={handleSendMessage}
                      disabled={isLoading}
                    />
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  Select a conversation to start messaging
                </div>
              )}
            </div>
          </div>
          
          {/* Debug Info */}
          <div className="bg-gray-100 p-4 border-t">
            <h3 className="font-semibold text-sm text-gray-700 mb-2">Debug Information:</h3>
            <div className="text-xs text-gray-600 space-y-1">
              <div>Selected Conversation: {selectedConversation}</div>
              <div>Messages Count: {messages.length}</div>
              <div>Conversations Count: {conversations.length}</div>
              <div>Loading: {isLoading ? 'Yes' : 'No'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}