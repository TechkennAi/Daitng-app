export interface User {
  id: string;
  name: string | null;
  image: string | null;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  sender: User;
  status?: 'sending' | 'sent' | 'failed';
}

export interface Conversation {
  id: string;
  otherUser: User;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  currentUserId?: string;
}
