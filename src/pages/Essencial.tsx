import React, { useState, useMemo } from 'react';
import { MapPin, Clock, Pill, Phone, MessageCircle, CalendarIcon, Navigation, Loader2, Ambulance, Shield, Flame, Building2, AlertTriangle, Search, X, ChevronDown } from 'lucide-react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { usePharmacyShiftsByDate, PharmacyShift } from '@/hooks/usePharmacyShift';
import { useContacts } from '@/hooks/useContacts';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useSEO } from '@/hooks/useSEO';
import { toast } from 'sonner';
// Contact icon mappings
const iconMap: Record<string, React.ReactNode> = {
  Phone: <Phone className="w-4 h-4" />,
  Ambulance: <Ambulance className="w-4 h-4" />,
  Shield: <Shield className="w-4 h-4" />,
  Flame: <Flame className="w-4 h-4" />,
  Building2: <Building2 className="w-4 h-4" />,
  AlertTriangle: <AlertTriangle className="w-4 h-4" />
};

const categoryIconMap: Record<string, React.ReactNode> = {
  Phone: <Phone className="w-5 h-5" />,
  Ambulance: <Ambulance className="w-5 h-5" />,
  Shield: <Shield className="w-5 h-5" />,
  Flame: <Flame className="w-5 h-5" />,
  Building2: <Building2 className="w-5 h-5" />,
  AlertTriangle: <AlertTriangle className="w-5 h-5" />
};

type TabType = 'farmacia' | 'contatos';

const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: 'contatos', label: 'Contatos', icon: <Phone className="w-4 h-4" /> },
  { id: 'farmacia', label: 'Farmácia', icon: <Pill className="w-4 h-4" /> },
];

