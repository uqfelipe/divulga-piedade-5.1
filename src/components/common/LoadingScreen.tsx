import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const LoadingScreen = () => {
  return (
    <div className="min-h-screen bg-background animate-fade-in">
      <div className="max-w-lg mx-auto px-4 pt-6">
        {/* Header skeleton */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div>
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
        
        {/* Search bar skeleton */}
        <Skeleton className="h-12 w-full rounded-xl mb-6" style={{ animationDelay: '0.1s' }} />
        
        {/* Banner skeleton */}
        <Skeleton className="h-40 w-full rounded-xl mb-6" style={{ animationDelay: '0.2s' }} />
        
        {/* Section title skeleton */}
        <Skeleton className="h-6 w-32 mb-4" style={{ animationDelay: '0.3s' }} />
        
        {/* Cards grid skeleton */}
        <div className="grid grid-cols-2 gap-4 mb-6" style={{ animationDelay: '0.4s' }}>
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
        
        {/* Another section */}
        <Skeleton className="h-6 w-40 mb-4" style={{ animationDelay: '0.5s' }} />
        <div className="grid grid-cols-2 gap-4" style={{ animationDelay: '0.6s' }}>
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
