import { useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast as sonnerToast } from "sonner";
import { useUsernameValidation } from "@/hooks/useUsernameValidation";
import { unformatPhoneNumber } from "@/utils/phoneValidator";
import { useWhatsAppAvatar } from "@/hooks/profile/useWhatsAppAvatar";
import { parseCityFromDb } from "@/utils/cityHelpers";

interface UseProfileInlineEditProps {
  userId?: string;
  displayProfile: {
    name: string;
    username?: string;
    whatsapp?: string;
  };
  profile: any;
  refetch: () => void;
  isVerified: boolean;
}

export function useProfileInlineEdit({
  userId,
  displayProfile,
  profile,
  refetch,
  isVerified,
}: UseProfileInlineEditProps) {
  const { fetchAndSetAvatar } = useWhatsAppAvatar();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { isChecking, isAvailable, validationError, checkAvailability, resetValidation } =
    useUsernameValidation(userId);

  // Name
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState("");
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  // Username
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [isUpdatingUsername, setIsUpdatingUsername] = useState(false);

  // WhatsApp
  const [isEditingWhatsapp, setIsEditingWhatsapp] = useState(false);
  const [newWhatsapp, setNewWhatsapp] = useState("");
  const [isUpdatingWhatsapp, setIsUpdatingWhatsapp] = useState(false);

  // City
  const [isEditingCity, setIsEditingCity] = useState(false);
  const [editCities, setEditCities] = useState<string[]>([]);
  const [isUpdatingCity, setIsUpdatingCity] = useState(false);

  // --- Name ---
  const handleStartEditName = useCallback(() => {
    if (isVerified) return;
    setNewName(displayProfile.name);
    setIsEditingName(true);
  }, [isVerified, displayProfile.name]);

  const handleSaveName = useCallback(async () => {
    if (!userId || !newName.trim() || newName === displayProfile.name) {
      setIsEditingName(false);
      return;
    }
    setIsUpdatingName(true);
    try {
      const { error } = await supabase.from("profiles").update({ name: newName.trim(), name_changed: true }).eq("id", userId);
      if (error) throw error;
      sonnerToast.success("Nome atualizado!");
      window.location.reload();
    } catch {
      sonnerToast.error("Erro ao atualizar o nome.");
    } finally {
      setIsUpdatingName(false);
      setIsEditingName(false);
    }
  }, [userId, newName, displayProfile.name]);

  // --- Username ---
  const handleStartEditUsername = useCallback(() => {
    if (isVerified) return;
    setNewUsername(displayProfile.username || "");
    setIsEditingUsername(true);
    if (displayProfile.username) resetValidation();
  }, [isVerified, displayProfile.username, resetValidation]);

  const handleUsernameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "");
      setNewUsername(value);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (value === displayProfile.username) {
        resetValidation();
        return;
      }
      if (value.length >= 3) {
        debounceTimerRef.current = setTimeout(() => checkAvailability(value), 500);
      } else {
        resetValidation();
      }
    },
    [displayProfile.username, resetValidation, checkAvailability]
  );

  const handleSaveUsername = useCallback(async () => {
    if (!userId || !newUsername.trim()) {
      setIsEditingUsername(false);
      return;
    }
    if (newUsername === displayProfile.username) {
      setIsEditingUsername(false);
      return;
    }
    const available = await checkAvailability(newUsername);
    if (!available) {
      sonnerToast.error("Username indisponível");
      return;
    }
    setIsUpdatingUsername(true);
    try {
      const { error } = await supabase.from("profiles").update({ username: newUsername.trim().toLowerCase() }).eq("id", userId);
      if (error) throw error;
      sonnerToast.success("Username atualizado!");
      window.location.reload();
    } catch {
      sonnerToast.error("Erro ao atualizar username.");
    } finally {
      setIsUpdatingUsername(false);
      setIsEditingUsername(false);
    }
  }, [userId, newUsername, displayProfile.username, checkAvailability]);

  const cancelEditUsername = useCallback(() => {
    setIsEditingUsername(false);
    resetValidation();
  }, [resetValidation]);

  // --- WhatsApp ---
  const handleStartEditWhatsapp = useCallback(() => {
    const raw = unformatPhoneNumber(displayProfile.whatsapp || "");
    setNewWhatsapp(raw || "55");
    setIsEditingWhatsapp(true);
  }, [displayProfile.whatsapp]);

  const handleSaveWhatsapp = useCallback(async () => {
    const digits = unformatPhoneNumber(newWhatsapp);
    if (!userId || !digits) {
      setIsEditingWhatsapp(false);
      return;
    }
    setIsUpdatingWhatsapp(true);
    try {
      const { error } = await supabase.from("profiles").update({ whatsapp: digits }).eq("id", userId);
      if (error) throw error;
      sonnerToast.success("WhatsApp atualizado!");
      refetch();
      if (!profile?.avatar_url) {
        fetchAndSetAvatar(digits, userId);
      }
    } catch {
      sonnerToast.error("Erro ao atualizar.");
    } finally {
      setIsUpdatingWhatsapp(false);
      setIsEditingWhatsapp(false);
    }
  }, [userId, newWhatsapp, profile?.avatar_url, refetch, fetchAndSetAvatar]);

  // --- City ---
  const handleStartEditCity = useCallback(() => {
    setEditCities(parseCityFromDb(profile?.city));
    setIsEditingCity(true);
  }, [profile?.city]);

  const handleSaveCity = useCallback(async () => {
    if (!userId) return;
    setIsUpdatingCity(true);
    try {
      const { error } = await supabase.from("profiles").update({ city: editCities as any }).eq("id", userId);
      if (error) throw error;
      sonnerToast.success("Cidade atualizada!");
      refetch();
    } catch {
      sonnerToast.error("Erro ao atualizar.");
    } finally {
      setIsUpdatingCity(false);
      setIsEditingCity(false);
    }
  }, [userId, editCities, refetch]);

  // Cleanup
  const cleanup = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
  }, []);

  return {
    // Name
    isEditingName,
    newName,
    setNewName,
    isUpdatingName,
    handleStartEditName,
    handleSaveName,
    setIsEditingName,

    // Username
    isEditingUsername,
    newUsername,
    isUpdatingUsername,
    isChecking,
    isAvailable,
    validationError,
    handleStartEditUsername,
    handleUsernameChange,
    handleSaveUsername,
    cancelEditUsername,

    // WhatsApp
    isEditingWhatsapp,
    newWhatsapp,
    setNewWhatsapp,
    isUpdatingWhatsapp,
    handleStartEditWhatsapp,
    handleSaveWhatsapp,
    setIsEditingWhatsapp,

    // City
    isEditingCity,
    editCities,
    setEditCities,
    isUpdatingCity,
    handleStartEditCity,
    handleSaveCity,
    setIsEditingCity,

    cleanup,
  };
}
