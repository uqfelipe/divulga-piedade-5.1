import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageCircle, ArrowLeft, Loader2, Eye, EyeOff, KeyRound, UserPlus, LogIn } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

type Step = 'phone' | 'code' | 'register' | 'login' | 'forgot' | 'forgot-code' | 'reset-password';

const WhatsAppLoginForm = () => {
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExistingUser, setIsExistingUser] = useState<boolean | null>(null);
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
      setStep(step === 'forgot' ? 'forgot-code' : 'code');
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

        if (step === 'forgot-code') {
          setStep('reset-password');
          return;
        }

        // Tentar login direto (usuário existente)
        const { data: authData, error: authError } = await supabase.functions.invoke('whatsapp-auth', {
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
          // Usuário novo - ir para registro
          setStep('register');
        } else {
          // Outro erro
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
    if (password.length < 6) {
      toast.error("Senha deve ter no mínimo 6 caracteres");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('whatsapp-auth', {
        body: { phone: getFullPhone(), password, name: name.trim(), action: 'register' },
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

  const handleLogin = async () => {
    if (phone.length < 10) {
      toast.error("Digite um número válido");
      return;
    }
    if (password.length < 1) {
      toast.error("Digite sua senha");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('whatsapp-auth', {
        body: { phone: getFullPhone(), password, action: 'login' },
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
        toast.success("Login realizado!");
        navigate('/');
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Erro ao fazer login.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (password.length < 6) {
      toast.error("Senha deve ter no mínimo 6 caracteres");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('whatsapp-auth', {
        body: { phone: getFullPhone(), password, action: 'reset-password' },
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
        toast.success("Senha redefinida com sucesso!");
        navigate('/');
      } else {
        toast.success("Senha redefinida! Faça login.");
        setStep('login');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Erro ao redefinir senha.");
    } finally {
      setIsLoading(false);
    }
  };

  const goBack = () => {
    setCode('');
    setPassword('');
    setConfirmPassword('');
    if (step === 'code' || step === 'login') setStep('phone');
    else if (step === 'register') setStep('code');
    else if (step === 'forgot') setStep('login');
    else if (step === 'forgot-code') setStep('forgot');
    else if (step === 'reset-password') setStep('forgot-code');
    else setStep('phone');
  };

  // Etapa: Informar número
  if (step === 'phone') {
    return (
      <div className="space-y-4">
        <div className="text-center mb-2">
          <p className="text-sm text-muted-foreground">
            É seu primeiro acesso? Digite seu WhatsApp para criar sua conta.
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
            />
          </div>
        </div>

        <Button
          onClick={handleSendCode}
          disabled={isLoading || phone.length < 10}
          className="w-full gap-2"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          Criar conta via WhatsApp
        </Button>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Já tem conta?</span>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={() => setStep('login')}
          className="w-full gap-2"
        >
          <LogIn className="h-4 w-4" />
          Entrar com WhatsApp + Senha
        </Button>
      </div>
    );
  }

  // Etapa: Login com número + senha
  if (step === 'login') {
    return (
      <div className="space-y-4">
        <button onClick={goBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </button>

        <div className="space-y-2">
          <Label htmlFor="login-phone">Número de WhatsApp</Label>
          <div className="relative">
            <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="login-phone"
              type="tel"
              placeholder="(00) 00000-0000"
              value={formatPhoneDisplay(phone)}
              onChange={handlePhoneChange}
              className="pl-10"
              maxLength={16}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password">Senha</Label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Sua senha"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="pl-10 pr-10"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button
          onClick={handleLogin}
          disabled={isLoading || phone.length < 10 || !password}
          className="w-full gap-2"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
          Entrar
        </Button>

        <button
          onClick={() => setStep('forgot')}
          className="w-full text-center text-sm text-primary hover:underline"
        >
          Esqueci minha senha
        </button>
      </div>
    );
  }

  // Etapa: Esqueceu senha - enviar código
  if (step === 'forgot') {
    return (
      <div className="space-y-4">
        <button onClick={goBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </button>

        <div className="text-center mb-2">
          <p className="text-sm text-muted-foreground">
            Digite seu número para receber um código de verificação no WhatsApp.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="forgot-phone">Número de WhatsApp</Label>
          <div className="relative">
            <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="forgot-phone"
              type="tel"
              placeholder="(00) 00000-0000"
              value={formatPhoneDisplay(phone)}
              onChange={handlePhoneChange}
              className="pl-10"
              maxLength={16}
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
  if (step === 'code' || step === 'forgot-code') {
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

  // Etapa: Registrar (nome + senha)
  if (step === 'register') {
    return (
      <div className="space-y-4">
        <button onClick={goBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </button>

        <div className="text-center mb-2">
          <p className="text-sm text-muted-foreground">
            Número verificado! Agora defina seu nome e senha.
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
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-password">Senha</Label>
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-confirm">Confirmar senha</Label>
          <Input
            id="register-confirm"
            type="password"
            placeholder="Repita a senha"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleRegister()}
          />
        </div>

        <Button
          onClick={handleRegister}
          disabled={isLoading || name.trim().length < 2 || password.length < 6 || password !== confirmPassword}
          className="w-full gap-2"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          Criar conta
        </Button>
      </div>
    );
  }

  // Etapa: Redefinir senha
  if (step === 'reset-password') {
    return (
      <div className="space-y-4">
        <button onClick={goBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </button>

        <div className="text-center mb-2">
          <p className="text-sm text-muted-foreground">
            Código verificado! Defina sua nova senha.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reset-password">Nova senha</Label>
          <div className="relative">
            <Input
              id="reset-password"
              type={showPassword ? "text" : "password"}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reset-confirm">Confirmar nova senha</Label>
          <Input
            id="reset-confirm"
            type="password"
            placeholder="Repita a senha"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleResetPassword()}
          />
        </div>

        <Button
          onClick={handleResetPassword}
          disabled={isLoading || password.length < 6 || password !== confirmPassword}
          className="w-full gap-2"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          Redefinir senha
        </Button>
      </div>
    );
  }

  return null;
};

export default WhatsAppLoginForm;
