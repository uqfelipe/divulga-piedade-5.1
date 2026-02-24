import { Mail, ChevronRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" className="fill-foreground">
    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </svg>
);

const providerConfig: Record<string, { label: string; icon: React.ReactNode }> = {
  google: { label: "Google", icon: <GoogleIcon /> },
  apple: { label: "Apple", icon: <AppleIcon /> },
};

interface LinkedProvider {
  provider: string;
  provider_user_id: string;
  linked_at: string;
}

const LinkedProviders = () => {
  const { user, signInWithGoogle, signInWithApple } = useAuth();

  const { data: profileData } = useQuery({
    queryKey: ["linked-providers", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from("profiles")
        .select("sign_up_method, linked_providers")
        .eq("id", user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  const linkedProviders: LinkedProvider[] = Array.isArray(profileData?.linked_providers)
    ? (profileData.linked_providers as unknown as LinkedProvider[])
    : [];

  const signUpMethod = profileData?.sign_up_method || "email";

  const isLinked = (provider: string) =>
    linkedProviders.some((p) => p.provider === provider);

  const handleLink = async (provider: string) => {
    if (provider === "google") await signInWithGoogle();
    if (provider === "apple") await signInWithApple();
  };

  return (
    <div className="space-y-1">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
        Contas conectadas
      </h3>

      {/* Email/Password */}
      <div className="flex items-center gap-3.5 px-3 py-3 rounded-xl bg-muted/30">
        <div className="bg-primary/10 p-2 rounded-lg">
          <Mail className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">E-mail e Senha</p>
          <p className="text-xs text-muted-foreground">
            {signUpMethod === "email" ? "Método principal" : "Disponível"}
          </p>
        </div>
        <span className="text-xs text-primary font-medium">Ativo</span>
      </div>

      {/* Social providers */}
      {Object.entries(providerConfig).map(([key, config]) => {
        const linked = isLinked(key);
        const linkedData = linkedProviders.find((p) => p.provider === key);

        return (
          <div key={key} className="flex items-center gap-3.5 px-3 py-3 rounded-xl bg-muted/30">
            <div className="bg-muted/50 p-2 rounded-lg">
              {config.icon}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{config.label}</p>
              <p className="text-xs text-muted-foreground">
                {linked
                  ? `Vinculado em ${new Date(linkedData!.linked_at).toLocaleDateString("pt-BR")}`
                  : "Não vinculado"}
              </p>
            </div>
            {linked ? (
              <span className="text-xs text-primary font-medium">Vinculado</span>
            ) : (
              <button
                onClick={() => handleLink(key)}
                className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
              >
                Vincular
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default LinkedProviders;
