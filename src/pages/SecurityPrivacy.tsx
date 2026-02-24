import { ArrowLeft, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import useSEO from '@/hooks/useSEO';

export default function SecurityPrivacy() {
  const navigate = useNavigate();

  useSEO({
    title: 'Segurança e Privacidade',
    description: 'Conheça as medidas de segurança e proteção de dados do Divulga Piedade. Sua privacidade e segurança são nossas prioridades.',
    url: '/seguranca-privacidade',
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container flex items-center gap-4 h-14 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">Segurança e Privacidade</h1>
        </div>
      </header>

      <main className="container max-w-3xl px-4 py-8">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold !mb-0">Termos de Segurança e Privacidade</h1>
          </div>
          <p className="text-muted-foreground mb-4">Última atualização: Fevereiro de 2026</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">1. Nosso Compromisso com a Segurança</h2>
            <p className="text-foreground/80 mb-4">
              O Divulga Piedade tem como prioridade a proteção dos dados e a segurança de todos os
              usuários da plataforma. Adotamos práticas e tecnologias reconhecidas pelo mercado para
              garantir a integridade, confidencialidade e disponibilidade das suas informações.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">2. Medidas de Proteção de Dados</h2>
            <p className="text-foreground/80 mb-4">Implementamos as seguintes medidas técnicas:</p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li><strong>Criptografia SSL/TLS:</strong> Todas as conexões entre seu dispositivo e nossos servidores são criptografadas.</li>
              <li><strong>Autenticação segura:</strong> Utilizamos provedores de autenticação confiáveis com padrões OAuth 2.0.</li>
              <li><strong>Backups regulares:</strong> Realizamos backups periódicos para garantir a recuperação de dados em caso de incidentes.</li>
              <li><strong>Controle de acesso:</strong> Acesso aos dados é restrito e baseado em permissões (Row Level Security).</li>
              <li><strong>Monitoramento contínuo:</strong> Nossos sistemas são monitorados para detectar atividades suspeitas.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">3. Armazenamento e Processamento de Dados</h2>
            <p className="text-foreground/80 mb-4">
              Seus dados são armazenados em servidores seguros com infraestrutura de nuvem certificada.
              Processamos apenas os dados necessários para o funcionamento da plataforma e prestação
              dos serviços, seguindo o princípio da minimização de dados previsto na LGPD.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">4. Segurança de Pagamentos</h2>
            <p className="text-foreground/80 mb-4">
              Todas as transações financeiras são processadas por meio de gateways de pagamento
              certificados. O Divulga Piedade não armazena dados de cartões de crédito ou débito.
              Os pagamentos via PIX são realizados através de integrações seguras com instituições financeiras autorizadas.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">5. Proteção Contra Acessos Não Autorizados</h2>
            <p className="text-foreground/80 mb-4">
              Para proteger sua conta, recomendamos:
            </p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Não compartilhar suas credenciais de acesso com terceiros.</li>
              <li>Utilizar senhas fortes e únicas para sua conta.</li>
              <li>Encerrar sua sessão ao utilizar dispositivos compartilhados.</li>
              <li>Reportar imediatamente qualquer atividade suspeita em sua conta.</li>
            </ul>
            <p className="text-foreground/80 mt-4">
              Nosso sistema conta com proteções como bloqueio automático de contas após
              tentativas excessivas de login e detecção de acessos de localizações incomuns.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">6. Seus Direitos (LGPD)</h2>
            <p className="text-foreground/80 mb-4">
              Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você tem direito a:
            </p>
            <ul className="list-disc pl-6 text-foreground/80 space-y-2">
              <li>Confirmar a existência de tratamento de seus dados pessoais.</li>
              <li>Acessar, corrigir ou atualizar seus dados.</li>
              <li>Solicitar a anonimização, bloqueio ou eliminação de dados desnecessários.</li>
              <li>Revogar o consentimento a qualquer momento.</li>
              <li>Solicitar a portabilidade dos seus dados.</li>
              <li>Solicitar a exclusão completa da sua conta e dados associados.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">7. Relato de Vulnerabilidades</h2>
            <p className="text-foreground/80 mb-4">
              Se você identificar qualquer vulnerabilidade de segurança em nossa plataforma,
              pedimos que nos informe de forma responsável através dos canais de contato disponíveis
              na plataforma. Levamos todos os relatos a sério e nos comprometemos a investigar e
              resolver qualquer problema identificado.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">8. Incidentes de Segurança</h2>
            <p className="text-foreground/80 mb-4">
              Em caso de incidente de segurança que possa causar risco ou dano relevante aos
              usuários, o Divulga Piedade se compromete a comunicar os afetados e a Autoridade
              Nacional de Proteção de Dados (ANPD), conforme previsto na LGPD, dentro do prazo
              razoável.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">9. Contato</h2>
            <p className="text-foreground/80 mb-4">
              Para dúvidas sobre segurança, relatar vulnerabilidades ou exercer seus direitos
              previstos na LGPD, entre em contato conosco através dos canais disponíveis na
              plataforma.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">10. Atualizações desta Política</h2>
            <p className="text-foreground/80 mb-4">
              Esta política pode ser revisada e atualizada periodicamente para refletir melhorias
              em nossas práticas de segurança. Recomendamos que você revise esta página regularmente.
              Alterações significativas serão comunicadas através de notificações na plataforma.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
