
import React from 'react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';

const DriverProfileSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header showBackButton title="Perfil de Motorista" centerTitle />
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-pulse space-y-4 w-full max-w-md px-4">
          <div className="h-48 bg-gray-200 rounded-lg w-full"></div>
          <div className="h-24 w-24 rounded-full bg-gray-200 mx-auto -mt-12 border-4 border-white"></div>
          <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
          <div className="h-12 bg-gray-200 rounded w-full"></div>
          <div className="h-48 bg-gray-200 rounded-lg w-full"></div>
        </div>
      </div>
      <BottomNavigation />
    </div>
  );
};

export default DriverProfileSkeleton;
