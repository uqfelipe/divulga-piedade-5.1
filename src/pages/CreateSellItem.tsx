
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
import { useAuth } from '@/contexts/AuthContext';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { isSellProfileComplete } from '@/utils/profileUtils';
import { useSellItems } from '@/hooks/useSellItems';
import { parseCurrency } from '@/utils/priceFormatter';
import { logger } from '@/utils/logger';
import { formatPhoneNumber, phoneSchemaRequired } from '@/utils/phoneValidator';
import ElegantAlert from '@/components/common/ElegantAlert';
import { useUserRole } from '@/hooks/useUserRole';
import CityMultiSelect from '@/components/auth/CityMultiSelect';
import { parseCityFromDb } from '@/utils/cityHelpers';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useImageSelection } from '@/hooks/sellItems/useImageSelection';
import { useSellItemSubmit } from '@/hooks/sellItems/useSellItemSubmit';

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
  const { isAdmin, isModerator } = useUserRole();
  
  const editingPayment = (location.state as any)?.editingPayment || null;
  const editingData = editingPayment?.sell_item_data as any;
  
  const [displayPrice, setDisplayPrice] = useState<string>(editingData?.price > 0 ? editingData.price.toString() : "");
  const [freeListingsEnabled, setFreeListingsEnabled] = useState(false);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [cityError, setCityError] = useState(false);
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<z.infer<typeof formSchema> | null>(null);

  const imageSelection = useImageSelection({
    maxImages: 5,
    initialExisting: editingData?.images || [],
    onError: (msg) => toast({ title: "Limite de imagens", description: msg, variant: "destructive" }),
  });

  const submitHandler = useSellItemSubmit({
    userId: user?.id,
    profile,
    isAdmin,
    isModerator,
    freeListingsEnabled,
    selectedImages: imageSelection.selectedImages,
    existingImageUrls: imageSelection.existingImageUrls,
    selectedCities,
    editingPayment,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('app_settings').select('free_listings_enabled').limit(1).single();
      if (data?.free_listings_enabled) setFreeListingsEnabled(true);
    };
    fetchSettings();
  }, []);
  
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

  // Initialize cities from editing data
  useEffect(() => {
    if (editingData?.city && Array.isArray(editingData.city)) {
      setSelectedCities(editingData.city);
    }
  }, []);

  // Initialize cities from profile when not editing
  useEffect(() => {
    if (!submitHandler.isEditing && profile && selectedCities.length === 0) {
      const profileCities = parseCityFromDb(profile.city);
      if (profileCities.length > 0) setSelectedCities(profileCities);
    }
  }, [profile, submitHandler.isEditing]);

  const watchItemType = form.watch("itemType");
  
  useEffect(() => {
    if (watchItemType === "donate") {
      form.setValue("price", 0);
      setDisplayPrice("");
    }
  }, [watchItemType, form]);
  
  // Profile completeness check & redirect
  useEffect(() => {
    if (profile) {
      const hasWhatsapp = profile?.whatsapp?.trim().length > 0;
      const hasAvatar = profile?.avatar_url?.trim().length > 0;
      if (!hasWhatsapp || !hasAvatar) {
        navigate("/complete-sell-profile");
        return;
      }
      const currentWhatsapp = form.getValues('whatsapp');
      if (!currentWhatsapp && profile.whatsapp) {
        form.setValue('whatsapp', formatPhoneNumber(profile.whatsapp));
      }
    }
  }, [profile, navigate, form]);
  
  const canPublish = () => {
    const hasWhatsapp = profile?.whatsapp?.trim().length > 0;
    if (!hasWhatsapp) return false;
    return imageSelection.totalImages >= 1 && imageSelection.totalImages <= 5 && !submitHandler.isSubmitting;
  };

  const handlePreSubmit = (data: z.infer<typeof formSchema>) => {
    if (imageSelection.totalImages < 1) {
      toast({ title: "Imagem obrigatória", description: "Adicione pelo menos 1 imagem.", variant: "destructive" });
      return;
    }
    if (selectedCities.length === 0) {
      setCityError(true);
      toast({ title: "Cidade obrigatória", description: "Selecione pelo menos uma cidade.", variant: "destructive" });
      return;
    }
    setCityError(false);
    setPendingFormData(data);
    setShowConfirmAlert(true);
  };

  return (
    <div className="min-h-screen pb-20">
      <Header title={submitHandler.isEditing ? "Editar Anúncio" : "Criar Anúncio"} showBackButton backTo="/sell-items" />
      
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
                  <div><p className="font-semibold">{displayProfile.name}</p></div>
                </div>
                
                <div className="space-y-4">
                  {/* Item type selector */}
                  <FormField control={form.control} name="itemType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de anúncio <span className="text-destructive">*</span></FormLabel>
                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                        <FormItem className="flex items-center space-x-2">
                          <FormControl><RadioGroupItem value="sell" id="item-sell" /></FormControl>
                          <Label htmlFor="item-sell" className="flex items-center"><DollarSign className="h-4 w-4 mr-1" />Vender</Label>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <FormControl><RadioGroupItem value="trade" id="item-trade" /></FormControl>
                          <Label htmlFor="item-trade" className="flex items-center"><RefreshCw className="h-4 w-4 mr-1" />Trocar</Label>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2">
                          <FormControl><RadioGroupItem value="donate" id="item-donate" /></FormControl>
                          <Label htmlFor="item-donate" className="flex items-center"><Gift className="h-4 w-4 mr-1" />Doar</Label>
                        </FormItem>
                      </RadioGroup>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  {/* Title */}
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título do anúncio <span className="text-destructive">*</span></FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  {/* Price */}
                  {watchItemType !== "donate" && (
                    <FormField control={form.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preço (R$) <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input type="text" inputMode="decimal" placeholder="0,00" value={displayPrice} onChange={e => { setDisplayPrice(e.target.value); field.onChange(parseCurrency(e.target.value)); }} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  )}
                  
                  {/* Location */}
                  <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Localização <span className="text-destructive">*</span></FormLabel>
                      <FormControl><Input {...field} placeholder="Bairro, cidade" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  {/* City */}
                  <CityMultiSelect label="Mostrar Publicação em" value={selectedCities} onChange={(cities) => { setSelectedCities(cities); if (cities.length > 0) setCityError(false); }} error={cityError} />
                  
                  {/* WhatsApp */}
                  <FormField control={form.control} name="whatsapp" render={({ field }) => (
                    <FormItem>
                      <FormLabel>WhatsApp para contato <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="(XX) XXXXX-XXXX" onChange={(e) => field.onChange(formatPhoneNumber(e.target.value))} />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">Número que os interessados usarão para entrar em contato</p>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  {/* Description */}
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição completa <span className="text-destructive">*</span></FormLabel>
                      <FormControl><Textarea {...field} className="min-h-[100px]" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  {/* Images */}
                  <div className="space-y-2">
                    <Label htmlFor="item-images">
                      Imagens ({imageSelection.totalImages}/5) - Mínimo 1 <span className="text-destructive">*</span>
                    </Label>
                    
                    {imageSelection.existingImageUrls.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {imageSelection.existingImageUrls.map((url, index) => (
                          <div key={`existing-${index}`} className="relative rounded-md overflow-hidden h-24">
                            <img src={url} alt={`Imagem ${index + 1}`} className="w-full h-full object-cover" />
                            <Button variant="destructive" size="sm" className="absolute top-1 right-1 h-6 w-6 p-0 rounded-full" onClick={(e) => { e.stopPropagation(); imageSelection.removeExistingImage(index); }}>×</Button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className={`border-2 border-dashed rounded-md p-4 text-center ${imageSelection.totalImages > 0 ? 'border-primary' : 'border-muted-foreground/25'} ${imageSelection.totalImages >= 5 ? 'opacity-50 pointer-events-none' : ''}`} onClick={() => imageSelection.totalImages < 5 && document.getElementById('item-images')?.click()}>
                      {imageSelection.totalImages === 0 ? (
                        <>
                          <Image className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                          <p className="text-sm font-medium">Clique para adicionar fotos (1-5)</p>
                          <p className="text-xs text-muted-foreground">ou arraste e solte</p>
                        </>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          {imageSelection.totalImages < 5 ? 'Clique para adicionar mais imagens (opcional)' : 'Limite máximo de imagens atingido'}
                        </p>
                      )}
                      <input id="item-images" type="file" accept="image/*" multiple className="hidden" onChange={imageSelection.handleImageChange} disabled={imageSelection.totalImages >= 5} />
                    </div>
                    
                    {imageSelection.imagePreviewUrls.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 mt-2">
                        {imageSelection.imagePreviewUrls.map((url, index) => (
                          <div key={index} className="relative rounded-md overflow-hidden h-24">
                            <img src={url} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                            <Button variant="destructive" size="sm" className="absolute top-1 right-1 h-6 w-6 p-0 rounded-full" onClick={(e) => { e.stopPropagation(); imageSelection.removeImage(index); }}>×</Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-end gap-2 mt-6">
                  <Button variant="outline" type="button" onClick={() => navigate(submitHandler.isEditing ? '/my-sell-items' : '/sell-items')}>Cancelar</Button>
                  <Button type="submit" disabled={!canPublish()}>
                    {submitHandler.moderatingContent ? 'Verificando conteúdo...' : submitHandler.isSubmitting ? 'Salvando...' : submitHandler.isEditing ? 'Salvar Alterações' : 'Publicar'}
                  </Button>
                </div>
                
                {/* Publish status messages */}
                {(() => {
                  const isExempt = profile?.is_verified || isAdmin || isModerator;
                  const hasWhatsapp = profile?.whatsapp?.trim().length > 0;
                  if (isExempt) {
                    if (!hasWhatsapp) {
                      return (<div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20"><p className="text-sm text-destructive">• Adicione um WhatsApp para publicar</p></div>);
                    } else if (imageSelection.totalImages >= 1) {
                      return (<div className="mt-4 p-3 rounded-md bg-primary/10 border border-primary/20"><p className="text-sm text-primary">✓ Publique sem taxa de publicação.</p></div>);
                    }
                    return null;
                  }
                  return !hasWhatsapp ? (<div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20"><p className="text-sm text-destructive">• Adicione um WhatsApp para publicar</p></div>) : null;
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
        onConfirm={() => { setShowConfirmAlert(false); if (pendingFormData) submitHandler.onSubmit(pendingFormData as any); }}
        type="confirm"
        title="Conferir anúncio"
        message={pendingFormData ? `Título: ${pendingFormData.title}\nPreço: ${pendingFormData.itemType === 'donate' ? 'Doação' : `R$ ${pendingFormData.price || 0}`}\nLocal: ${pendingFormData.location}\nImagens: ${imageSelection.totalImages}\n\nTudo certo para prosseguir?` : ''}
        confirmText="Sim, prosseguir"
        cancelText="Revisar"
        isLoading={submitHandler.isSubmitting}
      />
    </div>
  );
};

export default CreateSellItem;
