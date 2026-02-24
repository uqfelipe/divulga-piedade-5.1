import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import SignupForm from "@/components/auth/SignupForm";
import SocialLoginButtons from "@/components/auth/SocialLoginButtons";
import backgroundImage from "@/assets/background-divulga-piedade.webp";

const Signup = () => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Side - Visual Area */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
      >
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-primary/50" />
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-20 -left-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl"
          />
        </div>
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
              Faça parte da comunidade
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex items-center justify-center gap-3 text-white/70 text-sm"
            >
              <span className="w-12 h-px bg-white/30" />
              <span>Crie sua conta gratuitamente</span>
              <span className="w-12 h-px bg-white/30" />
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Right Side - Signup Form */}
      <div className="flex-1 flex items-center justify-center bg-background p-4 lg:p-8 relative">
        <div 
          className="absolute inset-0 lg:hidden bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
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
              Crie sua conta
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
              Criar conta
            </h2>
            <p className="text-muted-foreground text-sm">
              Preencha seus dados para se cadastrar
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
                {/* iCloud Login Button */}
                <div className="mb-4">
                  <SocialLoginButtons />
                </div>

                {/* Separator */}
                <div className="relative mb-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border/50" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-3 text-muted-foreground">ou</span>
                  </div>
                </div>

                <SignupForm />

                {/* Login Link */}
                <p className="text-center text-sm text-muted-foreground mt-5">
                  Já tem conta?{" "}
                  <Link to="/login" className="text-primary hover:text-primary/80 hover:underline font-medium transition-colors">
                    Entrar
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

export default Signup;
