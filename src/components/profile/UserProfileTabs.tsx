
import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { SellItem } from "@/hooks/useSellItems";
import SellItemCard from "@/components/sellItems/SellItemCard";
import { MapPin, Instagram, Heart, Cake, Church, User } from "lucide-react";

interface UserProfileTabsProps {
  userId: string;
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
  sellItems: SellItem[];
  isProfileComplete: boolean;
}

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) => {
  if (!value) return null;
  return (
    <div className="flex items-center gap-3 py-2">
      <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
};

const UserProfileTabs: React.FC<UserProfileTabsProps> = ({
  userId,
  displayProfile,
  sellItems,
  isProfileComplete
}) => {
  const location = [displayProfile.neighborhood, displayProfile.city].filter(Boolean).join(", ");

  return (
    <Tabs defaultValue="about" className="w-full animate-fade-in">
      <TabsList className="w-full justify-start mb-6 bg-muted/50 border-b rounded-none h-auto p-0 space-x-4 md:space-x-6">
        <TabsTrigger 
          value="about" 
          className="py-3 px-2 md:px-4 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent bg-transparent transition-all hover:text-primary text-sm md:text-base"
        >
          Sobre
        </TabsTrigger>
        <TabsTrigger 
          value="sellItems" 
          className="py-3 px-2 md:px-4 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent bg-transparent transition-all hover:text-primary text-sm md:text-base"
        >
          À Venda ({sellItems.length})
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="about" className="mt-0 animate-fade-in">
        <Card className="border shadow-sm">
          <CardContent className="p-4 md:p-6">
            {displayProfile.bio && (
              <p className="text-sm text-foreground mb-4 leading-relaxed">{displayProfile.bio}</p>
            )}
            <div className="divide-y divide-border/50">
              <InfoItem icon={MapPin} label="Localização" value={location} />
              <InfoItem icon={Instagram} label="Instagram" value={displayProfile.instagram ? `@${displayProfile.instagram.replace('@', '')}` : ''} />
              <InfoItem icon={Heart} label="Relacionamento" value={displayProfile.relationshipStatus} />
              <InfoItem icon={Cake} label="Aniversário" value={displayProfile.birthday} />
              <InfoItem icon={Church} label="Religião" value={displayProfile.religion} />
              <InfoItem icon={User} label="Gênero" value={displayProfile.gender} />
            </div>
            {!displayProfile.bio && !location && !displayProfile.instagram && !displayProfile.relationshipStatus && !displayProfile.birthday && (
              <p className="text-muted-foreground text-center text-sm py-4">Nenhuma informação disponível.</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="sellItems" className="mt-0 animate-fade-in">
        {sellItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sellItems.map((item, index) => (
              <div key={item.id} className="animate-fade-in hover-scale" style={{ animationDelay: `${index * 0.05}s` }}>
                <SellItemCard item={item} />
              </div>
            ))}
          </div>
        ) : (
          <Card className="border shadow-sm">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">Nenhum item à venda no momento.</p>
            </CardContent>
          </Card>
        )}
      </TabsContent>
    </Tabs>
  );
};

export default UserProfileTabs;
