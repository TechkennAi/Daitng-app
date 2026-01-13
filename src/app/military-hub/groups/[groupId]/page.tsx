'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { useProStatus } from '@/hooks/useProStatus';
import {
  UserGroupIcon,
  ChatBubbleLeftIcon,
  HeartIcon,
  ArrowLeftIcon,
  PlusIcon,
  EllipsisVerticalIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

interface GroupMember {
  id: string;
  role: 'ADMIN' | 'MEMBER';
  joinedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    profile?: {
      firstName: string;
      lastName: string;
      rank?: string;
      branch?: string;
    };
  };
}

interface GroupPost {
  id: string;
  content: string;
  createdAt: string;
  likesCount: number;
  isLiked: boolean;
  author: {
    id: string;
    name: string;
    profile?: {
      firstName: string;
      lastName: string;
      rank?: string;
      branch?: string;
    };
  };
  _count: {
    comments: number;
  };
}

interface PostComment {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    profile?: {
      firstName: string;
      lastName: string;
      rank?: string;
      branch?: string;
    };
  };
}

interface MilitaryGroup {
  id: string;
  name: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
  creator: {
    id: string;
    name: string;
    profile?: {
      firstName: string;
      lastName: string;
      rank?: string;
      branch?: string;
    };
  };
  _count: {
    members: number;
    posts: number;
  };
  isMember: boolean;
  userRole?: 'ADMIN' | 'MEMBER';
}

