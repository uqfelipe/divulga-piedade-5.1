import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { uploadSellItemImages } from "@/utils/sellItemImageUpload";
import { deleteStorageImages } from "@/utils/storageHelpers";
import { logger } from "@/utils/logger";

interface SellItemFormData {
  title: string;
  description: string;
  price?: number;
  location: string;
  whatsapp?: string;
  itemType: "sell" | "trade" | "donate";
}

interface UseSellItemSubmitOptions {
  userId?: string;
  profile: any;
  isAdmin: boolean;
  isModerator: boolean;
  freeListingsEnabled: boolean;
  selectedImages: File[];
  existingImageUrls: string[];
  selectedCities: string[];
  editingPayment?: any;
}

export function useSellItemSubmit({
  userId,
  profile,
  isAdmin,
  isModerator,
  freeListingsEnabled,
  selectedImages,
  existingImageUrls,
  selectedCities,
  editingPayment,
}: UseSellItemSubmitOptions) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [moderatingContent, setModeratingContent] = useState(false);
  const isEditing = !!editingPayment;

  const onSubmit = useCallback(
    async (data: SellItemFormData) => {
      try {
        setIsSubmitting(true);

        let imageUrls = [...existingImageUrls];
        let newlyUploadedUrls: string[] = [];
        if (selectedImages.length > 0) {
          newlyUploadedUrls = await uploadSellItemImages(selectedImages);
          imageUrls = [...imageUrls, ...newlyUploadedUrls];
        }

        // Moderate content
        setModeratingContent(true);
        try {
          const modResponse = await supabase.functions.invoke("moderate-content", {
            body: { imageUrls, title: data.title, description: data.description, userId },
          });

          if (modResponse.error) {
            logger.error("Erro na moderação:", modResponse.error);
          } else if (modResponse.data && !modResponse.data.safe) {
            if (newlyUploadedUrls.length > 0) {
              await deleteStorageImages(newlyUploadedUrls).catch((e) =>
                logger.error("Erro ao deletar imagens reprovadas:", e)
              );
            }
            toast({
              title: "Conteúdo reprovado pela IA",
              description: modResponse.data.reason || "Seu anúncio contém conteúdo impróprio.",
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

        const sellerName = profile?.name || "Anônimo";
        const sellerAvatar = profile?.avatar_url || null;

        const sellItemData = {
          title: data.title,
          description: data.description,
          price: data.itemType === "donate" ? 0 : data.price || 0,
          images: imageUrls,
          location: data.location,
          item_type: data.itemType,
          seller_name: sellerName,
          seller_avatar: sellerAvatar,
          whatsapp: data.whatsapp?.replace(/\D/g, "") || null,
          city: selectedCities,
        };

        if (isEditing && editingPayment) {
          const { error: updateError } = await supabase
            .from("sell_item_payments")
            .update({ sell_item_data: sellItemData as any })
            .eq("id", editingPayment.id);
          if (updateError) throw updateError;
          toast({ title: "✅ Anúncio atualizado!", description: "Finalize o pagamento." });
          navigate("/my-sell-items");
          return;
        }

        if (profile?.is_verified || isAdmin || isModerator || freeListingsEnabled) {
          const { error: insertError } = await supabase.from("sell_items").insert({
            ...sellItemData,
            user_id: userId!,
            seller_id: userId!,
            is_active: true,
          });
          if (insertError) throw insertError;
          toast({ title: "✅ Anúncio publicado!", description: "Publicado com sucesso." });
          navigate("/sell-items");
          return;
        }

        navigate("/sell-item-payment", { state: { sellItemData } });
      } catch (error) {
        logger.error("Erro ao preparar anúncio:", error);
        toast({ title: "Erro ao preparar", description: "Tente novamente.", variant: "destructive" });
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      userId, profile, isAdmin, isModerator, freeListingsEnabled,
      selectedImages, existingImageUrls, selectedCities, editingPayment,
      isEditing, navigate, toast,
    ]
  );

  return { isSubmitting, moderatingContent, isEditing, onSubmit };
}
