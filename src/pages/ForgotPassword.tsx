import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, KeyRound, Shield, Lock, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import PasswordResetForm from "@/components/auth/PasswordResetForm";
import backgroundImage from "@/assets/background-divulga-piedade.webp";

const ForgotPassword = () => {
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
              Recupere seu acesso de forma rápida e segura
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex items-center justify-center gap-3 text-white/70 text-sm"
            >
              <span className="w-12 h-px bg-white/30" />
              <span>Sua senha será enviada para seu email</span>
              <span className="w-12 h-px bg-white/30" />
            </motion.div>
          </motion.div>

          {/* Security features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-12 grid grid-cols-3 gap-6 text-center"
          >
            {[
              { Icon: Shield, label: "Seguro" },
              { Icon: Lock, label: "Privado" },
              { Icon: Mail, label: "Rápido" },
            ].map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 1 + index * 0.1 }}
                className="text-white/90 flex flex-col items-center gap-2"
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <item.Icon className="w-5 h-5" />
                </div>
                <div className="text-xs text-white/60">{item.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Right Side - Form */}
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
          </motion.div>

          {/* Desktop Welcome Text */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="hidden lg:block text-center mb-8"
          >
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Esqueceu sua senha?
            </h2>
            <p className="text-muted-foreground text-sm">
              Digite o email cadastrado e enviaremos sua senha por email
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
                {/* Header */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.5 }}
                  className="text-center mb-6"
                >
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <KeyRound className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground mb-1 lg:hidden">
                    Recuperar senha
                  </h2>
                </motion.div>

                {/* Security Warning */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.55 }}
                  className="mb-5 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg"
                >
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      <strong>Aviso de segurança:</strong> Nunca entraremos em contato pedindo sua senha. 
                      Não compartilhe seus dados de acesso com ninguém.
                    </p>
                  </div>
                </motion.div>

                {/* Form */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.6 }}
                >
                  <PasswordResetForm />
                </motion.div>

                {/* Back to login */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.7 }}
                  className="mt-5 pt-5 border-t border-border/30"
                >
                  <Link to="/login">
                    <Button variant="ghost" size="sm" className="w-full gap-2 text-muted-foreground hover:text-foreground transition-colors duration-200">
                      <ArrowLeft className="w-4 h-4" />
                      Voltar para o login
                    </Button>
                  </Link>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Copyright */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="text-xs text-muted-foreground/60 text-center mt-6"
          >
            © {new Date().getFullYear()} Divulga Piedade • Todos os direitos reservados
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
};

export default ForgotPassword;
