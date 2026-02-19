
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { logger } from '@/utils/logger';

export const useSellItemReport = (itemId: string, userId: string | undefined) => {
  const { toast } = useToast();
  
  const reportItem = async () => {
    if (!userId) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para denunciar este anúncio.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }
    
    try {
      // Check if user has already reported this item
      const { data: existingReport, error: checkError } = await supabase
        .from('sell_item_reports')
        .select('*')
        .eq('sell_item_id', itemId)
        .eq('reporter_id', userId) as any;
      
      if (checkError) throw checkError;
      
      if (existingReport && existingReport.length > 0) {
        toast({
          title: "Já denunciado",
          description: "Você já denunciou este anúncio anteriormente.",
          duration: 3000,
        });
        return;
      }
      
      // Insert new report
      const { error } = await supabase
        .from('sell_item_reports')
        .insert({
          sell_item_id: itemId,
          reporter_id: userId
        } as any);
      
      if (error) throw error;
      
      // A ocultação automática é feita pelo trigger no banco de dados
      toast({
        title: "Anúncio denunciado",
        description: "Obrigado por ajudar a manter a comunidade segura.",
        duration: 3000,
      });
    } catch (error) {
      logger.error('Error reporting item:', error);
      toast({
        title: "Falha ao denunciar",
        description: "Ocorreu um erro ao processar sua denúncia.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };
  
  return { reportItem };
};
