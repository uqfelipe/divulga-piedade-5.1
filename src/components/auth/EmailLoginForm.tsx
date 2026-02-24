import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Lock, User, Eye, EyeOff } from "lucide-react";

interface EmailLoginFormProps {
  mode: "login" | "register";
  onToggleMode: () => void;
  onForgotPassword: () => void;
}

const EmailLoginForm = ({ mode, onToggleMode, onForgotPassword }: EmailLoginFormProps) => {
  const { signInWithEmail, signUpWithEmail } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (mode === "register" && !name.trim()) {
      toast({ title: "Nome obrigatório", description: "Informe seu nome para criar a conta.", variant: "destructive" });
      return;
    }
    if (!email.trim()) {
      toast({ title: "E-mail obrigatório", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Senha muito curta", description: "A senha deve ter no mínimo 6 caracteres.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      if (mode === "register") {
        const { error, needsVerification } = await signUpWithEmail(email, password, name);
        if (error) {
          toast({ title: "Erro ao criar conta", description: error.message, variant: "destructive" });
        } else if (needsVerification) {
          setRegistrationSuccess(true);
        }
      } else {
        const { error } = await signInWithEmail(email, password);
        if (error) {
          let msg = error.message;
          if (msg.includes("Invalid login")) msg = "E-mail ou senha incorretos.";
          if (msg.includes("Email not confirmed")) msg = "Verifique seu e-mail antes de fazer login.";
          toast({ title: "Erro no login", description: msg, variant: "destructive" });
        }
      }
    } catch {
      toast({ title: "Erro inesperado", description: "Tente novamente.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (registrationSuccess) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="bg-primary/10 p-4 rounded-2xl inline-block">
          <Mail className="w-10 h-10 text-primary" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Verifique seu e-mail</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Enviamos um link de confirmação para <strong>{email}</strong>. 
          Clique no link para ativar sua conta.
        </p>
        <Button variant="outline" onClick={() => { setRegistrationSuccess(false); onToggleMode(); }} className="mt-2">
          Voltar para login
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {mode === "register" && (
        <div className="space-y-2">
          <Label htmlFor="name" className="text-sm font-medium">Nome</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="name"
              type="text"
              placeholder="Seu nome completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-10 h-12 rounded-xl"
              disabled={loading}
            />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium">E-mail</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="email"
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="pl-10 h-12 rounded-xl"
            disabled={loading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-medium">Senha</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder={mode === "register" ? "Mínimo 6 caracteres" : "Sua senha"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pl-10 pr-10 h-12 rounded-xl"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mode === "login" && (
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-xs text-primary hover:underline"
        >
          Esqueceu a senha?
        </button>
      )}

      <Button
        type="submit"
        disabled={loading}
        className="w-full h-12 rounded-xl text-base font-medium"
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : mode === "register" ? (
          "Criar conta"
        ) : (
          "Entrar"
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {mode === "login" ? "Não tem conta? " : "Já tem conta? "}
        <button
          type="button"
          onClick={onToggleMode}
          className="text-primary font-medium hover:underline"
        >
          {mode === "login" ? "Criar conta" : "Entrar"}
        </button>
      </p>
    </form>
  );
};

export default EmailLoginForm;
