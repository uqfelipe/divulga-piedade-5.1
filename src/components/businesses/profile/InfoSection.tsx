
import React from 'react';
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { 
  MapPin, 
  Phone, 
  Clock, 
  Globe, 
  Instagram, 
  Facebook, 
  MessagesSquare,
  Mail
} from 'lucide-react';
import { isBusinessOpen } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { formatInTimeZone } from 'date-fns-tz/formatInTimeZone';

interface InfoSectionProps {
  business: any;
}

const InfoSection: React.FC<InfoSectionProps> = ({ business }) => {
  // Mapeamento dos dias da semana para português
  const daysMap: { [key: string]: string } = {
    'monday': 'Segunda-feira',
    'tuesday': 'Terça-feira',
    'wednesday': 'Quarta-feira',
    'thursday': 'Quinta-feira',
    'friday': 'Sexta-feira',
    'saturday': 'Sábado',
    'sunday': 'Domingo'
  };
  
  // Use o mesmo status computado do header (combina horário + flag manual)
  const isOpen = business?.is_open ?? false;
  
  // Get today's day of the week in São Paulo time zone
  let today: string;
  try {
    today = formatInTimeZone(new Date(), 'America/Sao_Paulo', 'EEEE').toLowerCase();
  } catch {
    today = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo', weekday: 'long'
    }).format(new Date()).toLowerCase();
  }
  
  // Get current time in São Paulo for display
  let currentTime: string;
  try {
    currentTime = formatInTimeZone(new Date(), 'America/Sao_Paulo', 'HH:mm');
  } catch {
    currentTime = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit'
    }).format(new Date());
  }
  
  // Check if opening hours exist and have data
  const hasOpeningHours = business?.opening_hours && 
    Object.keys(business.opening_hours).length > 0 &&
    Object.values(business.opening_hours).some((hours: any) => hours.open && hours.close);
  
  // Check if social media exists and has at least one valid entry
  const hasSocialMedia = business?.instagram || business?.facebook;
  
  // Format complete address
  const formatAddress = () => {
    const parts = [];
    if (business?.address_street) parts.push(business.address_street);
    if (business?.address_number) parts.push(`nº ${business.address_number}`);
    if (business?.address_neighborhood) parts.push(business.address_neighborhood);
    if (business?.address_city) parts.push(business.address_city);
    if (business?.address_state) parts.push(business.address_state);
    if (business?.address_zip) parts.push(`CEP: ${business.address_zip}`);
    return parts.length > 0 ? parts.join(', ') : 'Endereço não informado';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-muted-foreground" />
          <span className="font-medium">Status atual</span>
        </div>
        <span className={`text-sm font-medium px-2 py-0.5 rounded ${isOpen ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {hasOpeningHours ? (isOpen ? 'Aberto agora' : 'Fechado agora') : 'Horários não informados'}
        </span>
      </div>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="address">
          <AccordionTrigger className="py-3">
            <div className="flex items-center">
              <MapPin className="h-5 w-5 text-muted-foreground mr-2" />
              <span>Endereço</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="pl-7 space-y-2">
              <p className="text-muted-foreground">
                {formatAddress()}
              </p>
              {business?.address_street && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    const address = formatAddress();
                    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, '_blank');
                  }}
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  Ver no Google Maps
                </Button>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
        
        <AccordionItem value="contact">
          <AccordionTrigger className="py-3">
            <div className="flex items-center">
              <Phone className="h-5 w-5 text-muted-foreground mr-2" />
              <span>Contato</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="pl-7 space-y-3">
              {business?.phone && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Telefone</p>
                    <p className="text-muted-foreground">{business.phone}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`tel:${business.phone}`, '_self')}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Ligar
                  </Button>
                </div>
              )}
              
              {business?.whatsapp && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">WhatsApp</p>
                    <p className="text-muted-foreground">{business.whatsapp}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const phone = business.whatsapp.replace(/\D/g, '');
                      window.open(`https://wa.me/55${phone}`, '_blank');
                    }}
                  >
                    <MessagesSquare className="h-4 w-4 mr-2" />
                    Chamar
                  </Button>
                </div>
              )}
              
              {business?.email && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-muted-foreground">{business.email}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`mailto:${business.email}`, '_self')}
                  >
                    Email
                  </Button>
                </div>
              )}
              
              {business?.website && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Website</p>
                    <a 
                      href={business.website} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-primary hover:underline"
                    >
                      {business.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(business.website, '_blank')}
                  >
                    <Globe className="h-4 w-4 mr-2" />
                    Visitar
                  </Button>
                </div>
              )}
              
              {!business?.phone && !business?.whatsapp && !business?.email && !business?.website && (
                <p className="text-muted-foreground">Nenhum contato informado</p>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
        
        <AccordionItem value="hours">
          <AccordionTrigger className="py-3">
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-muted-foreground mr-2" />
              <span>Horários</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            {hasOpeningHours ? (
              <div className="space-y-2 pl-7">
                {Object.entries(business.opening_hours).map(([day, hours]: [string, any]) => {
                  const isToday = today === day.toLowerCase();
                  
                  return (
                    <div key={day} className={`flex justify-between text-sm ${isToday ? 'font-medium' : ''}`}>
                      <span className={`${isToday ? 'text-primary' : 'text-muted-foreground'}`}>
                        {daysMap[day.toLowerCase()] || day} {isToday && '(hoje)'}
                      </span>
                      <span>
                        {hours.open && hours.close ? `${hours.open} - ${hours.close}` : 'Fechado'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="pl-7 space-y-2">
                <p className="text-muted-foreground">
                  Este comércio ainda não informou seus horários de funcionamento.
                </p>
                <p className="text-sm text-amber-600">
                  Sugerimos entrar em contato diretamente para confirmar os horários de atendimento.
                </p>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
        
        <AccordionItem value="social">
          <AccordionTrigger className="py-3">
            <div className="flex items-center">
              <Globe className="h-5 w-5 text-muted-foreground mr-2" />
              <span>Redes Sociais</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            {hasSocialMedia ? (
              <div className="pl-7 space-y-3">
                {business?.instagram && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Instagram className="h-5 w-5 text-pink-600" />
                      <div>
                        <p className="text-sm font-medium">Instagram</p>
                        <p className="text-muted-foreground text-sm">@{business.instagram}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`https://instagram.com/${business.instagram}`, '_blank')}
                    >
                      Visitar
                    </Button>
                  </div>
                )}
                
                {business?.facebook && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Facebook className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium">Facebook</p>
                        <p className="text-muted-foreground text-sm">{business.facebook}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`https://facebook.com/${business.facebook}`, '_blank')}
                    >
                      Visitar
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="pl-7 space-y-2">
                <p className="text-muted-foreground">
                  Nenhuma rede social informada
                </p>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
        
        <AccordionItem value="description">
          <AccordionTrigger className="py-3">
            <div className="flex items-center">
              <MessagesSquare className="h-5 w-5 text-muted-foreground mr-2" />
              <span>Sobre</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <p className="text-muted-foreground pl-7">
              {business?.description || "Nenhuma descrição disponível"}
            </p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default InfoSection;
