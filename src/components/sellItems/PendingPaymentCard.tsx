import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, CreditCard, Trash2, Eye, EyeOff, MapPin, Edit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@/utils/priceFormatter';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { logger } from '@/utils/logger';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

interface PendingPaymentCardProps {
  payment: {
    id: string;
    amount: number;
    sell_item_data: any;
    qr_code_base64: string | null;
    qr_code_url: string | null;
    copy_paste: string | null;
    transaction_id: string | null;
    created_at: string;
  };
  onDeleted: () => void;
}

const itemTypeLabels: Record<string, string> = {
  sell: 'À Venda',
  trade: 'Para Troca',
  donate: 'Doação',
};

const PendingPaymentCard: React.FC<PendingPaymentCardProps> = ({ payment, onDeleted }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const itemData = payment.sell_item_data as any;
  const title = itemData?.title || 'Anúncio sem título';
  const price = itemData?.price || 0;
  const description = itemData?.description || '';
  const images: string[] = itemData?.images || [];
  const location = itemData?.location || '';
  const category = itemData?.category || '';
  const itemType = itemData?.item_type || 'sell';

  const handleResume = () => {
    navigate('/sell-item-payment', {
      state: {
        paymentId: payment.id,
        sellItemData: itemData,
      },
    });
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      const { error } = await supabase
        .from('sell_item_payments')
        .delete()
        .eq('id', payment.id);

      if (error) throw error;

      toast({ title: 'Pagamento cancelado', description: 'O pagamento pendente foi removido.' });
      onDeleted();
    } catch (err) {
      logger.error('Error deleting payment:', err);
      toast({ title: 'Erro', description: 'Não foi possível cancelar.', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  const formatPrice = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-yellow-500/50 bg-yellow-50/30 dark:bg-yellow-950/10">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{title}</h3>
              {price > 0 && (
                <p className="text-sm text-muted-foreground">R$ {formatCurrency(price)}</p>
              )}
            </div>
            <Badge className="bg-yellow-500 text-white border-yellow-500 shrink-0 ml-2">
              <Clock className="h-3 w-3 mr-1" />
              Aguardando Pagamento
            </Badge>
          </div>

          <p className="text-xs text-muted-foreground mb-3">
            Taxa: R$ {formatCurrency(payment.amount)}
          </p>

          <div className="flex gap-2">
            <CollapsibleTrigger asChild>
              <Button size="sm" variant="outline" className="flex-1">
                {isOpen ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
                {isOpen ? 'Ocultar' : 'Detalhes'}
              </Button>
            </CollapsibleTrigger>
            <Button size="sm" className="flex-1" onClick={handleResume}>
              <CreditCard className="h-4 w-4 mr-1" />
              Pagar agora
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/create-sell-item', { state: { editingPayment: payment } })}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDelete}
              disabled={isDeleting}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>

        <CollapsibleContent>
          <div className="border-t px-4 pb-4 pt-3 space-y-3">
            {images.length > 0 && (
              <Carousel className="w-full overflow-hidden">
                <CarouselContent>
                  {images.map((img, idx) => (
                    <CarouselItem key={idx}>
                      <div className="relative pb-[75%] bg-muted rounded-lg overflow-hidden">
                        <img
                          src={img}
                          alt={`${title} - ${idx + 1}`}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {images.length > 1 && (
                  <>
                    <CarouselPrevious className="left-1 z-10" />
                    <CarouselNext className="right-1 z-10" />
                  </>
                )}
              </Carousel>
            )}

            <div className="flex items-start justify-between">
              <h3 className="text-lg font-bold">{title}</h3>
              <Badge variant="secondary">{itemTypeLabels[itemType] || itemType}</Badge>
            </div>

            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}

            {itemType !== 'donate' && price > 0 && (
              <p className="text-xl font-bold text-green-600">{formatPrice(price)}</p>
            )}

            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              {location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {location}
                </span>
              )}
              {category && (
                <Badge variant="outline" className="text-xs">{category}</Badge>
              )}
            </div>

            <Button className="w-full" onClick={handleResume}>
              <CreditCard className="h-4 w-4 mr-2" />
              Pagar e Publicar
            </Button>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default PendingPaymentCard;
