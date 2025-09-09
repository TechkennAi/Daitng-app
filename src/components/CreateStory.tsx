"use client";

import React, { useState, useRef } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input, Card, CardBody } from '@heroui/react';
import { HiCamera, HiVideoCamera, HiX, HiPhoto } from 'react-icons/hi2';
import Image from 'next/image';

interface CreateStoryProps {
  isOpen: boolean;
  onClose: () => void;
  onStoryCreated: () => void;
}

export default function CreateStory({ isOpen, onClose, onStoryCreated }: CreateStoryProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<'select' | 'preview' | 'uploading'>('select');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        alert('File size must be less than 50MB');
        return;
      }

      // Check file type
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      
      if (!isImage && !isVideo) {
        alert('Please select an image or video file');
        return;
      }

      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setUploadStep('preview');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadStep('uploading');

    try {
      // First, upload the file to get the URL
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('upload_preset', 'dating_app'); // You'll need to set this up in Cloudinary
      
      // Upload to Cloudinary (you might need to adjust this based on your setup)
      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/your-cloud-name/${selectedFile.type.startsWith('video/') ? 'video' : 'image'}/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!uploadResponse.ok) {
        // Fallback: use a placeholder URL for demo purposes
        console.warn('Cloudinary upload failed, using placeholder');
        const mediaUrl = previewUrl || '/placeholder-story.jpg';
        
        // Create story with placeholder URL
        const storyResponse = await fetch('/api/stories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mediaUrl,
            mediaType: selectedFile.type.startsWith('video/') ? 'video' : 'image',
            caption: caption.trim() || null,
          }),
        });

        if (!storyResponse.ok) {
          throw new Error('Failed to create story');
        }
      } else {
        const uploadData = await uploadResponse.json();
        
        // Create story with uploaded media URL
        const storyResponse = await fetch('/api/stories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mediaUrl: uploadData.secure_url,
            mediaType: selectedFile.type.startsWith('video/') ? 'video' : 'image',
            caption: caption.trim() || null,
          }),
        });

        if (!storyResponse.ok) {
          throw new Error('Failed to create story');
        }
      }

      // Reset form and close modal
      resetForm();
      onStoryCreated();
      onClose();
      
    } catch (error) {
      console.error('Error creating story:', error);
      alert('Failed to create story. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setCaption('');
    setUploadStep('select');
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="2xl"
      classNames={{
        base: "max-h-[90vh]"
      }}
    >
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <h2 className="text-xl font-bold">Create Story</h2>
          <p className="text-sm text-gray-500">Share a moment that lasts 24 hours</p>
        </ModalHeader>
        
        <ModalBody>
          {uploadStep === 'select' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card className="cursor-pointer hover:bg-gray-50 transition-colors" isPressable onPress={() => fileInputRef.current?.click()}>
                  <CardBody className="flex flex-col items-center justify-center p-8 space-y-3">
                    <HiPhoto className="w-12 h-12 text-blue-500" />
                    <div className="text-center">
                      <p className="font-semibold">Upload Photo</p>
                      <p className="text-sm text-gray-500">JPG, PNG, GIF</p>
                    </div>
                  </CardBody>
                </Card>
                
                <Card className="cursor-pointer hover:bg-gray-50 transition-colors" isPressable onPress={() => videoInputRef.current?.click()}>
                  <CardBody className="flex flex-col items-center justify-center p-8 space-y-3">
                    <HiVideoCamera className="w-12 h-12 text-purple-500" />
                    <div className="text-center">
                      <p className="font-semibold">Upload Video</p>
                      <p className="text-sm text-gray-500">MP4, MOV, AVI</p>
                    </div>
                  </CardBody>
                </Card>
              </div>
              
              <div className="text-center text-sm text-gray-500">
                <p>Maximum file size: 50MB</p>
                <p>Stories disappear after 24 hours</p>
              </div>
            </div>
          )}

          {uploadStep === 'preview' && selectedFile && previewUrl && (
            <div className="space-y-4">
              <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '9/16', maxHeight: '400px' }}>
                {selectedFile.type.startsWith('image/') ? (
                  <Image
                    src={previewUrl}
                    alt="Story preview"
                    fill
                    className="object-contain"
                  />
                ) : (
                  <video
                    src={previewUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
              
              <Input
                placeholder="Add a caption... (optional)"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={200}
                description={`${caption.length}/200 characters`}
              />
            </div>
          )}

          {uploadStep === 'uploading' && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="text-gray-600">Creating your story...</p>
            </div>
          )}

          {/* Hidden file inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </ModalBody>
        
        <ModalFooter>
          {uploadStep === 'select' && (
            <Button color="danger" variant="light" onPress={handleClose}>
              Cancel
            </Button>
          )}
          
          {uploadStep === 'preview' && (
            <div className="flex space-x-2">
              <Button color="danger" variant="light" onPress={() => setUploadStep('select')}>
                Back
              </Button>
              <Button color="primary" onPress={handleUpload} isDisabled={isUploading}>
                Share Story
              </Button>
            </div>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}