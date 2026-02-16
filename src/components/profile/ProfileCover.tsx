import React from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProfileCoverProps {
  coverUrl?: string;
  onUploadCover?: () => void;
  isOwnProfile?: boolean;
}

const ProfileCover: React.FC<ProfileCoverProps> = ({ 
  coverUrl, 
  onUploadCover,
  isOwnProfile = true 
}) => {
  const defaultCover = "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&h=400&fit=crop";
  
  return (
    <div className="relative w-full h-48 md:h-64 overflow-hidden rounded-t-xl">
      {/* Cover Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
        style={{ 
          backgroundImage: `url(${coverUrl || defaultCover})`,
        }}
      />
      
      {/* Gradient Overlay - darker and more dramatic */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />
      
      {/* Decorative gradient accent */}
      <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-transparent" />
      
      {/* Upload Button - only for own profile */}
      {isOwnProfile && onUploadCover && (
        <Button
          size="sm"
          className="absolute top-4 right-4 bg-background/95 backdrop-blur-md text-foreground hover:bg-background shadow-xl border border-border/50 transition-all duration-300 hover:scale-105"
          onClick={onUploadCover}
          aria-label="Upload cover"
        >
          <Camera className="w-4 h-4 mr-2" />
          Alterar Capa
        </Button>
      )}
    </div>
  );
};

export default ProfileCover;
