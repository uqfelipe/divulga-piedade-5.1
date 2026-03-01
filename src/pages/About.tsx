import React from 'react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { useSEO } from '@/hooks/useSEO';
import { 
  Store, Users, Car, Newspaper, ShoppingBag, Phone, 
  MapPin, Heart, Shield, Smartphone
} from 'lucide-react';

const features = [
  { icon: Store, title: 'Comércios Locais', desc: 'Encontre lojas, restaurantes e estabelecimentos da cidade com avaliações e informações completas.' },
  { icon: Car, title: 'Motoristas e Entregadores', desc: 'Solicite corridas e entregas com motoristas disponíveis na região.' },
  { icon: Newspaper, title: 'Notícias Locais', desc: 'Fique por dentro de tudo que acontece em Caratinga e região.' },
  { icon: ShoppingBag, title: 'Desapegos', desc: 'Compre e venda itens usados ou novos de forma simples e rápida.' },
  { icon: Users, title: 'Comunidade', desc: 'Conecte-se com moradores, conheça pessoas e fortaleça a comunidade local.' },
  { icon: Phone, title: 'Contatos Essenciais', desc: 'Telefones úteis, horários de ônibus e informações essenciais da cidade.' },
];

const About: React.FC = () => {
  useSEO({
    title: 'Sobre',
    description: 'Conheça o Divulga Caratinga, a plataforma digital oficial de Caratinga, Minas Gerais. Conectamos moradores, comércios e serviços em um só lugar.',
    keywords: 'sobre divulga caratinga, plataforma digital, caratinga, minas gerais, comunidade local',
    url: '/about',
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Sobre" showBackButton />

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-8">
        {/* Hero */}
        <section className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <MapPin className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Divulga Caratinga</h1>
          <p className="text-muted-foreground leading-relaxed">
            A plataforma digital oficial de <strong>Caratinga, Minas Gerais</strong>. 
            Conectamos moradores, comércios locais e serviços da região em um só lugar, 
            fortalecendo a economia local e a comunidade.
          </p>
        </section>

        {/* Mission */}
        <section className="bg-card rounded-xl border p-5 space-y-2">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Nossa Missão</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Facilitar a vida dos moradores de Caratinga, oferecendo uma plataforma completa 
            onde é possível encontrar comércios, serviços, motoristas, notícias e muito mais — 
            tudo em um único aplicativo gratuito e acessível.
          </p>
        </section>

        {/* Features */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">O que oferecemos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card rounded-xl border p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-medium text-foreground text-sm">{title}</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* PWA */}
        <section className="bg-card rounded-xl border p-5 space-y-2">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Aplicativo Gratuito</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            O Divulga Caratinga funciona como um aplicativo no seu celular. 
            Basta acessar pelo navegador e adicionar à tela inicial — sem precisar baixar nada da loja de aplicativos.
          </p>
        </section>

        {/* Trust */}
        <section className="bg-card rounded-xl border p-5 space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Segurança e Privacidade</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Respeitamos sua privacidade e protegemos seus dados. Consulte nossa{' '}
            <a href="/politica-de-privacidade" className="text-primary underline">Política de Privacidade</a>{' '}
            e nossos{' '}
            <a href="/termos-de-uso" className="text-primary underline">Termos de Uso</a>.
          </p>
        </section>

        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'AboutPage',
              name: 'Sobre o Divulga Caratinga',
              description: 'Plataforma digital oficial de Caratinga, Minas Gerais. Conectamos moradores, comércios e serviços.',
              url: 'https://divulgacaratinga.com/about',
              mainEntity: {
                '@type': 'Organization',
                name: 'Divulga Caratinga',
                url: 'https://divulgacaratinga.com',
                logo: 'https://divulgacaratinga.com/favicon.png',
                areaServed: { '@type': 'City', name: 'Caratinga', containedInPlace: { '@type': 'State', name: 'Minas Gerais' } },
              },
            }),
          }}
        />
      </main>

      <BottomNavigation />
    </div>
  );
};

export default About;
