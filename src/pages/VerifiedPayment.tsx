import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useUsernameValidation } from '@/hooks/useUsernameValidation';
import { Copy, CheckCircle, Loader2, QrCode, AlertCircle, RefreshCw, BadgeCheck, Shield, Star, Lock, Tag, AtSign, Check, X } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { logger } from '@/utils/logger';

const VerifiedPayment: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [needsUsername, setNeedsUsername] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [isSavingUsername, setIsSavingUsername] = useState(false);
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
  const debounceRef = useRef<NodeJS.Timeout>();

  const {
    isChecking: isCheckingUsername,
    isAvailable,
    validationError,
    validateFormat,
    checkAvailability,
    resetValidation
  } = useUsernameValidation(user?.id);

  const createPayment = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      setError(null);

      const { data: profile } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .single();

      if (!profile?.username) {
        setNeedsUsername(true);
        setIsLoading(false);
        return;
      }

      const { data, error: fnError } = await supabase.functions.invoke('create-verified-payment');

      if (fnError) throw fnError;

      if (data?.error) {
        setError(data.error);
        return;
      }

      setPaymentData(data);
    } catch (err: any) {
      logger.error('Error creating verified payment:', err);
      setError('Não foi possível criar o pagamento. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    createPayment();
  }, [user, navigate, createPayment]);

  const handleUsernameChange = (value: string) => {
    const cleaned = value.toLowerCase().replace(/[^a-z0-9._]/g, '');
    setUsernameInput(cleaned);
    resetValidation();

    if (debounceRef.current) clearTimeout(debounceRef.current);

    const formatError = validateFormat(cleaned);
    if (!formatError && cleaned.length >= 3) {
      debounceRef.current = setTimeout(() => {
        checkAvailability(cleaned);
      }, 500);
    }
  };

  const handleSaveUsername = async () => {
    if (!user) return;
    setIsSavingUsername(true);
    try {
      const available = await checkAvailability(usernameInput);
      if (!available) return;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ username: usernameInput.toLowerCase() })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setNeedsUsername(false);
      toast({ title: 'Username salvo!', description: `Seu username é @${usernameInput}` });
      createPayment();
    } catch (err) {
      logger.error('Error saving username:', err);
      toast({ title: 'Erro', description: 'Não foi possível salvar o username.', variant: 'destructive' });
    } finally {
      setIsSavingUsername(false);
    }
  };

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
          title: '✅ Perfil verificado!',
          description: 'Seu selo de verificado foi ativado com sucesso.',
        });
        setTimeout(() => navigate('/profile'), 2000);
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
        <Header title="Selo Verificado" showBackButton />
        <div className="flex flex-col items-center justify-center mt-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">Gerando pagamento PIX...</p>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (needsUsername) {
    const formatError = usernameInput ? validateFormat(usernameInput) : null;
    const showFeedback = usernameInput.length >= 3 && !formatError;

    return (
      <div className="min-h-screen pb-20">
        <Header title="Selo Verificado" showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-col items-center text-center space-y-2">
                <AtSign className="h-12 w-12 text-primary" />
                <h2 className="text-lg font-bold">Defina seu @username</h2>
                <p className="text-sm text-muted-foreground">
                  Você precisa de um nome de usuário para obter o selo verificado.
                </p>
              </div>

              <div className="space-y-2">
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-muted-foreground font-medium">@</span>
                  <Input
                    value={usernameInput}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="seuusuario"
                    className="pl-8"
                    maxLength={12}
                  />
                  {showFeedback && (
                    <div className="absolute right-3">
                      {isCheckingUsername ? (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      ) : isAvailable ? (
                        <Check className="h-4 w-4 text-primary" />
                      ) : isAvailable === false ? (
                        <X className="h-4 w-4 text-destructive" />
                      ) : null}
                    </div>
                  )}
                </div>

                {formatError && usernameInput && (
                  <p className="text-xs text-destructive">{formatError}</p>
                )}
                {validationError && !formatError && (
                  <p className="text-xs text-destructive">{validationError}</p>
                )}
                {showFeedback && isAvailable && !isCheckingUsername && (
                  <p className="text-xs text-primary">Username disponível!</p>
                )}
                <p className="text-xs text-muted-foreground">
                  3 a 12 caracteres. Letras minúsculas, números, ponto (.) ou underscore (_).
                </p>
              </div>

              <Button
                className="w-full"
                onClick={handleSaveUsername}
                disabled={isSavingUsername || isCheckingUsername || !isAvailable || !!formatError || !usernameInput}
              >
                {isSavingUsername ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Salvando...
                  </>
                ) : (
                  'Salvar e continuar'
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pb-20">
        <Header title="Selo Verificado" showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
              <p className="text-destructive">{error}</p>
              <Button onClick={() => navigate('/profile')}>Voltar ao perfil</Button>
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
        <Header title="Selo Verificado" showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-8">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-primary mx-auto" />
              <h2 className="text-xl font-bold">Perfil Verificado!</h2>
              <p className="text-muted-foreground">Seu selo de verificado foi ativado com sucesso.</p>
              <Button onClick={() => navigate('/profile')} className="w-full">
                Ver meu perfil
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
      <Header title="Selo Verificado" showBackButton />
      
      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {/* Benefits */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Benefícios do Verificado</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary shrink-0" />
                <span>Selo de verificado no seu perfil e nos cards</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-primary shrink-0" />
                <span>Destaque e credibilidade na plataforma</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary shrink-0" />
                <span>Nome protegido contra alterações</span>
              </div>
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-primary shrink-0" />
                <span>Publique anúncios sem pagar taxa</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-primary shrink-0" />
                <span>Edite seus anúncios já publicados</span>
              </div>
            </div>
            <div className="border-t pt-3 flex items-center justify-between">
              <span className="font-semibold">Valor único:</span>
              <Badge variant="secondary" className="text-base font-bold px-3 py-1">
                R$ 69,90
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
              <img src={paymentData.qrCodeBase64} alt="QR Code PIX" className="w-64 h-64 rounded-lg border" />
            ) : paymentData?.qrCodeUrl ? (
              <img src={paymentData.qrCodeUrl} alt="QR Code PIX" className="w-64 h-64 rounded-lg border" />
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
              <Button variant="ghost" size="sm" onClick={checkPayment} disabled={isChecking}>
                <RefreshCw className={`h-4 w-4 ${isChecking ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              O status é verificado automaticamente a cada 10 segundos.
            </p>
          </CardContent>
        </Card>

        <Button variant="outline" className="w-full" onClick={() => navigate('/profile')}>
          Cancelar e voltar
        </Button>
      </div>

      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default VerifiedPayment;
