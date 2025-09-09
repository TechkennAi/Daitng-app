'use client';

import React, { useState, useRef, useCallback, memo } from 'react';
import { Camera, Upload, X, Star, Trash2, Image as ImageIcon } from 'lucide-react';
import { Button } from '@heroui/react';
import Image from 'next/image';
import { useProfile } from '@/contexts/ProfileContext';
import { useToast } from '@/contexts/ToastContext';

interface Photo {
  id: string;
  url: string; // base64 data URL for database storage
  isMain: boolean;
  caption?: string;
  file?: File;
}

interface PhotoUploadProps {
  photos: Photo[];
  onPhotosChange: (photos: Photo[]) => void;
  maxPhotos?: number;
  allowMainSelection?: boolean;
  type?: 'profile' | 'gallery';
}

function PhotoUpload({ 
  photos, 
  onPhotosChange, 
  maxPhotos = 6, 
  allowMainSelection = true,
  type = 'profile'
}: PhotoUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { updateProfile, refreshPhotos } = useProfile();
  const { success, error } = useToast();

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // Check if adding these files would exceed the limit
    if (photos.length + files.length > maxPhotos) {
      error('Upload Limit Exceeded', `You can only upload ${maxPhotos} photos total. You currently have ${photos.length} photos.`);
      return;
    }

    setUploading(true);
    const newPhotos: Photo[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
          error('Invalid File Type', `${file.name} is not a valid image file.`);
          continue;
        }

        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
          error('File Too Large', `${file.name} is too large. Please select images under 5MB.`);
          continue;
        }

        // Create temporary photo object for preview
        const photoId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const previewUrl = URL.createObjectURL(file);
        
        newPhotos.push({
          id: photoId,
          url: previewUrl,
          isMain: photos.length === 0 && i === 0, // First photo becomes main if no photos exist
          file: file // Store the file for later upload
        });
      }

      const updatedPhotos = [...photos, ...newPhotos];
      onPhotosChange(updatedPhotos);
      
    } catch (err) {
      console.error('Error processing files:', err);
      error('Upload Failed', 'Error uploading photos. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const [saving, setSaving] = useState(false);

  const savePhotos = async () => {
    setSaving(true);
    try {
      const photosToUpload = photos.filter(photo => photo.file);
      
      for (const photo of photosToUpload) {
        if (!photo.file) continue;
        
        const formData = new FormData();
        formData.append('file', photo.file);
        formData.append('isMain', photo.isMain.toString());
        
        const response = await fetch('/api/profile/photos', {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });
        
        if (!response.ok) {
          let errorMessage = 'Failed to upload photo';
          try {
            const error = await response.json();
            errorMessage = error.error || errorMessage;
          } catch (jsonError) {
            // If JSON parsing fails, use the response status text
            errorMessage = response.statusText || errorMessage;
          }
          throw new Error(errorMessage);
        }
        
        let result;
        try {
          result = await response.json();
        } catch (jsonError) {
          throw new Error('Invalid response from server');
        }
        
        // Update the photo with the server response
        const updatedPhotos = photos.map(p => 
          p.id === photo.id 
            ? { ...p, id: result.photo.id, url: result.photo.url, file: undefined }
            : p
        );
        onPhotosChange(updatedPhotos);
      }
      
      // Refresh photos from database to get updated data
      await refreshPhotos();
      success('Photos Saved!', 'Your photos have been uploaded successfully.');
    } catch (err) {
      console.error('Error saving photos:', err);
      error('Save Failed', 'Error saving photos. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const hasUnsavedPhotos = photos.some(photo => photo.file);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const removePhoto = async (photoId: string) => {
    const photoToRemove = photos.find(photo => photo.id === photoId);
    
    // If photo is saved to database, delete it from server
    if (photoToRemove && !photoToRemove.file) {
      try {
        const response = await fetch(`/api/profile/photos?photoId=${photoId}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        
        if (!response.ok) {
          let errorMessage = 'Failed to delete photo';
          try {
            const error = await response.json();
            errorMessage = error.error || errorMessage;
          } catch (jsonError) {
            // If JSON parsing fails, use the response status text
            errorMessage = response.statusText || errorMessage;
          }
          throw new Error(errorMessage);
        }
      } catch (err) {
        console.error('Error deleting photo:', err);
        error('Delete Failed', 'Error deleting photo. Please try again.');
        return;
      }
    }
    
    const updatedPhotos = photos.filter(photo => photo.id !== photoId);
    
    // If we removed the main photo, make the first remaining photo the main one
    if (updatedPhotos.length > 0 && !updatedPhotos.some(photo => photo.isMain)) {
      updatedPhotos[0].isMain = true;
    }
    
    onPhotosChange(updatedPhotos);
    
    // If photo was deleted from database, refresh photos from context
    if (photoToRemove && !photoToRemove.file) {
      await refreshPhotos();
    }
  };

  const setMainPhoto = async (photoId: string) => {
    if (!allowMainSelection) return;
    
    const photoToUpdate = photos.find(photo => photo.id === photoId);
    
    // If photo is saved to database, update it on server
    if (photoToUpdate && !photoToUpdate.file) {
      try {
        const response = await fetch('/api/profile/photos', {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            photoId: photoId,
            isMain: true,
          }),
        });
        
        if (!response.ok) {
          let errorMessage = 'Failed to update photo';
          try {
            const error = await response.json();
            errorMessage = error.error || errorMessage;
          } catch (jsonError) {
            // If JSON parsing fails, use the response status text
            errorMessage = response.statusText || errorMessage;
          }
          throw new Error(errorMessage);
        }
      } catch (err) {
        console.error('Error updating photo:', err);
        error('Update Failed', 'Error updating photo. Please try again.');
        return;
      }
    }
    
    const updatedPhotos = photos.map(photo => ({
      ...photo,
      isMain: photo.id === photoId
    }));
    
    onPhotosChange(updatedPhotos);
    
    // If photo was updated in database, refresh photos from context
    if (photoToUpdate && !photoToUpdate.file) {
      await refreshPhotos();
    }
  };

  const updateCaption = (photoId: string, caption: string) => {
    const updatedPhotos = photos.map(photo => 
      photo.id === photoId ? { ...photo, caption } : photo
    );
    
    onPhotosChange(updatedPhotos);
    
    // Update profile context for database storage
    if (type === 'gallery') {
      updateProfile('galleryPhotos', updatedPhotos);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const mainPhoto = photos.find(photo => photo.isMain);
  const galleryPhotos = photos.filter(photo => !photo.isMain);

  return (
    <div className="space-y-6">
      {/* Main Profile Photo Section */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Camera className="w-5 h-5 mr-2" />
          Profile Photo
        </h3>
        
        <div className="flex items-center space-x-4">
          {/* Main Photo Display */}
          <div className="relative">
            {mainPhoto ? (
              <div className="relative group">
                <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
                  <Image
                    src={mainPhoto.url}
                    alt="Profile"
                    fill
                    sizes="128px"
                    className="object-cover"
                    priority={true}
                  />
                </div>
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={() => removePhoto(mainPhoto.id)}
                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="absolute -top-1 -right-1 bg-yellow-500 text-white rounded-full p-1">
                  <Star className="w-3 h-3 fill-current" />
                </div>
              </div>
            ) : (
              <div 
                onClick={openFileDialog}
                className="w-32 h-32 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <div className="text-center">
                  <Camera className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Add Photo</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Upload Button */}
          <div className="flex-1">
            <Button
              onClick={openFileDialog}
              variant="bordered"
              startContent={<Upload className="w-4 h-4" />}
              className="w-full"
            >
              {mainPhoto ? 'Change Profile Photo' : 'Upload Profile Photo'}
            </Button>
            <p className="text-xs text-gray-500 mt-1">
              Recommended: Square image, at least 400x400px
            </p>
          </div>
        </div>
      </div>

      {/* Photo Gallery Section */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <ImageIcon className="w-5 h-5 mr-2" />
          Photo Gallery ({photos.length}/{maxPhotos})
        </h3>
        
        {/* Gallery Grid */}
        <div className="grid grid-cols-3 gap-4">
          {/* Existing Photos */}
          {galleryPhotos.map((photo) => (
            <div key={photo.id} className="relative group aspect-square">
              <div className="relative w-full h-full rounded-lg overflow-hidden border border-gray-200">
                <Image
                  src={photo.url}
                  alt="Gallery"
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                {allowMainSelection && (
                  <button
                    onClick={() => setMainPhoto(photo.id)}
                    className="p-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-600 transition-colors"
                    title="Set as main photo"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => removePhoto(photo.id)}
                  className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  title="Remove photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          
          {/* Upload Slot */}
          {photos.length < maxPhotos && (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={openFileDialog}
              className={`aspect-square border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                dragOver 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
              }`}
            >
              <div className="text-center">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Add Photo</p>
                <p className="text-xs text-gray-400">Drag & drop or click</p>
              </div>
            </div>
          )}
        </div>
        
        <p className="text-sm text-gray-500">
          Upload up to {maxPhotos} photos. First photo will be your main profile picture.
          Supported formats: JPG, PNG, WebP. Max size: 5MB per photo.
        </p>
        
        {/* Save Button */}
        {hasUnsavedPhotos && (
          <div className="flex justify-end">
            <Button
              onClick={savePhotos}
              color="primary"
              isLoading={saving}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Photos'}
            </Button>
          </div>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />
    </div>
  );
}

export default memo(PhotoUpload);