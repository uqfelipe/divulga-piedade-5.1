import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Copy, CheckCircle, Loader2, QrCode, AlertCircle, RefreshCw } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { logger } from '@/utils/logger';

const BusinessRenewalPayment: React.FC = () => {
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

  const businessId = location.state?.businessId;
  const businessName = location.state?.businessName;

  useEffect(() => {
    if (!user || !businessId) {
      navigate('/gerenciar-loja');
      return;
    }

    const createPayment = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const { data, error: fnError } = await supabase.functions.invoke('create-business-renewal', {
          body: { business_id: businessId, business_name: businessName },
        });

        if (fnError) throw fnError;

        setPaymentData(data);
      } catch (err: any) {
        logger.error('Error creating renewal payment:', err);
        setError('Não foi possível criar o pagamento. Tente novamente.');
      } finally {
        setIsLoading(false);
      }
    };

    createPayment();
  }, [user, businessId, businessName, navigate]);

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
          description: 'Sua loja foi renovada com sucesso.',
        });
        setTimeout(() => navigate('/gerenciar-loja'), 2000);
      }
    } catch (err) {
      logger.error('Error checking payment:', err);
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
      <div className="min-h-screen pb-20 bg-background">
        <Header title="Renovar Loja" showBackButton centerTitle />
        <div className="flex flex-col items-center justify-center mt-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">Gerando pagamento PIX...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pb-20 bg-background">
        <Header title="Renovar Loja" showBackButton centerTitle />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
              <p className="text-destructive">{error}</p>
              <Button onClick={() => navigate('/gerenciar-loja')}>
                Voltar
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (paymentStatus === 'completed') {
    return (
      <div className="min-h-screen pb-20 bg-background">
        <Header title="Renovar Loja" showBackButton centerTitle />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-primary mx-auto" />
              <h2 className="text-xl font-bold text-foreground">Loja Renovada!</h2>
              <p className="text-muted-foreground">Sua loja está visível novamente para os clientes.</p>
              <Button onClick={() => navigate('/gerenciar-loja')} className="w-full">
                Voltar para Gerenciar Loja
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-background">
      <Header title="Renovar Loja" showBackButton centerTitle />

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {/* Info */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Loja:</span>
              <span className="font-medium text-sm truncate ml-2 max-w-[200px] text-foreground">{businessName}</span>
            </div>
            <div className="border-t border-border pt-2 flex items-center justify-between">
              <span className="font-semibold text-foreground">Mensalidade:</span>
              <Badge variant="secondary" className="text-base font-bold px-3 py-1">
                R$ 60,00
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Sua loja ficará visível por mais 30 dias após a confirmação do pagamento.
            </p>
          </CardContent>
        </Card>

        {/* QR Code */}
        <Card>
          <CardContent className="p-4 flex flex-col items-center space-y-4">
            <div className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Escaneie o QR Code PIX</h3>
            </div>

            {paymentData?.qrCodeBase64 ? (
              <img
                src={paymentData.qrCodeBase64}
                alt="QR Code PIX"
                className="w-64 h-64 rounded-lg border border-border"
              />
            ) : paymentData?.qrCodeUrl ? (
              <img
                src={paymentData.qrCodeUrl}
                alt="QR Code PIX"
                className="w-64 h-64 rounded-lg border border-border"
              />
            ) : (
              <div className="w-64 h-64 flex items-center justify-center bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">QR Code indisponível</p>
              </div>
            )}

            {paymentData?.copyPaste && (
              <div className="w-full space-y-2">
                <p className="text-sm text-center text-muted-foreground">Ou copie o código PIX:</p>
                <div className="flex gap-2">
                  <div className="flex-1 bg-muted p-2 rounded text-xs break-all max-h-20 overflow-auto text-foreground">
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
                <span className="text-sm text-foreground">Aguardando pagamento...</span>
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
          onClick={() => navigate('/gerenciar-loja')}
        >
          Cancelar e voltar
        </Button>
      </div>

      <Toaster />
    </div>
  );
};

export default BusinessRenewalPayment;
