import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { logger } from "@/utils/logger";
import SocialLoginButtons from "./SocialLoginButtons";

const EmailLoginForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"email" | "password">("email");
  const { signInWithEmailPassword } = useAuth();

  useEffect(() => {
    const savedEmail = localStorage.getItem("savedEmail");
    if (savedEmail) setEmail(savedEmail);
  }, []);

  const handleContinue = () => {
    if (!email) {
      toast({
        title: "Campo obrigatório",
        description: "Por favor, preencha o email.",
        variant: "destructive",
      });
      return;
    }
    localStorage.setItem("savedEmail", email);
    setStep("password");
  };

  const handleEmailSignIn = async () => {
    if (!password) {
      toast({
        title: "Campo obrigatório",
        description: "Por favor, preencha a senha.",
        variant: "destructive",
      });
      return;
    }

    setIsEmailLoading(true);
    try {
      const { error } = await signInWithEmailPassword(email, password);
      if (error) {
        toast({ title: "Erro no login", description: error.message, variant: "destructive" });
      } else {
        navigate("/");
      }
    } catch (error) {
      logger.error("Email login error:", error);
      toast({
        title: "Erro no login",
        description: "Ocorreu um erro ao tentar fazer login. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsEmailLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Email Input */}
      <Input
        type="email"
        placeholder="Endereço de email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={isEmailLoading || step === "password"}
        onKeyDown={(e) => e.key === "Enter" && step === "email" && handleContinue()}
        className="h-12 rounded-lg text-base"
        autoComplete="email"
      />

      {step === "password" && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setStep("email")}
            className="text-sm text-primary hover:underline"
          >
            ← Alterar email
          </button>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isEmailLoading}
              onKeyDown={(e) => e.key === "Enter" && handleEmailSignIn()}
              className="h-12 rounded-lg text-base pr-12"
              autoComplete="current-password"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <Link
            to="/esqueceu-senha"
            className="block text-sm text-primary hover:underline"
          >
            Esqueceu a senha?
          </Link>
        </div>
      )}

      {/* Continue / Login Button */}
      <Button
        onClick={step === "email" ? handleContinue : handleEmailSignIn}
        disabled={isEmailLoading}
        className="w-full h-12 rounded-lg text-base font-semibold"
      >
        {isEmailLoading ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <>
            {step === "email" ? "Continuar" : "Entrar"}
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>

      {/* Separator */}
      {step === "email" && (
        <>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted-foreground">ou</span>
            </div>
          </div>

          <SocialLoginButtons disabled={isEmailLoading} />
        </>
      )}
    </div>
  );
};

export default EmailLoginForm;
