import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { logger } from "@/utils/logger";

/**
 * Hook para buscar automaticamente a foto de perfil do WhatsApp
 * e atualizar no perfil do usuário (somente se não tiver foto manual).
 */
export const useWhatsAppAvatar = () => {
  const queryClient = useQueryClient();

  const fetchAndSetAvatar = useCallback(async (whatsappNumber: string, userId: string) => {
    if (!whatsappNumber || !userId) return;

    // Limpa o número, mantém só dígitos
    const cleanPhone = whatsappNumber.replace(/\D/g, '');

    // Adiciona código do país se não tiver
    const phoneWithCountry = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;

    if (phoneWithCountry.length < 12 || phoneWithCountry.length > 13) {
      logger.log("WhatsApp number invalid for avatar fetch:", phoneWithCountry);
      return;
    }

    try {
      // Verificar se o usuário já tem avatar
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('avatar_url')
        .eq('id', userId)
        .maybeSingle();

      // Se já tem avatar, não sobrescrever
      if (currentProfile?.avatar_url) {
        logger.log("User already has avatar, skipping WhatsApp fetch");
        return;
      }

      // Chamar a edge function
      const { data, error } = await supabase.functions.invoke('fetch-whatsapp-avatar', {
        body: { phone: phoneWithCountry },
      });

      if (error) {
        logger.error("Error fetching WhatsApp avatar:", error);
        return;
      }

      const avatarUrl = data?.avatar_url;
      if (!avatarUrl) {
        logger.log("No WhatsApp avatar found for:", phoneWithCountry);
        return;
      }

      // Atualizar o perfil com a foto do WhatsApp
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', userId);

      if (updateError) {
        logger.error("Error updating avatar from WhatsApp:", updateError);
        return;
      }

      logger.log("WhatsApp avatar set successfully");

      // Invalidar cache do perfil
      await queryClient.invalidateQueries({ queryKey: ['profile', userId] });
    } catch (err) {
      logger.error("Error in fetchAndSetAvatar:", err);
    }
  }, [queryClient]);

  return { fetchAndSetAvatar };
};
