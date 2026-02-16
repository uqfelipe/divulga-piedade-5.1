import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useManageStore } from '@/hooks/useManageStore';
import LoadingScreen from '@/components/common/LoadingScreen';

const ManageStoreProduct: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { business, loading, saving, addProduct, updateProduct, uploadProductImage } = useManageStore();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [inStock, setInStock] = useState(true);
  const [onPromotion, setOnPromotion] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const isEditing = !!id;
  const existingProduct = isEditing ? business?.products?.find(p => p.id === id) : null;

  useEffect(() => {
    if (!loading && business && isEditing && existingProduct && !initialized) {
      setName(existingProduct.name || '');
      setPrice(String(existingProduct.price || ''));
      setOriginalPrice(String(existingProduct.original_price || ''));
      setDescription(existingProduct.description || '');
      setCategory(existingProduct.category || '');
      setImages(existingProduct.images || (existingProduct.image_url ? [existingProduct.image_url] : []));
      setInStock(existingProduct.in_stock !== false);
      setOnPromotion(existingProduct.on_promotion || false);
      setInitialized(true);
    }
  }, [loading, business, isEditing, existingProduct, initialized]);

  if (loading) return <LoadingScreen />;

  if (!business) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <p className="text-muted-foreground">Loja não encontrada.</p>
      </div>
    );
  }

  if (isEditing && !existingProduct) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <p className="text-muted-foreground">Produto não encontrado.</p>
      </div>
    );
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file);
        if (url) setImages(prev => [...prev, url]);
      }
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) return;

    const productData = {
      name: name.trim(),
      price: parseFloat(price),
      original_price: originalPrice ? parseFloat(originalPrice) : undefined,
      description: description.trim() || undefined,
      category: category.trim() || undefined,
      image_url: images[0] || undefined,
      images: images.length > 0 ? images : undefined,
      in_stock: inStock,
      on_promotion: onPromotion,
    };

    let ok = false;
    if (isEditing && id) {
      ok = await updateProduct(id, productData);
    } else {
      ok = await addProduct(productData);
    }

    if (ok) navigate('/gerenciar-loja');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-2xl mx-auto flex items-center gap-3 px-4 py-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/gerenciar-loja')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-foreground">
            {isEditing ? 'Editar Produto' : 'Novo Produto'}
          </h1>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl mx-auto p-4">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="prod-name">Nome *</Label>
            <Input id="prod-name" value={name} onChange={e => setName(e.target.value)} required placeholder="Nome do produto" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="prod-price">Preço (R$) *</Label>
              <Input id="prod-price" type="number" step="0.01" min="0" value={price} onChange={e => setPrice(e.target.value)} required placeholder="0.00" />
            </div>
            <div>
              <Label htmlFor="prod-original-price">Preço original (R$)</Label>
              <Input id="prod-original-price" type="number" step="0.01" min="0" value={originalPrice} onChange={e => setOriginalPrice(e.target.value)} placeholder="0.00" />
            </div>
          </div>

          <div>
            <Label htmlFor="prod-desc">Descrição</Label>
            <Textarea id="prod-desc" value={description} onChange={e => setDescription(e.target.value)} rows={4} placeholder="Descreva o produto..." />
          </div>

          <div>
            <Label htmlFor="prod-cat">Categoria</Label>
            <Input id="prod-cat" value={category} onChange={e => setCategory(e.target.value)} placeholder="Ex: Lanches, Bebidas..." />
          </div>

          {/* Images */}
          <div>
            <Label>Imagens</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {images.map((img, i) => (
                <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border border-border">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <label className="w-24 h-24 border-2 border-dashed border-border rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                {uploading ? <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /> : <ImagePlus className="w-6 h-6 text-muted-foreground" />}
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
              </label>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-border">
              <Label className="cursor-pointer">Em estoque</Label>
              <Switch checked={inStock} onCheckedChange={setInStock} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-border">
              <Label className="cursor-pointer">Em promoção</Label>
              <Switch checked={onPromotion} onCheckedChange={setOnPromotion} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2 pb-8">
            <Button type="button" variant="outline" onClick={() => navigate('/gerenciar-loja')} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" disabled={saving || uploading || !name.trim() || !price} className="flex-1">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {isEditing ? 'Salvar' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManageStoreProduct;
