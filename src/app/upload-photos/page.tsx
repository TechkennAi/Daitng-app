'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useProfile } from '@/contexts/ProfileContext';
import { useToast } from '@/contexts/ToastContext';
import { Camera, Upload, ArrowLeft, Check, X } from 'lucide-react';

export default function UploadPhotosPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { profile, refreshPhotos } = useProfile();
  const { success, error } = useToast();
  
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB
      return isValidType && isValidSize;
    });

    if (validFiles.length !== files.length) {
      error('Some files were skipped. Please ensure all files are images under 10MB.');
    }

    setSelectedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const setAsProfilePicture = (file: File) => {
    setProfilePicture(file);
    success('Profile picture selected!');
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      error('Please select at least one photo to upload.');
      return;
    }

    if (!session?.user?.id) {
      error('You must be logged in to upload photos.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const allFiles = [...selectedFiles];
      
      for (let i = 0; i < allFiles.length; i++) {
        const file = allFiles[i];
        const formData = new FormData();
        formData.append('file', file);
        
        // Mark as profile picture if selected
        if (profilePicture && file === profilePicture) {
          formData.append('isMain', 'true');
        }

        const response = await fetch('/api/profile/photos', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to upload photo');
        }

        // Update progress
        const newProgress = ((i + 1) / allFiles.length) * 100;
        setUploadProgress(newProgress);
      }

      // Show success message
      success('All photos uploaded successfully! 🎉');
      
      // Refresh profile data
      await refreshPhotos();
      
      // Small delay to show completion
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Redirect to profile
      router.push('/profile');
      
    } catch (err: any) {
      console.error('Upload error:', err);
      error(err.message || 'Failed to upload photos. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-6">
          <button
            onClick={() => router.back()}
            className="mr-4 p-2 rounded-full hover:bg-white/50 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Upload Photos</h1>
        </div>

        {/* Upload Area */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-pink-400 transition-colors">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="photo-upload"
              disabled={isUploading}
            />
            <label htmlFor="photo-upload" className="cursor-pointer">
              <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-700 mb-2">
                Choose photos to upload
              </p>
              <p className="text-sm text-gray-500">
                Select photos to upload (max 10MB each)
              </p>
            </label>
          </div>
        </div>

        {/* Selected Photos */}
        {selectedFiles.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Selected Photos ({selectedFiles.length})
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {selectedFiles.map((file, index) => (
                <div key={index} className="relative group">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`Selected ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                    <button
                      onClick={() => removeFile(index)}
                      className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors mr-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setAsProfilePicture(file)}
                      className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                      title="Set as profile picture"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </div>
                  {profilePicture === file && (
                    <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs">
                      Profile
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Uploading...</span>
              <span className="text-sm text-gray-500">{Math.round(uploadProgress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={selectedFiles.length === 0 || isUploading}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-4 rounded-2xl font-semibold text-lg hover:from-pink-600 hover:to-purple-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isUploading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-5 h-5 mr-2" />
              Upload Photos
            </>
          )}
        </button>

        {/* Info */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Your photos will be reviewed before being published.</p>
          <p>Make sure they follow our community guidelines.</p>
        </div>
      </div>
    </div>
  );
}