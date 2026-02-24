import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import SocialLoginButtons from "@/components/auth/SocialLoginButtons";
import EmailLoginForm from "@/components/auth/EmailLoginForm";

const Login = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // Redirect if already logged in
  if (user) {
    navigate("/", { replace: true });
    return null;
  }

  if (showForgotPassword) {
    navigate("/reset-password");
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="text-center">
          <Link to="/">
            <h1 className="font-playfair text-3xl font-black italic bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Divulga Piedade
            </h1>
          </Link>
          <p className="mt-3 text-xl font-semibold text-foreground">
            {mode === "login" ? "Entrar na sua conta" : "Criar sua conta"}
          </p>
        </div>

        {/* Email/Password Form */}
        <EmailLoginForm
          mode={mode}
          onToggleMode={() => setMode(mode === "login" ? "register" : "login")}
          onForgotPassword={() => setShowForgotPassword(true)}
        />

        {/* Separator */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border/50" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background px-3 text-muted-foreground">ou continue com</span>
          </div>
        </div>

        {/* Social Login */}
        <SocialLoginButtons />

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground leading-relaxed">
          Ao continuar, você concorda com os{" "}
          <Link to="/termos-de-uso" className="underline hover:text-foreground transition-colors">
            Termos de Uso
          </Link>{" "}
          e a{" "}
          <Link to="/politica-de-privacidade" className="underline hover:text-foreground transition-colors">
            Política de Privacidade
          </Link>
          .
        </p>
      </div>
    </div>
  );
};

export default Login;
