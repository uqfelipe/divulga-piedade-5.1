import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";

export const getUserIP = async (): Promise<string | null> => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    logger.error('Erro ao obter IP:', error);
    return null;
  }
};

export const updateUserIP = async (userId: string) => {
  const ip = await getUserIP();
  if (ip) {
    const { error } = await supabase
      .from('profiles')
      .update({ ip_rede: ip } as any)
      .eq('id', userId);

    if (error) {
      logger.error('Erro ao atualizar IP:', error);
    }
  }
};
