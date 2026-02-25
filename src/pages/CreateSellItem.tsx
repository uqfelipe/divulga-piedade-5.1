
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import { Tag, MessageCircle, Image, DollarSign, Gift, RefreshCw } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { isSellProfileComplete } from '@/utils/profileUtils';
import { uploadSellItemImages } from '@/utils/sellItemImageUpload';
import { useSellItems } from '@/hooks/useSellItems';
import { parseCurrency } from '@/utils/priceFormatter';
import { logger } from '@/utils/logger';
import { formatPhoneNumber, phoneSchemaRequired } from '@/utils/phoneValidator';
import { deleteStorageImages } from '@/utils/storageHelpers';
import ElegantAlert from '@/components/common/ElegantAlert';
import { useUserRole } from '@/hooks/useUserRole';
import CityMultiSelect from '@/components/auth/CityMultiSelect';
import { parseCityFromDb } from '@/utils/cityHelpers';
import { 
  RadioGroup, 
  RadioGroupItem 
} from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

// Define form schema with validations
const formSchema = z.object({
  title: z.string().min(5, "Título deve ter no mínimo 5 caracteres"),
  description: z.string().min(20, "Descrição deve ter no mínimo 20 caracteres"),
  price: z.coerce.number().min(0, "Preço deve ser maior que 0").optional(),
  location: z.string().min(3, "Localização é obrigatória"),
  whatsapp: phoneSchemaRequired,
  itemType: z.enum(["sell", "trade", "donate"], {
    required_error: "Selecione o tipo de anúncio",
  }),
}).refine(data => {
  // Only require price to be greater than 0 for 'sell' and 'trade' types
  if (data.itemType === 'sell' || data.itemType === 'trade') {
    return data.price !== undefined && data.price > 0;
  }
  return true;
}, {
  message: "Preço deve ser maior que 0 para itens à venda ou troca",
  path: ["price"],
});

