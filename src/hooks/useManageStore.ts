import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { uploadImageToSupabase } from '@/utils/imageUpload';
import { useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { logger } from '@/utils/logger';

export interface StoreProduct {
  id: string;
  name: string;
  price: number;
  description?: string;
  category?: string;
  image_url?: string;
  images?: string[];
  in_stock?: boolean;
  on_promotion?: boolean;
  original_price?: number;
  created_at?: string;
}

export interface StoreBusiness {
  business_id: number;
  name: string;
  slug?: string;
  description?: string;
  category?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  avatar_url?: string;
  cover_image?: string;
  fotos?: any;
  address_street?: string;
  address_number?: string;
  address_neighborhood?: string;
  address_city?: string;
  address_state?: string;
  address_zip?: string;
  opening_hours?: any;
  data_expirar?: string;
  plano_contratado?: string;
  delivery?: boolean;
  takeout?: boolean;
  accepts_card?: boolean;
  accepts_pix?: boolean;
  is_open?: boolean;
  oculto?: boolean;
  products?: StoreProduct[];
  ratings?: any;
}

export const useManageStore = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const adminEditId = searchParams.get('admin_edit');
  const [business, setBusiness] = useState<StoreBusiness | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAdminEdit, setIsAdminEdit] = useState(false);

  const fetchBusiness = async () => {
    if (!user) { setLoading(false); return; }
    
    try {
      // If admin_edit param exists, fetch that specific business (admin only)
      if (adminEditId) {
        const { data, error } = await supabase
          .from('business_profiles')
          .select('*')
          .eq('business_id', parseInt(adminEditId))
          .maybeSingle();

        if (error) throw error;
        if (data) {
          setIsAdminEdit(true);
          const products = Array.isArray(data.products) ? data.products : [];
          setBusiness({
            ...data,
            products: products as unknown as StoreProduct[],
          } as StoreBusiness);
        }
        setLoading(false);
        return;
      }

      // First try by user_id
      let { data, error } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      // If not found by user_id, try by acesso_email
      if (!data && user.email) {
        const res = await supabase
          .from('business_profiles')
          .select('*')
          .ilike('acesso_email', user.email)
          .maybeSingle();
        data = res.data;
        error = res.error;
      }

      if (error) throw error;

      if (data) {
        const products = Array.isArray(data.products) ? data.products : [];
        setBusiness({
          ...data,
          products: products as unknown as StoreProduct[],
        } as StoreBusiness);
      }
    } catch (err: any) {
      logger.error('Error fetching business:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBusiness(); }, [user, adminEditId]);

  // Products CRUD
  const saveProducts = async (products: StoreProduct[]) => {
    if (!business) return false;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('business_profiles')
        .update({ products: products as any })
        .eq('business_id', business.business_id);
      if (error) throw error;
      setBusiness(prev => prev ? { ...prev, products } : null);
      return true;
    } catch (err: any) {
      toast({ title: 'Erro ao salvar produtos', description: err.message, variant: 'destructive' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addProduct = async (product: Omit<StoreProduct, 'id' | 'created_at'>) => {
    const newProduct: StoreProduct = {
      ...product,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    const updated = [...(business?.products || []), newProduct];
    const ok = await saveProducts(updated);
    if (ok) toast({ title: 'Produto adicionado!' });
    return ok;
  };

  const updateProduct = async (id: string, product: Partial<StoreProduct>) => {
    const updated = (business?.products || []).map(p => p.id === id ? { ...p, ...product } : p);
    const ok = await saveProducts(updated);
    if (ok) toast({ title: 'Produto atualizado!' });
    return ok;
  };

  const deleteProduct = async (id: string) => {
    const updated = (business?.products || []).filter(p => p.id !== id);
    const ok = await saveProducts(updated);
    if (ok) toast({ title: 'Produto removido!' });
    return ok;
  };

  // Helper: moderate store image via AI (does NOT ban user — only blocks upload)
  const moderateStoreImage = async (url: string, label: string): Promise<boolean> => {
    try {
      const { data: modResult, error } = await supabase.functions.invoke('moderate-content', {
        body: { imageUrls: [url], title: label, description: '', userId: user?.id },
      });
      if (!error && modResult && modResult.safe === false) {
        toast({
          title: 'Imagem reprovada pela IA',
          description: modResult.reason || 'A imagem contém conteúdo inapropriado e não pode ser publicada.',
          variant: 'destructive',
          duration: Infinity as any,
        });
        return false;
      }
    } catch (e) {
      // Fail open: if moderation fails, allow the upload
    }
    return true;
  };

  // Helper: delete file from storage by URL
  const deleteFromStorage = async (url: string, bucket: string) => {
    try {
      const parts = url.split(`/${bucket}/`);
      if (parts.length > 1) {
        await supabase.storage.from(bucket).remove([parts[1]]);
      }
    } catch (e) {
      logger.error('Error deleting file from storage:', e);
    }
  };

  // Upload product image
  const uploadProductImage = async (file: File) => {
    if (!business) return '';
    const url = await uploadImageToSupabase(file, 'product-images', `business-${business.business_id}`, 'product');
    if (!url) return '';
    const safe = await moderateStoreImage(url, 'Imagem de produto');
    if (!safe) {
      await deleteFromStorage(url, 'product-images');
      return '';
    }
    return url;
  };

  // Update store info
  const updateStoreInfo = async (info: Partial<StoreBusiness>) => {
    if (!business) return false;
    setSaving(true);
    try {
      const { products, business_id, ...updateData } = info as any;
      const { error } = await supabase
        .from('business_profiles')
        .update(updateData)
        .eq('business_id', business.business_id);
      if (error) throw error;
      setBusiness(prev => prev ? { ...prev, ...info } : null);
      toast({ title: 'Informações atualizadas!' });
      return true;
    } catch (err: any) {
      toast({ title: 'Erro ao salvar', description: err.message, variant: 'destructive' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Photos
  const uploadAvatar = async (file: File) => {
    if (!business) return null;
    setSaving(true);
    try {
      const url = await uploadImageToSupabase(file, 'business-images', `business-${business.business_id}`, 'avatar');
      if (!url) throw new Error('Falha no upload');
      const safe = await moderateStoreImage(url, 'Logo da loja');
      if (!safe) {
        await deleteFromStorage(url, 'business-images');
        return null;
      }
      const { error } = await supabase.from('business_profiles').update({ avatar_url: url }).eq('business_id', business.business_id);
      if (error) throw error;
      setBusiness(prev => prev ? { ...prev, avatar_url: url } : null);
      toast({ title: 'Logo atualizado!' });
      return url;
    } catch (err: any) {
      toast({ title: 'Erro ao atualizar logo', description: err.message, variant: 'destructive' });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const uploadCover = async (file: File) => {
    if (!business) return null;
    setSaving(true);
    try {
      const url = await uploadImageToSupabase(file, 'business-images', `business-${business.business_id}`, 'cover');
      if (!url) throw new Error('Falha no upload');
      const safe = await moderateStoreImage(url, 'Foto de capa da loja');
      if (!safe) {
        await deleteFromStorage(url, 'business-images');
        return null;
      }
      const { error } = await supabase.from('business_profiles').update({ cover_image: url }).eq('business_id', business.business_id);
      if (error) throw error;
      setBusiness(prev => prev ? { ...prev, cover_image: url } : null);
      toast({ title: 'Capa atualizada!' });
      return url;
    } catch (err: any) {
      toast({ title: 'Erro ao atualizar capa', description: err.message, variant: 'destructive' });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const addGalleryPhoto = async (file: File) => {
    if (!business) return null;
    setSaving(true);
    try {
      const url = await uploadImageToSupabase(file, 'business-images', `business-${business.business_id}`, 'post');
      if (!url) throw new Error('Falha no upload');
      const safe = await moderateStoreImage(url, 'Foto da galeria');
      if (!safe) {
        await deleteFromStorage(url, 'business-images');
        return null;
      }
      const currentPhotos = Array.isArray(business.fotos) ? business.fotos : [];
      const newPhotos = [...currentPhotos, url];
      const { error } = await supabase.from('business_profiles').update({ fotos: newPhotos as any }).eq('business_id', business.business_id);
      if (error) throw error;
      setBusiness(prev => prev ? { ...prev, fotos: newPhotos } : null);
      toast({ title: 'Foto adicionada!' });
      return url;
    } catch (err: any) {
      toast({ title: 'Erro ao adicionar foto', description: err.message, variant: 'destructive' });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const removeGalleryPhoto = async (photoUrl: string) => {
    if (!business) return false;
    setSaving(true);
    try {
      const currentPhotos = Array.isArray(business.fotos) ? business.fotos : [];
      const newPhotos = currentPhotos.filter((p: string) => p !== photoUrl);
      const { error } = await supabase.from('business_profiles').update({ fotos: newPhotos as any }).eq('business_id', business.business_id);
      if (error) throw error;
      setBusiness(prev => prev ? { ...prev, fotos: newPhotos } : null);
      toast({ title: 'Foto removida!' });
      return true;
    } catch (err: any) {
      toast({ title: 'Erro ao remover foto', description: err.message, variant: 'destructive' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const createBusiness = async (data: Partial<StoreBusiness>) => {
    if (!user) return false;
    setSaving(true);
    try {
      const slug = data.name
        ? data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        : undefined;

      // Get current date in São Paulo timezone and add 30 days
      const nowSP = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
      const expiresAt = new Date(nowSP);
      expiresAt.setDate(expiresAt.getDate() + 30);
      expiresAt.setHours(23, 59, 59, 999);

      const { error } = await supabase
        .from('business_profiles')
        .insert({
          ...data,
          user_id: user.id,
          acesso_email: user.email || null,
          slug,
          is_open: true,
          oculto: true,
          data_expirar: expiresAt.toISOString(),
        } as any);

      if (error) throw error;

      toast({ title: 'Loja criada com sucesso!' });
      await fetchBusiness();
      return true;
    } catch (err: any) {
      toast({ title: 'Erro ao criar loja', description: err.message, variant: 'destructive' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    business,
    loading,
    saving,
    fetchBusiness,
    createBusiness,
    addProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage,
    updateStoreInfo,
    uploadAvatar,
    uploadCover,
    addGalleryPhoto,
    removeGalleryPhoto,
  };
};
