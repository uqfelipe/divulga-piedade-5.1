
import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUserProfile } from "@/hooks/useUserProfile";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageCircleMore, Mail, Instagram, ShieldCheck, Crown, BadgeCheck, Clock, ChevronRight } from "lucide-react";
import UserProfileHeader from "@/components/profile/UserProfileHeader";
import UserProfileTabs from "@/components/profile/UserProfileTabs";
import UserProfileSkeleton from "@/components/profile/UserProfileSkeleton";
import UserProfileError from "@/components/profile/UserProfileError";
import ProfileCover from "@/components/profile/ProfileCover";
import ProfileStats from "@/components/profile/ProfileStats";
import { formatPhone } from "@/utils/phoneMask";
import { isVerifiedActive, getVerifiedDaysRemaining, getVerifiedProgress } from "@/utils/verifiedStatus";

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

  const isVerified = isVerifiedActive(profile.is_verified, profile.verified_expires_at);
  const verifiedDaysRemaining = getVerifiedDaysRemaining(profile.verified_expires_at);
  const verifiedProgress = getVerifiedProgress(profile.verified_at, profile.verified_expires_at);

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
      
      <main className="flex-1">
        <div className="animate-fade-in">
          {/* Cover */}
          <div className="relative w-full h-44 md:h-52">
            {profile.cover_url ? (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${profile.cover_url})` }}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/60 to-primary/40" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/20" />
          </div>

          {/* Avatar overlapping cover */}
          <div className="flex flex-col items-center -mt-20 relative z-10 px-4">
            <UserProfileHeader 
              profile={profile}
              displayName={displayName}
              avatarUrl={avatarUrl}
              age={age}
            />

            {/* Verified Status Card */}
            <div className="mt-4 w-full max-w-sm">
              {isVerified ? (
                <div className="w-full mb-2 bg-gradient-to-br from-green-600 via-green-500 to-emerald-500 rounded-2xl overflow-hidden shadow-lg">
                  <div className="p-4 pb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
                        <BadgeCheck className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">Selo Verificado Ativo</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-white/80" />
                          <p className="text-[11px] text-white/80">
                            {verifiedDaysRemaining > 0
                              ? `Expira em ${verifiedDaysRemaining} dia${verifiedDaysRemaining !== 1 ? 's' : ''}`
                              : 'Expirando hoje'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 pb-3">
                    <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white/80 rounded-full transition-all"
                        style={{ width: `${verifiedProgress}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-white/60 mt-1 text-right">{verifiedProgress}% restante</p>
                  </div>
                </div>
              ) : (
                <div className="w-full mb-2 bg-gradient-to-br from-primary via-primary/90 to-primary/70 rounded-2xl overflow-hidden shadow-lg text-left">
                  <div className="p-4 pb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
                        <ShieldCheck className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">Plano Free</p>
                        <p className="text-[11px] text-white/80">Sem selo verificado</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Contact Info Cards */}
            <div className="mt-2 w-full max-w-sm space-y-2">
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
          </div>

          {/* Content below */}
          <div className="px-4 md:px-6 mt-6 max-w-sm mx-auto pb-12">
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
        </div>
      </main>
    </div>
  );
};

export default UserProfile;
