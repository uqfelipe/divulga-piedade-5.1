
import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUserProfile } from "@/hooks/useUserProfile";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageCircleMore, Mail, Instagram } from "lucide-react";
import UserProfileHeader from "@/components/profile/UserProfileHeader";
import UserProfileTabs from "@/components/profile/UserProfileTabs";
import UserProfileSkeleton from "@/components/profile/UserProfileSkeleton";
import UserProfileError from "@/components/profile/UserProfileError";
import ProfileCover from "@/components/profile/ProfileCover";
import ProfileStats from "@/components/profile/ProfileStats";
import { formatPhone } from "@/utils/phoneMask";

const UserProfile = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { profile, posts, sellItems, loading, error } = useUserProfile(userId || "");

  const calculateAge = (birthdayStr: string | null) => {
    if (!birthdayStr) return null;
    const parts = birthdayStr.split('/');
    if (parts.length !== 3) return null;
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    const birthday = new Date(year, month - 1, day);
    const ageDifMs = Date.now() - birthday.getTime();
    const ageDate = new Date(ageDifMs);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const handleBackClick = () => navigate(-1);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <main className="flex-1 container max-w-4xl mx-auto px-4 pb-12 pt-6">
          <UserProfileSkeleton onBackClick={handleBackClick} />
        </main>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <main className="flex-1 container max-w-4xl mx-auto px-4 pb-12 pt-6">
          <UserProfileError onBackClick={handleBackClick} />
        </main>
      </div>
    );
  }

  const age = calculateAge(profile.birthday);
  const displayName = profile.name || "Usuário";
  const avatarUrl = profile.avatar_url 
    ? `${profile.avatar_url}?t=${Date.now()}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`;

  const displayProfile = {
    name: profile.name || '',
    email: profile.email || '',
    cpf: profile.cpf || '',
    whatsapp: profile.whatsapp || '',
    city: profile.city || '',
    neighborhood: profile.neighborhood || '',
    street: profile.street || '',
    number: profile.number || '',
    bio: profile.bio || '',
    instagram: profile.instagram || '',
    relationshipStatus: profile.relationship_status || '',
    birthday: profile.birthday || '',
    religion: profile.religion || '',
    gender: profile.gender || '',
  };

  const isProfileComplete = () => {
    const requiredFields = [
      profile.name, profile.whatsapp, profile.city,
      profile.neighborhood, profile.bio, profile.birthday, profile.gender
    ];
    return requiredFields.every(field => field && field.toString().trim() !== '');
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={handleBackClick}
        className="fixed top-20 left-4 z-50 bg-background/95 backdrop-blur-md shadow-xl border border-border/50 hover:bg-background/90 transition-all duration-300"
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>
      
      <main className="flex-1 container max-w-5xl mx-auto pb-12">
        {/* Cover Image */}
        <ProfileCover 
          coverUrl={profile.cover_url || undefined}
          isOwnProfile={false}
        />
        
        <div className="px-4 md:px-6">
          {/* Profile Header - Avatar positioned over cover */}
          <div className="-mt-20 mb-4">
            <UserProfileHeader 
              profile={profile}
              displayName={displayName}
              avatarUrl={avatarUrl}
              age={age}
            />
          </div>

          {/* Contact Info Cards */}
          <div className="w-full max-w-sm mx-auto space-y-2 mb-6">
            {/* Username */}
            {profile.username && (
              <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                <span className="text-sm text-muted-foreground shrink-0">@</span>
                <span className="text-sm text-foreground truncate">{profile.username}</span>
              </div>
            )}

            {/* WhatsApp */}
            {profile.whatsapp && (
              <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                <MessageCircleMore className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="text-sm text-foreground truncate">{formatPhone(profile.whatsapp)}</span>
              </div>
            )}

            {/* Email */}
            {profile.email && (
              <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="text-sm text-foreground truncate">{profile.email}</span>
              </div>
            )}

            {/* Instagram */}
            {profile.instagram && (
              <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                <Instagram className="w-4 h-4 text-muted-foreground shrink-0" />
                <a 
                  href={`https://instagram.com/${profile.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-foreground truncate hover:text-primary transition-colors"
                >
                  @{profile.instagram.replace('@', '')}
                </a>
              </div>
            )}
          </div>

          {/* Stats */}
          <ProfileStats 
            postsCount={posts.length}
            sellItemsCount={sellItems.length}
          />
          
          {/* Tabs */}
          <UserProfileTabs 
            userId={userId || ""}
            displayProfile={displayProfile}
            sellItems={sellItems}
            isProfileComplete={isProfileComplete()}
          />
        </div>
      </main>
    </div>
  );
};

export default UserProfile;
