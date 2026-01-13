'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardBody, Button, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Textarea, useDisclosure } from '@heroui/react';
import { Edit3, Trash2, Heart, MessageCircle, MoreHorizontal } from 'lucide-react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';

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

export default function MyPostsPage() {
  const { data: session, status } = useSession();
  const { success, error } = useToast();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editContent, setEditContent] = useState('');
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const fetchMyPosts = useCallback(async () => {
    try {
      if (status !== 'authenticated') return;
      setLoading(true);
      const response = await fetch('/api/posts/my-posts');
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      } else {
        error('Failed to fetch your posts');
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
      error('Failed to fetch your posts');
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    if (session?.user?.id) {
      fetchMyPosts();
    }
  }, [session?.user?.id, fetchMyPosts]);

  const handleEditPost = (post: Post) => {
    setEditingPost(post);
    setEditContent(post.content);
    onEditOpen();
  };

  const handleDeletePost = (postId: string) => {
    setDeletingPostId(postId);
    onDeleteOpen();
  };

  const confirmEdit = async () => {
    if (!editingPost || !editContent.trim()) return;

    try {
      const response = await fetch(`/api/posts/${editingPost.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: editContent }),
      });

      if (response.ok) {
        const data = await response.json();
        setPosts(prev => prev.map(post => 
          post.id === editingPost.id 
            ? { ...post, content: editContent, updatedAt: data.post.updatedAt }
            : post
        ));
        success('Post updated successfully!');
        onEditClose();
        setEditingPost(null);
        setEditContent('');
      } else {
        error('Failed to update post');
      }
    } catch (err) {
      console.error('Error updating post:', err);
      error('Failed to update post');
    }
  };

  const confirmDelete = async () => {
    if (!deletingPostId) return;

    try {
      const response = await fetch(`/api/posts/${deletingPostId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setPosts(prev => prev.filter(post => post.id !== deletingPostId));
        success('Post deleted successfully!');
        onDeleteClose();
        setDeletingPostId(null);
      } else {
        error('Failed to delete post');
      }
    } catch (err) {
      console.error('Error deleting post:', err);
      error('Failed to delete post');
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your posts...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
            My Posts
          </h1>
          <p className="text-gray-600">Manage and view all your posts</p>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No posts yet</h3>
            <p className="text-gray-500 mb-6">Start sharing your thoughts with the community!</p>
            <Button
              as="a"
              href="/feed"
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white font-medium px-6 py-2 rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300"
            >
              Create Your First Post
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <Card key={post.id} className="bg-white shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardBody className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-white font-bold">
                        {post.user.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{post.user.name}</h3>
                        <p className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                          {post.updatedAt !== post.createdAt && (
                            <span className="ml-2 text-xs text-blue-500">(edited)</span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        isIconOnly
                        variant="light"
                        size="sm"
                        onClick={() => handleEditPost(post)}
                        className="text-blue-500 hover:text-blue-600"
                      >
                        <Edit3 size={16} />
                      </Button>
                      <Button
                        isIconOnly
                        variant="light"
                        size="sm"
                        onClick={() => handleDeletePost(post.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
                  </div>

                  {post.imageUrl && (
                    <div className="mb-4 rounded-lg overflow-hidden">
                      <Image
                        src={post.imageUrl}
                        alt="Post image"
                        width={600}
                        height={400}
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-6 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Heart size={18} className={post.isLiked ? 'text-red-500 fill-current' : ''} />
                      <span className="text-sm">{post.likes} likes</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MessageCircle size={18} />
                      <span className="text-sm">{post.comments} comments</span>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Edit Post Modal */}
      <Modal isOpen={isEditOpen} onClose={onEditClose} size="2xl">
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            <h2 className="text-xl font-bold">Edit Post</h2>
          </ModalHeader>
          <ModalBody>
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              placeholder="What's on your mind?"
              minRows={4}
              maxRows={8}
              className="w-full"
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={onEditClose}>
              Cancel
            </Button>
            <Button
              color="primary"
              onPress={confirmEdit}
              disabled={!editContent.trim()}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white"
            >
              Update Post
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose}>
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            <h2 className="text-xl font-bold text-red-600">Delete Post</h2>
          </ModalHeader>
          <ModalBody>
            <p className="text-gray-600">
              Are you sure you want to delete this post? This action cannot be undone.
            </p>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={onDeleteClose}>
              Cancel
            </Button>
            <Button
              color="danger"
              onPress={confirmDelete}
              className="bg-red-500 text-white"
            >
              Delete Post
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}