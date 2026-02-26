import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function TermsOfUse() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container flex items-center gap-4 h-14 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">Termos de Uso</h1>
        </div>
      </header>

      <main className="container max-w-3xl px-4 py-8">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <h1 className="text-2xl font-bold mb-6">Termos de Uso</h1>
          <p className="text-muted-foreground mb-4">Última atualização: Dezembro de 2024</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">1. Aceitação dos Termos</h2>
            <p className="text-foreground/80 mb-4">
              Ao acessar e usar o Divulga Caratinga, você concorda com estes Termos de Uso. 
              Se você não concordar com qualquer parte destes termos, não deve usar nossa plataforma.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">2. Descrição do Serviço</h2>
            <p className="text-foreground/80 mb-4">
              O Divulga Caratinga é uma plataforma digital que conecta moradores, comércios e 
              serviços da cidade de Piedade de Caratinga, Minas Gerais, Brasil. Oferecemos funcionalidades como:
            </p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Diretório de comércios e serviços locais</li>
              <li>Publicação de anúncios e itens à venda</li>
              <li>Rede social da comunidade local</li>
              <li>Informações úteis da cidade</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">3. Cadastro e Conta</h2>
            <p className="text-foreground/80 mb-4">Para usar certas funcionalidades, você deve:</p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Fornecer informações verdadeiras e atualizadas</li>
              <li>Manter a confidencialidade de suas credenciais</li>
              <li>Ser responsável por todas as atividades em sua conta</li>
              <li>Ter pelo menos 18 anos ou consentimento dos responsáveis</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">4. Conduta do Usuário</h2>
            <p className="text-foreground/80 mb-4">Ao usar nossa plataforma, você concorda em não:</p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Publicar conteúdo ilegal, ofensivo ou fraudulento</li>
              <li>Violar direitos de propriedade intelectual</li>
              <li>Assediar ou ameaçar outros usuários</li>
              <li>Usar a plataforma para spam ou publicidade não autorizada</li>
              <li>Tentar acessar contas ou dados de outros usuários</li>
              <li>Interferir no funcionamento da plataforma</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">5. Conteúdo do Usuário</h2>
            <p className="text-foreground/80 mb-4">
              Você é responsável pelo conteúdo que publica. Ao publicar, você:
            </p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Garante que possui os direitos necessários</li>
              <li>Concede à plataforma licença para exibir o conteúdo</li>
              <li>Aceita que podemos remover conteúdo que viole estes termos</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">6. Comércios e Transações</h2>
            <p className="text-foreground/80 mb-4">
              A plataforma facilita a conexão entre usuários e comércios, mas:
            </p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Não somos parte nas transações entre usuários e comerciantes</li>
              <li>Não garantimos a qualidade de produtos ou serviços anunciados</li>
              <li>Disputas devem ser resolvidas diretamente entre as partes</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">7. Propriedade Intelectual</h2>
            <p className="text-foreground/80 mb-4">
              Todo o conteúdo original da plataforma (design, código, logotipos) é protegido 
              por direitos autorais e pertence ao Divulga Caratinga.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">8. Limitação de Responsabilidade</h2>
            <p className="text-foreground/80 mb-4">
              A plataforma é fornecida "como está". Não garantimos que o serviço será 
              ininterrupto ou livre de erros. Não nos responsabilizamos por danos 
              indiretos decorrentes do uso da plataforma.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">9. Suspensão e Encerramento</h2>
            <p className="text-foreground/80 mb-4">
              Reservamo-nos o direito de suspender ou encerrar contas que violem estes 
              termos, sem aviso prévio.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">10. Alterações nos Termos</h2>
            <p className="text-foreground/80 mb-4">
              Podemos atualizar estes termos a qualquer momento. O uso continuado da 
              plataforma após alterações constitui aceitação dos novos termos.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">11. Lei Aplicável</h2>
            <p className="text-foreground/80 mb-4">
              Estes termos são regidos pelas leis da República Federativa do Brasil. 
              Disputas serão resolvidas no foro da comarca de Caratinga, MG.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">12. Contato</h2>
            <p className="text-foreground/80 mb-4">
              Para dúvidas sobre estes termos, entre em contato conosco através da plataforma.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}