// --- Pharmacy Card ---
const PharmacyCard: React.FC<{ pharmacy: PharmacyShift }> = ({ pharmacy }) => {
  const [isLoadingGPS, setIsLoadingGPS] = useState(false);

  const formatPhoneForCall = (phone: string) => phone.replace(/\D/g, '');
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
          window.open(`https://www.google.com/maps/dir/${latitude},${longitude}/${destination}`, '_blank');
          setIsLoadingGPS(false);
        },
        () => {
          toast.error('Não foi possível obter sua localização.');
          window.open(`https://www.google.com/maps/search/?api=1&query=${destination}`, '_blank');
          setIsLoadingGPS(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      window.open(`https://www.google.com/maps/search/?api=1&query=${destination}`, '_blank');
      setIsLoadingGPS(false);
    }
  };

  return (
    <Card className="overflow-hidden border-border/50">
      {pharmacy.banner && (
        <img src={pharmacy.banner} alt={pharmacy.farmacia_nome} className="w-full h-auto object-cover" />
      )}
      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-foreground text-base">{pharmacy.farmacia_nome}</h3>
          {pharmacy.farmacia_endereco && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="w-3 h-3 shrink-0" /> {pharmacy.farmacia_endereco}
            </p>
          )}
          {pharmacy.farmacia_telefone && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <Phone className="w-3 h-3 shrink-0" /> {pharmacy.farmacia_telefone}
            </p>
          )}
          {pharmacy.horario_fechamento && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3 shrink-0" />
              {pharmacy.horario_fechamento === '24 horas' || pharmacy.horario_fechamento === '24h'
                ? <span className="text-green-600 dark:text-green-400 font-medium">Aberto 24 horas</span>
                : <>Fecha às {pharmacy.horario_fechamento}</>}
            </p>
          )}
          <p className="text-xs text-green-600 dark:text-green-400 mt-1.5 font-medium">
            Plantão: {format(parseISO(pharmacy.data_inicio), "dd/MM", { locale: ptBR })} até {format(parseISO(pharmacy.data_fim), "dd/MM", { locale: ptBR })}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {pharmacy.farmacia_telefone && (
            <Button size="sm" variant="outline" className="text-xs" onClick={() => window.open(`tel:${formatPhoneForCall(pharmacy.farmacia_telefone!)}`, '_self')}>
              <Phone className="w-3.5 h-3.5 mr-1" /> Ligar
            </Button>
          )}
          {pharmacy.farmacia_whatsapp && (
            <Button size="sm" variant="success" className="text-xs" onClick={() => window.open(`https://wa.me/${formatPhoneForWhatsApp(pharmacy.farmacia_whatsapp!)}`, '_blank')}>
              <MessageCircle className="w-3.5 h-3.5 mr-1" /> WhatsApp
            </Button>
          )}
          {pharmacy.farmacia_endereco && (
            <Button size="sm" variant="outline" className="col-span-2 text-xs" onClick={handleNavigate} disabled={isLoadingGPS}>
              {isLoadingGPS ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Navigation className="w-3.5 h-3.5 mr-1" />}
              {isLoadingGPS ? 'Obtendo localização...' : 'Navegar até lá'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// --- Main Page ---
const Essencial: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('contatos');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [contactSearchTerm, setContactSearchTerm] = useState('');

  const { data: pharmacies, isLoading: loadingPharmacy } = usePharmacyShiftsByDate(selectedDate);
  const { data: categorias, isLoading: loadingContacts, error: contactsError } = useContacts();

  useSEO({
    title: 'Essencial',
    description: 'Informações essenciais de Piedade de Caratinga: farmácias de plantão, horários de ônibus, contatos úteis.',
    keywords: 'farmácia de plantão piedade de caratinga, horários ônibus, contatos úteis, telefones emergência, divulga caratinga',
    url: '/essencial',
  });

  const today = new Date();
  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');

  const handleDateSelect = (date: Date | undefined) => {
    if (date) { setSelectedDate(date); setCalendarOpen(false); }
  };

  const filteredCategorias = useMemo(() => {
    if (!categorias || !contactSearchTerm.trim()) return categorias;
    const term = contactSearchTerm.toLowerCase().trim();
    return categorias.map(cat => ({
      ...cat,
      contacts: cat.contacts.filter(c =>
        c.nome.toLowerCase().includes(term) ||
        c.telefone.includes(term) ||
        (c.descricao && c.descricao.toLowerCase().includes(term))
      )
    })).filter(cat => cat.contacts.length > 0);
  }, [categorias, contactSearchTerm]);

  const handleCall = (telefone: string) => {
    window.location.href = `tel:${telefone.replace(/\D/g, '')}`;
  };

  const handleWhatsApp = (whatsapp: string) => {
    const cleaned = whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/55${cleaned}`, '_blank');
  };

  const getIcon = (iconName: string, isCategory = false) => {
    const map = isCategory ? categoryIconMap : iconMap;
    return map[iconName] || (isCategory ? <Phone className="w-5 h-5" /> : <Phone className="w-4 h-4" />);
  };

  const categoryColors: Record<number, { bg: string; text: string; iconBg: string }> = {
    1: { bg: 'bg-red-500/10 border-red-500/20', text: 'text-red-600 dark:text-red-400', iconBg: 'bg-red-500/20 text-red-600 dark:text-red-400' },
    2: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-600 dark:text-blue-400', iconBg: 'bg-blue-500/20 text-blue-600 dark:text-blue-400' },
    3: { bg: 'bg-green-500/10 border-green-500/20', text: 'text-green-600 dark:text-green-400', iconBg: 'bg-green-500/20 text-green-600 dark:text-green-400' },
  };

  const getCategoryColor = (id: number) => categoryColors[id] || { bg: 'bg-primary/10 border-primary/20', text: 'text-primary', iconBg: 'bg-primary/20 text-primary' };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />

      <main className="container mx-auto px-4 py-4">
        {/* Tab Navigation */}
        <div className="flex gap-1 p-1 bg-muted rounded-xl mb-5">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-sm font-medium transition-all",
                activeTab === tab.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Farmácia Tab */}
        {activeTab === 'farmacia' && (
          <section className="space-y-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-green-500/10">
                  <Pill className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">Farmácia de Plantão</h2>
                  <p className="text-xs text-muted-foreground">
                    {isToday ? 'Hoje' : format(selectedDate, "dd/MM/yyyy")}
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-green-500 text-white rounded-full">24h</span>
            </div>

            {/* Date Picker */}
            <div className="flex items-center gap-2">
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="flex-1 justify-start text-left text-xs font-normal">
                    <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                    {format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={selectedDate} onSelect={handleDateSelect} initialFocus locale={ptBR} className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
              {!isToday && (
                <Button variant="secondary" size="sm" className="text-xs" onClick={() => setSelectedDate(new Date())}>
                  Hoje
                </Button>
              )}
            </div>

            {loadingPharmacy ? (
              <div className="space-y-3">
                <Skeleton className="h-40 w-full rounded-xl" />
              </div>
            ) : pharmacies && pharmacies.length > 0 ? (
              <div className="space-y-3">
                {pharmacies.map(pharmacy => (
                  <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />
                ))}
              </div>
            ) : (
              <Card className="border-border/50">
                <CardContent className="p-6 text-center">
                  <Pill className="w-10 h-10 mx-auto mb-2 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    {isToday ? "Nenhuma farmácia de plantão hoje" : `Nenhuma farmácia em ${format(selectedDate, "dd/MM/yyyy")}`}
                  </p>
                </CardContent>
              </Card>
            )}
          </section>
        )}

        {/* Contatos Tab */}
        {activeTab === 'contatos' && (
          <section className="space-y-4 animate-fade-up">
            <div className="flex items-center gap-2 mb-1">
              <div className="p-2 rounded-xl bg-blue-500/10">
                <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-base font-bold text-foreground">Contatos Úteis</h2>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar contato..."
                value={contactSearchTerm}
                onChange={e => setContactSearchTerm(e.target.value)}
                className="pl-10 pr-10 h-9 text-sm rounded-xl"
              />
              {contactSearchTerm && (
                <button onClick={() => setContactSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {loadingContacts && (
              <div className="space-y-3">
                {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
              </div>
            )}

            {contactsError && (
              <div className="text-center py-10 text-muted-foreground text-sm">
                Erro ao carregar contatos. Tente novamente.
              </div>
            )}

            {!loadingContacts && !contactsError && filteredCategorias && filteredCategorias.length > 0 && (
              <div className="space-y-4">
                {filteredCategorias.map(categoria => {
                  const colors = getCategoryColor(categoria.id);
                  return (
                    <div key={categoria.id} className="space-y-2">
                      {/* Category Header */}
                      <div className={`flex items-center gap-2 p-2.5 rounded-xl border ${colors.bg}`}>
                        <div className={`p-1.5 rounded-lg ${colors.iconBg}`}>
                          {getIcon(categoria.icon_name, true)}
                        </div>
                        <h3 className={`text-sm font-bold ${colors.text}`}>{categoria.titulo}</h3>
                        {categoria.id === 1 && (
                          <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-medium ml-auto">
                            24h
                          </span>
                        )}
                      </div>

                      {/* Contacts */}
                      <div className="space-y-1.5 pl-1">
                        {categoria.contacts.map(contato => (
                          <Collapsible key={contato.id}>
                            <Card className="border-border/40 shadow-none overflow-hidden">
                              <CollapsibleTrigger className="w-full">
                                <div className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors">
                                  <div className={`p-2 rounded-lg shrink-0 ${colors.iconBg}`}>
                                    {getIcon(contato.icon_name)}
                                  </div>
                                  <h4 className="font-semibold text-sm text-foreground flex-1 text-left">{contato.nome}</h4>
                                  <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 [[data-state=open]_&]:rotate-180" />
                                </div>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <div className="px-3 pb-3 pt-0 space-y-2.5 border-t border-border/30">
                                  {contato.descricao && (
                                    <p className="text-xs text-muted-foreground pt-2.5">{contato.descricao}</p>
                                  )}
                                  <p className="text-base font-bold text-primary">{contato.telefone}</p>
                                  <div className="flex gap-2">
                                    <Button onClick={() => handleCall(contato.telefone)} size="sm" className="flex-1 h-8 text-xs bg-blue-500 hover:bg-blue-600 text-white">
                                      <Phone className="w-3.5 h-3.5 mr-1" /> Ligar
                                    </Button>
                                    {contato.whatsapp && (
                                      <Button onClick={() => handleWhatsApp(contato.whatsapp!)} variant="success" size="sm" className="flex-1 h-8 text-xs">
                                        <MessageCircle className="w-3.5 h-3.5 mr-1" /> WhatsApp
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </CollapsibleContent>
                            </Card>
                          </Collapsible>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!loadingContacts && !contactsError && filteredCategorias?.length === 0 && (
              <div className="text-center py-10 text-muted-foreground text-sm">
                {contactSearchTerm ? 'Nenhum contato encontrado.' : 'Nenhum contato disponível.'}
              </div>
            )}
          </section>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
};

export default Essencial;
