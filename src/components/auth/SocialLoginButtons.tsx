import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { logger } from "@/utils/logger";

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" className="mr-2 fill-foreground">
    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </svg>
);

interface SocialLoginButtonsProps {
  disabled?: boolean;
}

const SocialLoginButtons = ({ disabled = false }: SocialLoginButtonsProps) => {
  const { toast } = useToast();
  const { signInWithApple } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleAppleLogin = async () => {
    setIsLoading(true);
    try {
      const { error } = await signInWithApple();
      if (error) {
        toast({
          title: "Erro no login com iCloud",
          description: error.message,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      logger.error("Apple login error:", error);
      toast({
        title: "Erro no login",
        description: "Ocorreu um erro ao tentar fazer login com iCloud.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      onClick={handleAppleLogin}
      disabled={isLoading || disabled}
      className="w-full h-14 rounded-xl text-base font-medium border-border/50 bg-background/50 hover:bg-accent/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
      ) : (
        <AppleIcon />
      )}
      Entrar com iCloud
    </Button>
  );
};

export default SocialLoginButtons;
