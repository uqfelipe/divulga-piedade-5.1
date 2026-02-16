import React, { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { X, PlusCircle, BarChart2 } from 'lucide-react';
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { handleAddOption, handleRemoveOption, handleOptionChange } from './helpers/pollHelpers';
import useProfileData from '@/hooks/profile/useProfileData';

interface CreatePhotoPostProps {
  onClose: () => void;
  onPostCreated?: (newPost: any) => void;
}

const CreatePhotoPost: React.FC<CreatePhotoPostProps> = ({ onClose, onPostCreated }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [hasPoll, setHasPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [isLoading, setIsLoading] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { profile } = useProfileData();

  const addPollOption = () => handleAddOption(pollOptions, setPollOptions);
  const removePollOption = (index: number) => handleRemoveOption(index, pollOptions, setPollOptions);
  const changePollOption = (index: number, value: string) => handleOptionChange(index, value, pollOptions, setPollOptions);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast({
        title: "Título obrigatório",
        description: "Por favor, informe um título para a sua publicação.",
        variant: "destructive"
      });
      return;
    }

    if (hasPoll) {
      if (!pollQuestion.trim()) {
        toast({
          title: "Pergunta obrigatória",
          description: "Por favor, informe a pergunta da enquete.",
          variant: "destructive"
        });
        return;
      }

      const validOptions = pollOptions.filter(option => option.trim() !== '');
      if (validOptions.length < 2) {
        toast({
          title: "Opções insuficientes",
          description: "A enquete precisa de pelo menos 2 opções válidas.",
          variant: "destructive"
        });
        return;
      }
    }

    setIsLoading(true);

    try {
      const postData = {
        title,
        content,
        image: imageUrl || 'https://source.unsplash.com/random/800x600/?post',
        author: user?.id || null, // Always save user ID even for anonymous posts
        author_name: isAnonymous ? 'Anônimo' : user?.user_metadata?.name || 'Usuário',
        author_avatar: isAnonymous ? null : profile?.avatar_url, // Include the user's avatar URL
        date: new Date().toISOString(),
        has_poll: hasPoll,
        poll_question: hasPoll ? pollQuestion : null,
        poll_options: hasPoll ? pollOptions.filter(option => option.trim() !== '') : null
      };

      const { data, error } = await supabase
        .from('posts')
        .insert([postData])
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      toast({
        title: "Publicação criada",
        description: "Sua publicação foi criada com sucesso."
      });

      if (onPostCreated && data) {
        onPostCreated(data);
      }

      onClose();
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: "Erro",
        description: "Não foi possível criar a publicação. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Nova Publicação</DialogTitle>
        <DialogDescription>
          Compartilhe uma novidade ou notícia com a comunidade.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Título</Label>
          <Input
            id="title"
            placeholder="Título da publicação"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="content">Conteúdo</Label>
          <Textarea
            id="content"
            placeholder="Escreva aqui o conteúdo da sua publicação..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[100px]"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="image">URL da Imagem (opcional)</Label>
          <Input
            id="image"
            placeholder="https://exemplo.com/imagem.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Se não informar uma imagem, uma imagem aleatória será usada.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="anonymous"
            checked={isAnonymous}
            onCheckedChange={setIsAnonymous}
          />
          <Label htmlFor="anonymous">Publicar como anônimo</Label>
        </div>

        <Separator />

        <div className="flex items-center space-x-2">
          <Switch
            id="poll"
            checked={hasPoll}
            onCheckedChange={setHasPoll}
          />
          <Label htmlFor="poll" className="flex items-center">
            <BarChart2 className="h-4 w-4 mr-1" />
            Adicionar enquete
          </Label>
        </div>

        {hasPoll && (
          <div className="space-y-4 p-3 border rounded-md">
            <div className="space-y-2">
              <Label htmlFor="poll-question">Pergunta da enquete</Label>
              <Input
                id="poll-question"
                placeholder="Qual é a sua pergunta?"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Opções (mínimo 2)</Label>
              {pollOptions.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder={`Opção ${index + 1}`}
                    value={option}
                    onChange={(e) => changePollOption(index, e.target.value)}
                  />
                  {pollOptions.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removePollOption(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              
              {pollOptions.length < 5 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full mt-2"
                  onClick={addPollOption}
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Adicionar opção
                </Button>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="outline" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Publicando..." : "Publicar"}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
};

export default CreatePhotoPost;
