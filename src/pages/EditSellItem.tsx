import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import { DollarSign, Gift, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { uploadSellItemImages } from '@/utils/sellItemImageUpload';
import { useSellItems } from '@/hooks/useSellItems';
import { supabase } from '@/integrations/supabase/client';
import { parseCurrency } from '@/utils/priceFormatter';
import { logger } from '@/utils/logger';
import { formatPhoneNumber, phoneSchema } from '@/utils/phoneValidator';
import { 
  RadioGroup, 
  RadioGroupItem 
} from "@/components/ui/radio-group";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import LoadingScreen from '@/components/common/LoadingScreen';

const formSchema = z.object({
  title: z.string().min(5, "Título deve ter no mínimo 5 caracteres"),
  description: z.string().min(20, "Descrição deve ter no mínimo 20 caracteres"),
  price: z.coerce.number().min(0, "Preço deve ser maior que 0").optional(),
  location: z.string().min(3, "Localização é obrigatória"),
  whatsapp: phoneSchema,
  itemType: z.enum(["sell", "trade", "donate"], {
    required_error: "Selecione o tipo de anúncio",
  }),
}).refine(data => {
  if (data.itemType === 'sell' || data.itemType === 'trade') {
    return data.price !== undefined && data.price > 0;
  }
  return true;
}, {
  message: "Preço deve ser maior que 0 para itens à venda ou troca",
  path: ["price"],
});

const EditSellItem: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { displayProfile } = useProfileData();
  const { updateItem } = useSellItems();
  
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [removedImages, setRemovedImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [displayPrice, setDisplayPrice] = useState<string>("");
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      price: undefined,
      location: "",
      whatsapp: "",
      itemType: "sell",
    },
  });

  const watchItemType = form.watch("itemType");
  
  useEffect(() => {
    if (watchItemType === "donate") {
      form.setValue("price", 0);
      setDisplayPrice("");
    }
  }, [watchItemType, form]);

  // Load item data
  useEffect(() => {
    const loadItem = async () => {
      if (!id) return;
      
      try {
        const { data, error } = await supabase
          .from('sell_items')
          .select('*')
          .eq('id', id)
          .single();
        
        if (error) throw error;
        
        // Verify ownership
        if (data.seller_id !== user?.id && data.user_id !== user?.id) {
          toast({
            title: "Acesso negado",
            description: "Você não tem permissão para editar este item.",
            variant: "destructive"
          });
          navigate('/sell-items');
          return;
        }
        
        form.setValue('title', data.title || '');
        form.setValue('description', data.description || '');
        form.setValue('price', data.price || 0);
        form.setValue('location', data.location || '');
        form.setValue('itemType', data.item_type as "sell" | "trade" | "donate" || 'sell');
        form.setValue('whatsapp', data.whatsapp ? formatPhoneNumber(data.whatsapp) : '');
        
        if (data.price && data.price > 0) {
          setDisplayPrice(data.price.toString());
        } else {
          setDisplayPrice("");
        }
        
        if (data.images && data.images.length > 0) {
          setExistingImages(data.images);
          setImagePreviewUrls(data.images);
        }
      } catch (error) {
        logger.error('Error loading item:', error);
        toast({
          title: "Erro",
          description: "Não foi possível carregar o item",
          variant: "destructive"
        });
        navigate('/sell-items');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadItem();
  }, [id, user, navigate, toast, form]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const totalImages = selectedImages.length + existingImages.length;
      
      if (totalImages + filesArray.length > 5) {
        toast({
          title: "Limite de imagens",
          description: "Você pode ter no máximo 5 imagens.",
          variant: "destructive",
        });
        return;
      }
      
      const newImages = [...selectedImages, ...filesArray];
      setSelectedImages(newImages);
      
      const newImageUrls = filesArray.map(file => URL.createObjectURL(file));
      setImagePreviewUrls([...imagePreviewUrls, ...newImageUrls]);
    }
  };
  
  const removeImage = (index: number) => {
    if (index < existingImages.length) {
      // Remove existing image and mark for deletion
      const imageToDelete = existingImages[index];
      const newExistingImages = [...existingImages];
      newExistingImages.splice(index, 1);
      setExistingImages(newExistingImages);
      
      // Store removed image URL for deletion after successful update
      setRemovedImages(prev => [...prev, imageToDelete]);
      
      const newPreviews = [...imagePreviewUrls];
      newPreviews.splice(index, 1);
      setImagePreviewUrls(newPreviews);
    } else {
      // Remove new image
      const newIndex = index - existingImages.length;
      const newImages = [...selectedImages];
      newImages.splice(newIndex, 1);
      setSelectedImages(newImages);
      
      const newImageUrls = [...imagePreviewUrls];
      URL.revokeObjectURL(newImageUrls[index]);
      newImageUrls.splice(index, 1);
      setImagePreviewUrls(newImageUrls);
    }
  };

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const totalImages = selectedImages.length + existingImages.length;
    
    if (totalImages < 3) {
      toast({
        title: "Imagens insuficientes",
        description: "Você precisa ter pelo menos 3 imagens.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      
      let finalImageUrls = [...existingImages];
      
      if (selectedImages.length > 0) {
        const newImageUrls = await uploadSellItemImages(selectedImages);
        finalImageUrls = [...finalImageUrls, ...newImageUrls];
      }
      
      const updatedData = {
        title: data.title,
        description: data.description,
        price: data.itemType === 'donate' ? 0 : data.price || 0,
        images: finalImageUrls,
        location: data.location,
        item_type: data.itemType,
        whatsapp: data.whatsapp?.replace(/\D/g, '') || null,
      };
      
      const success = await updateItem(id!, updatedData);
      
      if (success) {
        // Deletar imagens que foram removidas
        if (removedImages.length > 0) {
          const { deleteStorageImages } = await import('@/utils/storageHelpers');
          await deleteStorageImages(removedImages);
        }
        
        navigate('/sell-items');
      }
    } catch (error) {
      logger.error('Erro ao atualizar item:', error);
      toast({
        title: "Erro ao atualizar",
        description: "Ocorreu um erro ao atualizar o item. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen pb-20">
      <Header title="Editar Anúncio" showBackButton />
      
      <div className="max-w-lg mx-auto px-4 pt-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={displayProfile.avatarUrl} alt={displayProfile.name} />
                    <AvatarFallback>{displayProfile.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{displayProfile.name}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="itemType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de anúncio</FormLabel>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex space-x-4"
                        >
                          <FormItem className="flex items-center space-x-2">
                            <FormControl>
                              <RadioGroupItem value="sell" id="item-sell" />
                            </FormControl>
                            <Label htmlFor="item-sell" className="flex items-center">
                              <DollarSign className="h-4 w-4 mr-1" />
                              Vender
                            </Label>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2">
                            <FormControl>
                              <RadioGroupItem value="trade" id="item-trade" />
                            </FormControl>
                            <Label htmlFor="item-trade" className="flex items-center">
                              <RefreshCw className="h-4 w-4 mr-1" />
                              Trocar
                            </Label>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2">
                            <FormControl>
                              <RadioGroupItem value="donate" id="item-donate" />
                            </FormControl>
                            <Label htmlFor="item-donate" className="flex items-center">
                              <Gift className="h-4 w-4 mr-1" />
                              Doar
                            </Label>
                          </FormItem>
                        </RadioGroup>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título do anúncio</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {watchItemType !== "donate" && (
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preço (R$)</FormLabel>
                          <FormControl>
                            <Input 
                              type="text"
                              inputMode="decimal"
                              placeholder="0,00"
                              value={displayPrice}
                              onChange={e => {
                                const value = e.target.value;
                                setDisplayPrice(value);
                                const numValue = parseCurrency(value);
                                field.onChange(numValue);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Localização</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Bairro, cidade" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descrição completa</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field}
                            className="min-h-[100px]" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* WhatsApp field */}
                  <FormField
                    control={form.control}
                    name="whatsapp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>WhatsApp para contato</FormLabel>
                        <FormControl>
                          <Input 
                            {...field}
                            placeholder="(XX) XXXXX-XXXX"
                            onChange={(e) => {
                              const formatted = formatPhoneNumber(e.target.value);
                              field.onChange(formatted);
                            }}
                          />
                        </FormControl>
                        <p className="text-xs text-muted-foreground">Número que os interessados usarão para entrar em contato</p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="space-y-2">
                    <Label htmlFor="item-images">
                      Imagens ({imagePreviewUrls.length}/5) - Mínimo 3
                    </Label>
                    
                    {imagePreviewUrls.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 mb-2">
                        {imagePreviewUrls.map((url, index) => (
                          <div key={index} className="relative rounded-md overflow-hidden h-24">
                            <img 
                              src={url} 
                              alt={`Preview ${index + 1}`} 
                              className="w-full h-full object-cover" 
                            />
                            <Button 
                              variant="destructive" 
                              size="sm" 
                              className="absolute top-1 right-1 h-6 w-6 p-0 rounded-full"
                              onClick={(e) => {
                                e.preventDefault();
                                removeImage(index);
                              }}
                            >
                              ×
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {imagePreviewUrls.length < 5 && (
                      <div 
                        className="border-2 border-dashed rounded-md p-4 text-center cursor-pointer"
                        onClick={() => document.getElementById('item-images')?.click()}
                      >
                        <p className="text-sm">Adicionar mais imagens</p>
                        <input
                          id="item-images"
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={handleImageChange}
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-end gap-2 pt-4">
                    <Button 
                      variant="outline" 
                      type="button" 
                      onClick={() => navigate('/sell-items')}
                    >
                      Cancelar
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Salvando..." : "Salvar alterações"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>
      </div>

      <ScrollToTop />
      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default EditSellItem;
