'use client';

import { useState, useRef, useEffect } from 'react';
import { FiSend, FiPaperclip, FiSmile } from 'react-icons/fi';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSendMessage, disabled = false }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Ensure textarea height is fixed on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '48px';
      textareaRef.current.style.overflowY = 'auto';
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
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

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Prevent textarea from auto-resizing
    if (textareaRef.current) {
      textareaRef.current.style.height = '48px';
    }
    
    // Simple typing indicator logic
    if (!isTyping) {
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 1000);
    }
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    const emoji = emojiData.emoji;
    const textarea = textareaRef.current;
    
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newMessage = message.slice(0, start) + emoji + message.slice(end);
      setMessage(newMessage);
      
      // Set cursor position after emoji
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + emoji.length;
        textarea.focus();
      }, 0);
    } else {
      setMessage(prev => prev + emoji);
    }
    
    setShowEmojiPicker(false);
  };

  // Romantic emoji suggestions for dating app
  const romanticEmojis = ['💕', '💖', '💗', '💘', '💝', '💞', '💟', '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '❣️', '💋', '😍', '🥰', '😘', '😗', '☺️', '😊', '🌹', '🌺', '🌸', '🌷', '🌻', '🦋', '✨', '💫', '⭐', '🌟'];

  const toggleEmojiPicker = () => {
    setShowEmojiPicker(!showEmojiPicker);
  };

  return (
    <div className="relative">
      {/* Emoji Picker */}
      {showEmojiPicker && (
        <div className="absolute bottom-full right-4 mb-2 z-50">
          <div className="bg-white rounded-lg shadow-xl border border-pink-200 p-4 max-w-sm">
            <div className="mb-3">
              <h4 className="text-sm font-semibold text-pink-600 mb-2">💕 Romantic Emojis</h4>
              <div className="grid grid-cols-8 gap-1 mb-3">
                {romanticEmojis.slice(0, 16).map((emoji, index) => (
                  <button
                    key={index}
                    onClick={() => setMessage(prev => prev + emoji)}
                    className="text-lg hover:bg-pink-50 rounded p-1 transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <EmojiPicker onEmojiClick={handleEmojiClick} width={300} height={300} />
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="flex items-center gap-3 p-4 bg-gradient-to-r from-pink-50 to-rose-50 border-t border-pink-200 shadow-lg">
        {/* Attachment Button */}
        <button
          type="button"
          className="flex-shrink-0 p-2 text-slate-500 hover:text-pink-600 transition-all hover:scale-110 bg-slate-100 hover:bg-pink-50 rounded-full"
          disabled={disabled}
        >
          💌 <FiPaperclip className="w-4 h-4 ml-1" />
        </button>

        {/* Message Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="💕 Type your love message..."
            disabled={disabled}
            rows={1}
            className="w-full px-4 py-3 bg-pink-25 border border-pink-300 rounded-full resize-none focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 placeholder:text-slate-500 leading-tight transition-all"
            style={{
              height: '48px',
              minHeight: '48px',
              maxHeight: '48px',
            }}
          />
        </div>

        {/* Emoji Button */}
        <button
          type="button"
          onClick={toggleEmojiPicker}
          className={`flex-shrink-0 p-2 transition-all duration-200 rounded-full ${
            showEmojiPicker 
              ? 'text-pink-600 bg-pink-100 hover:bg-pink-100 scale-110 animate-bounce' 
              : 'text-slate-500 bg-slate-100 hover:text-pink-600 hover:bg-pink-50'
          }`}
          disabled={disabled}
        >
          😍 <FiSmile className="w-4 h-4 ml-1" />
        </button>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!message.trim() || disabled}
          className="flex-shrink-0 p-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full hover:from-pink-600 hover:to-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          💕 <FiSend className="w-4 h-4 ml-1" />
        </button>
      </form>
    </div>
  );
}