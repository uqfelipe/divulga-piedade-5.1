import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSignupForm } from "@/hooks/auth/useSignupForm";
import { Eye, EyeOff, Camera, User, Mail, Lock, Phone, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import SocialLoginButtons from "./SocialLoginButtons";

interface SignupFormProps {
  onSuccess?: () => void;
}

const SignupForm = ({ onSuccess }: SignupFormProps) => {
  const {
    signupName,
    setSignupName,
    signupEmail,
    handleEmailChange,
    signupPassword,
    setSignupPassword,
    confirmPassword,
    setConfirmPassword,
    signupWhatsapp,
    handleWhatsappChange,
    avatarPreview,
    handleAvatarChange,
    isSignupLoading,
    isFetchingAvatar,
    showSuccessMessage,
    handleSignUp
  } = useSignupForm({ onSuccess });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (showSuccessMessage) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center space-y-4 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">Conta criada com sucesso!</h3>
        <p className="text-muted-foreground text-sm max-w-xs">
          Agora você pode fazer login com seu email e senha.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Social Login Buttons */}
      <SocialLoginButtons disabled={isSignupLoading} />

      {/* Separator */}
      <div className="relative my-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/50" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-3 text-muted-foreground">ou crie sua conta</span>
        </div>
      </div>

      {/* Avatar Upload */}
      <div className="flex justify-center mb-2">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="relative cursor-pointer group"
        >
          <div className="w-24 h-24 rounded-full border-4 border-border/50 shadow-lg transition-all duration-300 group-hover:border-primary/50 group-hover:scale-105 overflow-hidden bg-muted flex items-center justify-center">
            {isFetchingAvatar ? (
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            ) : avatarPreview ? (
              <img 
                src={avatarPreview} 
                alt="Preview" 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-10 h-10 text-muted-foreground" />
            )}
          </div>
          <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-8 h-8 text-white" />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground rounded-full p-1.5 shadow-md">
            <Camera className="w-4 h-4" />
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleAvatarChange}
          className="hidden"
        />
      </div>
      <p className="text-xs text-muted-foreground text-center mb-4">
        {avatarPreview ? "Toque para alterar foto" : "Insira seu WhatsApp para buscar foto automaticamente"}
      </p>

      {/* Name Input */}
      <div className="space-y-2">
        <Label htmlFor="signup-name" className="text-sm font-medium text-foreground/80">
          Nome completo
        </Label>
        <div className="relative group">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            id="signup-name" 
            type="text" 
            placeholder="Seu nome" 
            value={signupName}
            onChange={(e) => setSignupName(e.target.value)}
            className="h-12 pl-12 pr-4 rounded-xl border-border/50 bg-background/50 focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-300"
            autoComplete="name"
          />
        </div>
      </div>

      {/* Email Input */}
      <div className="space-y-2">
        <Label htmlFor="signup-email" className="text-sm font-medium text-foreground/80">
          Email
        </Label>
        <div className="relative group">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            id="signup-email" 
            type="email" 
            placeholder="seu@email.com" 
            value={signupEmail}
            onChange={(e) => handleEmailChange(e.target.value)}
            className="h-12 pl-12 pr-4 rounded-xl border-border/50 bg-background/50 focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-300"
            autoComplete="email"
          />
        </div>
      </div>

      {/* WhatsApp Input */}
      <div className="space-y-2">
        <Label htmlFor="signup-whatsapp" className="text-sm font-medium text-foreground/80">
          WhatsApp
        </Label>
        <div className="relative group">
          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            id="signup-whatsapp" 
            type="tel" 
            placeholder="(00) 00000-0000" 
            value={signupWhatsapp}
            onChange={(e) => handleWhatsappChange(e.target.value)}
            maxLength={15}
            className="h-12 pl-12 pr-4 rounded-xl border-border/50 bg-background/50 focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-300"
            autoComplete="tel"
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="space-y-2">
        <Label htmlFor="signup-password" className="text-sm font-medium text-foreground/80">
          Senha
        </Label>
        <div className="relative group">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            id="signup-password" 
            type={showPassword ? "text" : "password"} 
            placeholder="Mínimo 6 caracteres" 
            value={signupPassword}
            onChange={(e) => setSignupPassword(e.target.value)}
            className="h-12 pl-12 pr-12 rounded-xl border-border/50 bg-background/50 focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-300"
            autoComplete="new-password"
          />
          <button 
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {/* Confirm Password Input */}
      <div className="space-y-2">
        <Label htmlFor="confirm-password" className="text-sm font-medium text-foreground/80">
          Confirmar senha
        </Label>
        <div className="relative group">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            id="confirm-password" 
            type={showConfirmPassword ? "text" : "password"} 
            placeholder="Repita sua senha" 
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="h-12 pl-12 pr-12 rounded-xl border-border/50 bg-background/50 focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-300"
            autoComplete="new-password"
          />
          <button 
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {/* Submit Button */}
      <Button 
        onClick={handleSignUp}
        disabled={isSignupLoading}
        className="w-full h-14 rounded-xl text-base font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] group mt-2"
      >
        {isSignupLoading ? (
          <div className="flex items-center justify-center">
            <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
            <span>Criando conta...</span>
          </div>
        ) : (
          <>
            Criar minha conta
            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
          </>
        )}
      </Button>
    </div>
  );
};

export default SignupForm;
