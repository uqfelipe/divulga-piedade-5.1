import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogIn, UserPlus, MessageCircle, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import EmailLoginForm from "@/components/auth/EmailLoginForm";
import SignupForm from "@/components/auth/SignupForm";
import WhatsAppLoginForm from "@/components/auth/WhatsAppLoginForm";
import backgroundImage from "@/assets/background-divulga-piedade.webp";

const Login = () => {
  const [activeTab, setActiveTab] = useState("whatsapp");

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
              {activeTab === "whatsapp" ? "Acesse pelo WhatsApp" : activeTab === "login" ? "Bem-vindo de volta!" : "Crie sua conta"}
            </h2>
            <p className="text-muted-foreground text-sm">
              {activeTab === "whatsapp"
                ? "Entre ou crie sua conta usando WhatsApp"
                : activeTab === "login" 
                  ? "Entre com suas credenciais para continuar" 
                  : "Preencha os dados abaixo para começar"}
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
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-3 mb-6 h-12 rounded-xl bg-muted/50 p-1">
                    <TabsTrigger 
                      value="whatsapp" 
                      className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-300 flex items-center gap-1.5 text-sm font-medium"
                    >
                      <MessageCircle size={16} />
                      WhatsApp
                    </TabsTrigger>
                    <TabsTrigger 
                      value="login" 
                      className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-300 flex items-center gap-1.5 text-sm font-medium"
                    >
                      <Mail size={16} />
                      Email
                    </TabsTrigger>
                    <TabsTrigger 
                      value="signup" 
                      className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-300 flex items-center gap-1.5 text-sm font-medium"
                    >
                      <UserPlus size={16} />
                      Criar
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="whatsapp" className="mt-0">
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <WhatsAppLoginForm />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="login" className="mt-0">
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <EmailLoginForm />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="signup" className="mt-0">
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <SignupForm onSuccess={() => setActiveTab("login")} />
                    </motion.div>
                  </TabsContent>
                </Tabs>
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
