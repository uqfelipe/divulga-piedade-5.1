import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import { DollarSign, Gift, RefreshCw, Info } from 'lucide-react';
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

const editSchema = z.object({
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
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { displayProfile } = useProfileData();
  const { updateItem } = useSellItems();
  const { isAdmin, isModerator, isLoading: isRoleLoading } = useUserRole();
  const isAdminOrMod = isAdmin || isModerator;
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [displayPrice, setDisplayPrice] = useState<string>("");
  
  // Read-only display data
  const [itemTitle, setItemTitle] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemLocation, setItemLocation] = useState("");
  const [itemType, setItemType] = useState<string>("sell");
  const [existingImages, setExistingImages] = useState<string[]>([]);
  
  const form = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      price: undefined,
      whatsapp: "",
      itemType: "sell",
    },
  });

  // Load item data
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
        
        // Read-only fields
        setItemTitle(data.title || '');
        setItemDescription(data.description || '');
        setItemLocation(data.location || '');
        setItemType(data.item_type || 'sell');
        if (data.images && data.images.length > 0) {
          setExistingImages(data.images);
        }
        
        // Editable fields
        const type = (data.item_type as "sell" | "trade" | "donate") || 'sell';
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

  const onSubmit = async (data: EditFormValues) => {
    try {
      setIsSubmitting(true);
      
      const updatedData = {
        price: itemType === 'donate' ? 0 : data.price || 0,
        whatsapp: data.whatsapp?.replace(/\D/g, '') || null,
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

  const typeLabel = itemType === 'sell' ? 'Vender' : itemType === 'trade' ? 'Trocar' : 'Doar';
  const TypeIcon = itemType === 'sell' ? DollarSign : itemType === 'trade' ? RefreshCw : Gift;

  return (
    <div className="min-h-screen pb-20">
      <Header title="Editar Anúncio" showBackButton />
      
      <div className="max-w-lg mx-auto px-4 pt-4">
        {/* Info banner */}
        <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-muted text-muted-foreground text-sm">
          <Info className="h-4 w-4 shrink-0" />
          <span>Apenas o preço e o WhatsApp podem ser alterados após a publicação.</span>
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
                  {/* Tipo de anúncio - read only */}
                  <div className="opacity-60">
                    <Label>Tipo de anúncio</Label>
                    <div className="flex items-center gap-1 mt-1 text-sm">
                      <TypeIcon className="h-4 w-4" />
                      <span>{typeLabel}</span>
                    </div>
                  </div>
                  
                  {/* Título - read only */}
                  <div className="opacity-60">
                    <Label>Título do anúncio</Label>
                    <Input value={itemTitle} disabled className="mt-1" />
                  </div>
                  
                  {/* Preço - editável */}
                  {itemType !== "donate" && (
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
                  
                  {/* Localização - read only */}
                  <div className="opacity-60">
                    <Label>Localização</Label>
                    <Input value={itemLocation} disabled className="mt-1" />
                  </div>
                  
                  {/* Descrição - read only */}
                  <div className="opacity-60">
                    <Label>Descrição completa</Label>
                    <Textarea value={itemDescription} disabled className="min-h-[100px] mt-1" />
                  </div>
                  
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
                  
                  {/* Imagens - read only */}
                  {existingImages.length > 0 && (
                    <div className="opacity-60">
                      <Label>Imagens ({existingImages.length})</Label>
                      <div className="grid grid-cols-3 gap-2 mt-1">
                        {existingImages.map((url, index) => (
                          <div key={index} className="rounded-md overflow-hidden h-24">
                            <img 
                              src={url} 
                              alt={`Imagem ${index + 1}`} 
                              className="w-full h-full object-cover" 
                            />
                          </div>
                        ))}
                      </div>
                    </div>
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
