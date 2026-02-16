import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, CreditCard, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@/utils/priceFormatter';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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

const PendingPaymentCard: React.FC<PendingPaymentCardProps> = ({ payment, onDeleted }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = React.useState(false);

  const itemData = payment.sell_item_data as any;
  const title = itemData?.title || 'Anúncio sem título';
  const price = itemData?.price || 0;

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
      console.error('Error deleting payment:', err);
      toast({ title: 'Erro', description: 'Não foi possível cancelar.', variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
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
          <Button size="sm" className="flex-1" onClick={handleResume}>
            <CreditCard className="h-4 w-4 mr-1" />
            Pagar agora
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
    </Card>
  );
};

export default PendingPaymentCard;
