
import React, { useState } from 'react';
import { UserX, FileText } from 'lucide-react';
import { DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useUserAvatar } from '@/hooks/useUserAvatar';
import { postSchema, validateInput } from '@/utils/inputValidation';

// Input limits
const TITLE_MAX_LENGTH = 200;
const CONTENT_MAX_LENGTH = 5000;
const AUTHOR_NAME_MAX_LENGTH = 100;

interface CreateTextPostProps {
  onClose: () => void;
  onPostCreated?: (newPost: any) => void;
}

const CreateTextPost: React.FC<CreateTextPostProps> = ({ onClose, onPostCreated }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { avatarUrl: profileAvatar } = useUserAvatar(user?.id);
  
  const displayName = user?.user_metadata?.name || user?.email?.split('@')[0] || "Visitante";
  // Prioriza avatar do perfil sobre o do Google
  const displayAvatar = profileAvatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(displayName) + '&background=random';
  
  const [textTitle, setTextTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [textAnonymous, setTextAnonymous] = useState(false);
  const [textAuthorName, setTextAuthorName] = useState(user ? displayName : '');
  const [uploadingText, setUploadingText] = useState(false);

  // Função para publicar post de texto
  const handlePublishText = async () => {
    try {
      setUploadingText(true);
      
      // Validate inputs using zod schema
      const authorName = textAnonymous ? 'Anônimo' : (textAuthorName.trim() || 'Anônimo');
      
      const validation = validateInput(postSchema, {
        title: textTitle,
        content: textContent || null,
        authorName: authorName,
      });
      
      if (!validation.success) {
        toast({
          title: "Erro de validação",
          description: validation.errors?.[0] || "Verifique os campos",
          variant: "destructive",
          duration: 3000,
        });
        setUploadingText(false);
        return;
      }
      
      // Inserir post no banco de dados
      // Note: now we set image to null for text-only posts
      const { data, error } = await supabase.from('posts').insert({
        title: textTitle,
        content: textContent,
        image: null, // Set to null for text-only posts
        author: user?.id || null, // Always save user ID even for anonymous posts
        author_name: authorName,
        date: new Date().toISOString(),
        is_text_only: true // Flag to identify text-only posts
      }).select();
      
      if (error) {
        console.error('Erro detalhado ao publicar post:', error);
        throw error;
      }
      
      toast({
        title: "Post publicado!",
        description: "Sua publicação de texto foi compartilhada com sucesso.",
        duration: 3000,
      });
      
      // Call the callback if provided
      if (onPostCreated && data && data.length > 0) {
        onPostCreated(data[0]);
      }
      
      // Resetar os campos
      setTextTitle('');
      setTextContent('');
      setTextAnonymous(false);
      setTextAuthorName(user ? displayName : '');
      onClose();
      
      // Recarregar a página para mostrar o novo post
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error('Erro ao publicar post:', error);
      toast({
        title: "Erro",
        description: "Não foi possível publicar seu post. Tente novamente.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setUploadingText(false);
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Publicar Texto
        </DialogTitle>
      </DialogHeader>
      
      <div className="flex items-center gap-3 mb-4">
        <Avatar className="w-10 h-10">
          {user ? (
            <AvatarImage src={displayAvatar} alt={displayName} />
          ) : (
            <div className="h-full w-full bg-slate-200 flex items-center justify-center">
              <UserX className="h-6 w-6 text-gray-500" />
            </div>
          )}
          <AvatarFallback>{user ? displayName.charAt(0) : <UserX className="h-5 w-5" />}</AvatarFallback>
        </Avatar>
        <div>
          <Badge variant="outline" className="text-xs">
            {textAnonymous ? 'Anônimo' : 'Público'}
          </Badge>
        </div>
      </div>
      
      <div className="space-y-4">
        <div>
          <Input 
            placeholder="Título da sua publicação" 
            value={textTitle}
            onChange={(e) => setTextTitle(e.target.value.slice(0, TITLE_MAX_LENGTH))}
            maxLength={TITLE_MAX_LENGTH}
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">
            {textTitle.length}/{TITLE_MAX_LENGTH}
          </p>
        </div>
        
        {!user && !textAnonymous && (
          <Input 
            placeholder="Seu nome (opcional)" 
            value={textAuthorName}
            onChange={(e) => setTextAuthorName(e.target.value.slice(0, AUTHOR_NAME_MAX_LENGTH))}
            maxLength={AUTHOR_NAME_MAX_LENGTH}
          />
        )}
        
        <div>
          <Textarea 
            placeholder="No que você está pensando?"
            value={textContent}
            onChange={(e) => setTextContent(e.target.value.slice(0, CONTENT_MAX_LENGTH))}
            className="min-h-[150px]"
            maxLength={CONTENT_MAX_LENGTH}
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">
            {textContent.length}/{CONTENT_MAX_LENGTH}
          </p>
        </div>
        
        {/* Opção de anonimato */}
        <div className="flex items-center space-x-2">
          <Checkbox 
            id="text-anonymous" 
            checked={textAnonymous}
            onCheckedChange={(checked) => 
              setTextAnonymous(checked === true)
            }
          />
          <Label htmlFor="text-anonymous">Publicar anonimamente</Label>
        </div>
      </div>
      
      <DialogFooter className="sm:justify-end">
        <Button 
          variant="outline" 
          onClick={onClose}
          disabled={uploadingText}
        >
          Cancelar
        </Button>
        <Button 
          onClick={handlePublishText}
          disabled={!textTitle || uploadingText}
        >
          {uploadingText ? 'Publicando...' : 'Publicar'}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};

export default CreateTextPost;
