import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { X, PlusCircle, BarChart2, ImageIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { uploadImageToSupabase } from '@/utils/imageUpload';
import { handleAddOption, handleRemoveOption, handleOptionChange } from '@/components/posts/create-post/helpers/pollHelpers';
import useProfileData from '@/hooks/profile/useProfileData';
import CreatePostHeader from '@/components/posts/create-post/CreatePostHeader';
import usePosts from '@/hooks/usePosts';
import LoadingScreen from '@/components/common/LoadingScreen';
import { useUserRole } from '@/hooks/useUserRole';

const EditPost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useUserRole();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  
  const [hasPoll, setHasPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const { user } = useAuth();
  const { profile, displayProfile } = useProfileData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { updatePost } = usePosts();

  // Load post data
  useEffect(() => {
    const loadPost = async () => {
      if (!id) return;
      
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*')
          .eq('id', id)
          .single();
        
        if (error) throw error;
        
        // Verify ownership or admin role
        if (data.author !== user?.id && !isAdmin) {
          toast({
            title: "Acesso negado",
            description: "Você não tem permissão para editar esta postagem.",
            variant: "destructive"
          });
          navigate('/posts');
          return;
        }
        
        setTitle(data.title || '');
        setContent(data.content || '');
        setExistingImageUrl(data.image || null);
        setImagePreview(data.image || null);
        setHasPoll(data.has_poll || false);
        
        if (data.poll_options && data.poll_options.length > 0) {
          setPollOptions(data.poll_options);
        }
      } catch (error) {
        console.error('Error loading post:', error);
        toast({
          title: "Erro",
          description: "Não foi possível carregar a postagem",
          variant: "destructive"
        });
        navigate('/posts');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadPost();
  }, [id, user, navigate, toast]);

  const addPollOption = () => handleAddOption(pollOptions, setPollOptions);
  const removePollOption = (index: number) => handleRemoveOption(index, pollOptions, setPollOptions);
  const changePollOption = (index: number, value: string) => handleOptionChange(index, value, pollOptions, setPollOptions);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };
  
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

    setIsSaving(true);
    let uploadedImageUrl = existingImageUrl;
    const oldImageUrl = existingImageUrl;

    try {
      if (selectedImage) {
        setIsUploading(true);
        uploadedImageUrl = await uploadImageToSupabase(selectedImage, 'posts-images', user?.id);
        setIsUploading(false);
        
        if (!uploadedImageUrl) {
          throw new Error("Falha ao fazer upload da imagem");
        }
      }

      const updatedData = {
        title,
        content,
        image: uploadedImageUrl || 'https://source.unsplash.com/random/800x600/?post',
        has_poll: hasPoll,
        poll_options: hasPoll ? pollOptions.filter(option => option.trim() !== '') : null
      };

      const success = await updatePost(id!, updatedData);
      
      if (success) {
        // Deletar imagem antiga se foi substituída por uma nova
        if (oldImageUrl && uploadedImageUrl && oldImageUrl !== uploadedImageUrl && !oldImageUrl.includes('source.unsplash.com')) {
          const { deleteStorageImages } = await import('@/utils/storageHelpers');
          await deleteStorageImages(oldImageUrl);
        }
        
        navigate('/posts');
      }
    } catch (error) {
      console.error('Error updating post:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a postagem. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen pb-20">
      <Header title="Editar Publicação" showBackButton />
      
      <div className="max-w-lg mx-auto px-4 pt-4">
        <Card className="mb-6">
          <CardContent className="p-4">
            <CreatePostHeader 
              isAnonymous={false}
              userName={displayProfile.name}
              avatarUrl={profile?.avatar_url || displayProfile.avatarUrl}
            />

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
                <Label htmlFor="image">Imagem</Label>
                <div 
                  className={`border-2 border-dashed rounded-md p-4 text-center ${
                    imagePreview ? 'border-primary' : 'border-muted-foreground/25'
                  } cursor-pointer`}
                  onClick={() => document.getElementById('image-upload')?.click()}
                >
                  {imagePreview ? (
                    <div className="relative">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="max-h-[200px] mx-auto rounded" 
                      />
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="absolute top-2 right-2 h-6 w-6 p-0 rounded-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImage(null);
                          setImagePreview(null);
                          setExistingImageUrl(null);
                        }}
                      >
                        ×
                      </Button>
                    </div>
                  ) : (
                    <>
                      <ImageIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm font-medium">Clique para adicionar uma imagem</p>
                      <p className="text-xs text-muted-foreground">ou arraste e solte</p>
                    </>
                  )}
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </div>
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
                <Button variant="outline" type="button" onClick={() => navigate('/posts')}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSaving || isUploading}>
                  {isSaving ? "Salvando..." : "Salvar alterações"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <ScrollToTop />
      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default EditPost;
