import { Link } from "react-router-dom";
import SocialLoginButtons from "@/components/auth/SocialLoginButtons";

const Login = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="text-center">
          <Link to="/">
            <h1 className="font-playfair text-3xl font-black italic bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Divulga Piedade
            </h1>
          </Link>
          <p className="mt-3 text-xl font-semibold text-foreground">
            Entrar ou criar conta
          </p>
        </div>

        {/* Form */}
        <SocialLoginButtons />

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground leading-relaxed">
          Ao continuar, você concorda com os{" "}
          <Link to="/termos-de-uso" className="underline hover:text-foreground transition-colors">
            Termos de Uso
          </Link>{" "}
          e a{" "}
          <Link to="/politica-de-privacidade" className="underline hover:text-foreground transition-colors">
            Política de Privacidade
          </Link>
          .
        </p>
      </div>
    </div>
  );
};

export default Login;
