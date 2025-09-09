"use client";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useState, useEffect } from "react";
import { 
  Table, 
  TableHeader, 
  TableColumn, 
  TableBody, 
  TableRow, 
  TableCell,
  Card,
  CardBody,
  CardHeader,
  Button,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Textarea,
  Select,
  SelectItem,
  Spinner
} from "@heroui/react";
import { HiEye, HiChatBubbleLeftEllipsis, HiExclamationTriangle } from "react-icons/hi2";

interface Complaint {
  id: string;
  subject: string;
  category: string;
  description: string;
  priority: string;
  status: string;
  userEmail: string;
  userName: string;
  adminResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminComplaintsPage() {
  const { data: session, status } = useSession();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  useEffect(() => {
    if (status === "authenticated") {
      fetchComplaints();
    }
  }, [status]);

  const fetchComplaints = async () => {
    try {
      const response = await fetch('/api/customer-care/complaints');
      if (response.ok) {
        const data = await response.json();
        setComplaints(data);
      } else if (response.status === 403) {
        alert('Access denied. Admin privileges required.');
        redirect('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewComplaint = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setAdminResponse(complaint.adminResponse || '');
    setNewStatus(complaint.status);
    onOpen();
  };

  const handleUpdateComplaint = async () => {
    if (!selectedComplaint) return;

    setIsUpdating(true);
    try {
      const response = await fetch('/api/customer-care/complaints', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: selectedComplaint.id,
          status: newStatus,
          adminResponse: adminResponse.trim() || null,
        }),
      });

      if (response.ok) {
        await fetchComplaints(); // Refresh the list
        onOpenChange();
        alert('Complaint updated successfully');
      } else {
        throw new Error('Failed to update complaint');
      }
    } catch (error) {
      console.error('Error updating complaint:', error);
      alert('Failed to update complaint. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'primary';
      case 'low': return 'default';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'danger';
      case 'in_progress': return 'warning';
      case 'resolved': return 'success';
      case 'closed': return 'default';
      default: return 'default';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical': return '🔧';
      case 'account': return '👤';
      case 'billing': return '💳';
      case 'harassment': return '⚠️';
      case 'privacy': return '🔒';
      case 'feature': return '💡';
      default: return '📝';
    }
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    redirect("/login");
  }

  const statusOptions = [
    { key: 'open', label: 'Open' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'resolved', label: 'Resolved' },
    { key: 'closed', label: 'Closed' }
  ];

  return (
    <div className="container mx-auto px-4 py-8 dark:bg-gray-900 min-h-screen overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <Card className="dark:bg-gray-800">
          <CardHeader className="flex gap-3">
            <HiExclamationTriangle className="w-8 h-8 text-red-600" />
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold dark:text-white">Customer Complaints</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Manage and respond to customer complaints
              </p>
            </div>
          </CardHeader>
          <CardBody>
            {loading ? (
              <div className="flex justify-center py-8">
                <Spinner size="lg" />
              </div>
            ) : complaints.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">No complaints found</p>
              </div>
            ) : (
              <Table aria-label="Customer complaints table">
                <TableHeader>
                  <TableColumn>SUBJECT</TableColumn>
                  <TableColumn>CATEGORY</TableColumn>
                  <TableColumn>PRIORITY</TableColumn>
                  <TableColumn>STATUS</TableColumn>
                  <TableColumn>USER</TableColumn>
                  <TableColumn>CREATED</TableColumn>
                  <TableColumn>ACTIONS</TableColumn>
                </TableHeader>
                <TableBody>
                  {complaints.map((complaint) => (
                    <TableRow key={complaint.id}>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="font-medium truncate">{complaint.subject}</p>
                          <p className="text-sm text-gray-500 truncate">
                            {complaint.description.substring(0, 50)}...
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getCategoryIcon(complaint.category)}</span>
                          <span className="capitalize">{complaint.category}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          color={getPriorityColor(complaint.priority)}
                          size="sm"
                          variant="flat"
                        >
                          {complaint.priority.toUpperCase()}
                        </Chip>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          color={getStatusColor(complaint.status)}
                          size="sm"
                          variant="flat"
                        >
                          {complaint.status.replace('_', ' ').toUpperCase()}
                        </Chip>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{complaint.userName}</p>
                          <p className="text-sm text-gray-500">{complaint.userEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(complaint.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          color="primary"
                          variant="flat"
                          onPress={() => handleViewComplaint(complaint)}
                          startContent={<HiEye className="w-4 h-4" />}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Complaint Details Modal */}
      <Modal 
        isOpen={isOpen} 
        onOpenChange={onOpenChange}
        size="3xl"
        scrollBehavior="inside"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <h3 className="text-xl font-bold">Complaint Details</h3>
                {selectedComplaint && (
                  <div className="flex gap-2 mt-2">
                    <Chip 
                      color={getPriorityColor(selectedComplaint.priority)}
                      size="sm"
                      variant="flat"
                    >
                      {selectedComplaint.priority.toUpperCase()}
                    </Chip>
                    <Chip 
                      color={getStatusColor(selectedComplaint.status)}
                      size="sm"
                      variant="flat"
                    >
                      {selectedComplaint.status.replace('_', ' ').toUpperCase()}
                    </Chip>
                  </div>
                )}
              </ModalHeader>
              <ModalBody>
                {selectedComplaint && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Subject</h4>
                      <p className="text-gray-700 dark:text-gray-300">{selectedComplaint.subject}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Category</h4>
                      <div className="flex items-center gap-2">
                        <span>{getCategoryIcon(selectedComplaint.category)}</span>
                        <span className="capitalize">{selectedComplaint.category}</span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Description</h4>
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {selectedComplaint.description}
                      </p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">User Information</h4>
                      <p><strong>Name:</strong> {selectedComplaint.userName}</p>
                      <p><strong>Email:</strong> {selectedComplaint.userEmail}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Dates</h4>
                      <p><strong>Created:</strong> {new Date(selectedComplaint.createdAt).toLocaleString()}</p>
                      <p><strong>Updated:</strong> {new Date(selectedComplaint.updatedAt).toLocaleString()}</p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Update Status</h4>
                      <Select
                        label="Status"
                        selectedKeys={[newStatus]}
                        onSelectionChange={(keys) => {
                          const selectedKey = Array.from(keys)[0] as string;
                          setNewStatus(selectedKey);
                        }}
                      >
                        {statusOptions.map((status) => (
                          <SelectItem key={status.key} value={status.key}>
                            {status.label}
                          </SelectItem>
                        ))}
                      </Select>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Admin Response</h4>
                      <Textarea
                        placeholder="Add your response to the customer..."
                        value={adminResponse}
                        onChange={(e) => setAdminResponse(e.target.value)}
                        minRows={3}
                      />
                    </div>
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button 
                  color="primary" 
                  onPress={handleUpdateComplaint}
                  isLoading={isUpdating}
                  startContent={<HiChatBubbleLeftEllipsis className="w-4 h-4" />}
                >
                  Update Complaint
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}