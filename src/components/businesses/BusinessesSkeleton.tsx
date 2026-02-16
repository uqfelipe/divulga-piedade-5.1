
import React from 'react';

const BusinessesSkeleton: React.FC = () => {
  return (
    <div className="space-y-4">
      {[...Array(5)].map((_, index) => (
        <div key={index} className="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-100 animate-pulse">
          <div className="flex items-start">
            <div className="w-24 h-24 shrink-0 bg-gray-200"></div>
            <div className="p-3 flex-1">
              <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
              <div className="flex justify-between">
                <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                <div className="flex space-x-1">
                  <div className="h-8 w-8 rounded-full bg-gray-200"></div>
                  <div className="h-8 w-8 rounded-full bg-gray-200"></div>
                  <div className="h-8 w-8 rounded-full bg-gray-200"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BusinessesSkeleton;
