import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, Phone, Instagram, Heart, Book, User, AlertCircle, Trash2 } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface ProfileInfoProps {
  displayProfile: {
    name: string;
    email: string;
    cpf: string;
    whatsapp: string;
    city: string;
    neighborhood: string;
    street: string;
    number: string;
    bio: string;
    instagram: string;
    relationshipStatus: string;
    birthday: string;
    religion: string;
    gender: string;
  };
  onDeleteAccount?: () => void;
}

/**
 * Componente que exibe as informações do perfil do usuário.
 * 
 * @param displayProfile - Objeto contendo os dados do perfil a serem exibidos
 */
const ProfileInfo: React.FC<ProfileInfoProps> = ({ displayProfile, onDeleteAccount }) => {
  // Calcula a idade a partir da data de nascimento
  const calculateAge = (birthdayStr: string) => {
    if (!birthdayStr) return null;
    
    const parts = birthdayStr.split('/');
    if (parts.length !== 3) return null;
    
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    
    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    
    const birthday = new Date(year, month - 1, day);
    const ageDifMs = Date.now() - birthday.getTime();
    const ageDate = new Date(ageDifMs);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  // Verifica se o perfil está completo
  const isProfileComplete = () => {
    const requiredFields = [
      displayProfile.name,
      displayProfile.cpf,
      displayProfile.whatsapp,
      displayProfile.city,
      displayProfile.neighborhood,
      displayProfile.bio,
      displayProfile.birthday,
      displayProfile.gender
    ];
    
    return requiredFields.every(field => field && field.toString().trim() !== '');
  };

  const age = calculateAge(displayProfile.birthday);

  return (
    <div className="space-y-4">
      {!isProfileComplete() && (
        <Alert variant="destructive" className="animate-fade-in">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Perfil incompleto</AlertTitle>
          <AlertDescription>
            Complete seu perfil para aproveitar todos os recursos da plataforma.
          </AlertDescription>
        </Alert>
      )}
      
      <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow animate-fade-in">
        <CardContent className="p-6 space-y-5">
          {displayProfile.bio && (
            <div className="p-4 bg-muted/30 rounded-lg space-y-2">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Biografia</h3>
              <p className="text-base leading-relaxed">{displayProfile.bio}</p>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            {displayProfile.birthday && (
              <div className="p-3 bg-gradient-to-br from-divulga-light to-divulga-cyan/10 dark:from-divulga-dark/20 dark:to-divulga-cyan/10 rounded-lg hover:scale-105 transition-transform">
                <h3 className="text-xs font-semibold text-divulga-dark dark:text-divulga-cyan uppercase tracking-wide mb-1.5">Aniversário</h3>
                <p className="text-base flex items-center text-foreground">
                  <Calendar className="h-4 w-4 mr-2 text-divulga-cyan" />
                  {displayProfile.birthday}
                  {age && <span className="text-muted-foreground ml-2">({age} anos)</span>}
                </p>
              </div>
            )}
            
            {displayProfile.gender && (
              <div className="p-3 bg-gradient-to-br from-divulga-light to-divulga-cyan/10 dark:from-divulga-dark/20 dark:to-divulga-cyan/10 rounded-lg hover:scale-105 transition-transform">
                <h3 className="text-xs font-semibold text-divulga-dark dark:text-divulga-cyan uppercase tracking-wide mb-1.5">Sexo</h3>
                <p className="text-base flex items-center text-foreground">
                  <User className="h-4 w-4 mr-2 text-divulga-cyan" />
                  {displayProfile.gender}
                </p>
              </div>
            )}
            
            {displayProfile.whatsapp && (
              <div className="p-3 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 rounded-lg hover:scale-105 transition-transform">
                <h3 className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wide mb-1.5">WhatsApp</h3>
                <p className="text-base flex items-center text-foreground">
                  <Phone className="h-4 w-4 mr-2 text-green-500" />
                  {displayProfile.whatsapp}
                </p>
              </div>
            )}
            
            {displayProfile.instagram && (
              <div className="p-3 bg-gradient-to-br from-pink-50 to-pink-100/50 dark:from-pink-950/30 dark:to-pink-900/20 rounded-lg hover:scale-105 transition-transform">
                <h3 className="text-xs font-semibold text-pink-600 dark:text-pink-400 uppercase tracking-wide mb-1.5">Instagram</h3>
                <p className="text-base flex items-center text-foreground">
                  <Instagram className="h-4 w-4 mr-2 text-pink-500" />
                  {displayProfile.instagram}
                </p>
              </div>
            )}
            
            {displayProfile.relationshipStatus && (
              <div className="p-3 bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-950/30 dark:to-red-900/20 rounded-lg hover:scale-105 transition-transform">
                <h3 className="text-xs font-semibold text-red-600 dark:text-red-400 uppercase tracking-wide mb-1.5">Relacionamento</h3>
                <p className="text-base flex items-center text-foreground">
                  <Heart className="h-4 w-4 mr-2 text-red-500" />
                  {displayProfile.relationshipStatus}
                </p>
              </div>
            )}
            
            {displayProfile.religion && (
              <div className="p-3 bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20 rounded-lg hover:scale-105 transition-transform">
                <h3 className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wide mb-1.5">Religião</h3>
                <p className="text-base flex items-center text-foreground">
                  <Book className="h-4 w-4 mr-2 text-amber-500" />
                  {displayProfile.religion}
                </p>
              </div>
            )}
            
            {(displayProfile.city || displayProfile.neighborhood) && (
              <div className="p-3 bg-gradient-to-br from-cyan-50 to-cyan-100/50 dark:from-cyan-950/30 dark:to-cyan-900/20 rounded-lg hover:scale-105 transition-transform">
                <h3 className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-wide mb-1.5">Localização</h3>
                <p className="text-base flex items-center text-foreground">
                  <MapPin className="h-4 w-4 mr-2 text-cyan-500" />
                  {displayProfile.city}
                  {displayProfile.neighborhood && `, ${displayProfile.neighborhood}`}
                </p>
              </div>
            )}
            
            {(displayProfile.street && displayProfile.number) && (
              <div className="p-3 bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-950/30 dark:to-slate-900/20 rounded-lg hover:scale-105 transition-transform col-span-full">
                <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">Endereço</h3>
                <p className="text-base text-foreground">
                  {displayProfile.street}, {displayProfile.number}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileInfo;