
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
    <div className="w-full animate-fade-in">
      <h3 className="text-base font-semibold text-foreground mb-4">À Venda ({sellItems.length})</h3>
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
    </div>
  );
};

export default UserProfileTabs;
