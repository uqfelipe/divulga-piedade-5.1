import React, { useState, useEffect, useRef } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Edit, Camera, Check, X, BadgeCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { logger } from "@/utils/logger";
import { useUsernameValidation } from "@/hooks/useUsernameValidation";
import { useUserRole } from "@/hooks/useUserRole";
import { RoleBadge } from "@/components/common/RoleBadge";
import { VerifiedBadge } from "@/components/common/VerifiedBadge";

interface ProfileHeaderProps {
  name: string;
  username?: string;
  email: string;
  avatarUrl: string;
  isVerified?: boolean;
  onEditProfile: () => void;
  onUploadAvatar: () => void;
}

/**
 * Componente que exibe o cabeçalho do perfil do usuário, incluindo avatar,
 * nome, email, com botões para editar perfil e fazer upload de avatar.
 * 
 * @param name - Nome do usuário
 * @param email - Email do usuário
 * @param avatarUrl - URL da imagem de avatar
 * @param onEditProfile - Função chamada ao clicar no botão de editar perfil
 * @param onUploadAvatar - Função chamada ao clicar no botão de upload de avatar
 */
const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  name,
  username,
  email,
  avatarUrl,
  isVerified = false,
  onEditProfile,
  onUploadAvatar,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin, isModerator } = useUserRole();
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newName, setNewName] = useState(name);
  const [newUsername, setNewUsername] = useState(username || "");
  const [isUpdating, setIsUpdating] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const { isChecking, isAvailable, validationError, checkAvailability, resetValidation } = useUsernameValidation(user?.id);
  
  // Usa o avatar fornecido ou gera um avatar com as iniciais do nome
  const displayAvatar = avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "Usuário")}&background=random`;

  const handleEditClick = () => {
    if (isVerified) {
      onEditProfile();
      return;
    }
    
    if (!isEditingName) {
      setNewName(name);
      setIsEditingName(true);
    } else {
      onEditProfile();
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewName(e.target.value);
  };

  const handleSaveName = async () => {
    if (isVerified) {
      toast.error("Usuários verificados não podem alterar o nome.");
      setIsEditingName(false);
      setNewName(name);
      return;
    }
    
    if (!user || !newName.trim() || newName === name) {
      setIsEditingName(false);
      setNewName(name);
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          name: newName.trim(),
          name_changed: true
        })
        .eq('id', user.id);

      if (error) {
        throw error;
      }

      toast.success("Nome atualizado com sucesso!");
      // Recarregar a página para mostrar as alterações
      window.location.reload();
    } catch (error) {
      logger.error("Erro ao atualizar o nome:", error);
      toast.error("Erro ao atualizar o nome. Tente novamente.");
      setNewName(name);
    } finally {
      setIsUpdating(false);
      setIsEditingName(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditingName(false);
    setNewName(name);
  };

  const handleEditUsernameClick = () => {
    if (isVerified) {
      onEditProfile();
      return;
    }
    
    setNewUsername(username || "");
    setIsEditingUsername(true);
    // Se já tem username, marca como disponível inicialmente
    if (username) {
      resetValidation();
    }
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '');
    setNewUsername(value);
    
    // Limpa o timer anterior
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // Se o username é igual ao atual, não precisa validar
    if (value === username) {
      resetValidation();
      return;
    }
    
    // Configura novo timer para validar após 500ms
    if (value.length >= 3) {
      debounceTimerRef.current = setTimeout(() => {
        checkAvailability(value);
      }, 500);
    } else {
      resetValidation();
    }
  };

  const handleSaveUsername = async () => {
    if (isVerified) {
      toast.error("Usuários verificados não podem alterar o username.");
      setIsEditingUsername(false);
      setNewUsername(username || "");
      return;
    }
    
    if (!user || !newUsername.trim()) {
      setIsEditingUsername(false);
      setNewUsername(username || "");
      return;
    }

    // Se o username não mudou, apenas fecha o modo de edição
    if (newUsername === username) {
      setIsEditingUsername(false);
      return;
    }

    // Verificar disponibilidade se mudou
    const available = await checkAvailability(newUsername);
    if (!available) {
      toast.error(validationError || "Este nome de usuário já está em uso");
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          username: newUsername.trim().toLowerCase()
        })
        .eq('id', user.id);

      if (error) {
        throw error;
      }

      toast.success("Nome de usuário atualizado com sucesso!");
      window.location.reload();
    } catch (error) {
      logger.error("Erro ao atualizar o nome de usuário:", error);
      toast.error("Erro ao atualizar o nome de usuário. Tente novamente.");
      setNewUsername(username || "");
    } finally {
      setIsUpdating(false);
      setIsEditingUsername(false);
    }
  };

  const handleCancelUsernameEdit = () => {
    setIsEditingUsername(false);
    setNewUsername(username || "");
    resetValidation();
    // Limpa o timer se existir
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
  };

  // Limpar timer quando componente desmontar
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="w-full">
      <div className="flex flex-col items-center relative">
        {/* Avatar do usuário com botão para upload - positioned over cover */}
        <div className="relative mb-6">
          <div className="relative">
            <Avatar key={displayAvatar} className="w-40 h-40 border-[6px] border-background shadow-2xl ring-2 ring-primary/20 transition-all duration-300 hover:ring-primary/40 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
              <AvatarImage src={displayAvatar} className="object-cover" />
              <AvatarFallback className="text-4xl font-bold bg-gradient-to-br from-primary/20 to-primary/10 text-primary">
                {name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            {/* Decorative glow effect */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/30 to-transparent blur-xl -z-10 opacity-50" />
          </div>
          <button 
            className="absolute bottom-2 right-2 bg-primary text-primary-foreground p-3 rounded-full shadow-xl transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:bg-primary/90 ring-2 ring-background"
            onClick={onUploadAvatar}
            aria-label="Upload avatar"
          >
            <Camera className="w-5 h-5" />
          </button>
        </div>
        
        {/* Informações principais do usuário */}
        <div className="text-center w-full max-w-md">
          <div className="flex items-center justify-center">
            {isEditingName ? (
              <div className="flex items-center space-x-2 bg-muted/50 backdrop-blur-sm p-1.5 rounded-full shadow-md">
                <Input
                  value={newName}
                  onChange={handleNameChange}
                  className="w-56 text-center h-10 rounded-full border-primary/30 focus-visible:ring-primary"
                  autoFocus
                  disabled={isUpdating}
                  placeholder="Seu nome"
                />
                <Button 
                  size="sm"
                  variant="ghost"
                  className="p-2 text-green-600 hover:text-green-700 hover:bg-green-100/50 rounded-full"
                  onClick={handleSaveName}
                  disabled={isUpdating}
                  aria-label="Salvar nome"
                >
                  <Check className="w-5 h-5" />
                </Button>
                <Button 
                  size="sm"
                  variant="ghost"
                  className="p-2 text-red-600 hover:text-red-700 hover:bg-red-100/50 rounded-full"
                  onClick={handleCancelEdit}
                  disabled={isUpdating}
                  aria-label="Cancelar edição"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              <>
                <h2 className="text-3xl font-bold text-foreground">{name}</h2>
                {isVerified && <VerifiedBadge size={20} />}
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-1 p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full transition-all"
                  onClick={handleEditClick}
                  aria-label={isVerified ? "Usuários verificados não podem editar o nome" : "Editar nome"}
                  title={isVerified ? "Usuários verificados não podem editar o nome" : "Editar nome"}
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
          
          {/* Username Section */}
          <div className="flex items-center justify-center mt-1">
            {isEditingUsername ? (
              <div className="flex items-center space-x-2 bg-background/70 backdrop-blur-sm p-1 rounded-full shadow-sm">
                <div className="relative">
                  <Input
                    value={newUsername}
                    onChange={handleUsernameChange}
                    className="w-56 text-center h-9 rounded-full border-primary/20 focus-visible:ring-primary shadow-sm transition-all pl-6"
                    autoFocus
                    disabled={isUpdating || isChecking}
                    placeholder="seu_username"
                    maxLength={12}
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                  {isChecking && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
                    </div>
                  )}
                </div>
                <Button 
                  size="sm"
                  variant="ghost"
                  className="p-2 text-green-600 dark:text-green-500 hover:text-green-700 hover:bg-green-100/50 dark:hover:bg-green-900/20 rounded-full transition-colors"
                  onClick={handleSaveUsername}
                  disabled={
                    isUpdating || 
                    isChecking || 
                    (newUsername !== username && (validationError !== null || isAvailable === false)) ||
                    newUsername.length < 3
                  }
                  aria-label="Salvar username"
                >
                  <Check className="w-5 h-5" />
                </Button>
                <Button 
                  size="sm"
                  variant="ghost"
                  className="p-2 text-red-600 dark:text-red-500 hover:text-red-700 hover:bg-red-100/50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                  onClick={handleCancelUsernameEdit}
                  disabled={isUpdating || isChecking}
                  aria-label="Cancelar edição"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              <>
                {username ? (
                  <>
                    <p className="text-sm text-muted-foreground">@{username}</p>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-1 p-1 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-full transition-all"
                      onClick={handleEditUsernameClick}
                      aria-label={isVerified ? "Usuários verificados não podem editar o username" : "Editar username"}
                      title={isVerified ? "Usuários verificados não podem editar o username" : "Editar username"}
                    >
                      <Edit className="w-3 h-3" />
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs text-muted-foreground hover:text-primary"
                    onClick={handleEditUsernameClick}
                  >
                    + Adicionar username
                  </Button>
                )}
              </>
            )}
          </div>
          {isEditingUsername && (
            <div className="mt-1 text-xs min-h-[16px]">
              {isChecking && (
                <span className="text-muted-foreground">Verificando...</span>
              )}
              {!isChecking && newUsername === username && newUsername.length >= 3 && (
                <span className="text-muted-foreground">Username atual</span>
              )}
              {!isChecking && newUsername !== username && validationError && (
                <span className="text-destructive">{validationError}</span>
              )}
              {!isChecking && newUsername !== username && !validationError && isAvailable && (
                <span className="text-green-600">✓ Disponível</span>
              )}
            </div>
          )}
          
          <p className="text-muted-foreground mt-1.5">{email}</p>
          
          {/* Role Badge */}
          {(isAdmin || isModerator) && (
            <div className="mt-3 flex justify-center">
              <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="md" showLabel={true} />
            </div>
          )}
          
          {/* Get Verified Button */}
          {!isVerified && (
            <div className="mt-3 flex justify-center">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs border-primary/30 text-primary hover:bg-primary/10"
                onClick={() => navigate('/verificado-pagamento')}
              >
                <BadgeCheck className="w-4 h-4" />
                Obter Verificado
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;
