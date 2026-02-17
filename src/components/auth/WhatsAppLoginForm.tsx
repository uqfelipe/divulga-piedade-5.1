import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageCircle, ArrowLeft, Loader2, UserPlus, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

type Step = 'phone' | 'code' | 'register' | 'success';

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
        // Tentar login direto (usuário existente)
        const { data: authData } = await supabase.functions.invoke('whatsapp-auth', {
          body: { phone: getFullPhone(), action: 'login-with-code' },
        });

        if (authData?.session) {
          await supabase.auth.setSession({
            access_token: authData.session.access_token,
            refresh_token: authData.session.refresh_token,
          });
          setStep('success');
          setTimeout(() => navigate('/'), 1800);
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
        setStep('success');
        setTimeout(() => navigate('/'), 1800);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Erro ao criar conta.");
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

  if (step === 'success') {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-8 space-y-4"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
          >
            <CheckCircle2 className="h-16 w-16 text-[#25D366]" />
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg font-semibold text-foreground"
          >
            Login realizado!
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-sm text-muted-foreground"
          >
            Redirecionando...
          </motion.p>
        </motion.div>
      </AnimatePresence>
    );
  }

  return null;
};

export default WhatsAppLoginForm;
