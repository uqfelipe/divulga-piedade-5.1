import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Lock, User, Eye, EyeOff, Camera, MapPin } from "lucide-react";
import { uploadImagem, validarImagem } from "@/services/uploadImage";
import { motion, AnimatePresence } from "framer-motion";
import { AVAILABLE_CITIES, type AvailableCity } from "@/contexts/CityContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<AvailableCity | "">("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      validarImagem(file);
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setAvatarPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    } catch (err: any) {
      toast({ title: "Erro na imagem", description: err.message, variant: "destructive" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (mode === "register" && !name.trim()) {
      toast({ title: "Nome obrigatório", description: "Informe seu nome para criar a conta.", variant: "destructive" });
      return;
    }
    if (mode === "register" && !avatarFile) {
      toast({ title: "Foto obrigatória", description: "Adicione uma foto de perfil para criar a conta.", variant: "destructive" });
      return;
    }
    if (!email.trim()) {
      toast({ title: "E-mail obrigatório", description: "Informe seu e-mail.", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Senha muito curta", description: "A senha deve ter no mínimo 6 caracteres.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      if (mode === "register") {
        // Upload avatar first
        let avatarUrl = "";
        if (avatarFile) {
          try {
            const result = await uploadImagem(avatarFile, "avatars", "registration", "avatar");
            avatarUrl = result.url;
          } catch (uploadErr: any) {
            toast({ title: "Erro ao enviar foto", description: uploadErr.message || "Não foi possível enviar a foto. Tente novamente.", variant: "destructive" });
            setLoading(false);
            return;
          }
        }

        // Save city to localStorage if selected
        if (selectedCity) {
          localStorage.setItem('selected_city', selectedCity);
        }

        const { error, needsVerification } = await signUpWithEmail(email, password, name, avatarUrl);
        if (error) {
          let msg = error.message;
          if (msg.includes("already registered") || msg.includes("already been registered")) {
            msg = "Este e-mail já está cadastrado. Tente fazer login.";
          } else if (msg.includes("valid email")) {
            msg = "Informe um e-mail válido.";
          } else if (msg.includes("password")) {
            msg = "A senha não atende aos requisitos mínimos.";
          }
          toast({ title: "Erro ao criar conta", description: msg, variant: "destructive" });
        } else if (needsVerification) {
          setRegistrationSuccess(true);
        }
      } else {
        const { error } = await signInWithEmail(email, password);
        if (error) {
          let msg = error.message;
          if (msg.includes("Invalid login")) msg = "E-mail ou senha incorretos.";
          if (msg.includes("Email not confirmed")) msg = "Verifique seu e-mail antes de fazer login.";
          if (msg.includes("Invalid credentials")) msg = "E-mail ou senha incorretos.";
          toast({ title: "Erro no login", description: msg, variant: "destructive" });
        }
      }
    } catch {
      toast({ title: "Erro inesperado", description: "Algo deu errado. Tente novamente.", variant: "destructive" });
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
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {mode === "register" && (
            <div className="space-y-4 mb-4">
              {/* Avatar upload */}
              <div className="flex flex-col items-center gap-2">
                <Label className="text-sm font-medium">Foto de perfil *</Label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="relative w-20 h-20 rounded-full border-2 border-dashed border-muted-foreground/40 hover:border-primary/60 transition-all duration-300 flex items-center justify-center overflow-hidden bg-muted ring-2 ring-transparent hover:ring-primary/20 ring-offset-2 ring-offset-background"
                >
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Prévia da foto" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-muted-foreground" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  className="hidden"
                />
                <p className="text-xs text-muted-foreground">Toque para adicionar sua foto</p>
              </div>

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

              <div className="space-y-2">
                <Label className="text-sm font-medium">Cidade</Label>
                <Select value={selectedCity} onValueChange={(v) => setSelectedCity(v as AvailableCity)}>
                  <SelectTrigger className="h-12 rounded-xl">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <SelectValue placeholder="Selecione sua cidade" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_CITIES.map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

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
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-xs text-primary/80 hover:text-primary hover:underline underline-offset-2 transition-colors"
          >
            Esqueceu a senha?
          </button>
        </div>
      )}

      <Button
        type="submit"
        disabled={loading}
        className="w-full h-12 rounded-xl text-base font-medium shadow-md hover:shadow-lg transition-shadow"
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
          className="text-primary font-medium hover:underline underline-offset-2"
        >
          {mode === "login" ? "Criar conta" : "Entrar"}
        </button>
      </p>
    </form>
  );
};

export default EmailLoginForm;
