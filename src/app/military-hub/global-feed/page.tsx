"use client";

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useProStatus } from '@/hooks/useProStatus';

type User = {
  id: string;
  name: string | null;
  email: string;
  image?: string | null;
};

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  user: User;
};

type Post = {
  id: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  likesCount: number;
  liked?: boolean;
  owned?: boolean;
  user: User;
  comments: Comment[];
};

export default function GlobalFeedPage() {
  const searchParams = useSearchParams();
  const { isPro, loading: subLoading } = useProStatus();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostImageUrl, setNewPostImageUrl] = useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState<string>('');
  const [editImageUrl, setEditImageUrl] = useState<string | null>(null);
  const [isEditUploading, setIsEditUploading] = useState(false);

  const limit = 10;

  const loadPosts = async (newPage = 1) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/military-hub/global-feed?page=${newPage}&limit=${limit}`);
      if (!res.ok) throw new Error("Failed to fetch global feed");
      const data = await res.json();
      setPosts(data.posts || []);
      setHasNext(data.pagination?.hasNext || false);
      setPage(data.pagination?.page || newPage);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts(1);
  }, []);

  const scrollHighlight = (id: string) => {
    const el = document.getElementById(`post-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.add('ring-2', 'ring-indigo-400');
      setTimeout(() => {
        el.classList.remove('ring-2', 'ring-indigo-400');
      }, 2000);
    }
  };

  // If a postId is present in the query, try to scroll to and highlight it.
  // If it's not on the current page, fetch it and prepend temporarily.
  useEffect(() => {
    const targetId = searchParams?.get('postId');
    if (!targetId) return;

    // If already loaded, scroll to it
    if (posts.some(p => p.id === targetId)) {
      scrollHighlight(targetId);
      return;
    }

    // Otherwise try fetching the single post and add it to the list
    (async () => {
      try {
        const res = await fetch(`/api/military-hub/posts/${targetId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.post) {
            setPosts(prev => [data.post, ...prev]);
            // Allow DOM to update, then scroll
            setTimeout(() => scrollHighlight(targetId), 50);
          }
        }
      } catch (e) {
        console.warn('Failed to fetch target post', e);
      }
    })();
  }, [searchParams, posts]);

  const handleSelectImage = async (file: File) => {
    if (!file) return;
    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/military-hub/uploads', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setNewPostImageUrl(data.url);
      }
    } catch (e) {
      console.error('Error uploading image:', e);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectEditImage = async (file: File) => {
    if (!file) return;
    try {
      setIsEditUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/military-hub/uploads', { method: 'POST', body: formData });
      if (res.ok) {
        const data = await res.json();
        setEditImageUrl(data.url);
      }
    } catch (e) {
      console.error('Error uploading image:', e);
    } finally {
      setIsEditUploading(false);
    }
  };

  const startEditing = (post: Post) => {
    setEditingPostId(post.id);
    setEditContent(post.content);
    setEditImageUrl(post.imageUrl ?? null);
  };

  const cancelEditing = () => {
    setEditingPostId(null);
    setEditContent('');
    setEditImageUrl(null);
  };

  const saveEdit = async () => {
    if (!editingPostId) return;
    const content = editContent.trim();
    if (!content) return;
    try {
      const res = await fetch(`/api/military-hub/posts/${editingPostId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, imageUrl: editImageUrl ?? null })
      });
      if (res.ok) {
        cancelEditing();
        await loadPosts(page);
      }
    } catch (e) {
      console.error('Error saving edit:', e);
    }
  };

  const deletePost = async (postId: string) => {
    try {
      const res = await fetch(`/api/military-hub/posts/${postId}`, { method: 'DELETE' });
      if (res.ok) {
        await loadPosts(page);
      }
    } catch (e) {
      console.error('Error deleting post:', e);
    }
  };

  const handleCreatePost = async () => {
    if (!isPro) return;
    const content = newPostContent.trim();
    if (!content) return;
    try {
      const res = await fetch('/api/military-hub/global-feed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, imageUrl: newPostImageUrl })
      });
      if (res.ok) {
        setNewPostContent("");
        setNewPostImageUrl(undefined);
        await loadPosts(page);
      }
    } catch (e) {
      console.error('Error creating post:', e);
    }
  };

  const handleLikePost = async (postId: string) => {
    if (!isPro) return;
    try {
      const res = await fetch(`/api/military-hub/posts/${postId}/likes`, { method: 'POST' });
      if (res.ok) {
        await loadPosts(page);
      }
    } catch (e) {
      console.error('Error toggling like:', e);
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      const res = await fetch(`/api/military-hub/posts/${postId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(prev => ({ ...prev, [postId]: data.comments || [] }));
      }
    } catch (e) {
      console.error('Error fetching comments:', e);
    }
  };

  const submitComment = async (postId: string) => {
    if (!isPro) return;
    const content = (commentDrafts[postId] || "").trim();
    if (!content) return;
    try {
      const res = await fetch(`/api/military-hub/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      if (res.ok) {
        setCommentDrafts(prev => ({ ...prev, [postId]: '' }));
        await fetchComments(postId);
      }
    } catch (e) {
      console.error('Error submitting comment:', e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Global Feed</h1>
          <p className="text-gray-600 mt-2">Posts visible to everyone in the Military Hub.</p>
        </header>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4 text-red-700">{error}</div>
        )}

        <section className="mb-8 rounded-lg border bg-white p-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Share an update</h2>
          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full rounded-md border p-3 text-gray-900"
            disabled={!isPro}
          />
          <div className="mt-3 flex items-center gap-3">
            <label className={`inline-flex items-center gap-2 rounded-md px-3 py-2 ${isPro ? 'bg-gray-100 text-gray-700 cursor-pointer hover:bg-gray-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
              <span>📎 Upload image</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!isPro) return;
                  if (file) handleSelectImage(file);
                }}
              />
            </label>
            {isUploading && (
              <span className="text-sm text-gray-500">Uploading...</span>
            )}
          </div>
          {newPostImageUrl && (
            <div className="mt-3">
              <div className="overflow-hidden rounded-lg border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={newPostImageUrl} alt="Selected image" className="w-full h-auto" />
              </div>
              <div className="mt-2 flex justify-end">
                <button
                  className="text-sm text-red-600 hover:underline"
                  onClick={() => setNewPostImageUrl(undefined)}
                >
                  Remove image
                </button>
              </div>
            </div>
          )}
          <div className="mt-3 flex justify-end">
            <button
              onClick={handleCreatePost}
              disabled={!isPro}
              className={`inline-flex items-center rounded-md px-4 py-2 ${isPro ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}
            >
              Post
            </button>
          </div>
        </section>

        {loading ? (
          <div className="space-y-4">
            {[0,1,2].map(i => (
              <div key={i} className="animate-pulse rounded-lg border bg-white p-4">
                <div className="h-4 w-40 bg-gray-200 rounded" />
                <div className="mt-2 h-3 w-72 bg-gray-200 rounded" />
                <div className="mt-3 h-40 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-lg border bg-white p-6 text-center text-gray-600">No posts yet.</div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <article id={`post-${post.id}`} key={post.id} className="rounded-lg border bg-white p-6">
                <div className="flex items-center gap-3">
                  <Link href={`/public-profile/${post.user.id}`} className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden shrink-0">
                    {post.user.image ? (
                      <Image src={post.user.image} alt={post.user.name || post.user.email} width={40} height={40} />
                    ) : (
                      <span className="text-indigo-600 font-medium">
                        {(post.user.name?.charAt(0) || post.user.email.charAt(0)).toUpperCase()}
                      </span>
                    )}
                  </Link>
                  <div>
                    <Link href={`/public-profile/${post.user.id}`} className="text-sm font-medium text-gray-900 hover:underline">
                      {post.user.name || post.user.email}
                    </Link>
                    <div className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleString()}</div>
                  </div>
                </div>

                {editingPostId === post.id ? (
                  <div className="mt-4 space-y-3">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full rounded-md border p-3 text-gray-900"
                    />
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 rounded-md bg-gray-100 px-3 py-2 text-gray-700 cursor-pointer hover:bg-gray-200">
                        <span>📎 Change image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleSelectEditImage(file);
                          }}
                        />
                      </label>
                      {isEditUploading && (
                        <span className="text-sm text-gray-500">Uploading...</span>
                      )}
                    </div>
                    {editImageUrl && (
                      <div className="overflow-hidden rounded-lg border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={editImageUrl} alt="Edited image" className="w-full h-auto" />
                      </div>
                    )}
                    <div className="flex justify-end gap-2">
                      <button onClick={cancelEditing} className="rounded-md px-4 py-2 text-gray-700 bg-gray-100">Cancel</button>
                      <button onClick={saveEdit} className="rounded-md px-4 py-2 text-white bg-indigo-600 hover:bg-indigo-700">Save</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-4 text-gray-800 whitespace-pre-wrap break-words">{post.content}</p>
                    {post.imageUrl && (
                      <div className="mt-4 overflow-hidden rounded-lg border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={post.imageUrl} alt="Post image" className="w-full h-auto" />
                      </div>
                    )}
                  </>
                )}

                <div className="mt-4 flex items-center gap-6 text-sm text-gray-600">
                  <button
                    disabled={!isPro}
                    onClick={() => handleLikePost(post.id)}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-1 ${!isPro ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : post.liked ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                  >
                    <span>👍</span>
                    <span>{post.likesCount}</span>
                  </button>
                  <button
                    onClick={() => fetchComments(post.id)}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-1 ${isPro ? 'bg-gray-100 text-gray-700' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                  >
                    💬 {comments[post.id]?.length ?? post.comments.length}
                  </button>
                  {post.owned && (
                    <div className="ml-auto flex items-center gap-2">
                      <button
                        onClick={() => startEditing(post)}
                        className="inline-flex items-center gap-2 rounded-md bg-gray-100 px-3 py-1 text-gray-700 hover:bg-gray-200"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => deletePost(post.id)}
                        className="inline-flex items-center gap-2 rounded-md bg-red-50 px-3 py-1 text-red-700 hover:bg-red-100"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <div className="space-y-3">
                    {(comments[post.id] ?? post.comments).map((c) => (
                      <div key={c.id} className="flex items-start gap-3">
                        <Link href={`/public-profile/${c.user.id}`} className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                          {c.user.image ? (
                            <Image src={c.user.image} alt={c.user.name || c.user.email} width={32} height={32} />
                          ) : (
                            <span className="text-gray-600 text-sm font-medium">
                              {(c.user.name?.charAt(0) || c.user.email.charAt(0)).toUpperCase()}
                            </span>
                          )}
                        </Link>
                        <div>
                          <Link href={`/public-profile/${c.user.id}`} className="text-sm font-medium text-gray-900 hover:underline">
                            {c.user.name || c.user.email}
                          </Link>
                          <div className="text-sm text-gray-800 break-words">{c.content}</div>
                          <div className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      disabled={!isPro}
                      value={commentDrafts[post.id] || ''}
                      onChange={(e) => setCommentDrafts(prev => ({ ...prev, [post.id]: e.target.value }))}
                      placeholder="Write a comment"
                      className={`flex-1 rounded-md border p-2 ${isPro ? 'text-gray-900' : 'text-gray-400 bg-gray-50 cursor-not-allowed'}`}
                    />
                    <button
                      disabled={!isPro}
                      onClick={() => submitComment(post.id)}
                      className={`rounded-md px-3 py-2 text-sm ${isPro ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                    >
                      Comment
                    </button>
                  </div>
                </div>
              </article>
            ))}
            <div className="flex justify-between mt-4">
              <button
                disabled={page <= 1}
                onClick={() => loadPosts(page - 1)}
                className="rounded-md bg-gray-100 px-3 py-2 text-gray-700 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                disabled={!hasNext}
                onClick={() => loadPosts(page + 1)}
                className="rounded-md bg-gray-100 px-3 py-2 text-gray-700 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}