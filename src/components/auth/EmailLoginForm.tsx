import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, ArrowRight } from "lucide-react";
import { useAuth0 } from "@auth0/auth0-react";
import SocialLoginButtons from "./SocialLoginButtons";

const EmailLoginForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { loginWithRedirect } = useAuth0();

  const handleCreateAccount = async () => {
    setIsLoading(true);
    try {
      await loginWithRedirect({
        authorizationParams: {
          screen_hint: "signup",
        },
      });
    } catch {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      await loginWithRedirect({
        authorizationParams: {
          screen_hint: "login",
        },
      });
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Create Account Button */}
      <Button
        onClick={handleCreateAccount}
        disabled={isLoading}
        className="w-full h-12 rounded-lg text-base font-semibold"
      >
        {isLoading ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <>
            Criar conta
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>

      {/* Login link */}
      <p className="text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="text-primary font-medium hover:underline"
        >
          Entrar
        </button>
      </p>

      {/* Separator */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-3 text-muted-foreground">ou</span>
        </div>
      </div>

      <SocialLoginButtons disabled={isLoading} />
    </div>
  );
};

export default EmailLoginForm;
