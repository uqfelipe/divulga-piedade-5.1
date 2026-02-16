import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import type { StoreProduct } from '@/hooks/useManageStore';
import { formatCurrency } from '@/utils/priceFormatter';

interface ManageStoreProductsProps {
  products: StoreProduct[];
  onDelete: (id: string) => Promise<boolean>;
}

const ManageStoreProducts: React.FC<ManageStoreProductsProps> = ({
  products, onDelete
}) => {
  const navigate = useNavigate();

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja remover este produto?')) {
      await onDelete(id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Produtos ({products.length})</h3>
        <Button onClick={() => navigate('/gerenciar-loja/produto')} size="sm">
          <Plus className="w-4 h-4 mr-1" /> Adicionar
        </Button>
      </div>

      {products.length === 0 ? (
        <Card className="p-8 text-center">
          <Package className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Nenhum produto cadastrado</p>
          <Button onClick={() => navigate('/gerenciar-loja/produto')} variant="outline" className="mt-3">
            <Plus className="w-4 h-4 mr-1" /> Adicionar primeiro produto
          </Button>
        </Card>
      ) : (
        <div className="grid gap-3">
          {products.map((product) => (
            <Card key={product.id} className="p-3 flex gap-3 items-center">
              {(product.image_url || product.images?.[0]) ? (
                <img
                  src={product.image_url || product.images?.[0]}
                  alt={product.name}
                  className="w-16 h-16 rounded-lg object-cover border border-border flex-shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{product.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-semibold text-primary">
                    R$ {formatCurrency(product.price)}
                  </span>
                  {product.on_promotion && product.original_price && (
                    <span className="text-xs text-muted-foreground line-through">
                      R$ {formatCurrency(product.original_price)}
                    </span>
                  )}
                </div>
                <div className="flex gap-1.5 mt-1">
                  {product.in_stock === false && <Badge variant="destructive" className="text-xs">Sem estoque</Badge>}
                  {product.on_promotion && <Badge className="text-xs bg-accent text-accent-foreground">Promoção</Badge>}
                  {product.category && <Badge variant="outline" className="text-xs">{product.category}</Badge>}
                </div>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <Button variant="ghost" size="icon" onClick={() => navigate(`/gerenciar-loja/produto/${product.id}`)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)} className="text-destructive hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageStoreProducts;
