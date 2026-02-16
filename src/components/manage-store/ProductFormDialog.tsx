import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { ImagePlus, X, Loader2 } from 'lucide-react';
import type { StoreProduct } from '@/hooks/useManageStore';

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (product: Omit<StoreProduct, 'id' | 'created_at'>) => Promise<boolean>;
  onUploadImage: (file: File) => Promise<string>;
  product?: StoreProduct | null;
  saving?: boolean;
}

const ProductFormDialog: React.FC<ProductFormDialogProps> = ({
  open, onClose, onSave, onUploadImage, product, saving
}) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [inStock, setInStock] = useState(true);
  const [onPromotion, setOnPromotion] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setPrice(String(product.price || ''));
      setOriginalPrice(String(product.original_price || ''));
      setDescription(product.description || '');
      setCategory(product.category || '');
      setImages(product.images || (product.image_url ? [product.image_url] : []));
      setInStock(product.in_stock !== false);
      setOnPromotion(product.on_promotion || false);
    } else {
      setName(''); setPrice(''); setOriginalPrice(''); setDescription('');
      setCategory(''); setImages([]); setInStock(true); setOnPromotion(false);
    }
  }, [product, open]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const url = await onUploadImage(file);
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
    
    const ok = await onSave({
      name: name.trim(),
      price: parseFloat(price),
      original_price: originalPrice ? parseFloat(originalPrice) : undefined,
      description: description.trim() || undefined,
      category: category.trim() || undefined,
      image_url: images[0] || undefined,
      images: images.length > 0 ? images : undefined,
      in_stock: inStock,
      on_promotion: onPromotion,
    });
    if (ok) onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? 'Editar Produto' : 'Novo Produto'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="prod-name">Nome *</Label>
            <Input id="prod-name" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="prod-price">Preço (R$) *</Label>
              <Input id="prod-price" type="number" step="0.01" min="0" value={price} onChange={e => setPrice(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="prod-original-price">Preço original (R$)</Label>
              <Input id="prod-original-price" type="number" step="0.01" min="0" value={originalPrice} onChange={e => setOriginalPrice(e.target.value)} />
            </div>
          </div>
          <div>
            <Label htmlFor="prod-desc">Descrição</Label>
            <Textarea id="prod-desc" value={description} onChange={e => setDescription(e.target.value)} rows={3} />
          </div>
          <div>
            <Label htmlFor="prod-cat">Categoria</Label>
            <Input id="prod-cat" value={category} onChange={e => setCategory(e.target.value)} />
          </div>

          {/* Images */}
          <div>
            <Label>Imagens</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {images.map((img, i) => (
                <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(i)} className="absolute top-0.5 right-0.5 bg-destructive text-destructive-foreground rounded-full p-0.5">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <label className="w-20 h-20 border-2 border-dashed border-border rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                {uploading ? <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /> : <ImagePlus className="w-5 h-5 text-muted-foreground" />}
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
              </label>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex items-center justify-between">
            <Label>Em estoque</Label>
            <Switch checked={inStock} onCheckedChange={setInStock} />
          </div>
          <div className="flex items-center justify-between">
            <Label>Em promoção</Label>
            <Switch checked={onPromotion} onCheckedChange={setOnPromotion} />
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancelar</Button>
            <Button type="submit" disabled={saving || uploading || !name.trim() || !price} className="flex-1">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {product ? 'Salvar' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProductFormDialog;
