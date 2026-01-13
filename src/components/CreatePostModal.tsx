'use client';

import { useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Textarea } from '@heroui/react';
import { X, Image as ImageIcon, Heart, Send } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated?: (newPost?: any) => void;
}

export default function CreatePostModal({ isOpen, onClose, onPostCreated }: CreatePostModalProps) {
  const { data: session } = useSession();
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('content', content);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const response = await fetch('/api/posts', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setContent('');
        setImageFile(null);
        setImagePreview(null);
        onClose();
        if (onPostCreated) {
          onPostCreated(data.post);
        }
      } else {
        console.error('Failed to create post');
      }
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setContent('');
    setImageFile(null);
    setImagePreview(null);
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose}
      size="2xl"
      classNames={{
        base: "bg-gradient-to-br from-white via-pink-50 to-purple-50 border-4 border-pink-200 shadow-2xl",
        header: "border-b border-pink-200 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white relative overflow-hidden",
        footer: "border-t border-pink-200 bg-gradient-to-r from-pink-50 to-purple-50"
      }}
      motionProps={{
        variants: {
          enter: {
            y: 0,
            opacity: 1,
            scale: 1,
            transition: {
              duration: 0.3,
              ease: "easeOut"
            }
          },
          exit: {
            y: -20,
            opacity: 0,
            scale: 0.95,
            transition: {
              duration: 0.2,
              ease: "easeIn"
            }
          }
        }
      }}
    >
      <ModalContent>
        <ModalHeader className="flex items-center justify-between p-6">
          <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-purple-500 opacity-50 animate-pulse"></div>
          <div className="flex items-center space-x-3 relative z-10">
            <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">
              ✨ Share Your Heart
            </h2>
          </div>
        </ModalHeader>
        
        <ModalBody className="p-6 bg-gradient-to-br from-white via-pink-25 to-purple-25">
          <div className="space-y-6">
            {/* User Info */}
            <div className="flex items-center space-x-4 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl border-2 border-pink-200 shadow-inner">
              <div className="relative w-14 h-14">
                {session?.user?.image ? (
                  <Image
                    src={session.user.image}
                    alt="You"
                    fill
                    className="rounded-full object-cover border-3 border-pink-300 shadow-lg"
                    sizes="56px"
                  />
                ) : (
                  <div className="w-14 h-14 bg-gradient-to-br from-pink-300 to-purple-300 rounded-full flex items-center justify-center shadow-lg">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-r from-green-400 to-green-500 rounded-full border-2 border-white flex items-center justify-center">
                  <span className="text-xs">✨</span>
                </div>
              </div>
              <div>
                <p className="font-bold text-lg bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">{session?.user?.name || 'You'}</p>
                <p className="text-sm text-gray-600 flex items-center space-x-1">
                  <Heart className="w-3 h-3 text-pink-400" />
                  <span>Sharing with the community</span>
                </p>
              </div>
            </div>

            {/* Content Input */}
            <div className="relative">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="💕 What's on your heart? Share your thoughts, feelings, or moments..."
                minRows={5}
                maxRows={10}
                className="w-full"
                classNames={{
                  input: "text-gray-700 placeholder-gray-500 text-lg leading-relaxed",
                  inputWrapper: "border-3 border-pink-300 hover:border-pink-400 focus-within:border-pink-500 bg-gradient-to-br from-white to-pink-25 shadow-inner hover:shadow-lg transition-all duration-300 rounded-2xl"
                }}
              />
              <div className="absolute bottom-3 right-3 text-xs text-gray-400 bg-white bg-opacity-80 px-2 py-1 rounded-full">
                {content.length}/500
              </div>
            </div>

            {/* Image Preview */}
            {imagePreview && (
              <div className="relative">
                <div className="relative w-full h-48 sm:h-64 rounded-lg overflow-hidden border-2 border-pink-200 touch-manipulation">
                  <Image
                    src={imagePreview}
                    alt="Preview"
                    fill
                    className="object-cover transition-transform duration-200"
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 90vw, 80vw"
                  />
                  <button
                    onClick={removeImage}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 sm:p-1 hover:bg-red-600 transition-colors touch-manipulation min-w-[44px] min-h-[44px] sm:min-w-auto sm:min-h-auto flex items-center justify-center"
                  >
                    <X className="w-4 h-4 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Image Upload */}
            <div className="border-3 border-dashed border-pink-300 rounded-2xl p-6 sm:p-8 text-center hover:border-pink-400 transition-all duration-300 bg-gradient-to-br from-pink-25 to-purple-25 hover:from-pink-50 hover:to-purple-50 transform hover:scale-[1.02] touch-manipulation">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="flex flex-col items-center space-y-3 text-gray-600 hover:text-pink-600 transition-all duration-300 transform hover:scale-105 cursor-pointer touch-manipulation min-h-[120px] sm:min-h-auto justify-center"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300">
                  <ImageIcon className="w-7 h-7 sm:w-8 sm:h-8 text-pink-600" />
                </div>
                <div>
                  <span className="text-base sm:text-lg font-semibold block">📸 Add a photo</span>
                  <span className="text-xs sm:text-sm text-gray-500">JPG, PNG up to 10MB</span>
                  {imageFile && (
                    <span className="text-xs sm:text-sm text-pink-600 font-medium block mt-1">✨ {imageFile.name}</span>
                  )}
                </div>
              </label>
            </div>
          </div>
        </ModalBody>
        
        <ModalFooter className="p-6">
          <Button
            variant="light"
            onPress={handleClose}
            className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-all duration-200 hover:scale-105 touch-manipulation min-h-[44px] flex items-center justify-center"
          >
            Cancel
          </Button>
          <Button
            onPress={handleSubmit}
            disabled={!content.trim() || isSubmitting}
            className="bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white hover:from-pink-600 hover:via-rose-600 hover:to-purple-700 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 transform touch-manipulation min-h-[44px] flex items-center justify-center"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                <span className="animate-pulse">Sharing...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2 animate-bounce" />
                💕 Share Love
              </>
            )}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}