'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { Heart, MessageCircle, Edit3, Trash2, ArrowLeft, MoreHorizontal, Send } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useToast } from '@/contexts/ToastContext';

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

export default function ViewPostPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const { success, error } = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  const postId = params.postId as string;

  useEffect(() => {
    if (postId) {
      fetchPost();
      fetchComments();
    }
  }, [postId]);

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(data.comments || []);
      }
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  };

  const handleSubmitComment = async (parentId?: string) => {
    const content = parentId ? replyContent : newComment;
    if (!content.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content,
          parentId 
        }),
      });

      if (response.ok) {
        const data = await response.json();
        
        if (parentId) {
          // Add reply to specific comment
          setComments(prev => prev.map(comment => {
            if (comment.id === parentId) {
              return {
                ...comment,
                replies: [...(comment.replies || []), data.comment],
                repliesCount: (comment.repliesCount || 0) + 1
              };
            }
            return comment;
          }));
          setReplyContent('');
          setReplyingTo(null);
        } else {
          // Add top-level comment
          setComments(prev => [data.comment, ...prev]);
          setNewComment('');
        }
        
        // Update post comment count locally
        setPost(prev => prev ? { ...prev, comments: prev.comments + 1 } : null);
        success(parentId ? 'Reply posted! 💬' : 'Comment posted! 💬');
      } else {
        error('Failed to post comment');
      }
    } catch (err) {
      console.error('Error posting comment:', err);
      error('Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    try {
      const response = await fetch(`/api/comments/${commentId}/like`, {
        method: 'POST',
      });
      if (response.ok) {
        const data = await response.json();
        
        const updateComments = (commentsList: any[]): any[] => {
          return commentsList.map(c => {
            if (c.id === commentId) {
              return { ...c, isLiked: data.isLiked, likes: data.likes };
            }
            if (c.replies && c.replies.length > 0) {
              return { ...c, replies: updateComments(c.replies) };
            }
            return c;
          });
        };
        
        setComments(prev => updateComments(prev));
      }
    } catch (err) {
      console.error('Error liking comment:', err);
    }
  };

  const CommentItem = ({ comment, isReply = false }: { comment: any, isReply?: boolean }) => (
    <div className={`flex gap-3 ${isReply ? 'mt-3 ml-8' : 'mt-4'}`}>
      <div className="relative w-8 h-8 flex-shrink-0">
        {comment.user.avatar ? (
          <Image
            src={comment.user.avatar}
            alt={comment.user.name}
            fill
            className="rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
            <span className="text-gray-500 text-xs">
              {comment.user.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>
      <div className="flex-1">
        <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm inline-block max-w-[90%]">
          <p className="text-xs font-semibold text-gray-900 mb-0.5">
            {comment.user.name}
          </p>
          <p className="text-sm text-gray-700">{comment.content}</p>
        </div>
        <div className="flex items-center gap-4 mt-1 ml-1">
          <p className="text-xs text-gray-500">
            {formatDate(comment.createdAt)}
          </p>
          <button 
            onClick={() => handleLikeComment(comment.id)}
            className={`text-xs font-semibold flex items-center gap-1 ${comment.isLiked ? 'text-red-600' : 'text-gray-500 hover:text-red-600'}`}
          >
            {comment.isLiked ? 'Liked' : 'Like'}
            {comment.likes > 0 && <span>({comment.likes})</span>}
          </button>
          {!isReply && (
            <button 
              onClick={() => {
                setReplyingTo(replyingTo === comment.id ? null : comment.id);
                setReplyContent('');
              }}
              className="text-xs font-semibold text-gray-500 hover:text-gray-800"
            >
              Reply
            </button>
          )}
        </div>

        {/* Reply Input */}
        {replyingTo === comment.id && (
          <div className="mt-3 flex gap-2">
             <div className="relative w-6 h-6 flex-shrink-0">
               {session?.user?.image ? (
                 <Image
                   src={session.user.image}
                   alt="You"
                   fill
                   className="rounded-full object-cover"
                 />
               ) : (
                 <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                   <span className="text-gray-500 text-[10px]">You</span>
                 </div>
               )}
             </div>
             <div className="flex-1 relative">
               <input
                 type="text"
                 value={replyContent}
                 onChange={(e) => setReplyContent(e.target.value)}
                 onKeyDown={(e) => {
                   if (e.key === 'Enter' && !e.shiftKey) {
                     e.preventDefault();
                     handleSubmitComment(comment.id);
                   }
                 }}
                 placeholder={`Reply to ${comment.user.name}...`}
                 className="w-full bg-white border border-gray-200 rounded-full px-3 py-1.5 pr-9 text-xs focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                 autoFocus
               />
               <button
                 onClick={() => handleSubmitComment(comment.id)}
                 disabled={!replyContent.trim() || submittingComment}
                 className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
               >
                 <Send className="h-3 w-3" />
               </button>
             </div>
          </div>
        )}

        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-1">
            {comment.replies.map((reply: any) => (
              <CommentItem key={reply.id} comment={reply} isReply={true} />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}`);
      if (response.ok) {
        const data = await response.json();
        setPost(data.post);
        setEditContent(data.post.content);
      } else {
        const errorText = await response.text();
        console.error('Failed to load post:', response.status, errorText);
        
        // If 404, check if it's a military hub post (handling legacy notifications)
        if (response.status === 404) {
          try {
            const mhResponse = await fetch(`/api/military-hub/posts/${postId}`);
            if (mhResponse.ok) {
               // It's a military hub post! Redirect there.
               router.replace(`/military-hub/posts/${postId}`);
               return;
            }
          } catch (e) {
            // Ignore error
          }
        }
        
        error(`Failed to load post (${response.status})`);
      }
    } catch (err) {
      console.error('Error fetching post:', err);
      error('Failed to load post (Network/Error)');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setShowMenu(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(post?.content || '');
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim()) {
      error('Post content cannot be empty');
      return;
    }

    setIsUpdating(true);
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: editContent }),
      });

      if (response.ok) {
        const data = await response.json();
        setPost(prev => prev ? { ...prev, content: editContent, updatedAt: new Date().toISOString() } : null);
        setIsEditing(false);
        success('Post updated successfully! ✏️');
      } else {
        error('Failed to update post');
      }
    } catch (err) {
      console.error('Error updating post:', err);
      error('Failed to update post');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        success('Post deleted successfully! 🗑️');
        router.push('/feed');
      } else {
        error('Failed to delete post');
      }
    } catch (err) {
      console.error('Error deleting post:', err);
      error('Failed to delete post');
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOwner = session?.user?.id === post?.user.id;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Post not found</p>
          <Link href="/feed" className="text-red-600 hover:text-red-700">
            ← Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back
          </button>
          <h1 className="text-lg font-semibold">View Post</h1>
          <div className="w-16"></div> {/* Spacer for centering */}
        </div>
      </div>

      {/* Post Content */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm border">
          {/* Post Header */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative w-10 h-10">
                {post.user.avatar ? (
                  <Image
                    src={post.user.avatar}
                    alt={post.user.name}
                    fill
                    className="rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">
                      {post.user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{post.user.name}</h3>
                {(post.user.rank || post.user.branch) && (
                  <p className="text-sm text-gray-600">
                    {post.user.rank} {post.user.branch && `• ${post.user.branch}`}
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  {formatDate(post.createdAt)}
                  {post.updatedAt !== post.createdAt && ' (edited)'}
                </p>
              </div>
            </div>
            
            {/* Menu for post owner */}
            {isOwner && (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <MoreHorizontal className="h-5 w-5 text-gray-600" />
                </button>
                
                {showMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border z-10">
                    <button
                      onClick={handleEdit}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    >
                      <Edit3 className="h-4 w-4 mr-2" />
                      Edit Post
                    </button>
                    <button
                      onClick={() => {
                        setShowDeleteConfirm(true);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Post
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Post Content */}
          <div className="px-4 pb-4">
            {isEditing ? (
              <div className="space-y-4">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows={4}
                  placeholder="What's on your mind?"
                />
                <div className="flex space-x-2">
                  <button
                    onClick={handleSaveEdit}
                    disabled={isUpdating || !editContent.trim()}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUpdating ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-900 whitespace-pre-wrap">{post.content}</p>
            )}
            
            {post.imageUrl && (
              <div className="mt-4 relative w-full h-64">
                <Image
                  src={post.imageUrl}
                  alt="Post image"
                  fill
                  className="rounded-lg object-cover"
                />
              </div>
            )}
          </div>

          {/* Post Stats */}
          <div className="px-4 py-3 border-t border-gray-100">
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Heart className="h-4 w-4" />
                <span>{post.likes} likes</span>
              </div>
              <div className="flex items-center space-x-1">
                <MessageCircle className="h-4 w-4" />
                <span>{post.comments} comments</span>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className="border-t border-gray-100 bg-gray-50/50 p-4" id="comments">
             {/* Comment Input */}
             <div className="flex gap-3 mb-6">
               <div className="relative w-8 h-8 flex-shrink-0">
                 {session?.user?.image ? (
                   <Image
                     src={session.user.image}
                     alt="You"
                     fill
                     className="rounded-full object-cover"
                   />
                 ) : (
                   <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                     <span className="text-gray-500 text-xs">You</span>
                   </div>
                 )}
               </div>
               <div className="flex-1 relative">
                 <input
                   type="text"
                   value={newComment}
                   onChange={(e) => setNewComment(e.target.value)}
                   onKeyDown={(e) => {
                     if (e.key === 'Enter' && !e.shiftKey) {
                       e.preventDefault();
                       handleSubmitComment();
                     }
                   }}
                   placeholder="Write a comment..."
                   className="w-full bg-white border border-gray-200 rounded-full px-4 py-2 pr-10 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                 />
                 <button
                   onClick={handleSubmitComment}
                   disabled={!newComment.trim() || submittingComment}
                   className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                 >
                   <Send className="h-4 w-4" />
                 </button>
               </div>
             </div>

             {/* Comments List */}
             <div className="space-y-4">
               {comments.map((comment) => (
                 <CommentItem key={comment.id} comment={comment} />
               ))}
               
               {comments.length === 0 && (
                 <div className="text-center py-8 text-gray-500 text-sm">
                   No comments yet. Be the first to share your thoughts!
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold mb-4">Delete Post</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this post? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close menu */}
      {showMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowMenu(false)}
        ></div>
      )}
    </div>
  );
}