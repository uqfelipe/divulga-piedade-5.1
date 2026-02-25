
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cityToDisplay, parseCityFromDb } from "@/utils/cityHelpers";
import { useAuth } from "@/contexts/AuthContext";
import { useProfileActions } from "@/hooks/profile/useProfileActions";
import { useProfileData } from "@/hooks/profile/useProfileData";
import ProfileLoadingError from "@/components/profile/ProfileLoadingError";
import AvatarUploadDialog from "@/components/profile/AvatarUploadDialog";
import { DeleteAccountDialog } from "@/components/profile/DeleteAccountDialog";
import CoverUploadDialog from "@/components/profile/CoverUploadDialog";
import Header from "@/components/Header";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/utils/logger";
import { formatPhoneNumber as formatPhone, unformatPhoneNumber as unformatPhone } from "@/utils/phoneValidator";
import { useWhatsAppAvatar } from "@/hooks/profile/useWhatsAppAvatar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Camera, Mail, ShieldCheck, MessageCircle, LogOut, ChevronRight, BadgeCheck, Edit, Check, X, Clock, Crown, MessageCircleMore, Megaphone, MapPin } from "lucide-react";
import CityMultiSelect from "@/components/auth/CityMultiSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VerifiedBadge } from "@/components/common/VerifiedBadge";
import { useUserRole } from "@/hooks/useUserRole";
import { RoleBadge } from "@/components/common/RoleBadge";
import { useUsernameValidation } from "@/hooks/useUsernameValidation";
import { toast as sonnerToast } from "sonner";
import ElegantAlert from "@/components/common/ElegantAlert";
import { cleanLogout } from "@/utils/cleanLogout";
import { useRef } from "react";
import { isVerifiedActive, getVerifiedDaysRemaining, getVerifiedProgress } from "@/utils/verifiedStatus";
import LinkedProviders from "@/components/profile/LinkedProviders";

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const profileActions = useProfileActions();
  const { profile, isLoading, error, refetch, displayProfile } = useProfileData();
  const { toast } = useToast();
  const { fetchAndSetAvatar } = useWhatsAppAvatar();
  const [initialLoadAttempted, setInitialLoadAttempted] = useState(false);
  const { isAdmin, isModerator } = useUserRole();

  // WhatsApp editing
  const [isEditingWhatsapp, setIsEditingWhatsapp] = useState(false);
  const [newWhatsapp, setNewWhatsapp] = useState("");
  const [isUpdatingWhatsapp, setIsUpdatingWhatsapp] = useState(false);

  // Name editing
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState("");
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  // Username editing
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [isUpdatingUsername, setIsUpdatingUsername] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { isChecking, isAvailable, validationError, checkAvailability, resetValidation } = useUsernameValidation(user?.id);

  // City editing
  const [isEditingCity, setIsEditingCity] = useState(false);
  const [editCities, setEditCities] = useState<string[]>([]);
  const [isUpdatingCity, setIsUpdatingCity] = useState(false);

  // Logout
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  useEffect(() => {
    if (profile) {
      profileActions.setName(profile.name || user?.name || '');
      profileActions.setEmail(user?.email || '');
      profileActions.setAvatarUrl(profile.avatar_url || '');
      profileActions.setCpf(profile.cpf || '');
      profileActions.setWhatsapp(profile.whatsapp || '');
      profileActions.setCity(cityToDisplay(profile.city));
      profileActions.setNeighborhood(profile.neighborhood || '');
      profileActions.setStreet(profile.street || '');
      profileActions.setNumber(profile.number || '');
    }
  }, [profile, user]);

  useEffect(() => {
    async function createProfileIfNeeded() {
      if (!user || isLoading || profile || initialLoadAttempted) return;
      setInitialLoadAttempted(true);
      try {
        const { error: createError } = await supabase.
        from('profiles').
        insert({
          id: user.id,
          name: user.name || user.email?.split('@')[0] || "Usuário",
          avatar_url: user.avatarUrl || "",
          email: user.email
        });
        if (createError) {
          logger.error("Error creating profile:", createError);
        } else {
          refetch();
        }
      } catch (err) {
        logger.error("Error in createProfileIfNeeded:", err);
      }
    }
    createProfileIfNeeded();
  }, [user, profile, isLoading, refetch, initialLoadAttempted]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const isVerified = isVerifiedActive(profile?.is_verified, profile?.verified_expires_at);
  const verifiedDaysRemaining = getVerifiedDaysRemaining(profile?.verified_expires_at);
  const verifiedProgress = getVerifiedProgress(profile?.verified_at, profile?.verified_expires_at);
  const displayAvatar = displayProfile.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayProfile.name || "U")}&background=random`;

  // Name handlers
  const handleStartEditName = () => {
    if (isVerified) return;
    setNewName(displayProfile.name);
    setIsEditingName(true);
  };
  const handleSaveName = async () => {
    if (!user || !newName.trim() || newName === displayProfile.name) {
      setIsEditingName(false);
      return;
    }
    setIsUpdatingName(true);
    try {
      const { error } = await supabase.from('profiles').update({ name: newName.trim(), name_changed: true }).eq('id', user.id);
      if (error) throw error;
      sonnerToast.success("Nome atualizado!");
      window.location.reload();
    } catch {
      sonnerToast.error("Erro ao atualizar o nome.");
    } finally {
      setIsUpdatingName(false);
      setIsEditingName(false);
    }
  };

  // Username handlers
  const handleStartEditUsername = () => {
    if (isVerified) return;
    setNewUsername(displayProfile.username || "");
    setIsEditingUsername(true);
    if (displayProfile.username) resetValidation();
  };
  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '');
    setNewUsername(value);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    if (value === displayProfile.username) {resetValidation();return;}
    if (value.length >= 3) {
      debounceTimerRef.current = setTimeout(() => checkAvailability(value), 500);
    } else {
      resetValidation();
    }
  };
  const handleSaveUsername = async () => {
    if (!user || !newUsername.trim()) {setIsEditingUsername(false);return;}
    if (newUsername === displayProfile.username) {setIsEditingUsername(false);return;}
    const available = await checkAvailability(newUsername);
    if (!available) {sonnerToast.error("Username indisponível");return;}
    setIsUpdatingUsername(true);
    try {
      const { error } = await supabase.from('profiles').update({ username: newUsername.trim().toLowerCase() }).eq('id', user.id);
      if (error) throw error;
      sonnerToast.success("Username atualizado!");
      window.location.reload();
    } catch {
      sonnerToast.error("Erro ao atualizar username.");
    } finally {
      setIsUpdatingUsername(false);
      setIsEditingUsername(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    await cleanLogout();
    navigate("/login");
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      
      <main className="flex-1">
        <ProfileLoadingError isLoading={isLoading} error={error} onRetry={() => refetch()} />
        
        {!isLoading && !error &&
        <div className="animate-fade-in">
            {/* Gradient Cover */}
            <div className="relative w-full h-44 md:h-52">
              {displayProfile.coverUrl ?
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${displayProfile.coverUrl})` }} /> :


            <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/60 to-primary/40" />
            }
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/20" />
              
              {/* Cover upload button */}
              <Button
              size="sm"
              variant="ghost"
              className="absolute top-3 right-3 bg-background/50 backdrop-blur-sm text-foreground hover:bg-background/70 text-xs"
              onClick={() => profileActions.setCoverUploadDialogOpen(true)}>

                <Camera className="w-3.5 h-3.5 mr-1.5" />
                Capa
              </Button>
            </div>

            {/* Avatar overlapping cover */}
            <div className="flex flex-col items-center -mt-20 relative z-10 px-4">
              <div className="relative">
                <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
                  <AvatarImage src={displayAvatar} className="object-cover" />
                  <AvatarFallback className="text-3xl font-bold bg-primary/20 text-primary">
                    {displayProfile.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                {/* Online indicator */}
                <div className="absolute bottom-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-background" />
                {/* Camera button */}
                <button
                className="absolute bottom-0 left-0 bg-primary text-primary-foreground p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
                onClick={() => profileActions.setUploadDialogOpen(true)}>

                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Name */}
              <div className="mt-3 flex items-center gap-1">
                {isEditingName ?
              <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-full">
                    <Input value={newName} onChange={(e) => setNewName(e.target.value)} className="w-48 text-center h-8 rounded-full text-sm" autoFocus disabled={isUpdatingName} />
                    <Button size="icon" variant="ghost" className="h-7 w-7 text-green-600 rounded-full" onClick={handleSaveName} disabled={isUpdatingName}><Check className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive rounded-full" onClick={() => setIsEditingName(false)} disabled={isUpdatingName}><X className="w-4 h-4" /></Button>
                  </div> :

              <>
                    <h1 className="text-xl font-bold text-foreground">{displayProfile.name}</h1>
                    {isVerified && <VerifiedBadge size={18} />}
                    {!isVerified &&
                <button onClick={handleStartEditName} className="p-1 text-muted-foreground hover:text-primary transition-colors">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                }
                  </>
              }
              </div>

              {/* Plan Badge */}
              <div className={`mt-2 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
            isVerified ?
            'bg-green-500/10 text-green-600' :
            'bg-muted text-muted-foreground'}`
            }>
                {isVerified ?
              <>
                    <Crown className="w-3.5 h-3.5" />
                    Plano Verificado
                  </> :

              <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Plano Free
                  </>
              }
              </div>

              {/* Role Badge */}
              {(isAdmin || isModerator) &&
            <div className="mt-2">
                  <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="md" showLabel={true} />
                </div>
            }

              {/* Get Verified / Verified Status Card */}
              <div className="mt-4 w-full max-w-sm">
              {isVerified ?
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
                            {verifiedDaysRemaining > 0 ?
                          `Expira em ${verifiedDaysRemaining} dia${verifiedDaysRemaining !== 1 ? 's' : ''}` :
                          'Expirando hoje'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-4 pb-3">
                    <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                      <div
                      className="h-full bg-white/80 rounded-full transition-all"
                      style={{ width: `${verifiedProgress}%` }} />

                    </div>
                    <p className="text-[10px] text-white/60 mt-1 text-right">{verifiedProgress}% restante</p>
                  </div>
                  {verifiedDaysRemaining <= 7 &&
                <button
                  onClick={() => navigate('/verificado-pagamento')}
                  className="w-full bg-white/15 px-4 py-2.5 text-center text-xs font-medium text-white hover:bg-white/25 transition-colors">

                      Renovar Selo Verificado
                    </button>
                }
                </div> :

              <button
                onClick={() => navigate('/verificado-pagamento')}
                className="w-full mb-2 bg-gradient-to-br from-primary via-primary/90 to-primary/70 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] text-left">

                  <div className="p-4 pb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
                        <ShieldCheck className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm">Obter Selo Verificado</p>
                        <p className="text-[11px] text-white/80">Destaque-se na plataforma</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/70" />
                  </div>
                  <div className="bg-black/10 px-4 py-2.5 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-white/80" />
                      <p className="text-xs text-white/90">Publicar anúncios sem pagar taxa</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-white/80" />
                      <p className="text-xs text-white/90">Editar publicações depois de postadas</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-white/80" />
                      <p className="text-xs text-white/90">Alterar todas as informações do anúncio</p>
                    </div>
                  </div>
                </button>
              }
              </div>

              {/* Username, WhatsApp & Email Cards */}
              <div className="mt-2 w-full max-w-sm space-y-2">
                {/* Username */}
                <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                  <span className="text-sm text-muted-foreground shrink-0">@</span>
                  {isEditingUsername ?
                <div className="flex items-center gap-2 flex-1 min-w-0">
                      <input
                    value={newUsername}
                    onChange={handleUsernameChange}
                    className="text-sm text-foreground bg-transparent border-none outline-none flex-1 min-w-0"
                    autoFocus
                    disabled={isUpdatingUsername}
                    maxLength={12}
                    placeholder="username" />

                      <Button size="icon" variant="ghost" className="h-6 w-6 text-green-600 shrink-0" onClick={handleSaveUsername} disabled={isUpdatingUsername || isChecking || newUsername !== displayProfile.username && (!!validationError || isAvailable === false) || newUsername.length < 3}><Check className="w-3.5 h-3.5" /></Button>
                      <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive shrink-0" onClick={() => {setIsEditingUsername(false);resetValidation();}}><X className="w-3.5 h-3.5" /></Button>
                    </div> :

                <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-sm text-foreground truncate">{displayProfile.username || "Adicionar username"}</span>
                      {!isVerified &&
                  <button onClick={handleStartEditUsername} className="p-0.5 text-muted-foreground hover:text-primary transition-colors shrink-0 ml-auto">
                          <Edit className="w-3 h-3" />
                        </button>
                  }
                    </div>
                }
                </div>
                {isEditingUsername &&
              <div className="text-center">
                    {isChecking && <span className="text-xs text-muted-foreground">Verificando...</span>}
                    {!isChecking && newUsername !== displayProfile.username && validationError && <span className="text-xs text-destructive">{validationError}</span>}
                    {!isChecking && newUsername !== displayProfile.username && !validationError && isAvailable && <span className="text-xs text-green-600">✓ Disponível</span>}
                  </div>
              }

                {/* WhatsApp editable */}
                <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                  <MessageCircleMore className="w-4 h-4 text-muted-foreground shrink-0" />
                  {isEditingWhatsapp ?
                <div className="flex items-center gap-2 flex-1 min-w-0">
                      <input
                    value={formatPhone(newWhatsapp)}
                    onChange={(e) => setNewWhatsapp(unformatPhone(e.target.value))}
                    className="text-sm text-foreground bg-transparent border-none outline-none flex-1 min-w-0"
                    autoFocus
                    disabled={isUpdatingWhatsapp}
                    maxLength={19}
                    placeholder="+55 33 99999-9999" />

                      <Button size="icon" variant="ghost" className="h-6 w-6 text-green-600 shrink-0" onClick={async () => {
                    const digits = unformatPhone(newWhatsapp);
                    if (!user || !digits) {setIsEditingWhatsapp(false);return;}
                    setIsUpdatingWhatsapp(true);
                    try {
                      const { error } = await supabase.from('profiles').update({ whatsapp: digits }).eq('id', user.id);
                      if (error) throw error;
                      sonnerToast.success("WhatsApp atualizado!");
                      refetch();
                      // Buscar foto do WhatsApp se não tiver avatar
                      if (!profile?.avatar_url) {
                        fetchAndSetAvatar(digits, user.id);
                      }
                    } catch {sonnerToast.error("Erro ao atualizar.");} finally
                    {setIsUpdatingWhatsapp(false);setIsEditingWhatsapp(false);}
                  }} disabled={isUpdatingWhatsapp}><Check className="w-3.5 h-3.5" /></Button>
                      <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive shrink-0" onClick={() => setIsEditingWhatsapp(false)} disabled={isUpdatingWhatsapp}><X className="w-3.5 h-3.5" /></Button>
                    </div> :

                <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-sm text-foreground truncate">{displayProfile.whatsapp ? formatPhone(displayProfile.whatsapp) : "Adicionar WhatsApp"}</span>
                      <button onClick={() => {const raw = unformatPhone(displayProfile.whatsapp || "");setNewWhatsapp(raw || "55");setIsEditingWhatsapp(true);}} className="p-0.5 text-muted-foreground hover:text-primary transition-colors shrink-0 ml-auto">
                        <Edit className="w-3 h-3" />
                      </button>
                    </div>
                }
                </div>
                <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                  <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-sm text-foreground truncate">{displayProfile.email}</span>
                </div>

                {/* City editable */}
                <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                  <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                  {isEditingCity ? (
                    <div className="flex flex-col gap-2 flex-1 min-w-0">
                      <CityMultiSelect
                        value={editCities}
                        onChange={(cities) => {
                          if (cities.length === 0) return;
                          setEditCities(cities);
                        }}
                        disabled={isUpdatingCity}
                        error={editCities.length === 0}
                      />
                      <div className="flex items-center gap-1 justify-end">
                        <Button size="icon" variant="ghost" className="h-6 w-6 text-green-600 shrink-0" disabled={isUpdatingCity || editCities.length === 0} onClick={async () => {
                          if (!user) return;
                          setIsUpdatingCity(true);
                          try {
                            const { error } = await supabase.from('profiles').update({ city: editCities as any }).eq('id', user.id);
                            if (error) throw error;
                            sonnerToast.success("Cidade atualizada!");
                            refetch();
                          } catch { sonnerToast.error("Erro ao atualizar."); } finally {
                            setIsUpdatingCity(false);
                            setIsEditingCity(false);
                          }
                        }}><Check className="w-3.5 h-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive shrink-0" onClick={() => setIsEditingCity(false)} disabled={isUpdatingCity}><X className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-sm text-foreground truncate">{cityToDisplay(profile?.city) || "Adicionar cidade"}</span>
                      <button onClick={() => { setEditCities(parseCityFromDb(profile?.city)); setIsEditingCity(true); }} className="p-0.5 text-muted-foreground hover:text-primary transition-colors shrink-0 ml-auto">
                        <Edit className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="px-4 mt-6 pb-8 max-w-sm mx-auto">

              {/* Contas Conectadas */}
              <div className="mb-6">
                <LinkedProviders />
              </div>

              {/* Menu Items */}
              <div className="space-y-1">
                {/* Verificação - only show if verified */}
                {isVerified &&
              <button
                onClick={() => navigate('/verificado-pagamento')}
                className="w-full flex items-center gap-3.5 px-3 py-3.5 rounded-xl hover:bg-muted/50 transition-colors">

                    <div className="bg-green-500/10 p-2 rounded-lg">
                      <ShieldCheck className="w-4.5 h-4.5 text-green-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-foreground">Verificação</p>
                      <p className="text-xs text-muted-foreground">Status da sua conta</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>
              }




                {/* Anunciar Promoção */}
                <button
                onClick={() => navigate('/anunciar-promocao')}
                className="w-full flex items-center gap-3.5 px-3 py-3.5 rounded-xl hover:bg-muted/50 transition-colors">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <Megaphone className="w-4.5 h-4.5 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground">Anunciar Promoção</p>
                    <p className="text-xs text-muted-foreground">Banner no carrossel por R$ 100,00</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>

                {/* Suporte */}
                <a
                href="https://wa.me/5533996539565?text=Olá, preciso de suporte"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-3.5 px-3 py-3.5 rounded-xl hover:bg-muted/50 transition-colors">

                  <div className="bg-green-500/10 p-2 rounded-lg">
                    <MessageCircle className="w-4.5 h-4.5 text-green-600" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground">Suporte</p>
                    <p className="text-xs text-muted-foreground">Fale com nossa equipe</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </a>

                {/* Sair da conta */}
                <button
                onClick={() => setShowLogoutAlert(true)}
                className="w-full flex items-center gap-3.5 px-3 py-3.5 rounded-xl hover:bg-destructive/5 transition-colors">

                  <div className="bg-destructive/10 p-2 rounded-lg">
                    <LogOut className="w-4.5 h-4.5 text-destructive" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-destructive">Sair da conta</p>
                    <p className="text-xs text-muted-foreground">Encerrar sessão atual</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          </div>
        }
      </main>
      
      {/* Dialogs */}
      <AvatarUploadDialog
        open={profileActions.uploadDialogOpen}
        onOpenChange={profileActions.setUploadDialogOpen}
        previewUrl={profileActions.previewUrl}
        name={profileActions.name}
        loading={profileActions.loading}
        onFileChange={profileActions.handleFileChange}
        onUpload={profileActions.handleAvatarUpdate}
        hasFile={!!profileActions.avatarFile}
        onAvatarUploaded={() => refetch()} />

      <CoverUploadDialog
        open={profileActions.coverUploadDialogOpen}
        onOpenChange={profileActions.setCoverUploadDialogOpen}
        previewUrl={profileActions.coverPreviewUrl}
        loading={profileActions.coverLoading}
        onFileChange={profileActions.handleCoverFileChange}
        onUpload={profileActions.handleCoverUpdate}
        hasFile={!!profileActions.coverFile} />

      <DeleteAccountDialog
        open={profileActions.deleteDialogOpen}
        onOpenChange={profileActions.setDeleteDialogOpen}
        onConfirm={profileActions.confirmDeleteAccount}
        loading={profileActions.isDeleting} />

      <ElegantAlert
        isOpen={showLogoutAlert}
        onClose={() => setShowLogoutAlert(false)}
        title="Sair da conta"
        message="Tem certeza que deseja sair da sua conta?"
        onConfirm={handleLogout}
        confirmText="Sair agora"
        cancelText="Cancelar"
        type="confirm" />

    </div>);

};

export default Profile;