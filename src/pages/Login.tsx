import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import SocialLoginButtons from "@/components/auth/SocialLoginButtons";
import EmailLoginForm from "@/components/auth/EmailLoginForm";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const Login = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const redirectTo = searchParams.get("redirect") || "/";
  const authError = searchParams.get("auth_error");

  // Show auth error toast once
  useEffect(() => {
    if (authError) {
      toast.error("Não foi possível concluir o login social. Tente novamente.", {
        duration: 6000,
      });
      // Clean auth_error from URL
      const url = new URL(window.location.href);
      url.searchParams.delete("auth_error");
      window.history.replaceState({}, document.title, url.pathname + url.search);
    }
  }, [authError]);

  if (user) {
    navigate(redirectTo, { replace: true });
    return null;
  }

  if (showForgotPassword) {
    navigate("/reset-password");
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 pointer-events-none" />
      <div className="absolute top-0 right-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.43, 0.13, 0.23, 0.96] }}
        className="w-full max-w-sm space-y-7 relative z-10"
      >
        {/* Logo */}
        <div className="text-center space-y-2">
          <AnimatePresence>
            {mode === "login" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <Link to="/">
                  <h1 className="font-sans text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    Divulga Caratinga
                  </h1>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="text-lg font-semibold text-foreground">
            {mode === "login" ? "Bem-vindo de volta 👋" : "Crie sua conta ✨"}
          </p>
          <p className="text-sm text-muted-foreground">
            {mode === "login"
              ? "Entre para acessar sua conta"
              : "Junte-se à comunidade de Caratinga"}
          </p>
        </div>

        <AnimatePresence>
          {mode === "login" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-7 overflow-hidden"
            >
              {/* Social Login */}
              <SocialLoginButtons />

              {/* Separator */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/40" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-3 text-muted-foreground tracking-wider">
                    ou continue com e-mail
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Email/Password Form */}
        <EmailLoginForm
          mode={mode}
          onToggleMode={() => setMode(mode === "login" ? "register" : "login")}
          onForgotPassword={() => setShowForgotPassword(true)}
        />

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground leading-relaxed pt-2">
          Ao continuar, você concorda com os{" "}
          <Link to="/termos-de-uso" className="text-primary/80 hover:text-primary underline underline-offset-2 transition-colors">
            Termos de Uso
          </Link>{" "}
          e a{" "}
          <Link to="/politica-de-privacidade" className="text-primary/80 hover:text-primary underline underline-offset-2 transition-colors">
            Política de Privacidade
          </Link>
          .
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
