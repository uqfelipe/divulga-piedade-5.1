import { useState } from 'react';
import { logger } from '@/utils/logger';
import { Phone, MessageCircle, MapPin, Calendar, Pill, Navigation, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { usePharmacyShift } from '@/hooks/usePharmacyShift';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
const PharmacyShiftSection = () => {
  const { data: currentShift, isLoading } = usePharmacyShift();
  const [isLoadingGPS, setIsLoadingGPS] = useState(false);

  if (isLoading) {
    return (
      <div className="mb-6">
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!currentShift) {
    return null;
  }

  const formatPhone = (phone: string) => {
    return phone.replace(/\D/g, '');
  };

  const handleCall = () => {
    if (currentShift.farmacia_telefone) {
      window.location.href = `tel:${formatPhone(currentShift.farmacia_telefone)}`;
    }
  };

  const handleWhatsApp = () => {
    const phone = currentShift.farmacia_whatsapp || currentShift.farmacia_telefone;
    if (phone) {
      const formattedPhone = formatPhone(phone);
      const phoneWithCountry = formattedPhone.startsWith('55') ? formattedPhone : `55${formattedPhone}`;
      window.open(`https://wa.me/${phoneWithCountry}`, '_blank');
    }
  };

  const handleNavigate = () => {
    if (!currentShift.farmacia_endereco) return;
    
    setIsLoadingGPS(true);
    const destination = encodeURIComponent(`${currentShift.farmacia_endereco}, Piedade de Caratinga, MG`);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // Open Google Maps with directions from current location
          window.open(
            `https://www.google.com/maps/dir/${latitude},${longitude}/${destination}`,
            '_blank'
          );
          setIsLoadingGPS(false);
        },
        (error) => {
          logger.error('Geolocation error:', error);
          toast.error('Não foi possível obter sua localização. Abrindo mapa sem direções.');
          // Fallback: open map without directions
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

  const formatDate = (dateStr: string) => {
    return format(parseISO(dateStr), 'dd/MM', { locale: ptBR });
  };

  return (
    <div className="mb-6">
      <Card className="overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-green-200 dark:border-green-800">
        <CardContent className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-green-500 rounded-lg">
                <Pill className="h-4 w-4 text-white" />
              </div>
              <h3 className="font-semibold text-foreground">Farmácia de Plantão</h3>
            </div>
            <Badge variant="outline" className="bg-green-500 text-white border-green-500 animate-pulse">
              24h
            </Badge>
          </div>

          {/* Banner */}
          {currentShift.banner && (
            <div className="mb-3 rounded-lg overflow-hidden">
              <img 
                src={currentShift.banner} 
                alt={currentShift.farmacia_nome}
                className="w-full h-auto object-cover"
              />
            </div>
          )}

          {/* Info */}
          <div className="space-y-2 mb-4">
            <h4 className="font-bold text-lg text-foreground">{currentShift.farmacia_nome}</h4>
            
            {currentShift.farmacia_endereco && (
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-green-600" />
                <span>{currentShift.farmacia_endereco}</span>
              </div>
            )}
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 flex-shrink-0 text-green-600" />
              <span>
                Plantão: {formatDate(currentShift.data_inicio)} até {formatDate(currentShift.data_fim)}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2">
            {currentShift.farmacia_telefone && (
              <Button 
                variant="outline" 
                className="border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/50"
                onClick={handleCall}
              >
                <Phone className="h-4 w-4 mr-2" />
                Ligar
              </Button>
            )}
            {(currentShift.farmacia_whatsapp || currentShift.farmacia_telefone) && (
              <Button 
                className="bg-green-500 hover:bg-green-600 text-white"
                onClick={handleWhatsApp}
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                WhatsApp
              </Button>
            )}
            {currentShift.farmacia_endereco && (
              <Button 
                variant="outline"
                className="col-span-2 border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                onClick={handleNavigate}
                disabled={isLoadingGPS}
              >
                {isLoadingGPS ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Navigation className="h-4 w-4 mr-2" />
                )}
                {isLoadingGPS ? 'Obtendo localização...' : 'Navegar até lá'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PharmacyShiftSection;
