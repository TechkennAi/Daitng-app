'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Input,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Chip,
  User,
  Pagination,
  Spinner,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure
} from '@heroui/react';
import {
  MagnifyingGlassIcon,
  EllipsisVerticalIcon,
  PlusIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

interface AdminUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  dateOfBirth: string | null;
  militaryBranch: string | null;
  createdAt: string;
  updatedAt: string;
  emailVerified: string | null;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchValue, setSearchValue] = useState('');
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const router = useRouter();
  const rowsPerPage = 10;

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    fetchUsers();
  }, [router]);

  useEffect(() => {
    const filtered = users.filter(user =>
      user.name?.toLowerCase().includes(searchValue.toLowerCase()) ||
      user.email.toLowerCase().includes(searchValue.toLowerCase()) ||
      user.militaryBranch?.toLowerCase().includes(searchValue.toLowerCase())
    );
    setFilteredUsers(filtered);
    setPage(1);
  }, [searchValue, users]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
        setFilteredUsers(data.users);
      } else {
        toast.error('Failed to fetch users');
      }
    } catch (error) {
      toast.error('Error loading users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success('User deleted successfully');
        fetchUsers();
      } else {
        toast.error('Failed to delete user');
      }
    } catch (error) {
      toast.error('Error deleting user');
    }
  };

  const handleViewUser = (user: AdminUser) => {
    setSelectedUser(user);
    onOpen();
  };

  const pages = Math.ceil(filteredUsers.length / rowsPerPage);
  const items = filteredUsers.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const renderCell = (user: AdminUser, columnKey: React.Key) => {
    switch (columnKey) {
      case 'user':
        return (
          <User
            avatarProps={{
              radius: 'lg',
              src: user.image || undefined,
              name: user.name || user.email[0].toUpperCase()
            }}
            description={user.email}
            name={user.name || 'No name'}
          />
        );
      case 'branch':
        return (
          <Chip
            className="capitalize"
            color={user.militaryBranch ? 'primary' : 'default'}
            size="sm"
            variant="flat"
          >
            {user.militaryBranch || 'Not set'}
          </Chip>
        );
      case 'status':
        return (
          <Chip
            className="capitalize"
            color={user.emailVerified ? 'success' : 'warning'}
            size="sm"
            variant="flat"
          >
            {user.emailVerified ? 'Verified' : 'Unverified'}
          </Chip>
        );
      case 'created':
        return new Date(user.createdAt).toLocaleDateString();
      case 'actions':
        return (
          <div className="relative flex justify-end items-center gap-2">
            <Dropdown>
              <DropdownTrigger>
                <Button isIconOnly size="sm" variant="light">
                  <EllipsisVerticalIcon className="h-4 w-4" />
                </Button>
              </DropdownTrigger>
              <DropdownMenu>
                <DropdownItem onClick={() => handleViewUser(user)}>View</DropdownItem>
                <DropdownItem onClick={() => handleDeleteUser(user.id)} className="text-danger" color="danger">
                  Delete
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        );
      default:
        return null;
    }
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
          <div className="flex items-center py-4 gap-3">
            <Button
              isIconOnly
              variant="light"
              onClick={() => router.push('/admin/dashboard')}
              size="sm"
            >
              <ArrowLeftIcon className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Users Management</h1>
              <p className="text-sm sm:text-base text-gray-600">Manage all user accounts</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 sm:items-end mb-6">
          <Input
            isClearable
            className="w-full sm:max-w-[60%]"
            placeholder="Search by name, email, or branch..."
            startContent={<MagnifyingGlassIcon className="h-4 w-4" />}
            value={searchValue}
            onClear={() => setSearchValue('')}
            onValueChange={setSearchValue}
            size="sm"
          />
          <div className="flex gap-3 justify-end">
            <Button 
              color="primary" 
              endContent={<PlusIcon className="h-4 w-4" />}
              size="sm"
              className="min-w-fit"
            >
              <span className="hidden sm:inline">Add User</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <Table
              aria-label="Users table"
              className="min-w-full"
              bottomContent={
                pages > 0 ? (
                  <div className="flex w-full justify-center py-2">
                    <Pagination
                      isCompact
                      showControls
                      showShadow
                      color="primary"
                      page={page}
                      total={pages}
                      onChange={(page) => setPage(page)}
                      size="sm"
                    />
                  </div>
                ) : null
              }
            >
              <TableHeader>
                <TableColumn key="user" className="min-w-[200px]">USER</TableColumn>
                <TableColumn key="branch" className="hidden sm:table-cell min-w-[120px]">BRANCH</TableColumn>
                <TableColumn key="status" className="min-w-[100px]">STATUS</TableColumn>
                <TableColumn key="created" className="hidden md:table-cell min-w-[120px]">CREATED</TableColumn>
                <TableColumn key="actions" className="min-w-[80px] text-center">ACTIONS</TableColumn>
              </TableHeader>
              <TableBody items={items}>
                {(item) => (
                  <TableRow key={item.id}>
                    {(columnKey) => <TableCell className={columnKey === 'branch' ? 'hidden sm:table-cell' : columnKey === 'created' ? 'hidden md:table-cell' : columnKey === 'actions' ? 'text-center' : ''}>{renderCell(item, columnKey)}</TableCell>}
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="full" className="sm:size-2xl">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1 px-4 sm:px-6">
                <h3 className="text-lg sm:text-xl font-semibold">User Details</h3>
              </ModalHeader>
              <ModalBody className="px-4 sm:px-6">
                {selectedUser && (
                  <div className="space-y-4 sm:space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                      <User
                        avatarProps={{
                          radius: 'lg',
                          src: selectedUser.image || undefined,
                          size: 'lg'
                        }}
                        description={selectedUser.email}
                        name={selectedUser.name || 'No name'}
                        classNames={{
                          description: "text-xs sm:text-sm",
                          name: "text-sm sm:text-base"
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-500">Email</p>
                        <p className="text-sm sm:text-base text-gray-900 break-all">{selectedUser.email}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-500">Military Branch</p>
                        <p className="text-sm sm:text-base text-gray-900">{selectedUser.militaryBranch || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-500">Date of Birth</p>
                        <p className="text-sm sm:text-base text-gray-900">
                          {selectedUser.dateOfBirth ? new Date(selectedUser.dateOfBirth).toLocaleDateString() : 'Not set'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-500">Email Verified</p>
                        <p className="text-sm sm:text-base text-gray-900">{selectedUser.emailVerified ? 'Yes' : 'No'}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="text-xs sm:text-sm font-medium text-gray-500">Created At</p>
                        <p className="text-sm sm:text-base text-gray-900">{new Date(selectedUser.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="text-xs sm:text-sm font-medium text-gray-500">Last Updated</p>
                        <p className="text-sm sm:text-base text-gray-900">{new Date(selectedUser.updatedAt).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                )}
              </ModalBody>
              <ModalFooter className="px-4 sm:px-6">
                <Button color="danger" variant="light" onPress={onClose} size="sm">
                  Close
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}