export default function GroupPage({ params }: { params: { groupId: string } }) {
  const { isPro } = useProStatus();
  const [group, setGroup] = useState<MilitaryGroup | null>(null);
  const [posts, setPosts] = useState<GroupPost[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [comments, setComments] = useState<{ [postId: string]: PostComment[] }>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'members'>('posts');
  const [newPostContent, setNewPostContent] = useState('');
  const [newCommentContent, setNewCommentContent] = useState<{ [postId: string]: string }>({});
  const [showComments, setShowComments] = useState<{ [postId: string]: boolean }>({});
  const [showNewPost, setShowNewPost] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchGroup();
    fetchPosts();
    fetchMembers();
  }, [params.groupId]);

  const fetchGroup = async () => {
    try {
      const response = await fetch(`/api/military-hub/groups/${params.groupId}`);
      if (response.ok) {
        const data = await response.json();
        setGroup(data.group);
      } else {
        toast.error('Group not found');
        router.push('/military-hub');
      }
    } catch (error) {
      console.error('Error fetching group:', error);
      toast.error('Failed to load group');
    }
  };

  const fetchPosts = async () => {
    try {
      const response = await fetch(`/api/military-hub/groups/${params.groupId}/posts`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await fetch(`/api/military-hub/groups/${params.groupId}/members`);
      if (response.ok) {
        const data = await response.json();
        setMembers(data.members || []);
      }
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      const response = await fetch(`/api/military-hub/posts/${postId}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(prev => ({ ...prev, [postId]: data.comments || [] }));
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleJoinGroup = async () => {
    if (!isPro) return;
    try {
      const response = await fetch(`/api/military-hub/groups/${params.groupId}/members`, {
        method: 'POST',
      });
      
      if (response.ok) {
        toast.success('Successfully joined group!');
        fetchGroup();
        fetchMembers();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to join group');
      }
    } catch (error) {
      console.error('Error joining group:', error);
      toast.error('Failed to join group');
    }
  };

  const handleLeaveGroup = async () => {
    if (!isPro) return;
    try {
      const response = await fetch(`/api/military-hub/groups/${params.groupId}/members`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        toast.success('Successfully left group!');
        router.push('/military-hub');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to leave group');
      }
    } catch (error) {
      console.error('Error leaving group:', error);
      toast.error('Failed to leave group');
    }
  };

  const handleCreatePost = async () => {
    if (!isPro) return;
    if (!newPostContent.trim()) return;

    try {
      const response = await fetch(`/api/military-hub/groups/${params.groupId}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newPostContent }),
      });
      
      if (response.ok) {
        toast.success('Post created successfully!');
        setNewPostContent('');
        setShowNewPost(false);
        fetchPosts();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to create post');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Failed to create post');
    }
  };

  const handleLikePost = async (postId: string) => {
    if (!isPro) return;
    try {
      const response = await fetch(`/api/military-hub/posts/${postId}/likes`, {
        method: 'POST',
      });
      
      if (response.ok) {
        fetchPosts(); // Refresh posts to update like status
      }
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!isPro) return;
    const content = newCommentContent[postId];
    if (!content?.trim()) return;

    try {
      const response = await fetch(`/api/military-hub/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });
      
      if (response.ok) {
        setNewCommentContent(prev => ({ ...prev, [postId]: '' }));
        fetchComments(postId); // Refresh comments
        fetchPosts(); // Refresh posts to update comment count
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to add comment');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  const toggleComments = (postId: string) => {
    const isShowing = showComments[postId];
    setShowComments(prev => ({ ...prev, [postId]: !isShowing }));
    
    if (!isShowing && !comments[postId]) {
      fetchComments(postId);
    }
  };

  const formatUserName = (user: any) => {
    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName} ${user.profile.lastName}`;
    }
    return user.name || 'Unknown User';
  };

  const formatUserTitle = (user: any) => {
    const parts = [];
    if (user.profile?.rank) parts.push(user.profile.rank);
    if (user.profile?.branch) parts.push(user.profile.branch);
    return parts.length > 0 ? parts.join(', ') : '';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Group not found</h2>
          <button
            onClick={() => router.push('/military-hub')}
            className="text-green-600 hover:text-green-700"
          >
            Back to Military Hub
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.push('/military-hub')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          <span>Back to Military Hub</span>
        </button>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{group.name}</h1>
              <p className="text-gray-600 mt-2 break-words">{group.description}</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 text-sm rounded-full ${
                group.isPublic 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {group.isPublic ? 'Public' : 'Private'}
              </span>
              {!group.isMember ? (
                <button
                  disabled={!isPro}
                  onClick={handleJoinGroup}
                  className={`px-4 py-2 rounded-lg ${isPro ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}
                >
                  Join Group
                </button>
              ) : (
                <button
                  disabled={!isPro}
                  onClick={handleLeaveGroup}
                  className={`px-4 py-2 rounded-lg ${isPro ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}
                >
                  Leave Group
                </button>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-6 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <UserGroupIcon className="w-4 h-4" />
              <span>{group._count.members} members</span>
            </div>
            <div className="flex items-center space-x-2">
              <ChatBubbleLeftIcon className="w-4 h-4" />
              <span>{group._count.posts} posts</span>
            </div>
            <span>
              Created by{' '}
              <Link href={`/public-profile/${group.creator.id}`} className="text-green-700 hover:underline">
                {formatUserName(group.creator)}
              </Link>
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'posts'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Posts
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'members'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Members
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'posts' ? (
        <div className="space-y-6">
          {/* Create Post: allow for public groups or members */}
          {(group.isPublic || group.isMember) && (
            <div className="bg-white rounded-lg shadow-md p-6">
              {!showNewPost ? (
                <button
                  disabled={!isPro}
                  onClick={() => setShowNewPost(true)}
                  className={`w-full text-left p-4 border border-gray-300 rounded-lg ${isPro ? 'hover:bg-gray-50 text-gray-500' : 'text-gray-400 cursor-not-allowed bg-gray-50'}`}
                >
                  Share something with the group...
                </button>
              ) : (
                <div>
                  <textarea
                    disabled={!isPro}
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Share something with the group..."
                    className={`w-full p-4 border border-gray-300 rounded-lg resize-none ${isPro ? 'focus:ring-2 focus:ring-green-500 focus:border-transparent' : 'bg-gray-50 text-gray-400 cursor-not-allowed'}`}
                    rows={4}
                  />
                  <div className="flex justify-end space-x-2 mt-4">
                    <button
                      onClick={() => {
                        setShowNewPost(false);
                        setNewPostContent('');
                      }}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={!isPro || !newPostContent.trim()}
                      onClick={handleCreatePost}
                      className={`px-4 py-2 rounded-lg ${isPro ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-300 text-gray-600 cursor-not-allowed'} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      Post
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Posts */}
          {posts.map((post) => (
            <div key={post.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start space-x-4">
                <Link href={`/public-profile/${post.author.id}`} className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                  {post.author?.profile && (post.author as any).image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={(post.author as any).image} alt={formatUserName(post.author)} className="w-10 h-10 object-cover" />
                  ) : (
                    <span className="text-green-700 font-semibold">
                      {formatUserName(post.author).charAt(0)}
                    </span>
                  )}
                </Link>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <Link href={`/public-profile/${post.author.id}`} className="font-semibold text-gray-900 hover:underline">
                      {formatUserName(post.author)}
                    </Link>
                    {formatUserTitle(post.author) && (
                      <span className="text-sm text-gray-500">
                        • {formatUserTitle(post.author)}
                      </span>
                    )}
                    <span className="text-sm text-gray-500">
                      • {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-800 mb-4 break-words whitespace-pre-wrap">{post.content}</p>
                  
                  <div className="flex items-center space-x-6">
                    <button
                      disabled={!isPro}
                      onClick={() => handleLikePost(post.id)}
                      className={`flex items-center space-x-2 ${isPro ? 'text-gray-500 hover:text-red-500' : 'text-gray-400 cursor-not-allowed'}`}
                    >
                      {post.isLiked ? (
                        <HeartSolidIcon className="w-5 h-5 text-red-500" />
                      ) : (
                        <HeartIcon className="w-5 h-5" />
                      )}
                      <span>{post.likesCount}</span>
                    </button>
                    <button
                      onClick={() => toggleComments(post.id)}
                      className={`flex items-center space-x-2 ${isPro ? 'text-gray-500 hover:text-blue-500' : 'text-gray-400 cursor-not-allowed'}`}
                    >
                      <ChatBubbleLeftIcon className="w-5 h-5" />
                      <span>{post._count.comments}</span>
                    </button>
                  </div>

                  {/* Comments */}
                  {showComments[post.id] && (
                    <div className="mt-4 border-t pt-4">
                      {comments[post.id]?.map((comment) => (
                        <div key={comment.id} className="flex items-start space-x-3 mb-3">
                          <Link href={`/public-profile/${comment.author.id}`} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden shrink-0">
                            <span className="text-gray-600 text-sm font-semibold">
                              {formatUserName(comment.author).charAt(0)}
                            </span>
                          </Link>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <Link href={`/public-profile/${comment.author.id}`} className="font-medium text-sm text-gray-900 hover:underline">
                                {formatUserName(comment.author)}
                              </Link>
                              <span className="text-xs text-gray-500">
                                {new Date(comment.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm text-gray-800 break-words">{comment.content}</p>
                          </div>
                        </div>
                      ))}
                      
                      {/* Add Comment */}
                      {(group.isPublic || group.isMember) && (
                        <div className="flex items-start space-x-3 mt-4">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-green-700 text-sm font-semibold">You</span>
                          </div>
                          <div className="flex-1">
                            <textarea
                              disabled={!isPro}
                              value={newCommentContent[post.id] || ''}
                              onChange={(e) => setNewCommentContent(prev => ({
                                ...prev,
                                [post.id]: e.target.value
                              }))}
                              placeholder="Add a comment..."
                              className={`w-full p-2 border border-gray-300 rounded-lg resize-none text-sm ${isPro ? 'focus:ring-2 focus:ring-green-500 focus:border-transparent' : 'bg-gray-50 text-gray-400 cursor-not-allowed'}`}
                              rows={2}
                            />
                            <button
                              disabled={!isPro || !newCommentContent[post.id]?.trim()}
                              onClick={() => handleAddComment(post.id)}
                              className={`mt-2 px-3 py-1 rounded text-sm ${isPro ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-300 text-gray-600 cursor-not-allowed'} disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              Comment
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {posts.length === 0 && (
            <div className="text-center py-12">
              <ChatBubbleLeftIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
              <p className="text-gray-500">
                {(group.isPublic || group.isMember) ? 'Be the first to share something!' : 'Join the group to see posts'}
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Members Tab */
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Members ({members.length})</h2>
            <div className="space-y-4">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Link href={`/public-profile/${member.user.id}`} className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center overflow-hidden">
                      <span className="text-green-700 font-semibold">
                        {formatUserName(member.user).charAt(0)}
                      </span>
                    </Link>
                    <div>
                      <Link href={`/public-profile/${member.user.id}`} className="font-medium text-gray-900 hover:underline">
                        {formatUserName(member.user)}
                      </Link>
                      {formatUserTitle(member.user) && (
                        <div className="text-sm text-gray-500">
                          {formatUserTitle(member.user)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      member.role === 'ADMIN'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {member.role}
                    </span>
                    <span className="text-sm text-gray-500">
                      Joined {new Date(member.joinedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}