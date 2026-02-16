import React, { useState, useMemo } from 'react';
import { MapPin, Clock, Pill, Phone, MessageCircle, CalendarIcon, Navigation, Loader2, Ambulance, Shield, Flame, Building2, AlertTriangle, Search, X } from 'lucide-react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { usePharmacyShiftsByDate, PharmacyShift } from '@/hooks/usePharmacyShift';
import { useContacts } from '@/hooks/useContacts';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

import { useSEO } from '@/hooks/useSEO';
import { toast } from 'sonner';

// Contact icon mappings
const iconMap: Record<string, React.ReactNode> = {
  Phone: <Phone className="w-5 h-5" />,
  Ambulance: <Ambulance className="w-5 h-5" />,
  Shield: <Shield className="w-5 h-5" />,
  Flame: <Flame className="w-5 h-5" />,
  Building2: <Building2 className="w-5 h-5" />,
  AlertTriangle: <AlertTriangle className="w-5 h-5" />
};

const categoryIconMap: Record<string, React.ReactNode> = {
  Phone: <Phone className="w-6 h-6" />,
  Ambulance: <Ambulance className="w-6 h-6" />,
  Shield: <Shield className="w-6 h-6" />,
  Flame: <Flame className="w-6 h-6" />,
  Building2: <Building2 className="w-6 h-6" />,
  AlertTriangle: <AlertTriangle className="w-6 h-6" />
};

const categoryGradients: Record<number, string> = {
  1: 'bg-gradient-to-r from-red-500 to-red-600',
  2: 'bg-gradient-to-r from-blue-500 to-blue-600',
  3: 'bg-gradient-to-r from-green-500 to-green-600'
};