const CreateSellItem: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { displayProfile, profile, isLoading } = useProfileData();
  const { createSellItem } = useSellItems();
  const { isAdmin, isModerator } = useUserRole();
  
  // Check if editing a pending payment
  const editingPayment = (location.state as any)?.editingPayment || null;
  const editingData = editingPayment?.sell_item_data as any;
  const isEditing = !!editingPayment;
  
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [moderatingContent, setModeratingContent] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<z.infer<typeof formSchema> | null>(null);
  
  const [displayPrice, setDisplayPrice] = useState<string>("");
  const [freeListingsEnabled, setFreeListingsEnabled] = useState(false);

  // City selection state - initialized from editing data or user profile
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [cityError, setCityError] = useState(false);

  // Buscar configuração de anúncios gratuitos
  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('app_settings').select('free_listings_enabled').limit(1).single();
      if (data?.free_listings_enabled) setFreeListingsEnabled(true);
    };
    fetchSettings();
  }, []);
  
  // Initialize form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: editingData?.title || "",
      description: editingData?.description || "",
      price: editingData?.price || undefined,
      location: editingData?.location || displayProfile.neighborhood || "",
      whatsapp: editingData?.whatsapp ? formatPhoneNumber(editingData.whatsapp) : "",
      itemType: (editingData?.item_type as "sell" | "trade" | "donate") || "sell",
    },
  });

  // Pre-fill editing data
  useEffect(() => {
    if (editingData) {
      if (editingData.price && editingData.price > 0) {
        setDisplayPrice(editingData.price.toString());
      }
      if (editingData.images && editingData.images.length > 0) {
        setExistingImageUrls(editingData.images);
      }
      if (editingData.city && Array.isArray(editingData.city)) {
        setSelectedCities(editingData.city);
      }
    }
  }, []);

  // Initialize cities from profile when not editing
  useEffect(() => {
    if (!isEditing && profile && selectedCities.length === 0) {
      const profileCities = parseCityFromDb(profile.city);
      if (profileCities.length > 0) {
        setSelectedCities(profileCities);
      }
    }
  }, [profile, isEditing]);

  // Watch the item type to conditionally validate price
  const watchItemType = form.watch("itemType");
  
  // Update price validation based on item type
  useEffect(() => {
    if (watchItemType === "donate") {
      form.setValue("price", 0);
      setDisplayPrice("");
    }
  }, [watchItemType, form]);
  
  // Verificação automática do perfil ao carregar a página
  useEffect(() => {
    if (profile) {
      // Verificar WhatsApp e Avatar primeiro (obrigatórios para todos)
      const hasWhatsapp = profile?.whatsapp && profile.whatsapp.trim().length > 0;
      const hasAvatar = profile?.avatar_url && profile.avatar_url.trim().length > 0;
      
      if (!hasWhatsapp || !hasAvatar) {
        logger.log("Perfil incompleto, redirecionando...", { hasWhatsapp, hasAvatar });
        navigate("/complete-sell-profile");
        return;
      }
      
      // Pre-fill whatsapp field with profile whatsapp
      const currentWhatsapp = form.getValues('whatsapp');
      if (!currentWhatsapp && profile.whatsapp) {
        form.setValue('whatsapp', formatPhoneNumber(profile.whatsapp));
      }
      
      // Verificar outros campos obrigatórios
      setIsProfileComplete(isSellProfileComplete(profile));
      
    }
  }, [profile, user, navigate, form]);
  
  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const totalImages = selectedImages.length + existingImageUrls.length;
      
      // Limit to max 5 images total
      if (totalImages + filesArray.length > 5) {
        toast({
          title: "Limite de imagens",
          description: "Você pode adicionar no máximo 5 imagens.",
          variant: "destructive",
        });
        return;
      }
      
      const newImages = [...selectedImages, ...filesArray];
      setSelectedImages(newImages);
      
      // Create preview URLs
      const newImageUrls = filesArray.map(file => URL.createObjectURL(file));
      setImagePreviewUrls([...imagePreviewUrls, ...newImageUrls]);
    }
  };
  
  // Remove an image
  const removeImage = (index: number) => {
    const newImages = [...selectedImages];
    newImages.splice(index, 1);
    setSelectedImages(newImages);
    
    const newImageUrls = [...imagePreviewUrls];
    URL.revokeObjectURL(newImageUrls[index]);
    newImageUrls.splice(index, 1);
    setImagePreviewUrls(newImageUrls);
  };
  
  // Check if publish is allowed
  const canPublish = () => {
    const isVerified = profile?.is_verified || false;
    const hasWhatsapp = profile?.whatsapp && profile.whatsapp.trim().length > 0;
    const totalImages = selectedImages.length + existingImageUrls.length;
    
    if (!hasWhatsapp) return false;
    
    return totalImages >= 1 && totalImages <= 5 && !isSubmitting;
  };

  // Show confirmation before submitting
  const handlePreSubmit = (data: z.infer<typeof formSchema>) => {
    const totalImages = selectedImages.length + existingImageUrls.length;
    if (totalImages < 1) {
      toast({
        title: "Imagem obrigatória",
        description: "Você precisa adicionar pelo menos 1 imagem.",
        variant: "destructive",
      });
      return;
    }
    if (selectedCities.length === 0) {
      setCityError(true);
      toast({
        title: "Cidade obrigatória",
        description: "Selecione pelo menos uma cidade para o anúncio.",
        variant: "destructive",
      });
      return;
    }
    setCityError(false);
    setPendingFormData(data);
    setShowConfirmAlert(true);
  };

  // Handle confirmed form submission
  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const totalImages = selectedImages.length + existingImageUrls.length;
    
    try {
      setIsSubmitting(true);
      
      // Upload new images if any
      let imageUrls = [...existingImageUrls];
      let newlyUploadedUrls: string[] = [];
      if (selectedImages.length > 0) {
        newlyUploadedUrls = await uploadSellItemImages(selectedImages);
        imageUrls = [...imageUrls, ...newlyUploadedUrls];
      }

      // Moderar conteúdo com IA antes de publicar
      setModeratingContent(true);
      try {
        const modResponse = await supabase.functions.invoke('moderate-content', {
          body: {
            imageUrls,
            title: data.title,
            description: data.description,
            userId: user?.id,
          },
        });

        if (modResponse.error) {
          logger.error('Erro na moderação:', modResponse.error);
          // Fail open: if the function errors, allow the post
        } else if (modResponse.data && !modResponse.data.safe) {
          // Deletar imagens recém-enviadas para não acumular conteúdo impróprio
          if (newlyUploadedUrls.length > 0) {
            await deleteStorageImages(newlyUploadedUrls).catch(e => logger.error('Erro ao deletar imagens reprovadas:', e));
          }
          toast({
            title: "Conteúdo reprovado pela IA",
            description: modResponse.data.reason || "Seu anúncio contém conteúdo impróprio e não pode ser publicado.",
            variant: "destructive",
            duration: Infinity,
          });
          setIsSubmitting(false);
          setModeratingContent(false);
          return;
        }
      } finally {
        setModeratingContent(false);
      }

      // Buscar dados do perfil para o anúncio
      const sellerName = profile?.name || user?.name || user?.email?.split('@')[0] || 'Anônimo';
      const sellerAvatar = profile?.avatar_url || null;

      // Preparar dados do anúncio
      const sellItemData = {
        title: data.title,
        description: data.description,
        price: data.itemType === 'donate' ? 0 : data.price || 0,
        images: imageUrls,
        location: data.location,
        item_type: data.itemType,
        seller_name: sellerName,
        seller_avatar: sellerAvatar,
        whatsapp: data.whatsapp?.replace(/\D/g, '') || null,
        city: selectedCities,
      };

      // If editing a pending payment, update the payment record
      if (isEditing && editingPayment) {
        const { error: updateError } = await supabase
          .from('sell_item_payments')
          .update({ sell_item_data: sellItemData as any })
          .eq('id', editingPayment.id);

        if (updateError) throw updateError;

        toast({
          title: '✅ Anúncio atualizado!',
          description: 'Os dados do anúncio foram atualizados. Agora finalize o pagamento.',
        });
        navigate('/my-sell-items');
        return;
      }

      // Verificar se o usuário é verificado ou admin/moderador - publicação direta sem taxa
      if (profile?.is_verified || isAdmin || isModerator || freeListingsEnabled) {
        const { error: insertError } = await supabase
          .from('sell_items')
          .insert({
            title: sellItemData.title,
            description: sellItemData.description,
            price: sellItemData.price,
            images: sellItemData.images,
            location: sellItemData.location,
            item_type: sellItemData.item_type,
            seller_name: sellItemData.seller_name,
            seller_avatar: sellItemData.seller_avatar,
            whatsapp: sellItemData.whatsapp,
            city: sellItemData.city,
            user_id: user!.id,
            seller_id: user!.id,
            is_active: true,
          });

        if (insertError) {
          throw insertError;
        }

        toast({
          title: '✅ Anúncio publicado!',
          description: 'Seu anúncio foi publicado com sucesso.',
        });
        navigate('/sell-items');
        return;
      }

      // Redirecionar para a tela de pagamento (não verificados)
      navigate('/sell-item-payment', { state: { sellItemData } });
    } catch (error) {
      logger.error('Erro ao preparar anúncio:', error);
      toast({
        title: "Erro ao preparar",
        description: "Ocorreu um erro ao preparar seu anúncio. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle cancel
  const handleCancel = () => {
    navigate(isEditing ? '/my-sell-items' : '/sell-items');
  };

  // Handle profile completed - refetch profile
  const handleProfileCompleted = async () => {
    // Trigger a re-render by refetching profile data
    window.location.reload();
  };

  return (
    <div className="min-h-screen pb-20">
      <Header title={isEditing ? "Editar Anúncio" : "Criar Anúncio"} showBackButton backTo="/sell-items" />
      
      <div className="max-w-lg mx-auto px-4 pt-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handlePreSubmit)}>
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
                  {/* Item type selector */}
                  <FormField
                    control={form.control}
                    name="itemType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de anúncio <span className="text-destructive">*</span></FormLabel>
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
                  
                  {/* Title field */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título do anúncio <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Price field - Conditional based on item type */}
                  {watchItemType !== "donate" && (
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preço (R$) <span className="text-destructive">*</span></FormLabel>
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
                  
                  {/* Location field */}
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Localização <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Bairro, cidade" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* City selection */}
                   <CityMultiSelect
                     label="Mostrar Publicação em"
                     value={selectedCities}
                    onChange={(cities) => {
                      setSelectedCities(cities);
                      if (cities.length > 0) setCityError(false);
                    }}
                    error={cityError}
                  />
                  
                  {/* WhatsApp field */}
                  <FormField
                    control={form.control}
                    name="whatsapp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>WhatsApp para contato <span className="text-destructive">*</span></FormLabel>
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
                  
                  {/* Description field */}
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descrição completa <span className="text-destructive">*</span></FormLabel>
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
                  
                  {/* Image upload area */}
                  <div className="space-y-2">
                    <Label htmlFor="item-images">
                      Imagens ({selectedImages.length + existingImageUrls.length}/5) - Mínimo 1 <span className="text-destructive">*</span>
                    </Label>
                    
                    {/* Existing images from pending payment */}
                    {existingImageUrls.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {existingImageUrls.map((url, index) => (
                          <div key={`existing-${index}`} className="relative rounded-md overflow-hidden h-24">
                            <img 
                              src={url} 
                              alt={`Imagem ${index + 1}`} 
                              className="w-full h-full object-cover" 
                            />
                            <Button 
                              variant="destructive" 
                              size="sm" 
                              className="absolute top-1 right-1 h-6 w-6 p-0 rounded-full"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExistingImageUrls(prev => prev.filter((_, i) => i !== index));
                              }}
                            >
                              ×
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {(() => {
                      const totalImages = selectedImages.length + existingImageUrls.length;
                      return (
                        <div 
                          className={`border-2 border-dashed rounded-md p-4 text-center ${
                            totalImages > 0 ? 'border-primary' : 'border-muted-foreground/25'
                          } ${totalImages >= 5 ? 'opacity-50 pointer-events-none' : ''}`}
                          onClick={() => totalImages < 5 && document.getElementById('item-images')?.click()}
                        >
                          {totalImages === 0 ? (
                            <>
                              <Image className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                              <p className="text-sm font-medium">Clique para adicionar fotos (1-5)</p>
                              <p className="text-xs text-muted-foreground">ou arraste e solte</p>
                            </>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              {totalImages < 5 
                                  ? 'Clique para adicionar mais imagens (opcional)' 
                                  : 'Limite máximo de imagens atingido'}
                            </p>
                          )}
                          <input
                            id="item-images"
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handleImageChange}
                            disabled={totalImages >= 5}
                          />
                        </div>
                      );
                    })()}
                    
                    {/* New image previews */}
                    {imagePreviewUrls.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 mt-2">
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
                                e.stopPropagation();
                                removeImage(index);
                              }}
                            >
                              ×
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-end gap-2 mt-6">
                  <Button 
                    variant="outline" 
                    type="button"
                    onClick={handleCancel}
                  >
                    Cancelar
                  </Button>
                   <Button 
                     type="submit"
                     disabled={!canPublish()}
                   >
                     {moderatingContent ? 'Verificando conteúdo...' : isSubmitting ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Publicar'}
                  </Button>
                </div>
                
                {/* Show reasons why publishing might be disabled */}
                {(() => {
                  const isExempt = profile?.is_verified || isAdmin || isModerator;
                  const hasWhatsapp = profile?.whatsapp && profile.whatsapp.trim().length > 0;
                  
                  // Usuários isentos (verificados, admin, moderador)
                  if (isExempt) {
                    if (!hasWhatsapp) {
                      return (
                        <div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
                          <p className="text-sm text-destructive">• Adicione um WhatsApp para publicar</p>
                        </div>
                      );
                    } else if ((selectedImages.length + existingImageUrls.length) >= 1) {
                      return (
                        <div className="mt-4 p-3 rounded-md bg-primary/10 border border-primary/20">
                          <p className="text-sm text-primary">
                            ✓ Publique sem taxa de publicação.
                          </p>
                        </div>
                      );
                    } else {
                      return null;
                    }
                  }
                  
                  // Usuários não verificados - mostrar restrições
                  const totalImgs = selectedImages.length + existingImageUrls.length;
                  return (!hasWhatsapp) && (
                    <div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 space-y-1">
                      {!hasWhatsapp && <p className="text-sm text-destructive">• Adicione um WhatsApp para publicar</p>}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </form>
        </Form>
      </div>

      <ScrollToTop />
      <BottomNavigation />
      <Toaster />

      <ElegantAlert
        isOpen={showConfirmAlert}
        onClose={() => setShowConfirmAlert(false)}
        onConfirm={() => {
          setShowConfirmAlert(false);
          if (pendingFormData) {
            onSubmit(pendingFormData);
          }
        }}
        type="confirm"
        title="Conferir anúncio"
        message={pendingFormData ? `Título: ${pendingFormData.title}\nPreço: ${pendingFormData.itemType === 'donate' ? 'Doação' : `R$ ${pendingFormData.price || 0}`}\nLocal: ${pendingFormData.location}\nImagens: ${selectedImages.length + existingImageUrls.length}\n\nTudo certo para prosseguir?` : ''}
        confirmText="Sim, prosseguir"
        cancelText="Revisar"
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default CreateSellItem;
