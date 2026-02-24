import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import { DollarSign, Gift, RefreshCw, Info, Shield, X, Image } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { useSellItems } from '@/hooks/useSellItems';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { parseCurrency } from '@/utils/priceFormatter';
import { logger } from '@/utils/logger';
import { formatPhoneNumber, phoneSchemaRequired } from '@/utils/phoneValidator';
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
import { uploadSellItemImages } from '@/utils/sellItemImageUpload';

const editSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  location: z.string().optional(),
  price: z.coerce.number().min(0, "Preço deve ser maior que 0").optional(),
  whatsapp: phoneSchemaRequired,
  itemType: z.enum(["sell", "trade", "donate"]).optional(),
}).refine(data => {
  if (data.itemType === 'sell' || data.itemType === 'trade') {
    return data.price !== undefined && data.price > 0;
  }
  return true;
}, {
  message: "Preço deve ser maior que 0 para itens à venda ou troca",
  path: ["price"],
});

type EditFormValues = z.infer<typeof editSchema>;

const EditSellItem: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, session } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { displayProfile } = useProfileData();
  const { updateItem } = useSellItems();
  const { isAdmin, isModerator, isLoading: isRoleLoading } = useUserRole();
  const isAdminOrMod = isAdmin || isModerator;
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [displayPrice, setDisplayPrice] = useState<string>("");
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  
  const form = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      price: undefined,
      whatsapp: "",
      itemType: "sell",
    },
  });

  const watchedItemType = form.watch('itemType');

  useEffect(() => {
    const loadItem = async () => {
      if (!id || isRoleLoading) return;
      
      try {
        const { data, error } = await supabase
          .from('sell_items')
          .select('*')
          .eq('id', id)
          .single();
        
        if (error) throw error;
        
        if (data.seller_id !== user?.id && data.user_id !== user?.id && !isAdminOrMod) {
          toast({
            title: "Acesso negado",
            description: "Você não tem permissão para editar este item.",
            variant: "destructive"
          });
          navigate('/sell-items');
          return;
        }
        
        if (data.images && data.images.length > 0) {
          setExistingImages(data.images);
        }
        
        const type = (data.item_type as "sell" | "trade" | "donate") || 'sell';
        form.setValue('title', data.title || '');
        form.setValue('description', data.description || '');
        form.setValue('location', data.location || '');
        form.setValue('itemType', type);
        form.setValue('price', data.price || 0);
        form.setValue('whatsapp', data.whatsapp ? formatPhoneNumber(data.whatsapp) : '');
        
        if (data.price && data.price > 0) {
          setDisplayPrice(data.price.toString());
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
  }, [id, user, navigate, toast, form, isAdminOrMod, isRoleLoading]);

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files);
    const totalImages = existingImages.length + newImages.length;
    
    if (totalImages + filesArray.length > 5) {
      toast({
        title: "Limite de imagens",
        description: "Você pode ter no máximo 5 imagens.",
        variant: "destructive",
      });
      return;
    }
    
    setNewImages(prev => [...prev, ...filesArray]);
    const previews = filesArray.map(file => URL.createObjectURL(file));
    setNewImagePreviews(prev => [...prev, ...previews]);
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    URL.revokeObjectURL(newImagePreviews[index]);
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: EditFormValues) => {
    try {
      setIsSubmitting(true);
      
      const currentType = data.itemType || watchedItemType;

      // Upload new images if admin added any
      let finalImages = [...existingImages];
      if (isAdminOrMod && newImages.length > 0) {
        const uploadedUrls = await uploadSellItemImages(newImages, user?.id, session?.access_token);
        finalImages = [...finalImages, ...uploadedUrls];
      }
      
      const updatedData: Record<string, any> = {
        price: currentType === 'donate' ? 0 : data.price || 0,
        whatsapp: data.whatsapp?.replace(/\D/g, '') || null,
        ...(isAdminOrMod && {
          title: data.title,
          description: data.description,
          location: data.location,
          item_type: data.itemType,
          images: finalImages,
        }),
      };
      
      const success = await updateItem(id!, updatedData);
      
      if (success) {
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

  const currentItemType = watchedItemType || 'sell';
  const typeLabel = currentItemType === 'sell' ? 'Vender' : currentItemType === 'trade' ? 'Trocar' : 'Doar';
  const TypeIcon = currentItemType === 'sell' ? DollarSign : currentItemType === 'trade' ? RefreshCw : Gift;

  return (
    <div className="min-h-screen pb-20">
      <Header title="Editar Anúncio" showBackButton />
      
      <div className="max-w-lg mx-auto px-4 pt-4">
        {/* Info banner */}
        <div className={`flex items-center gap-2 p-3 mb-4 rounded-lg text-sm ${
          isAdminOrMod 
            ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20' 
            : 'bg-muted text-muted-foreground'
        }`}>
          {isAdminOrMod ? (
            <>
              <Shield className="h-4 w-4 shrink-0" />
              <span>Como administrador, você pode alterar todas as informações do anúncio.</span>
            </>
          ) : (
            <>
              <Info className="h-4 w-4 shrink-0" />
              <span>Apenas o preço e o WhatsApp podem ser alterados após a publicação.</span>
            </>
          )}
        </div>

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
                  {/* Tipo de anúncio */}
                  {isAdminOrMod ? (
                    <FormField
                      control={form.control}
                      name="itemType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo de anúncio</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="flex gap-4"
                            >
                              <div className="flex items-center gap-1">
                                <RadioGroupItem value="sell" id="sell" />
                                <Label htmlFor="sell" className="flex items-center gap-1 cursor-pointer">
                                  <DollarSign className="h-4 w-4" /> Vender
                                </Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <RadioGroupItem value="trade" id="trade" />
                                <Label htmlFor="trade" className="flex items-center gap-1 cursor-pointer">
                                  <RefreshCw className="h-4 w-4" /> Trocar
                                </Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <RadioGroupItem value="donate" id="donate" />
                                <Label htmlFor="donate" className="flex items-center gap-1 cursor-pointer">
                                  <Gift className="h-4 w-4" /> Doar
                                </Label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <div className="opacity-60">
                      <Label>Tipo de anúncio</Label>
                      <div className="flex items-center gap-1 mt-1 text-sm">
                        <TypeIcon className="h-4 w-4" />
                        <span>{typeLabel}</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Título */}
                  {isAdminOrMod ? (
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
                  ) : (
                    <div className="opacity-60">
                      <Label>Título do anúncio</Label>
                      <Input value={form.getValues('title')} disabled className="mt-1" />
                    </div>
                  )}
                  
                  {/* Preço - editável */}
                  {currentItemType !== "donate" && (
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
                  
                  {/* Localização */}
                  {isAdminOrMod ? (
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Localização</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <div className="opacity-60">
                      <Label>Localização</Label>
                      <Input value={form.getValues('location')} disabled className="mt-1" />
                    </div>
                  )}
                  
                  {/* Descrição */}
                  {isAdminOrMod ? (
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descrição completa</FormLabel>
                          <FormControl>
                            <Textarea {...field} className="min-h-[100px]" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <div className="opacity-60">
                      <Label>Descrição completa</Label>
                      <Textarea value={form.getValues('description')} disabled className="min-h-[100px] mt-1" />
                    </div>
                  )}
                  
                  {/* WhatsApp - editável */}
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
                  
                  {/* Imagens */}
                  {isAdminOrMod ? (
                    <div>
                      <Label>Imagens ({existingImages.length + newImages.length}/5)</Label>
                      <div className="grid grid-cols-3 gap-2 mt-1">
                        {existingImages.map((url, index) => (
                          <div key={`existing-${index}`} className="relative rounded-md overflow-hidden h-24">
                            <img src={url} alt={`Imagem ${index + 1}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeExistingImage(index)}
                              className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                        {newImagePreviews.map((url, index) => (
                          <div key={`new-${index}`} className="relative rounded-md overflow-hidden h-24">
                            <img src={url} alt={`Nova imagem ${index + 1}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeNewImage(index)}
                              className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                        {existingImages.length + newImages.length < 5 && (
                          <label className="flex flex-col items-center justify-center h-24 rounded-md border-2 border-dashed border-muted-foreground/30 cursor-pointer hover:border-primary/50 transition-colors">
                            <Image className="h-5 w-5 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground mt-1">Adicionar</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={handleImageAdd}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  ) : (
                    existingImages.length > 0 && (
                      <div className="opacity-60">
                        <Label>Imagens ({existingImages.length})</Label>
                        <div className="grid grid-cols-3 gap-2 mt-1">
                          {existingImages.map((url, index) => (
                            <div key={index} className="rounded-md overflow-hidden h-24">
                              <img src={url} alt={`Imagem ${index + 1}`} className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                  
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
