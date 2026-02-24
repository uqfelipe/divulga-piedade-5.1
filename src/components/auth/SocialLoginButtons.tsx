import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { logger } from "@/utils/logger";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" className="mr-2">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" className="mr-2 fill-foreground">
    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" className="mr-2">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="#1877F2"/>
  </svg>
);

const MicrosoftIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" className="mr-2">
    <path d="M1 1h10.5v10.5H1z" fill="#F25022"/>
    <path d="M12.5 1H23v10.5H12.5z" fill="#7FBA00"/>
    <path d="M1 12.5h10.5V23H1z" fill="#00A4EF"/>
    <path d="M12.5 12.5H23V23H12.5z" fill="#FFB900"/>
  </svg>
);

const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" className="mr-2 fill-foreground">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.28 6.28 0 0 0-.79-.05 6.28 6.28 0 0 0-6.28 6.28 6.28 6.28 0 0 0 6.28 6.28 6.28 6.28 0 0 0 6.28-6.28V8.69a8.16 8.16 0 0 0 4.79 1.55V6.79a4.85 4.85 0 0 1-.97-.1z"/>
  </svg>
);

type Provider = 'google' | 'apple' | 'facebook' | 'microsoft' | 'tiktok';

interface SocialLoginButtonsProps {
  disabled?: boolean;
}

const SocialLoginButtons = ({ disabled = false }: SocialLoginButtonsProps) => {
  const { toast } = useToast();
  const { signInWithGoogle, signInWithApple, signInWithFacebook, signInWithMicrosoft, signInWithTikTok } = useAuth();
  const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null);

  const providers: { key: Provider; label: string; icon: React.ReactNode; handler: () => Promise<any> }[] = [
    { key: 'google', label: 'Google', icon: <GoogleIcon />, handler: signInWithGoogle },
    { key: 'apple', label: 'Apple', icon: <AppleIcon />, handler: signInWithApple },
    { key: 'facebook', label: 'Facebook', icon: <FacebookIcon />, handler: signInWithFacebook },
    { key: 'microsoft', label: 'Microsoft', icon: <MicrosoftIcon />, handler: signInWithMicrosoft },
    { key: 'tiktok', label: 'TikTok', icon: <TikTokIcon />, handler: signInWithTikTok },
  ];

  const handleSocialLogin = async (provider: typeof providers[0]) => {
    setLoadingProvider(provider.key);
    try {
      const { error } = await provider.handler();
      if (error) {
        toast({
          title: `Erro no login com ${provider.label}`,
          description: error.message,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      logger.error(`${provider.label} login error:`, error);
      toast({
        title: "Erro no login",
        description: `Ocorreu um erro ao tentar fazer login com ${provider.label}.`,
        variant: "destructive",
      });
    } finally {
      setLoadingProvider(null);
    }
  };

  const isAnyLoading = loadingProvider !== null || disabled;

  return (
    <div className="space-y-3">
      {providers.map((provider) => (
        <Button
          key={provider.key}
          variant="outline"
          onClick={() => handleSocialLogin(provider)}
          disabled={isAnyLoading}
          className="w-full h-14 rounded-xl text-base font-medium border-border/50 bg-background/50 hover:bg-accent/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
        >
          {loadingProvider === provider.key ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            provider.icon
          )}
          Entrar com {provider.label}
        </Button>
      ))}
    </div>
  );
};

export default SocialLoginButtons;
