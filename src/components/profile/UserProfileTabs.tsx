
import React from "react";
import { SellItem } from "@/hooks/useSellItems";
import SellItemCard from "@/components/sellItems/SellItemCard";
import { ShoppingBag, PackageOpen } from "lucide-react";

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

const UserProfileTabs: React.FC<UserProfileTabsProps> = ({
  sellItems,
}) => {
  return (
    <div className="w-full animate-fade-in">
      {/* Section header */}
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border/60">
        <div className="bg-primary/10 p-1.5 rounded-lg">
          <ShoppingBag className="w-4 h-4 text-primary" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">Itens à Venda</h3>
        {sellItems.length > 0 && (
          <span className="ml-auto bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full">
            {sellItems.length}
          </span>
        )}
      </div>

      {sellItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sellItems.map((item, index) => (
            <div key={item.id} className="animate-fade-in hover-scale" style={{ animationDelay: `${index * 0.05}s` }}>
              <SellItemCard item={item} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 text-center gap-3">
          <div className="bg-muted rounded-full p-4">
            <PackageOpen className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">Nenhum item à venda no momento.</p>
        </div>
      )}
    </div>
  );
};

export default UserProfileTabs;
