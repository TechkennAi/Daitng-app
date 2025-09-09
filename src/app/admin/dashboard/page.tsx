'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardBody, CardHeader, Button, Spinner } from '@heroui/react';
import { 
  UsersIcon, 
  ExclamationTriangleIcon, 
  ChartBarIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

interface AdminStats {
  totalUsers: number;
  totalMembers: number;
  reportedAccounts: number;
  newUsersToday: number;
  activeUsers: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    fetchStats();
  }, [router]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        toast.error('Failed to fetch statistics');
      }
    } catch (error) {
      toast.error('Error loading dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/admin/login');
    toast.success('Logged out successfully');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 gap-3">
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm sm:text-base text-gray-600">African Uniform Singles</p>
            </div>
            <Button
              color="danger"
              variant="light"
              startContent={<ArrowRightOnRectangleIcon className="h-4 w-4" />}
              onClick={handleLogout}
              size="sm"
              className="self-end sm:self-auto"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardBody className="flex flex-row items-center justify-between p-4 sm:p-6">
              <div>
                <p className="text-blue-100 text-xs sm:text-sm">Total Users</p>
                <p className="text-lg sm:text-2xl font-bold">{stats?.totalUsers || 0}</p>
              </div>
              <UsersIcon className="h-6 w-6 sm:h-8 sm:w-8 text-blue-200" />
            </CardBody>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardBody className="flex flex-row items-center justify-between p-4 sm:p-6">
              <div>
                <p className="text-green-100 text-xs sm:text-sm">Active Members</p>
                <p className="text-lg sm:text-2xl font-bold">{stats?.totalMembers || 0}</p>
              </div>
              <ChartBarIcon className="h-6 w-6 sm:h-8 sm:w-8 text-green-200" />
            </CardBody>
          </Card>

          <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white">
            <CardBody className="flex flex-row items-center justify-between p-4 sm:p-6">
              <div>
                <p className="text-red-100 text-xs sm:text-sm">Reported Accounts</p>
                <p className="text-lg sm:text-2xl font-bold">{stats?.reportedAccounts || 0}</p>
              </div>
              <ExclamationTriangleIcon className="h-6 w-6 sm:h-8 sm:w-8 text-red-200" />
            </CardBody>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardBody className="flex flex-row items-center justify-between p-4 sm:p-6">
              <div>
                <p className="text-purple-100 text-xs sm:text-sm">New Today</p>
                <p className="text-lg sm:text-2xl font-bold">{stats?.newUsersToday || 0}</p>
              </div>
              <UsersIcon className="h-6 w-6 sm:h-8 sm:w-8 text-purple-200" />
            </CardBody>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" 
                onClick={() => router.push('/admin/users')}>
            <CardHeader className="pb-1 sm:pb-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <UsersIcon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                <h3 className="text-base sm:text-lg font-semibold">Manage Users</h3>
              </div>
            </CardHeader>
            <CardBody className="pt-0">
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">View, edit, and manage all user accounts</p>
              <Button color="primary" variant="light" className="w-full" size="sm">
                View Users
              </Button>
            </CardBody>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push('/admin/reports')}>
            <CardHeader className="pb-1 sm:pb-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <ExclamationTriangleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
                <h3 className="text-base sm:text-lg font-semibold">Reported Accounts</h3>
              </div>
            </CardHeader>
            <CardBody className="pt-0">
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">Review and manage reported user accounts</p>
              <Button color="danger" variant="light" className="w-full" size="sm">
                View Reports
              </Button>
            </CardBody>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push('/admin/settings')}>
            <CardHeader className="pb-1 sm:pb-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <Cog6ToothIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
                <h3 className="text-base sm:text-lg font-semibold">Settings</h3>
              </div>
            </CardHeader>
            <CardBody className="pt-0">
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">Configure application settings</p>
              <Button color="default" variant="light" className="w-full" size="sm">
                View Settings
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}