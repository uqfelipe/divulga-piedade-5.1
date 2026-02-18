
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useProfileActions } from "@/hooks/profile/useProfileActions";
import { useProfileData } from "@/hooks/profile/useProfileData";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileLoadingError from "@/components/profile/ProfileLoadingError";
import AvatarUploadDialog from "@/components/profile/AvatarUploadDialog";
import { DeleteAccountDialog } from "@/components/profile/DeleteAccountDialog";
import ProfileCover from "@/components/profile/ProfileCover";
import ProfileStats from "@/components/profile/ProfileStats";
import UserProfileTabs from "@/components/profile/UserProfileTabs";
import CoverUploadDialog from "@/components/profile/CoverUploadDialog";
import Header from "@/components/Header";
import LogoutButton from "@/components/profile/LogoutButton";
import WhatsAppButton from "@/components/common/WhatsAppButton";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/utils/logger";

/**
 * Página de perfil do usuário.
 * Exibe as informações do perfil e permite editar os dados pessoais,
 * alterar a senha, fazer upload de avatar e gerenciar configurações.
 */
const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const profileActions = useProfileActions();
  const { profile, isLoading, error, refetch, displayProfile } = useProfileData();
  const { toast } = useToast();
  const [initialLoadAttempted, setInitialLoadAttempted] = useState(false);
  
  // Redireciona para a página de login se não houver usuário autenticado
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Define os dados do perfil no estado quando carregados
  useEffect(() => {
    if (profile) {
      profileActions.setName(profile.name || user?.user_metadata?.name || '');
      profileActions.setEmail(user?.email || '');
      profileActions.setAvatarUrl(profile.avatar_url || '');
      profileActions.setCpf(profile.cpf || '');
      profileActions.setWhatsapp(profile.whatsapp || '');
      profileActions.setCity(profile.city || '');
      profileActions.setNeighborhood(profile.neighborhood || '');
      profileActions.setStreet(profile.street || '');
      profileActions.setNumber(profile.number || '');
    }
  }, [profile, user]);

  // Check if we need to create a profile
  useEffect(() => {
    async function createProfileIfNeeded() {
      if (!user || isLoading || profile || initialLoadAttempted) return;
      
      setInitialLoadAttempted(true);
      
      try {
        logger.log("Checking if we need to create a profile for user:", user.id);
        
        // Create a basic profile if none exists
        const { error: createError } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            name: user.user_metadata?.name || user.email?.split('@')[0] || "Usuário",
            avatar_url: user.user_metadata?.avatar_url || "",
            email: user.email
          });
          
        if (createError) {
          logger.error("Error creating profile:", createError);
          toast({
            title: "Erro",
            description: "Não foi possível criar seu perfil. Tente novamente.",
            variant: "destructive",
          });
        } else {
          logger.log("Profile created successfully");
          // Refresh data
          refetch();
        }
      } catch (err) {
        logger.error("Error in createProfileIfNeeded:", err);
      }
    }
    
    createProfileIfNeeded();
  }, [user, profile, isLoading, refetch, initialLoadAttempted, toast]);

  const handleEditProfile = () => {
    // Fixed navigation to the edit profile page
    navigate('/edit-profile');
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      
      <main className="flex-1 container max-w-5xl mx-auto pb-12">
        {/* Componente para exibir estados de carregamento e erro */}
        <ProfileLoadingError 
          isLoading={isLoading} 
          error={error} 
          onRetry={() => refetch()} 
        />
        
        {/* Exibe conteúdo do perfil apenas quando não está carregando e não há erro */}
        {!isLoading && !error && (
          <div className="animate-fade-in">
            {/* Cover Image */}
            <ProfileCover 
              coverUrl={displayProfile.coverUrl}
              onUploadCover={() => profileActions.setCoverUploadDialogOpen(true)}
              isOwnProfile={true}
            />
            
            {/* Container com padding para o conteúdo */}
            <div className="px-4 md:px-6">
              {/* Profile Header - Avatar positioned over cover */}
              <div className="-mt-24 mb-8">
                <ProfileHeader
                  name={displayProfile.name}
                  username={displayProfile.username}
                  email={displayProfile.email}
                  avatarUrl={displayProfile.avatarUrl}
                  isVerified={profile?.is_verified || false}
                  onEditProfile={handleEditProfile}
                  onUploadAvatar={() => profileActions.setUploadDialogOpen(true)}
                />
              </div>
              
              {/* Stats Section */}
              <ProfileStats 
                postsCount={0}
                sellItemsCount={profile?.sellItems?.length || 0}
              />
              
              {/* Tabs with Profile Info and User Content */}
              <UserProfileTabs 
                userId={user?.id || ""}
                displayProfile={{
                  name: displayProfile.name,
                  email: displayProfile.email,
                  cpf: displayProfile.cpf,
                  whatsapp: displayProfile.whatsapp,
                  city: displayProfile.city,
                  neighborhood: displayProfile.neighborhood,
                  street: displayProfile.street,
                  number: displayProfile.number,
                  bio: displayProfile.bio,
                  instagram: displayProfile.instagram,
                  relationshipStatus: displayProfile.relationshipStatus,
                  birthday: displayProfile.birthday,
                  religion: displayProfile.religion,
                  gender: displayProfile.gender,
                }}
                sellItems={profile?.sellItems || []}
                isProfileComplete={true}
              />

              {/* Botões de ação */}
              <div className="mt-8 space-y-3 pb-4">
                <WhatsAppButton />
                <LogoutButton />
              </div>
            </div>
          </div>
        )}
      </main>
      
      {/* Diálogo de upload de avatar */}
      <AvatarUploadDialog
        open={profileActions.uploadDialogOpen}
        onOpenChange={profileActions.setUploadDialogOpen}
        previewUrl={profileActions.previewUrl}
        name={profileActions.name}
        loading={profileActions.loading}
        onFileChange={profileActions.handleFileChange}
        onUpload={profileActions.handleAvatarUpdate}
        hasFile={!!profileActions.avatarFile}
        onAvatarUploaded={() => refetch()}
      />

      {/* Diálogo de upload de cover */}
      <CoverUploadDialog
        open={profileActions.coverUploadDialogOpen}
        onOpenChange={profileActions.setCoverUploadDialogOpen}
        previewUrl={profileActions.coverPreviewUrl}
        loading={profileActions.coverLoading}
        onFileChange={profileActions.handleCoverFileChange}
        onUpload={profileActions.handleCoverUpdate}
        hasFile={!!profileActions.coverFile}
      />

      {/* Diálogo de confirmação de exclusão de conta */}
      <DeleteAccountDialog
        open={profileActions.deleteDialogOpen}
        onOpenChange={profileActions.setDeleteDialogOpen}
        onConfirm={profileActions.confirmDeleteAccount}
        loading={profileActions.isDeleting}
      />
    </div>
  );
};

export default Profile;
