'use client';

import { Button } from '@heroui/react';
import { useToast } from '@/contexts/ToastContext';

export default function TestNotificationsPage() {
  const { success, error, info, warning } = useToast();

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8 text-center">Toast Notification Test</h1>
      
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Button 
            color="success"
            onClick={() => success('Success!', 'This is a success message.')}
            className="w-full"
          >
            Show Success Toast
          </Button>
          
          <Button 
            color="danger"
            onClick={() => error('Error!', 'This is an error message.')}
            className="w-full"
          >
            Show Error Toast
          </Button>
          
          <Button 
            color="primary"
            onClick={() => info('Info', 'This is an info message.')}
            className="w-full"
          >
            Show Info Toast
          </Button>
          
          <Button 
            color="warning"
            onClick={() => warning('Warning!', 'This is a warning message.')}
            className="w-full"
          >
            Show Warning Toast
          </Button>
        </div>
        
        <div className="mt-8">
          <Button 
            color="success"
            variant="bordered"
            onClick={() => success('Photos Saved!', 'Your photos have been uploaded successfully.')}
            className="w-full"
          >
            Test Photo Upload Success (Like the real one)
          </Button>
        </div>
        
        <div className="mt-4">
          <Button 
            color="danger"
            variant="bordered"
            onClick={() => error('Upload Failed', 'Error uploading photos. Please try again.')}
            className="w-full"
          >
            Test Photo Upload Error (Like the real one)
          </Button>
        </div>
      </div>
      
      <div className="mt-12 p-6 bg-gray-50 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">About This Test Page</h2>
        <p className="text-gray-700 mb-2">
          This page demonstrates the new toast notification system that replaces the basic browser alerts.
        </p>
        <p className="text-gray-700 mb-2">
          The toast notifications appear in the top-right corner with:
        </p>
        <ul className="list-disc list-inside text-gray-700 space-y-1">
          <li>Beautiful animations and styling</li>
          <li>Different colors for different message types</li>
          <li>Auto-dismiss after 5 seconds</li>
          <li>Manual close button</li>
          <li>Proper icons for each type</li>
        </ul>
      </div>
    </div>
  );
}