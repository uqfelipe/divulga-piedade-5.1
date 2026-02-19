import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import {
  Copy,
  CheckCircle,
  Loader2,
  QrCode,
  AlertCircle,
  RefreshCw,
  Megaphone,
  Clock,
  Eye,
} from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { logger } from '@/utils/logger';

const PromotionAdPayment: React.FC = () => {
  const navigate = useNavigate();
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
  const [adData, setAdData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Retrieve ad data from session storage
    const storedData = sessionStorage.getItem('promotionAdData');
    if (!storedData) {
      navigate('/anunciar-promocao');
      return;
    }

    let parsedData: Record<string, unknown>;
    try {
      parsedData = JSON.parse(storedData);
      setAdData(parsedData);
    } catch {
      navigate('/anunciar-promocao');
      return;
    }

    const createPayment = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const { data, error: fnError } = await supabase.functions.invoke('create-sell-payment', {
          body: {
            price: 100,
            sellItemData: { ...parsedData, price: 100 },
          },
        });

        if (fnError) throw fnError;

        if (data?.error) {
          setError(data.error);
          return;
        }

        setPaymentData(data);
      } catch (err: any) {
        logger.error('Error creating promotion payment:', err);
        setError('Não foi possível criar o pagamento. Tente novamente.');
      } finally {
        setIsLoading(false);
      }
    };

    createPayment();
  }, [user, navigate]);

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
        sessionStorage.removeItem('promotionAdData');
        toast({
          title: '✅ Anúncio enviado para análise!',
          description: 'Seu banner será revisado e publicado em breve.',
        });
        setTimeout(() => navigate('/'), 2500);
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
      <div className="min-h-screen pb-20">
        <Header title="Pagamento — Anúncio" showBackButton />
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
        <Header title="Pagamento — Anúncio" showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
              <p className="text-destructive">{error}</p>
              <Button onClick={() => navigate('/anunciar-promocao')}>Voltar</Button>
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
        <Header title="Pagamento — Anúncio" showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-primary mx-auto" />
              <h2 className="text-xl font-bold">Anúncio enviado!</h2>
              <p className="text-muted-foreground">
                Seu banner foi enviado para análise e será publicado em breve.
              </p>
              <Button onClick={() => navigate('/')} className="w-full">
                Voltar para o início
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
      <Header title="Pagamento — Anúncio" showBackButton />

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">

        {/* Ad summary */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <Megaphone className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-sm">Resumo do anúncio</h3>
            </div>
            {adData?.title && (
              <p className="font-medium text-sm">{adData.title as string}</p>
            )}
            {adData?.image_url && (
              <div className="rounded-lg overflow-hidden aspect-video w-full">
                <img
                  src={adData.image_url as string}
                  alt="Banner"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> 24 horas
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> Carrossel da home
                </span>
              </div>
              <Badge className="bg-primary text-primary-foreground font-bold">
                R$ 100,00
              </Badge>
            </div>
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

            {paymentData?.copyPaste && (
              <div className="w-full space-y-2">
                <p className="text-sm text-center text-muted-foreground">Ou copie o código PIX:</p>
                <div className="flex gap-2">
                  <div className="flex-1 bg-muted p-2 rounded text-xs break-all max-h-20 overflow-auto">
                    {paymentData.copyPaste}
                  </div>
                  <Button variant="outline" size="sm" onClick={handleCopyPaste} className="shrink-0">
                    {copied
                      ? <CheckCircle className="h-4 w-4 text-primary" />
                      : <Copy className="h-4 w-4" />
                    }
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
              <Button variant="ghost" size="sm" onClick={checkPayment} disabled={isChecking}>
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
          onClick={() => navigate('/anunciar-promocao')}
        >
          Cancelar e voltar
        </Button>
      </div>

      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default PromotionAdPayment;
