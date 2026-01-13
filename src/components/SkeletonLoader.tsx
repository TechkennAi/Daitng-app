"use client";
import React from 'react';
import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
  animation?: 'pulse' | 'wave' | 'none';
}

const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = 'text',
  width,
  height,
  animation = 'pulse'
}) => {
  const baseClasses = 'bg-gray-200';
  
  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-none',
    rounded: 'rounded-lg'
  };

  const animationClasses = {
    pulse: 'animate-pulse',
    wave: 'animate-pulse', // Could be enhanced with custom wave animation
    none: ''
  };

  const style = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height
  };

  return (
    <div
      className={cn(
        baseClasses,
        variantClasses[variant],
        animationClasses[animation],
        className
      )}
      style={style}
    />
  );
};

// Profile Card Skeleton
export const ProfileCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Image skeleton */}
      <Skeleton variant="rectangular" height={300} className="w-full" />
      
      {/* Content skeleton */}
      <div className="p-4 space-y-3">
        {/* Name and age */}
        <div className="flex items-center justify-between">
          <Skeleton width={120} height={24} />
          <Skeleton width={40} height={20} variant="rounded" />
        </div>
        
        {/* Rank and branch */}
        <div className="flex items-center space-x-2">
          <Skeleton width={80} height={16} />
          <Skeleton width={100} height={16} />
        </div>
        
        {/* Location */}
        <Skeleton width={150} height={16} />
        
        {/* Bio */}
        <div className="space-y-2">
          <Skeleton width="100%" height={16} />
          <Skeleton width="80%" height={16} />
          <Skeleton width="60%" height={16} />
        </div>
        
        {/* Interests */}
        <div className="flex flex-wrap gap-2">
          <Skeleton width={60} height={24} variant="rounded" />
          <Skeleton width={80} height={24} variant="rounded" />
          <Skeleton width={70} height={24} variant="rounded" />
        </div>
        
        {/* Action buttons */}
        <div className="flex justify-center space-x-4 pt-4">
          <Skeleton variant="circular" width={48} height={48} />
          <Skeleton variant="circular" width={48} height={48} />
        </div>
      </div>
    </div>
  );
};

// Grid Skeleton for multiple cards
export const ProfileGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <ProfileCardSkeleton key={index} />
      ))}
    </div>
  );
};

// List item skeleton
export const ListItemSkeleton: React.FC = () => {
  return (
    <div className="flex items-center space-x-4 p-4">
      <Skeleton variant="circular" width={48} height={48} />
      <div className="flex-1 space-y-2">
        <Skeleton width="60%" height={16} />
        <Skeleton width="40%" height={14} />
      </div>
      <Skeleton width={80} height={32} variant="rounded" />
    </div>
  );
};

export default Skeleton;