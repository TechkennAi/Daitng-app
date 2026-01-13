"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useProStatus } from '@/hooks/useProStatus';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Users, 
  MessageSquare, 
  Lock, 
  ChevronRight, 
  Star, 
  Flag, 
  MapPin, 
  Activity,
  Globe,
  Award
} from 'lucide-react';
import { Button, Card, CardBody, Chip, Spinner } from '@heroui/react';

type User = {
  id: string;
  name: string | null;
  email: string;
  image?: string | null;
  // Optional fields if the API returns them
  rank?: string;
  branch?: string;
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
  user: User;
  comments: Comment[];
};

type GroupInfo = {
  id: string;
  name: string;
  description?: string | null;
  isPublic: boolean;
  postsCount: number;
  membersCount: number;
  isMember?: boolean;
};

export default function MilitaryHubIntroPage() {
  const { isPro, loading: proLoading } = useProStatus();
  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Notify and block when user is not Pro on this page
  useEffect(() => {
    if (!proLoading && !isPro) {
      toast.error('Military Hub is for Pro members only. Upgrade to access.');
    }
  }, [proLoading, isPro]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [infoRes, postsRes] = await Promise.all([
          fetch('/api/military-hub/global-feed/info'),
          fetch('/api/military-hub/global-feed?page=1&limit=3')
        ]);

        if (!infoRes.ok) {
          throw new Error('Failed to load group info');
        }
        const infoData = await infoRes.json();
        setGroup(infoData.group);

        if (postsRes.ok) {
          const postsData = await postsRes.json();
          setPosts(postsData.posts || []);
        } else {
          setPosts([]);
        }
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };
    if (isPro) {
      load();
    }
  }, [isPro]);

  // Restricted Access View
  if (!isPro && !proLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none" 
             style={{ 
               backgroundImage: 'radial-gradient(circle at 2px 2px, #374151 1px, transparent 0)', 
               backgroundSize: '24px 24px' 
             }} 
        />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 relative z-10"
        >
          <div className="bg-slate-900 p-6 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 z-0" />
            <div className="relative z-10">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/50">
                <Lock className="w-8 h-8 text-red-500" />
              </div>
              <h1 className="text-2xl font-bold text-white tracking-wide uppercase">Restricted Area</h1>
              <p className="text-slate-400 text-sm mt-1">Clearance Level: PRO Required</p>
            </div>
          </div>
          
          <div className="p-8">
            <div className="text-center mb-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-2">Access Denied</h2>
              <p className="text-slate-600">
                The Military Hub is an exclusive network for verified personnel. Upgrade your clearance to access global feeds, unit groups, and specialized resources.
              </p>
            </div>
            
            <div className="space-y-3 mb-8">
              <div className="flex items-center text-sm text-slate-700">
                <Shield className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
                <span>Secure Global Feed Access</span>
              </div>
              <div className="flex items-center text-sm text-slate-700">
                <Users className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
                <span>Unit & Branch Specific Groups</span>
              </div>
              <div className="flex items-center text-sm text-slate-700">
                <Star className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
                <span>Premium Member Badge</span>
              </div>
            </div>

            <Button
              as={Link}
              href="/subscription"
              className="w-full bg-gradient-to-r from-slate-800 to-slate-900 text-white font-medium shadow-lg hover:shadow-xl transition-all"
              size="lg"
            >
              Upgrade Clearance
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Loading State
  if (loading && !posts.length) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Spinner size="lg" color="success" label="Loading Intelligence..." />
      </div>
    );
  }

  // Main Authenticated View
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
           {/* Abstract Camo or Map Pattern Placeholder */}
           <svg className="w-full h-full" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
             <defs>
               <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                 <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5"/>
               </pattern>
             </defs>
             <rect width="100%" height="100%" fill="url(#grid)" />
           </svg>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-2 text-green-400 mb-2 font-mono text-sm tracking-wider uppercase">
                <Shield className="w-4 h-4" />
                <span>Official Military Network</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2">
                MILITARY HUB
              </h1>
              <p className="text-slate-400 text-lg max-w-2xl">
                The central command for connection, shared experiences, and support across all branches.
              </p>
            </div>
            
            {group && (
              <div className="flex gap-4">
                <div className="text-center px-6 py-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/10">
                  <div className="text-2xl font-bold text-white">{group.membersCount}</div>
                  <div className="text-xs text-slate-400 uppercase tracking-wider">Active Personnel</div>
                </div>
                <div className="text-center px-6 py-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/10">
                  <div className="text-2xl font-bold text-white">{group.postsCount}</div>
                  <div className="text-xs text-slate-400 uppercase tracking-wider">Intel Reports</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 flex items-center gap-3"
          >
            <Activity className="w-5 h-5" />
            {error}
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Feed Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Welcome / Global Feed Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Globe className="w-5 h-5 text-indigo-600" />
                      Global Feed
                    </h2>
                    <p className="text-slate-600 mt-1">
                      {group?.description || 'Global posts visible to everyone in the Military Hub'}
                    </p>
                  </div>
                  {group && (
                    group.isMember ? (
                      <Chip color="success" variant="flat" size="sm" startContent={<Shield className="w-3 h-3" />}>Joined</Chip>
                    ) : (
                      <Button
                        size="sm"
                        color="primary"
                        disabled={!isPro}
                        onClick={async () => {
                          if (!group) return;
                          try {
                            const res = await fetch(`/api/military-hub/groups/${group.id}/members`, { method: 'POST' });
                            if (res.ok) {
                              const infoRes = await fetch('/api/military-hub/global-feed/info');
                              if (infoRes.ok) {
                                const info = await infoRes.json();
                                setGroup(info.group);
                              } else {
                                setGroup({ ...group, isMember: true, membersCount: (group.membersCount || 0) + 1 });
                              }
                              toast.success('Welcome to the unit!');
                            }
                          } catch (e) {
                            console.error('Join failed', e);
                            toast.error('Failed to join');
                          }
                        }}
                      >
                        Join Unit
                      </Button>
                    )
                  )}
                </div>
                
                <div className="bg-slate-50 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-medium text-slate-900">Live Activity</div>
                      <div className="text-sm text-slate-500">See what's happening now</div>
                    </div>
                  </div>
                  {group && (
                    <Button
                      as={Link}
                      href={`/military-hub/global-feed`}
                      color="primary"
                      endContent={<ChevronRight className="w-4 h-4" />}
                      className="font-medium"
                    >
                      Enter Feed
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Recent Posts Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-green-600" />
                  Recent Intel
                </h3>
              </div>

              {posts.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageSquare className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-900">No intel reports yet</h3>
                  <p className="text-slate-500 mt-1">Be the first to share an update in the Global Feed.</p>
                  {group && (
                    <Button 
                      as={Link}
                      href="/military-hub/global-feed"
                      className="mt-4"
                      color="primary"
                      variant="flat"
                    >
                      Post Update
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {posts.map((post, idx) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <CardBody className="p-5">
                          <div className="flex items-start gap-4">
                            <Link href={`/public-profile/${post.user.id}`} className="flex-shrink-0">
                              <div className="h-12 w-12 rounded-full ring-2 ring-offset-2 ring-slate-100 overflow-hidden relative">
                                {post.user.image ? (
                                  <Image 
                                    src={post.user.image} 
                                    alt={post.user.name || 'User'} 
                                    fill 
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold">
                                    {(post.user.name?.charAt(0) || post.user.email.charAt(0)).toUpperCase()}
                                  </div>
                                )}
                              </div>
                            </Link>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <div>
                                  <Link href={`/public-profile/${post.user.id}`} className="font-bold text-slate-900 hover:text-indigo-600 transition-colors">
                                    {post.user.name || post.user.email}
                                  </Link>
                                  <div className="text-xs text-slate-500 flex items-center gap-2">
                                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                    <span>•</span>
                                    <span>{new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                </div>
                              </div>
                              
                              <p className="text-slate-700 whitespace-pre-wrap break-words text-sm leading-relaxed mb-3">
                                {post.content}
                              </p>
                              
                              {post.imageUrl && (
                                <div className="mb-3 rounded-lg overflow-hidden border border-slate-100 bg-slate-50">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={post.imageUrl} alt="Attachment" className="max-h-96 w-full object-contain" />
                                </div>
                              )}
                              
                              <div className="flex items-center gap-6 pt-3 border-t border-slate-100">
                                <div className="flex items-center gap-2 text-slate-500 text-sm">
                                  <Star className="w-4 h-4" />
                                  <span>{post.likesCount}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-500 text-sm">
                                  <MessageSquare className="w-4 h-4" />
                                  <span>{post.comments.length}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardBody>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions Card */}
            <Card className="border border-slate-200 shadow-sm">
              <CardBody className="p-0">
                <div className="bg-slate-900 p-4">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <Flag className="w-4 h-4 text-green-400" />
                    Quick Actions
                  </h3>
                </div>
                <div className="p-2">
                  <Button 
                    as={Link}
                    href="/military-hub/global-feed"
                    variant="light" 
                    className="w-full justify-start text-slate-700 font-medium"
                    startContent={<Globe className="w-4 h-4 text-indigo-500" />}
                  >
                    View Global Feed
                  </Button>
                  <Button 
                    as={Link}
                    href="/members"
                    variant="light" 
                    className="w-full justify-start text-slate-700 font-medium"
                    startContent={<Users className="w-4 h-4 text-green-500" />}
                  >
                    Find Personnel
                  </Button>
                  <Button 
                    as={Link}
                    href="/safety"
                    variant="light" 
                    className="w-full justify-start text-slate-700 font-medium"
                    startContent={<Shield className="w-4 h-4 text-red-500" />}
                  >
                    Safety Protocols
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Featured or Info Card */}
            <Card className="border border-yellow-200 bg-yellow-50 shadow-sm">
              <CardBody className="p-5">
                <div className="flex items-start gap-3">
                  <Award className="w-8 h-8 text-yellow-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-yellow-800">Community Guidelines</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      Respect rank and file. Operational security (OPSEC) applies. Keep discussions professional and supportive.
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
