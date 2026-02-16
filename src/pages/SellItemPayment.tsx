import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Copy, CheckCircle, Loader2, QrCode, AlertCircle, RefreshCw } from 'lucide-react';
import { formatCurrency } from '@/utils/priceFormatter';
import { Toaster } from '@/components/ui/toaster';

const SellItemPayment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [paymentData, setPaymentData] = useState<{
    paymentId: string;
    fee: number;
    qrCodeBase64: string;
    qrCodeUrl: string;
    copyPaste: string;
    transactionId: string;
  } | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string>('pending');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sellItemData = location.state?.sellItemData;
  const existingPaymentId = location.state?.paymentId;
  const itemPrice = sellItemData?.price || 0;
  const fee = itemPrice > 100 ? 5.90 : 2.00;

  // Create payment on mount or resume existing
  useEffect(() => {
    if (!user) {
      navigate('/create-sell-item');
      return;
    }

    // Resume existing payment
    if (existingPaymentId) {
      const resumePayment = async () => {
        try {
          setIsLoading(true);
          setError(null);

          const { data, error: dbError } = await supabase
            .from('sell_item_payments')
            .select('*')
            .eq('id', existingPaymentId)
            .eq('user_id', user.id)
            .single();

          if (dbError) throw dbError;

          setPaymentData({
            paymentId: data.id,
            fee: data.amount,
            qrCodeBase64: data.qr_code_base64 || '',
            qrCodeUrl: data.qr_code_url || '',
            copyPaste: data.copy_paste || '',
            transactionId: data.transaction_id || '',
          });
        } catch (err: any) {
          console.error('Error resuming payment:', err);
          setError('Não foi possível carregar o pagamento. Tente novamente.');
        } finally {
          setIsLoading(false);
        }
      };

      resumePayment();
      return;
    }

    // Create new payment
    if (!sellItemData) {
      navigate('/create-sell-item');
      return;
    }

    const createPayment = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Check for existing pending payment for the same item
        const { data: existing } = await supabase
          .from('sell_item_payments')
          .select('*')
          .eq('user_id', user!.id)
          .eq('status', 'pending')
          .order('created_at', { ascending: false });

        const duplicate = existing?.find(
          (p) => (p.sell_item_data as any)?.title === sellItemData?.title
        );

        if (duplicate) {
          // Reuse existing payment
          setPaymentData({
            paymentId: duplicate.id,
            fee: duplicate.amount,
            qrCodeBase64: duplicate.qr_code_base64 || '',
            qrCodeUrl: duplicate.qr_code_url || '',
            copyPaste: duplicate.copy_paste || '',
            transactionId: duplicate.transaction_id || '',
          });
          setIsLoading(false);
          return;
        }

        const { data, error: fnError } = await supabase.functions.invoke('create-sell-payment', {
          body: { sellItemData, price: itemPrice },
        });

        if (fnError) throw fnError;

        setPaymentData(data);
      } catch (err: any) {
        console.error('Error creating payment:', err);
        setError('Não foi possível criar o pagamento. Tente novamente.');
      } finally {
        setIsLoading(false);
      }
    };

    createPayment();
  }, [sellItemData, user, navigate, itemPrice, existingPaymentId]);

  // Auto-check payment status every 10 seconds
  const checkPayment = useCallback(async () => {
    if (!paymentData?.paymentId || paymentStatus === 'completed') return;
    
    try {
      setIsChecking(true);
      const { data, error: fnError } = await supabase.functions.invoke('check-sell-payment', {
        body: { paymentId: paymentData.paymentId },
      });

      if (fnError) throw fnError;

      if (data.status === 'completed') {
        setPaymentStatus('completed');
        toast({
          title: '✅ Pagamento confirmado!',
          description: 'Seu anúncio foi publicado com sucesso.',
        });
        setTimeout(() => navigate('/sell-items'), 2000);
      }
    } catch (err) {
      console.error('Error checking payment:', err);
    } finally {
      setIsChecking(false);
    }
  }, [paymentData?.paymentId, paymentStatus, toast, navigate]);

  useEffect(() => {
    if (!paymentData?.paymentId || paymentStatus === 'completed') return;
    
    const interval = setInterval(checkPayment, 10000);
    return () => clearInterval(interval);
  }, [checkPayment, paymentData?.paymentId, paymentStatus]);

  const handleCopyPaste = async () => {
    if (!paymentData?.copyPaste) return;
    try {
      await navigator.clipboard.writeText(paymentData.copyPaste);
      setCopied(true);
      toast({ title: 'Código copiado!', description: 'Cole no app do seu banco.' });
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast({ title: 'Erro', description: 'Não foi possível copiar.', variant: 'destructive' });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pb-20">
        <Header title="Pagamento" showBackButton />
        <div className="flex flex-col items-center justify-center mt-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">Gerando pagamento PIX...</p>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pb-20">
        <Header title="Pagamento" showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
              <p className="text-destructive">{error}</p>
              <Button onClick={() => navigate('/create-sell-item')}>
                Voltar e tentar novamente
              </Button>
            </CardContent>
          </Card>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (paymentStatus === 'completed') {
    return (
      <div className="min-h-screen pb-20">
        <Header title="Pagamento" showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-primary mx-auto" />
              <h2 className="text-xl font-bold">Pagamento Confirmado!</h2>
              <p className="text-muted-foreground">Seu anúncio foi publicado com sucesso.</p>
              <Button onClick={() => navigate('/sell-items')} className="w-full">
                Ver Anúncios
              </Button>
            </CardContent>
          </Card>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <Header title="Pagamento PIX" showBackButton />
      
      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {/* Fee info */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Anúncio:</span>
              <span className="font-medium text-sm truncate ml-2 max-w-[200px]">{sellItemData?.title}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Preço do item:</span>
              <span className="font-medium">R$ {formatCurrency(itemPrice)}</span>
            </div>
            <div className="border-t pt-2 flex items-center justify-between">
              <span className="font-semibold">Taxa de publicação:</span>
              <Badge variant="secondary" className="text-base font-bold px-3 py-1">
                R$ {formatCurrency(fee)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {itemPrice > 100 
                ? 'Itens acima de R$ 100,00 possuem taxa de R$ 5,90' 
                : 'Taxa padrão de R$ 2,00 para manutenção do app'}
            </p>
          </CardContent>
        </Card>

        {/* QR Code */}
        <Card>
          <CardContent className="p-4 flex flex-col items-center space-y-4">
            <div className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Escaneie o QR Code PIX</h3>
            </div>
            
            {paymentData?.qrCodeBase64 ? (
              <img 
                src={paymentData.qrCodeBase64} 
                alt="QR Code PIX"
                className="w-64 h-64 rounded-lg border"
              />
            ) : paymentData?.qrCodeUrl ? (
              <img 
                src={paymentData.qrCodeUrl} 
                alt="QR Code PIX"
                className="w-64 h-64 rounded-lg border"
              />
            ) : (
              <div className="w-64 h-64 flex items-center justify-center bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">QR Code indisponível</p>
              </div>
            )}

            {/* Copy paste */}
            {paymentData?.copyPaste && (
              <div className="w-full space-y-2">
                <p className="text-sm text-center text-muted-foreground">Ou copie o código PIX:</p>
                <div className="flex gap-2">
                  <div className="flex-1 bg-muted p-2 rounded text-xs break-all max-h-20 overflow-auto">
                    {paymentData.copyPaste}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleCopyPaste}
                    className="shrink-0"
                  >
                    {copied ? <CheckCircle className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm">Aguardando pagamento...</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={checkPayment}
                disabled={isChecking}
              >
                <RefreshCw className={`h-4 w-4 ${isChecking ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              O status é verificado automaticamente a cada 10 segundos.
            </p>
          </CardContent>
        </Card>

        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => navigate('/create-sell-item')}
        >
          Cancelar e voltar
        </Button>
      </div>

      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default SellItemPayment;
