
import React from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";

const UserProfileSkeleton: React.FC<{ onBackClick: () => void }> = ({ onBackClick }) => {
  return (
    <div className="flex-1 container max-w-4xl mx-auto px-4 pb-12 pt-6">
      <div className="flex items-center mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onBackClick}
          className="mr-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Skeleton className="h-8 w-48" />
      </div>
      
      <div className="w-full bg-gradient-to-b from-primary/5 to-transparent pt-10 pb-6 px-4 rounded-xl">
        <div className="flex flex-col items-center">
          <Skeleton className="h-28 w-28 rounded-full" />
          <Skeleton className="h-8 w-48 mt-4" />
          <Skeleton className="h-4 w-36 mt-2" />
        </div>
      </div>
      
      <div className="mt-8">
        <Skeleton className="h-10 w-full mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserProfileSkeleton;
