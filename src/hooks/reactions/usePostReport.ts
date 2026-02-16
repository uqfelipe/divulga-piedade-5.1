
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const usePostReport = (postId: string, userId: string | undefined) => {
  const { toast } = useToast();
  
  const reportPost = async () => {
    if (!userId) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para denunciar esta publicação.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }
    
    try {
      const { data: existingReport, error: checkError } = await supabase
        .from('post_reports')
        .select('id')
        .eq('post_id', postId)
        .eq('reporter_id', userId) as any;
      
      if (checkError) throw checkError;
      
      if (existingReport && existingReport.length > 0) {
        toast({
          title: "Já denunciado",
          description: "Você já denunciou esta publicação anteriormente.",
          duration: 3000,
        });
        return;
      }
      
      // Buscar informações do post antes de criar a denúncia
      const { data: postData, error: postError } = await supabase
        .from('posts')
        .select('id, title, content, author')
        .eq('id', postId)
        .single();
      
      if (postError) throw postError;

      const { error } = await supabase
        .from('post_reports')
        .insert({
          post_id: postId,
          reporter_id: userId
        } as any);
      
      if (error) throw error;

      // Criar notificação para o autor do post (apenas se não existir uma já)
      if (postData?.author) {
        const { data: existingNotification } = await supabase
          .from('notifications')
          .select('id')
          .eq('user_id', postData.author)
          .eq('related_type', 'post')
          .eq('related_id', postId)
          .eq('type', 'report')
          .maybeSingle();
        
        if (!existingNotification) {
          const postTitle = postData.title || postData.content?.substring(0, 50) || 'Sua publicação';
          const truncatedTitle = postTitle.length > 50 ? `${postTitle.substring(0, 50)}...` : postTitle;
          
          await supabase
            .from('notifications')
            .insert({
              user_id: postData.author,
              title: 'Denúncia recebida',
              message: `Sua publicação foi denunciada: "${truncatedTitle}"`,
              type: 'report',
              action_url: `/my-posts?highlight=${postId}`,
              related_type: 'post',
              related_id: postId,
              can_delete: true
            });
        }
      }
      
      toast({
        title: "Publicação denunciada",
        description: "Obrigado por ajudar a manter a comunidade segura.",
        duration: 3000,
      });
      
      const { data: reportCount, error: countError } = await supabase
        .from('post_reports')
        .select('id', { count: 'exact' })
        .eq('post_id', postId);
      
      if (countError) throw countError;
      
      if (reportCount && reportCount.length >= 30) {
        await supabase
          .from('posts')
          .update({ is_hidden: true })
          .eq('id', postId);
      }
    } catch (error) {
      console.error('Error reporting post:', error);
      toast({
        title: "Falha ao denunciar",
        description: "Ocorreu um erro ao processar sua denúncia.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };
  
  return { reportPost };
};
