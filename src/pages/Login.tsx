import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import EmailLoginForm from "@/components/auth/EmailLoginForm";
import backgroundImage from "@/assets/background-divulga-piedade.webp";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const { toast } = useToast();

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      toast({
        title: "Erro no login",
        description: "Não foi possível conectar com o Google. Tente novamente.",
        variant: "destructive",
      });
    }
  };
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Side - Visual Area */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
      >
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-primary/50" />
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ 
              duration: 8, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute -top-20 -left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2]
            }}
            transition={{ 
              duration: 10, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl"
          />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full p-12 text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center max-w-md"
          >
            <Link to="/" className="inline-block mb-8">
              <h1 className="font-playfair text-5xl font-black italic text-white drop-shadow-lg">
                Divulga Piedade
              </h1>
            </Link>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-xl text-white/90 font-light leading-relaxed mb-6"
            >
              Conecte-se com sua comunidade
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex items-center justify-center gap-3 text-white/70 text-sm"
            >
              <span className="w-12 h-px bg-white/30" />
              <span>Sua porta de entrada para Piedade</span>
              <span className="w-12 h-px bg-white/30" />
            </motion.div>
          </motion.div>

          {/* Feature highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-12 grid grid-cols-3 gap-6 text-center"
          >
            {[
              { number: "100+", label: "Estabelecimentos" },
              { number: "500+", label: "Usuários" },
              { number: "24/7", label: "Disponível" },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 1 + index * 0.1 }}
                className="text-white/90"
              >
                <div className="text-2xl font-bold">{item.number}</div>
                <div className="text-xs text-white/60">{item.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Right Side - Auth Form */}
      <div className="flex-1 flex items-center justify-center bg-background p-4 lg:p-8 relative">
        {/* Mobile Background */}
        <div 
          className="absolute inset-0 lg:hidden bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
        
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-md relative z-10"
        >
          {/* Mobile Logo */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8 lg:hidden"
          >
            <Link to="/" className="inline-block">
              <h1 className="font-playfair text-3xl font-black italic bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Divulga Piedade
              </h1>
            </Link>
            <p className="text-muted-foreground text-sm mt-2">
              Conecte-se com sua comunidade
            </p>
          </motion.div>

          {/* Desktop Welcome Text */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="hidden lg:block text-center mb-8"
          >
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Bem-vindo de volta
            </h2>
            <p className="text-muted-foreground text-sm">
              Entre com seu email e senha
            </p>
          </motion.div>

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
             <Card className="border-border/40 shadow-xl shadow-primary/5 rounded-2xl backdrop-blur-sm bg-card/95">
              <CardContent className="p-6">
                <EmailLoginForm />

                {/* Divider */}
                <div className="flex items-center gap-3 my-5">
                  <span className="flex-1 h-px bg-border/50" />
                  <span className="text-xs text-muted-foreground">ou</span>
                  <span className="flex-1 h-px bg-border/50" />
                </div>

                {/* Google Button */}
                <button
                  onClick={handleGoogleLogin}
                  className="w-full h-14 rounded-xl border border-border/50 bg-background hover:bg-accent/50 flex items-center justify-center gap-3 text-sm font-medium text-foreground transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Entrar com Google
                </button>

                {/* Signup Link */}
                <p className="text-center text-sm text-muted-foreground mt-5">
                  Não tem conta?{" "}
                  <Link to="/cadastro" className="text-primary hover:text-primary/80 hover:underline font-medium transition-colors">
                    Cadastre-se
                  </Link>
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Copyright */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="text-xs text-muted-foreground/60 text-center mt-6"
          >
            © {new Date().getFullYear()} Divulga Piedade • Todos os direitos reservados
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
