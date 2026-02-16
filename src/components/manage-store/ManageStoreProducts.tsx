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
        <div className="grid gap-2 sm:gap-3">
          {products.map((product) => (
            <Card key={product.id} className="p-2.5 sm:p-3">
              <div className="flex gap-2.5 sm:gap-3 items-start">
                {(product.image_url || product.images?.[0]) ? (
                  <img
                    src={product.image_url || product.images?.[0]}
                    alt={product.name}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover border border-border flex-shrink-0"
                    onClick={() => navigate(`/gerenciar-loja/produto/${product.id}`)}
                  />
                ) : (
                  <div
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-muted flex items-center justify-center flex-shrink-0"
                    onClick={() => navigate(`/gerenciar-loja/produto/${product.id}`)}
                  >
                    <Package className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0" onClick={() => navigate(`/gerenciar-loja/produto/${product.id}`)}>
                  <p className="font-medium text-foreground text-sm sm:text-base line-clamp-2 leading-tight">{product.name}</p>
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
                  <div className="flex flex-wrap gap-1 mt-1">
                    {product.in_stock === false && <Badge variant="destructive" className="text-[10px] sm:text-xs px-1.5 py-0">Sem estoque</Badge>}
                    {product.on_promotion && <Badge className="text-[10px] sm:text-xs px-1.5 py-0 bg-accent text-accent-foreground">Promoção</Badge>}
                    {product.category && <Badge variant="outline" className="text-[10px] sm:text-xs px-1.5 py-0">{product.category}</Badge>}
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-0.5 flex-shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/gerenciar-loja/produto/${product.id}`)}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(product.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageStoreProducts;
