'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Heart, MessageCircle, Send, MoreHorizontal, Users, Home, User, Settings, Bell, Edit3, Plus, Search, Menu, UserPlus, Camera, Image as ImageIcon, Share2, Bookmark, Flag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import CreatePostModal from '@/components/CreatePostModal';
import ProSubscriptionBanner from '@/components/ProSubscriptionBanner';
import { useToast } from '@/contexts/ToastContext';
import NotificationBanner from '@/components/NotificationBanner';
import { motion, AnimatePresence } from 'framer-motion';

interface Post {
  id: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  user: {
    id: string;
    name: string;
    avatar?: string;
    rank?: string;
    branch?: string;
  };
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export default function FeedPage() {
  const { data: session } = useSession();
  const queryParams = useSearchParams();
  const { success, error } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showComments, setShowComments] = useState<string | null>(null);
  const [comments, setComments] = useState<{ [postId: string]: Comment[] }>({});
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);
  const [showPostMenu, setShowPostMenu] = useState<string | null>(null);
  const [quickPostContent, setQuickPostContent] = useState('');

  // Auto-resize textarea ref
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [quickPostContent]);

  const scrollHighlight = (id: string) => {
    const el = document.getElementById(`post-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('ring-2', 'ring-pink-400');
      setTimeout(() => {
        el.classList.remove('ring-2', 'ring-pink-400');
      }, 2000);
    }
  };

  useEffect(() => {
    const targetId = queryParams?.get('postId');
    if (!targetId || loading) return;

    if (posts.some(p => p.id === targetId)) {
      setTimeout(() => scrollHighlight(targetId), 100);
    } else {
      // Fetch single post
      fetch(`/api/posts/${targetId}`)
        .then(res => res.json())
        .then(data => {
          if (data.post) {
            setPosts(prev => {
                if (prev.some(p => p.id === data.post.id)) return prev;
                return [data.post, ...prev];
            });
            setTimeout(() => scrollHighlight(targetId), 500);
          }
        })
        .catch(err => console.error('Error fetching deep-linked post:', err));
    }
  }, [queryParams, loading]); // simplified dependencies


  const fetchFeed = useCallback(async (pageNum: number = 1, reset: boolean = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const response = await fetch(`/api/feed?page=${pageNum}&limit=10`);
      if (response.ok) {
        const data = await response.json();
        if (reset || pageNum === 1) {
          setPosts(data.posts || []);
        } else {
          setPosts(prev => [...prev, ...(data.posts || [])]);
        }
        setHasMore(data.hasMore || false);
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Error fetching feed:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      fetchFeed(1, true);
    }
  }, [session?.user?.id]); // Only depend on user ID, not the entire session or fetchFeed





  const toggleLike = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const wasLiked = post.isLiked;
    const method = wasLiked ? 'DELETE' : 'POST';

    // Optimistic update
    setPosts(prev => prev.map(p => 
      p.id === postId 
        ? { ...p, isLiked: !wasLiked, likes: wasLiked ? Math.max(0, (p.likes || 0) - 1) : (p.likes || 0) + 1 }
        : p
    ));

    try {
      const response = await fetch(`/api/posts/${postId}/like`, { method });
      if (!response.ok) {
        // Revert on error
        setPosts(prev => prev.map(p => 
          p.id === postId 
            ? { ...p, isLiked: wasLiked, likes: wasLiked ? (p.likes || 0) + 1 : Math.max(0, (p.likes || 0) - 1) }
            : p
        ));
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      // Revert on error
      setPosts(prev => prev.map(p => 
        p.id === postId 
          ? { ...p, isLiked: wasLiked, likes: wasLiked ? (p.likes || 0) + 1 : Math.max(0, (p.likes || 0) - 1) }
          : p
        ));
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      const response = await fetch(`/api/posts/${postId}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(prev => ({ ...prev, [postId]: data.comments || [] }));
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const toggleComments = (postId: string) => {
    if (showComments === postId) {
      setShowComments(null);
    } else {
      setShowComments(postId);
      if (!comments[postId]) {
        fetchComments(postId);
      }
    }
  };

  const submitComment = async (postId: string) => {
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (response.ok) {
        const data = await response.json();
        setComments(prev => ({
          ...prev,
          [postId]: [...(prev[postId] || []), data.comment]
        }));
        setPosts(prev => prev.map(p => 
          p.id === postId ? { ...p, comments: p.comments + 1 } : p
        ));
        setNewComment('');
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const loadMore = () => {
    if (hasMore && !loadingMore) {
      fetchFeed(page + 1);
    }
  };

  const handlePostCreated = (newPost?: Post) => {
    // Add new post to the beginning of the feed instead of full refresh
    if (newPost) {
      setPosts(prev => [newPost, ...prev]);
    } else {
      // Fallback to refresh if no post data provided
      fetchFeed(1, true);
    }
  };

  const handleQuickPost = async () => {
    if (!quickPostContent.trim()) return;

    try {
      const formData = new FormData();
      formData.append('content', quickPostContent);

      const response = await fetch('/api/posts', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setQuickPostContent('');
        success('Status update posted! 🎖️');
        // Add new post to feed instead of full refresh
        if (data.post) {
          setPosts(prev => [data.post, ...prev]);
        } else {
          fetchFeed(1, true); // Fallback refresh
        }
      } else {
        error('Failed to post update. Please try again.');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      error('Failed to post update. Please try again.');
    }
  };



  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading updates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Header removed as requested */}
      
      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pb-12">
        {/* Notification Banner */}
        <NotificationBanner />
        

        {/* Post Creation - Redesigned & Fixed */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700 p-4 mb-6 transition-all hover:shadow-2xl">
          <div className="flex gap-4">
            <div className="w-10 h-10 flex-shrink-0">
              {session?.user?.image ? (
                <Image
                  src={session.user.image}
                  alt="You"
                  width={40}
                  height={40}
                  className="rounded-full object-cover border-2 border-pink-100"
                />
              ) : (
                <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-pink-400" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <textarea
                ref={textareaRef}
                value={quickPostContent}
                onChange={(e) => setQuickPostContent(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full bg-gray-50/50 hover:bg-white focus:bg-white rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500 transition-all resize-none min-h-[60px]"
                rows={1}
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsCreatePostModalOpen(true)}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-pink-600 hover:bg-pink-50 rounded-xl transition-colors"
              >
                <ImageIcon className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium hidden sm:inline">Photo</span>
              </button>
              <button 
                onClick={() => setIsCreatePostModalOpen(true)}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-pink-600 hover:bg-pink-50 rounded-xl transition-colors"
              >
                <Camera className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-medium hidden sm:inline">Camera</span>
              </button>
            </div>
            
            <button
              onClick={handleQuickPost}
              disabled={!quickPostContent.trim()}
              className="px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Post</span>
            </button>
          </div>
        </div>
        
        {/* Pro Subscription Banner */}
        <ProSubscriptionBanner />

        {posts.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 p-8 text-center shadow-lg">
            <div className="bg-pink-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 border border-pink-100">
              <MessageCircle className="w-10 h-10 text-pink-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No updates yet</h3>
            <p className="text-gray-600 mb-6 max-w-sm mx-auto">
              The feed is quiet. Be the first to share something with the community!
            </p>
            <Link
              href="/browse"
              className="inline-flex items-center px-6 py-2.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all font-medium"
            >
              <Users className="w-4 h-4 mr-2" />
              Find Friends
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <motion.div 
                id={`post-${post.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={post.id} 
                className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl border border-white/20 dark:border-gray-700 shadow-lg hover:shadow-xl transition-shadow overflow-hidden"
              >
                {/* Post Header */}
                <div className="p-4 border-b border-gray-50 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Link href={`/profile/${post.user.id}`} className="relative w-12 h-12 flex-shrink-0">
                        {post.user.avatar ? (
                          <Image
                            src={post.user.avatar}
                            alt={post.user.name}
                            fill
                            className="rounded-full object-cover border-2 border-pink-100"
                            sizes="(max-width: 640px) 40px, 48px"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-pink-50 rounded-full flex items-center justify-center border-2 border-pink-100">
                            <User className="w-6 h-6 text-pink-300" />
                          </div>
                        )}
                      </Link>
                      <div>
                        <Link href={`/profile/${post.user.id}`} className="font-bold text-gray-900 hover:text-pink-600 transition-colors">
                          {post.user.name}
                        </Link>
                        <div className="flex items-center gap-2 text-xs sm:text-sm">
                          {post.user.rank && post.user.branch && (
                            <span className="text-pink-700 font-semibold bg-pink-50 px-2 py-0.5 rounded-full">
                              {post.user.rank} • {post.user.branch}
                            </span>
                          )}
                          <span className="text-gray-300">•</span>
                          <span className="text-gray-500">{formatDate(post.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <button 
                        onClick={() => setShowPostMenu(showPostMenu === post.id ? null : post.id)}
                        className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-50 rounded-full transition-colors"
                      >
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                      
                      <AnimatePresence>
                        {showPostMenu === post.id && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 z-10 py-1"
                          >
                            <Link
                              href={`/posts/${post.id}`}
                              className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 gap-2 transition-colors"
                              onClick={() => setShowPostMenu(null)}
                            >
                              <Search className="w-4 h-4" /> View Details
                            </Link>
                            {session?.user?.id === post.user.id ? (
                              <>
                                <Link
                                  href={`/posts/${post.id}`}
                                  className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 gap-2 transition-colors"
                                  onClick={() => setShowPostMenu(null)}
                                >
                                  <Edit3 className="w-4 h-4" /> Edit Post
                                </Link>
                                <button
                                  className="w-full flex items-center px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2 transition-colors"
                                  onClick={() => {
                                    setShowPostMenu(null);
                                    // Handle delete
                                  }}
                                >
                                  <Flag className="w-4 h-4" /> Delete Post
                                </button>
                              </>
                            ) : (
                              <button
                                className="w-full flex items-center px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 gap-2 transition-colors"
                                onClick={() => setShowPostMenu(null)}
                              >
                                <Flag className="w-4 h-4" /> Report Post
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Post Content */}
                <div className="px-4 py-3">
                  <p className="text-gray-800 dark:text-gray-100 whitespace-pre-wrap leading-relaxed text-[15px]">{post.content}</p>
                </div>

                {/* Post Image */}
                {post.imageUrl && (
                  <div className="mt-2">
                    <div className="relative w-full h-[300px] sm:h-[400px] bg-gray-100">
                      <Image
                        src={post.imageUrl}
                        alt="Post attachment"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                )}

                {/* Post Stats & Actions */}
                <div className="px-4 py-3 border-t border-gray-50 dark:border-gray-700 bg-gray-50/30 dark:bg-gray-700/30">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4 fill-current text-pink-400" />
                        {post.likes || 0} Likes
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4 text-blue-400" />
                        {post.comments} Comments
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200/60">
                    <button
                      onClick={() => toggleLike(post.id)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl transition-all ${
                        post.isLiked 
                          ? 'text-pink-600 bg-pink-50 font-medium' 
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                      <span className="text-sm">Like</span>
                    </button>
                    
                    <button
                      onClick={() => toggleComments(post.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span className="text-sm">Comment</span>
                    </button>
                  </div>
                </div>

                {/* Comments Section */}
                <AnimatePresence>
                  {showComments === post.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-gray-100 bg-gray-50/50 px-4 py-4"
                    >
                      {/* Comment Input */}
                      <div className="flex gap-3 mb-4">
                        <div className="w-8 h-8 flex-shrink-0">
                          {session?.user?.image ? (
                            <Image
                              src={session.user.image}
                              alt="You"
                              width={32}
                              height={32}
                              className="rounded-full object-cover border border-pink-100"
                            />
                          ) : (
                            <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-pink-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 relative">
                          <input
                            type="text"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Write a comment..."
                            className="w-full rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 pl-4 pr-12 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 shadow-sm"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                submitComment(post.id);
                              }
                            }}
                          />
                          <button
                            onClick={() => submitComment(post.id)}
                            disabled={!newComment.trim() || submittingComment}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-pink-600 hover:bg-pink-50 rounded-full disabled:opacity-50 transition-colors"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Comments List */}
                      <div className="space-y-4">
                        {comments[post.id] ? (
                          comments[post.id].length > 0 ? (
                            comments[post.id].map((comment) => (
                              <div key={comment.id} className="flex gap-3">
                                <Link href={`/profile/${comment.user.id}`} className="flex-shrink-0">
                                  {comment.user.avatar ? (
                                    <Image
                                      src={comment.user.avatar}
                                      alt={comment.user.name}
                                      width={32}
                                      height={32}
                                      className="rounded-full object-cover border border-gray-100"
                                    />
                                  ) : (
                                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                      <User className="w-4 h-4 text-gray-400" />
                                    </div>
                                  )}
                                </Link>
                                <div className="flex-1">
                                  <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm inline-block">
                                    <Link href={`/profile/${comment.user.id}`} className="font-semibold text-sm text-gray-900 hover:text-pink-600 transition-colors">
                                      {comment.user.name}
                                    </Link>
                                    <p className="text-sm text-gray-700">{comment.content}</p>
                                  </div>
                                  <p className="text-xs text-gray-400 mt-1 ml-2">{formatDate(comment.createdAt)}</p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-2">No comments yet. Be the first to comment!</p>
                          )
                        ) : (
                          <div className="flex justify-center py-4">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-300 border-t-pink-600"></div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}

            {loadingMore && (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-pink-200 border-t-pink-600 mx-auto"></div>
              </div>
            )}
            
            {!loadingMore && hasMore && (
              <div className="text-center py-4">
                <button
                  onClick={loadMore}
                  className="text-pink-600 font-medium hover:text-pink-700 hover:underline"
                >
                  Load More Updates
                </button>
              </div>
            )}
            
            {!hasMore && posts.length > 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>You've reached the end of the feed.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <CreatePostModal
        isOpen={isCreatePostModalOpen}
        onClose={() => setIsCreatePostModalOpen(false)}
        onPostCreated={handlePostCreated}
        user={session?.user}
      />
      

    </div>
  );
}