const PharmacyCard: React.FC<{ pharmacy: PharmacyShift }> = ({ pharmacy }) => {
  const [isLoadingGPS, setIsLoadingGPS] = useState(false);

  const formatPhoneForCall = (phone: string) => {
    return phone.replace(/\D/g, '');
  };

  const formatPhoneForWhatsApp = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.startsWith('55') ? cleaned : `55${cleaned}`;
  };

  const handleNavigate = () => {
    if (!pharmacy.farmacia_endereco) return;
    
    setIsLoadingGPS(true);
    const destination = encodeURIComponent(`${pharmacy.farmacia_endereco}, Piedade de Caratinga, MG`);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          window.open(
            `https://www.google.com/maps/dir/${latitude},${longitude}/${destination}`,
            '_blank'
          );
          setIsLoadingGPS(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast.error('Não foi possível obter sua localização. Abrindo mapa sem direções.');
          window.open(`https://www.google.com/maps/search/?api=1&query=${destination}`, '_blank');
          setIsLoadingGPS(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      toast.error('Geolocalização não suportada pelo navegador.');
      window.open(`https://www.google.com/maps/search/?api=1&query=${destination}`, '_blank');
      setIsLoadingGPS(false);
    }
  };

  return (
    <Card className="border-green-500/30 bg-gradient-to-br from-green-500/5 to-emerald-500/5 overflow-hidden">
      {pharmacy.banner && (
        <div className="w-full overflow-hidden">
          <img 
            src={pharmacy.banner} 
            alt={pharmacy.farmacia_nome} 
            className="w-full h-auto object-cover" 
          />
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-bold text-foreground text-lg">{pharmacy.farmacia_nome}</h3>
            {pharmacy.farmacia_endereco && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="w-4 h-4" />
                {pharmacy.farmacia_endereco}
              </p>
            )}
            {pharmacy.farmacia_telefone && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <Phone className="w-4 h-4" />
                {pharmacy.farmacia_telefone}
              </p>
            )}
            {pharmacy.horario_fechamento && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <Clock className="w-4 h-4" />
                {pharmacy.horario_fechamento === '24 horas' || pharmacy.horario_fechamento === '24h' 
                  ? <span className="text-green-600 dark:text-green-400 font-medium">Aberto 24 horas</span> 
                  : <>Fecha às {pharmacy.horario_fechamento}</>}
              </p>
            )}
            <p className="text-xs text-green-600 dark:text-green-400 mt-2 font-medium">
              Plantão: {format(parseISO(pharmacy.data_inicio), "dd/MM", { locale: ptBR })} até {format(parseISO(pharmacy.data_fim), "dd/MM", { locale: ptBR })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4">
          {pharmacy.farmacia_telefone && (
            <Button 
              size="sm" 
              variant="outline" 
              className="border-green-500 text-green-600 hover:bg-green-500 hover:text-white" 
              onClick={() => window.open(`tel:${formatPhoneForCall(pharmacy.farmacia_telefone!)}`, '_self')}
            >
              <Phone className="w-4 h-4 mr-1" />
              Ligar
            </Button>
          )}
          {pharmacy.farmacia_whatsapp && (
            <Button 
              size="sm" 
              className="bg-green-500 hover:bg-green-600 text-white" 
              onClick={() => window.open(`https://wa.me/${formatPhoneForWhatsApp(pharmacy.farmacia_whatsapp!)}`, '_blank')}
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              WhatsApp
            </Button>
          )}
          {pharmacy.farmacia_endereco && (
            <Button 
              size="sm"
              variant="outline"
              className="col-span-2 border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50"
              onClick={handleNavigate}
              disabled={isLoadingGPS}
            >
              {isLoadingGPS ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <Navigation className="w-4 h-4 mr-1" />
              )}
              {isLoadingGPS ? 'Obtendo localização...' : 'Navegar até lá'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const Essencial: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [contactSearchTerm, setContactSearchTerm] = useState('');
  
  const { data: pharmacies, isLoading: loadingPharmacy } = usePharmacyShiftsByDate(selectedDate);
  const { data: categorias, isLoading: loadingContacts, error: contactsError } = useContacts();

  useSEO({
    title: 'Essencial',
    description: 'Informações essenciais de Piedade de Caratinga, Minas Gerais: farmácias de plantão, horários de ônibus, contatos úteis e serviços públicos.',
    keywords: 'farmácia de plantão piedade de caratinga, horários ônibus, contatos úteis, telefones emergência, caratinga, minas gerais',
    url: '/essencial',
  });

  const today = new Date();
  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      setCalendarOpen(false);
    }
  };

  const handleTodayClick = () => {
    setSelectedDate(new Date());
  };

  // Filter contacts based on search term
  const filteredCategorias = useMemo(() => {
    if (!categorias || !contactSearchTerm.trim()) return categorias;
    const term = contactSearchTerm.toLowerCase().trim();
    return categorias.map(categoria => ({
      ...categoria,
      contacts: categoria.contacts.filter(contato => 
        contato.nome.toLowerCase().includes(term) || 
        contato.telefone.includes(term) || 
        (contato.descricao && contato.descricao.toLowerCase().includes(term))
      )
    })).filter(categoria => categoria.contacts.length > 0);
  }, [categorias, contactSearchTerm]);

  const handleCall = (telefone: string) => {
    const cleanPhone = telefone.replace(/\D/g, '');
    window.location.href = `tel:${cleanPhone}`;
  };

  const handleWhatsApp = (whatsapp: string) => {
    const cleanPhone = whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/55${cleanPhone}`, '_blank');
  };

  const getIcon = (iconName: string, isCategory = false) => {
    const map = isCategory ? categoryIconMap : iconMap;
    return map[iconName] || (isCategory ? <Phone className="w-6 h-6" /> : <Phone className="w-5 h-5" />);
  };

  const getCategoryGradient = (categoryId: number) => {
    return categoryGradients[categoryId] || 'bg-gradient-to-r from-primary to-primary/80';
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Farmácia de Plantão */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-bold text-foreground">Farmácia de Plantão</h2>
            <span className="px-2 py-0.5 text-xs font-bold bg-green-500 text-white rounded-full animate-pulse">
              24h
            </span>
          </div>

          {/* Date Picker */}
          <div className="flex items-center gap-2 mb-4">
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "justify-start text-left font-normal flex-1",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  initialFocus
                  locale={ptBR}
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
            
            {!isToday && (
              <Button 
                variant="secondary" 
                size="sm"
                onClick={handleTodayClick}
              >
                Hoje
              </Button>
            )}
          </div>

          {loadingPharmacy ? (
            <Card className="border-green-500/30 bg-gradient-to-br from-green-500/5 to-emerald-500/5">
              <CardContent className="p-4">
                <Skeleton className="h-32 w-full mb-3 rounded-lg" />
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-64 mb-4" />
                <div className="flex gap-2">
                  <Skeleton className="h-10 w-24" />
                  <Skeleton className="h-10 w-24" />
                </div>
              </CardContent>
            </Card>
          ) : pharmacies && pharmacies.length > 0 ? (
            <div className="space-y-4">
              {pharmacies.map((pharmacy) => (
                <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />
              ))}
            </div>
          ) : (
            <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-yellow-500/5">
              <CardContent className="p-4 text-center">
                <p className="text-muted-foreground">
                  {isToday 
                    ? "Nenhuma farmácia de plantão hoje" 
                    : `Nenhuma farmácia de plantão em ${format(selectedDate, "dd/MM/yyyy", { locale: ptBR })}`
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </section>


        {/* Contatos Úteis */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500">
              <Phone className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-bold text-foreground">Contatos Úteis</h2>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="Buscar contato..." 
              value={contactSearchTerm} 
              onChange={e => setContactSearchTerm(e.target.value)} 
              className="pl-10 pr-10" 
            />
            {contactSearchTerm && (
              <button 
                onClick={() => setContactSearchTerm('')} 
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {loadingContacts && (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i} className="border-border overflow-hidden">
                  <Skeleton className="h-14 w-full" />
                  <CardContent className="space-y-4 pt-4">
                    {[1, 2].map(j => <Skeleton key={j} className="h-24 w-full rounded-lg" />)}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {contactsError && (
            <div className="text-center py-10 text-muted-foreground">
              Erro ao carregar contatos. Tente novamente mais tarde.
            </div>
          )}

          {!loadingContacts && !contactsError && filteredCategorias && filteredCategorias.length > 0 && (
            <div className="space-y-4">
              {filteredCategorias.map(categoria => (
                <Card key={categoria.id} className="border-border overflow-hidden shadow-md">
                  {/* Category Header */}
                  <div className={`${getCategoryGradient(categoria.id)} px-4 py-3 flex items-center gap-3`}>
                    <div className="p-2 bg-white/20 rounded-lg text-white">
                      {getIcon(categoria.icon_name, true)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{categoria.titulo}</h3>
                      {categoria.id === 1 && (
                        <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
                          Emergência 24h
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Contacts List */}
                  <CardContent className="p-4 space-y-3">
                    {categoria.contacts.map(contato => (
                      <div key={contato.id} className="bg-muted/50 rounded-xl p-4 hover:bg-muted transition-all hover:shadow-sm">
                        <div className="flex items-start gap-3">
                          <div className={`p-2.5 rounded-xl ${categoria.id === 1 ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-primary/10 text-primary'}`}>
                            {getIcon(contato.icon_name)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-foreground">{contato.nome}</h4>
                            {contato.descricao && <p className="text-sm text-muted-foreground mt-0.5">{contato.descricao}</p>}
                            <p className="text-lg font-bold text-primary mt-1">{contato.telefone}</p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2 mt-3">
                          <Button 
                            onClick={() => handleCall(contato.telefone)} 
                            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white" 
                            size="sm"
                          >
                            <Phone className="w-4 h-4 mr-2" />
                            Ligar
                          </Button>
                          
                          {contato.whatsapp && (
                            <Button 
                              onClick={() => handleWhatsApp(contato.whatsapp!)} 
                              variant="success" 
                              className="flex-1" 
                              size="sm"
                            >
                              <MessageCircle className="w-4 h-4 mr-2" />
                              WhatsApp
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!loadingContacts && !contactsError && filteredCategorias?.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              {contactSearchTerm ? 'Nenhum contato encontrado para sua busca.' : 'Nenhum contato disponível no momento.'}
            </div>
          )}
        </section>
      </main>

      <BottomNavigation />
    </div>
  );
};

export default Essencial;