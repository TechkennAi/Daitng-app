"use client";
import React, { useState, useCallback } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, Button, Avatar, Progress } from '@heroui/react';
import { HiCamera, HiPhoto, HiXMark, HiTrash } from 'react-icons/hi2';
import { useSession } from 'next-auth/react';
import { useProfile } from '@/contexts/ProfileContext';
import { useToast } from '@/contexts/ToastContext';

interface PhotoUploadModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PhotoUploadModal({ isOpen, onOpenChange }: PhotoUploadModalProps) {
  const { data: session } = useSession();
  const { profile, refreshProfile } = useProfile();
  const { showToast } = useToast();
  
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>, isProfilePicture = false) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length === 0) return;

    // Validate file types
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const invalidFiles = files.filter(file => !validTypes.includes(file.type));
    
    if (invalidFiles.length > 0) {
      showToast('Please select only JPG, PNG, or WebP images', 'error');
      return;
    }

    // Validate file sizes (5MB max)
    const oversizedFiles = files.filter(file => file.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      showToast('Please select images smaller than 5MB', 'error');
      return;
    }

    if (isProfilePicture) {
      setProfilePictureFile(files[0]);
    } else {
      // Limit to 6 photos total
      const currentPhotoCount = profile?.photos?.length || 0;
      const maxNewPhotos = Math.max(0, 6 - currentPhotoCount);
      const filesToAdd = files.slice(0, maxNewPhotos);
      
      if (files.length > maxNewPhotos) {
        showToast(`You can only upload ${maxNewPhotos} more photos (6 max total)`, 'warning');
      }
      
      setSelectedFiles(prev => [...prev, ...filesToAdd].slice(0, 6));
    }
  }, [profile?.photos?.length, showToast]);

  const removeSelectedFile = useCallback((index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const removeProfilePicture = useCallback(() => {
    setProfilePictureFile(null);
  }, []);

  const uploadPhotos = useCallback(async () => {
    if (selectedFiles.length === 0 && !profilePictureFile) {
      showToast('Please select at least one photo to upload', 'warning');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      
      // Add regular photos
      selectedFiles.forEach((file, index) => {
        formData.append(`photos`, file);
      });

      // Add profile picture
      if (profilePictureFile) {
        formData.append('profilePicture', profilePictureFile);
      }

      const response = await fetch('/api/upload-photos', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      setUploadProgress(100);
      clearInterval(progressInterval);

      showToast(
        `Successfully uploaded ${selectedFiles.length + (profilePictureFile ? 1 : 0)} photo(s)!`,
        'success'
      );

      // Reset form
      setSelectedFiles([]);
      setProfilePictureFile(null);
      setUploadProgress(0);
      
      // Refresh profile data
      await refreshProfile();
      
      // Close modal
      onOpenChange(false);

    } catch (error) {
      console.error('Upload error:', error);
      showToast(
        error instanceof Error ? error.message : 'Failed to upload photos',
        'error'
      );
    } finally {
      setUploading(false);
    }
  }, [selectedFiles, profilePictureFile, showToast, refreshProfile, onOpenChange]);

  const handleClose = useCallback(() => {
    if (!uploading) {
      setSelectedFiles([]);
      setProfilePictureFile(null);
      setUploadProgress(0);
      onOpenChange(false);
    }
  }, [uploading, onOpenChange]);

  return (
    <Modal 
      isOpen={isOpen} 
      onOpenChange={onOpenChange}
      size="2xl"
      scrollBehavior="inside"
      isDismissable={!uploading}
      hideCloseButton={uploading}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HiCamera className="w-5 h-5 text-blue-500" />
                <span>Upload Photos</span>
              </div>
              {!uploading && (
                <Button
                  isIconOnly
                  variant="light"
                  onPress={handleClose}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <HiXMark className="w-5 h-5" />
                </Button>
              )}
            </ModalHeader>
            
            <ModalBody className="pb-6">
              <div className="space-y-6">
                {/* Profile Picture Section */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Avatar 
                      src={profile?.profilePicture || session?.user?.image || undefined}
                      size="sm"
                      className="w-6 h-6"
                    />
                    Profile Picture
                  </h3>
                  
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Avatar
                        src={
                          profilePictureFile 
                            ? URL.createObjectURL(profilePictureFile)
                            : profile?.profilePicture || session?.user?.image || undefined
                        }
                        size="lg"
                        className="w-20 h-20"
                      />
                      {profilePictureFile && (
                        <Button
                          isIconOnly
                          size="sm"
                          color="danger"
                          variant="solid"
                          className="absolute -top-2 -right-2 w-6 h-6 min-w-6"
                          onPress={removeProfilePicture}
                        >
                          <HiXMark className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={(e) => handleFileSelect(e, true)}
                        className="hidden"
                        id="profile-picture-input"
                        disabled={uploading}
                      />
                      <label htmlFor="profile-picture-input">
                        <Button
                          as="span"
                          variant="bordered"
                          startContent={<HiCamera className="w-4 h-4" />}
                          className="cursor-pointer"
                          isDisabled={uploading}
                        >
                          {profilePictureFile ? 'Change Profile Picture' : 'Upload Profile Picture'}
                        </Button>
                      </label>
                      <p className="text-sm text-gray-500 mt-1">
                        Recommended: Square image, at least 400x400px
                      </p>
                    </div>
                  </div>
                </div>

                {/* Regular Photos Section */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <HiPhoto className="w-5 h-5 text-green-500" />
                    Photo Gallery ({(profile?.photos?.length || 0) + selectedFiles.length}/6)
                  </h3>
                  
                  {/* Current Photos */}
                  {profile?.photos && profile.photos.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Current Photos:</p>
                      <div className="grid grid-cols-3 gap-2">
                        {profile.photos.map((photo, index) => (
                          <div key={index} className="relative aspect-square">
                            <img
                              src={photo}
                              alt={`Photo ${index + 1}`}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Selected New Photos */}
                  {selectedFiles.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">New Photos to Upload:</p>
                      <div className="grid grid-cols-3 gap-2">
                        {selectedFiles.map((file, index) => (
                          <div key={index} className="relative aspect-square">
                            <img
                              src={URL.createObjectURL(file)}
                              alt={`New photo ${index + 1}`}
                              className="w-full h-full object-cover rounded-lg"
                            />
                            <Button
                              isIconOnly
                              size="sm"
                              color="danger"
                              variant="solid"
                              className="absolute -top-2 -right-2 w-6 h-6 min-w-6"
                              onPress={() => removeSelectedFile(index)}
                            >
                              <HiXMark className="w-3 h-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Upload Button */}
                  {(profile?.photos?.length || 0) + selectedFiles.length < 6 && (
                    <div>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        multiple
                        onChange={(e) => handleFileSelect(e, false)}
                        className="hidden"
                        id="gallery-photos-input"
                        disabled={uploading}
                      />
                      <label htmlFor="gallery-photos-input">
                        <Button
                          as="span"
                          variant="bordered"
                          startContent={<HiPhoto className="w-4 h-4" />}
                          className="cursor-pointer"
                          isDisabled={uploading}
                        >
                          Add Photos to Gallery
                        </Button>
                      </label>
                      <p className="text-sm text-gray-500 mt-1">
                        Upload up to 6 photos. First photo will be your main profile picture. Supported formats: JPG, PNG, WebP. Max size: 5MB
                      </p>
                    </div>
                  )}
                </div>

                {/* Upload Progress */}
                {uploading && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Uploading photos...</span>
                      <span className="text-sm text-gray-500">{uploadProgress}%</span>
                    </div>
                    <Progress 
                      value={uploadProgress} 
                      color="primary"
                      className="w-full"
                    />
                  </div>
                )}

                {/* Upload Button */}
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button
                    variant="light"
                    onPress={handleClose}
                    isDisabled={uploading}
                  >
                    Cancel
                  </Button>
                  <Button
                    color="primary"
                    onPress={uploadPhotos}
                    isLoading={uploading}
                    isDisabled={selectedFiles.length === 0 && !profilePictureFile}
                  >
                    {uploading ? 'Uploading...' : 'Upload Photos'}
                  </Button>
                </div>
              </div>
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}