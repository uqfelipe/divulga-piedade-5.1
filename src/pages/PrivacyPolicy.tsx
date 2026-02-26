import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container flex items-center gap-4 h-14 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">Política de Privacidade</h1>
        </div>
      </header>

      <main className="container max-w-3xl px-4 py-8">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <h1 className="text-2xl font-bold mb-6">Política de Privacidade</h1>
          <p className="text-muted-foreground mb-4">Última atualização: Dezembro de 2024</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">1. Introdução</h2>
            <p className="text-foreground/80 mb-4">
              O Divulga Caratinga ("nós", "nosso" ou "plataforma") é uma plataforma digital que conecta 
              moradores, comércios e serviços da cidade de Piedade de Caratinga, Minas Gerais, Brasil. Esta Política 
              de Privacidade descreve como coletamos, usamos e protegemos suas informações pessoais.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">2. Informações que Coletamos</h2>
            <p className="text-foreground/80 mb-4">Podemos coletar as seguintes informações:</p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Nome e informações de contato (email, telefone)</li>
              <li>Informações de perfil (foto, bio, localização)</li>
              <li>Dados de uso da plataforma</li>
              <li>Informações de dispositivo e navegador</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">3. Como Usamos suas Informações</h2>
            <p className="text-foreground/80 mb-4">Utilizamos suas informações para:</p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Fornecer e melhorar nossos serviços</li>
              <li>Personalizar sua experiência na plataforma</li>
              <li>Comunicar atualizações e novidades</li>
              <li>Garantir a segurança da plataforma</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">4. Proteção de Dados</h2>
            <p className="text-foreground/80 mb-4">
              Implementamos medidas técnicas e organizacionais para proteger suas informações, incluindo:
            </p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Criptografia SSL/TLS em todas as conexões</li>
              <li>Autenticação segura</li>
              <li>Acesso restrito a dados pessoais</li>
              <li>Monitoramento contínuo de segurança</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">5. Compartilhamento de Dados</h2>
            <p className="text-foreground/80 mb-4">
              Não vendemos suas informações pessoais. Podemos compartilhar dados apenas:
            </p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Com seu consentimento explícito</li>
              <li>Para cumprir obrigações legais</li>
              <li>Com prestadores de serviços essenciais (hospedagem, autenticação)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">6. Seus Direitos (LGPD)</h2>
            <p className="text-foreground/80 mb-4">
              Conforme a Lei Geral de Proteção de Dados (LGPD), você tem direito a:
            </p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Acessar seus dados pessoais</li>
              <li>Corrigir dados incompletos ou desatualizados</li>
              <li>Solicitar a exclusão de seus dados</li>
              <li>Revogar consentimentos concedidos</li>
              <li>Solicitar portabilidade dos dados</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">7. Cookies</h2>
            <p className="text-foreground/80 mb-4">
              Utilizamos cookies e tecnologias similares para melhorar sua experiência, 
              lembrar suas preferências e analisar o uso da plataforma.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">8. Contato</h2>
            <p className="text-foreground/80 mb-4">
              Para exercer seus direitos ou esclarecer dúvidas sobre esta política, 
              entre em contato conosco através da plataforma.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">9. Alterações</h2>
            <p className="text-foreground/80 mb-4">
              Esta política pode ser atualizada periodicamente. Recomendamos que você 
              revise esta página regularmente para se manter informado sobre nossas práticas.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}