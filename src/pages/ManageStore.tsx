import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Store, Package, Info, ImageIcon, AlertTriangle, Star } from 'lucide-react';
import { useManageStore } from '@/hooks/useManageStore';
import ManageStoreProducts from '@/components/manage-store/ManageStoreProducts';
import ManageStoreInfo from '@/components/manage-store/ManageStoreInfo';
import ManageStorePhotos from '@/components/manage-store/ManageStorePhotos';
import ManageStoreRatings from '@/components/manage-store/ManageStoreRatings';

const ManageStore: React.FC = () => {
  const navigate = useNavigate();
  const {
    business, loading, saving, fetchBusiness,
    addProduct, updateProduct, deleteProduct, uploadProductImage,
    updateStoreInfo,
    uploadAvatar, uploadCover, addGalleryPhoto, removeGalleryPhoto,
  } = useManageStore();

  const isExpired = business?.data_expirar
    ? new Date(business.data_expirar) < new Date()
    : false;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header title="Gerenciar Loja" showBackButton centerTitle />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-background">
        <Header title="Gerenciar Loja" showBackButton centerTitle />
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <Store className="w-16 h-16 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Você não possui uma loja cadastrada</h2>
          <p className="text-muted-foreground max-w-md">
            Seu e-mail ou conta não está associado a nenhuma loja no Divulga Piedade. 
            Entre em contato com o suporte para cadastrar sua loja.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header title={business.name || 'Gerenciar Loja'} showBackButton centerTitle />
      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
        {/* Expired alert */}
        {isExpired && (
          <Card className="mb-4 border-destructive bg-destructive/10">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-destructive text-sm sm:text-base">
                    Sua loja está expirada
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Sua loja não está visível para os clientes. Renove sua assinatura para voltar a aparecer no app.
                  </p>
                  <Button
                    className="mt-3 w-full sm:w-auto"
                    size="sm"
                    onClick={() =>
                      navigate('/gerenciar-loja/renovar', {
                        state: {
                          businessId: business.business_id,
                          businessName: business.name,
                        },
                      })
                    }
                  >
                    Renovar por R$ 60,00/mês
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="products">
          <TabsList className="w-full grid grid-cols-4 h-11">
            <TabsTrigger value="products" className="text-xs sm:text-sm gap-1 px-1">
              <Package className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">Produtos</span>
            </TabsTrigger>
            <TabsTrigger value="info" className="text-xs sm:text-sm gap-1 px-1">
              <Info className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">Info</span>
            </TabsTrigger>
            <TabsTrigger value="photos" className="text-xs sm:text-sm gap-1 px-1">
              <ImageIcon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">Fotos</span>
            </TabsTrigger>
            <TabsTrigger value="ratings" className="text-xs sm:text-sm gap-1 px-1">
              <Star className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">Avaliações</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-3 sm:mt-4">
            <ManageStoreProducts
              products={business.products || []}
              onDelete={deleteProduct}
            />
          </TabsContent>

          <TabsContent value="info" className="mt-3 sm:mt-4">
            <ManageStoreInfo
              business={business}
              onSave={updateStoreInfo}
              saving={saving}
            />
          </TabsContent>

          <TabsContent value="photos" className="mt-3 sm:mt-4">
            <ManageStorePhotos
              business={business}
              onUploadAvatar={uploadAvatar}
              onUploadCover={uploadCover}
              onAddGalleryPhoto={addGalleryPhoto}
              onRemoveGalleryPhoto={removeGalleryPhoto}
              saving={saving}
            />
          </TabsContent>

          <TabsContent value="ratings" className="mt-3 sm:mt-4">
            <ManageStoreRatings
              business={business}
              onRefresh={fetchBusiness}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ManageStore;
