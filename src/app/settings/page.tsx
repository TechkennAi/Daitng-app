"use client";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader, Button, Switch, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure, Textarea, Input, Select, SelectItem } from "@heroui/react";
import { HiSun, HiMoon, HiChatBubbleLeftEllipsis, HiUser, HiBell, HiShieldCheck } from "react-icons/hi2";
import Link from "next/link";

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const [darkMode, setDarkMode] = useState(false);
  const { isOpen: isCustomerCareOpen, onOpen: onCustomerCareOpen, onOpenChange: onCustomerCareOpenChange } = useDisclosure();
  const [complaintData, setComplaintData] = useState({
    subject: '',
    category: '',
    description: '',
    priority: 'medium'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Check for saved dark mode preference
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleComplaintSubmit = async () => {
    if (!complaintData.subject || !complaintData.description) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/customer-care/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...complaintData,
          userEmail: session?.user?.email,
          userName: session?.user?.name
        }),
      });

      if (response.ok) {
        alert('Your complaint has been submitted successfully. We will get back to you soon.');
        setComplaintData({ subject: '', category: '', description: '', priority: 'medium' });
        onCustomerCareOpenChange();
      } else {
        throw new Error('Failed to submit complaint');
      }
    } catch (error) {
      console.error('Error submitting complaint:', error);
      alert('Failed to submit complaint. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    redirect("/login");
  }

  const complaintCategories = [
    { key: 'technical', label: 'Technical Issue' },
    { key: 'account', label: 'Account Problem' },
    { key: 'billing', label: 'Billing Issue' },
    { key: 'harassment', label: 'Harassment/Abuse' },
    { key: 'privacy', label: 'Privacy Concern' },
    { key: 'feature', label: 'Feature Request' },
    { key: 'other', label: 'Other' }
  ];

  const priorityLevels = [
    { key: 'low', label: 'Low' },
    { key: 'medium', label: 'Medium' },
    { key: 'high', label: 'High' },
    { key: 'urgent', label: 'Urgent' }
  ];

  return (
    <div className="container mx-auto px-4 py-8 dark:bg-gray-900 min-h-screen overflow-x-hidden">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Settings</h1>
        
        <div className="grid gap-6">
          {/* Account Information */}
          <Card className="dark:bg-gray-800">
            <CardHeader className="flex gap-3">
              <HiUser className="w-6 h-6 text-green-700" />
              <div className="flex flex-col">
                <p className="text-lg font-semibold dark:text-white">Account Information</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Your basic account details</p>
              </div>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{session?.user?.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Name</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{session?.user?.name || 'Not set'}</p>
                </div>
                <Button as={Link} href="/my-profile" color="primary" variant="flat" size="sm">
                  Edit Profile
                </Button>
              </div>
            </CardBody>
          </Card>

          {/* Appearance Settings */}
          <Card className="dark:bg-gray-800">
            <CardHeader className="flex gap-3">
              {darkMode ? <HiMoon className="w-6 h-6 text-blue-600" /> : <HiSun className="w-6 h-6 text-yellow-600" />}
              <div className="flex flex-col">
                <p className="text-lg font-semibold dark:text-white">Appearance</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Customize your app appearance</p>
              </div>
            </CardHeader>
            <CardBody>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium dark:text-white">Dark Mode</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark themes</p>
                </div>
                <Switch
                  isSelected={darkMode}
                  onValueChange={toggleDarkMode}
                  color="success"
                  startContent={<HiSun />}
                  endContent={<HiMoon />}
                />
              </div>
            </CardBody>
          </Card>

          {/* Customer Care */}
          <Card className="dark:bg-gray-800">
            <CardHeader className="flex gap-3">
              <HiChatBubbleLeftEllipsis className="w-6 h-6 text-purple-600" />
              <div className="flex flex-col">
                <p className="text-lg font-semibold dark:text-white">Customer Care</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Get help and submit complaints</p>
              </div>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Need help or have a complaint? Our customer care team is here to assist you.
                </p>
                <Button
                  color="primary"
                  variant="flat"
                  onPress={onCustomerCareOpen}
                  startContent={<HiChatBubbleLeftEllipsis className="w-4 h-4" />}
                >
                  Submit a Complaint
                </Button>
              </div>
            </CardBody>
          </Card>

          {/* Privacy & Security */}
          <Card className="dark:bg-gray-800">
            <CardHeader className="flex gap-3">
              <HiShieldCheck className="w-6 h-6 text-red-600" />
              <div className="flex flex-col">
                <p className="text-lg font-semibold dark:text-white">Privacy & Security</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Manage your privacy settings</p>
              </div>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Privacy controls and security settings coming soon...
                </p>
              </div>
            </CardBody>
          </Card>

          {/* Notifications */}
          <Card className="dark:bg-gray-800">
            <CardHeader className="flex gap-3">
              <HiBell className="w-6 h-6 text-orange-600" />
              <div className="flex flex-col">
                <p className="text-lg font-semibold dark:text-white">Notifications</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Manage your notification preferences</p>
              </div>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Notification settings coming soon...
                </p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Customer Care Modal */}
      <Modal 
        isOpen={isCustomerCareOpen} 
        onOpenChange={onCustomerCareOpenChange}
        size="2xl"
        scrollBehavior="inside"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <h3 className="text-xl font-bold">Submit a Complaint</h3>
                <p className="text-sm text-gray-500">We take all feedback seriously and will respond within 24-48 hours</p>
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <Input
                    label="Subject"
                    placeholder="Brief description of your issue"
                    value={complaintData.subject}
                    onChange={(e) => setComplaintData({...complaintData, subject: e.target.value})}
                    isRequired
                  />
                  
                  <Select
                    label="Category"
                    placeholder="Select a category"
                    selectedKeys={complaintData.category ? [complaintData.category] : []}
                    onSelectionChange={(keys) => {
                      const selectedKey = Array.from(keys)[0] as string;
                      setComplaintData({...complaintData, category: selectedKey});
                    }}
                  >
                    {complaintCategories.map((category) => (
                      <SelectItem key={category.key} value={category.key}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </Select>

                  <Select
                    label="Priority"
                    placeholder="Select priority level"
                    selectedKeys={[complaintData.priority]}
                    onSelectionChange={(keys) => {
                      const selectedKey = Array.from(keys)[0] as string;
                      setComplaintData({...complaintData, priority: selectedKey});
                    }}
                  >
                    {priorityLevels.map((priority) => (
                      <SelectItem key={priority.key} value={priority.key}>
                        {priority.label}
                      </SelectItem>
                    ))}
                  </Select>
                  
                  <Textarea
                    label="Description"
                    placeholder="Please provide detailed information about your issue or complaint"
                    value={complaintData.description}
                    onChange={(e) => setComplaintData({...complaintData, description: e.target.value})}
                    minRows={4}
                    isRequired
                  />
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button 
                  color="primary" 
                  onPress={handleComplaintSubmit}
                  isLoading={isSubmitting}
                >
                  Submit Complaint
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}