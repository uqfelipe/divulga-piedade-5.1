import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageCircle, ArrowLeft, Loader2, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

type Step = 'phone' | 'code' | 'register';

const WhatsAppLoginForm = () => {
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const formatPhoneDisplay = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 9) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '');
    if (digits.length <= 11) {
      setPhone(digits);
    }
  };

  const getFullPhone = () => `55${phone}`;

  const handleSendCode = async () => {
    if (phone.length < 10 || phone.length > 11) {
      toast.error("Digite um número válido com DDD");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('whatsapp-send-code', {
        body: { phone: getFullPhone() },
      });

      if (error) throw error;
      if (data?.error) {
        toast.error(data.error);
        return;
      }

      toast.success("Código enviado para seu WhatsApp!");
      setStep('code');
    } catch (err: any) {
      console.error(err);
      toast.error("Erro ao enviar código. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (code.length !== 6) {
      toast.error("Digite o código de 6 dígitos");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('whatsapp-verify-code', {
        body: { phone: getFullPhone(), code },
      });

      if (error) throw error;
      if (data?.error) {
        toast.error(data.error);
        return;
      }

      if (data?.verified) {
        toast.success("Código verificado!");

        // Tentar login direto (usuário existente)
        const { data: authData } = await supabase.functions.invoke('whatsapp-auth', {
          body: { phone: getFullPhone(), action: 'login-with-code' },
        });

        if (authData?.session) {
          await supabase.auth.setSession({
            access_token: authData.session.access_token,
            refresh_token: authData.session.refresh_token,
          });
          toast.success("Login realizado!");
          navigate('/');
        } else if (authData?.exists === false || authData?.error === 'Conta não encontrada.') {
          setStep('register');
        } else {
          toast.error(authData?.error || "Erro ao fazer login.");
          setStep('register');
        }
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Erro ao verificar código.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (name.trim().length < 2) {
      toast.error("Nome deve ter no mínimo 2 caracteres");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('whatsapp-auth', {
        body: { phone: getFullPhone(), name: name.trim(), action: 'register' },
      });

      if (error) throw error;
      if (data?.error) {
        toast.error(data.error);
        return;
      }

      if (data?.session) {
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
        toast.success("Conta criada com sucesso!");
        navigate('/');
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Erro ao criar conta.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        toast.error("Erro ao entrar com Google.");
        console.error(error);
      }
    } catch (err) {
      console.error(err);
      toast.error("Erro ao entrar com Google.");
    } finally {
      setIsLoading(false);
    }
  };

  const goBack = () => {
    setCode('');
    if (step === 'code') setStep('phone');
    else if (step === 'register') setStep('code');
    else setStep('phone');
  };

  // Etapa: Informar número
  if (step === 'phone') {
    return (
      <div className="space-y-4">
        <div className="text-center mb-2">
          <p className="text-sm text-muted-foreground">
            Digite seu WhatsApp para entrar ou criar sua conta.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="whatsapp-phone">Número de WhatsApp</Label>
          <div className="relative">
            <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="whatsapp-phone"
              type="tel"
              placeholder="(00) 00000-0000"
              value={formatPhoneDisplay(phone)}
              onChange={handlePhoneChange}
              className="pl-10"
              maxLength={16}
              onKeyDown={e => e.key === 'Enter' && phone.length >= 10 && handleSendCode()}
            />
          </div>
        </div>

        <Button
          onClick={handleSendCode}
          disabled={isLoading || phone.length < 10}
          className="w-full gap-2"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
          Enviar código
        </Button>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">ou</span>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full gap-2"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Entrar com Google
        </Button>
      </div>
    );
  }

  // Etapa: Digitar código de verificação
  if (step === 'code') {
    return (
      <div className="space-y-4">
        <button onClick={goBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </button>

        <div className="text-center mb-2">
          <p className="text-sm text-muted-foreground">
            Enviamos um código de 6 dígitos para o WhatsApp <strong>{formatPhoneDisplay(phone)}</strong>
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="verify-code">Código de verificação</Label>
          <Input
            id="verify-code"
            type="text"
            inputMode="numeric"
            placeholder="000000"
            value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="text-center text-2xl tracking-[0.5em] font-mono"
            maxLength={6}
            onKeyDown={e => e.key === 'Enter' && code.length === 6 && handleVerifyCode()}
          />
        </div>

        <Button
          onClick={handleVerifyCode}
          disabled={isLoading || code.length !== 6}
          className="w-full gap-2"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Verificar código
        </Button>

        <button
          onClick={handleSendCode}
          disabled={isLoading}
          className="w-full text-center text-sm text-primary hover:underline disabled:opacity-50"
        >
          Reenviar código
        </button>
      </div>
    );
  }

  // Etapa: Registrar (apenas nome)
  if (step === 'register') {
    return (
      <div className="space-y-4">
        <button onClick={goBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </button>

        <div className="text-center mb-2">
          <p className="text-sm text-muted-foreground">
            Número verificado! Digite seu nome para finalizar o cadastro.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-name">Nome</Label>
          <Input
            id="register-name"
            type="text"
            placeholder="Seu nome completo"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && name.trim().length >= 2 && handleRegister()}
          />
        </div>

        <Button
          onClick={handleRegister}
          disabled={isLoading || name.trim().length < 2}
          className="w-full gap-2"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          Criar conta
        </Button>
      </div>
    );
  }

  return null;
};

export default WhatsAppLoginForm;
