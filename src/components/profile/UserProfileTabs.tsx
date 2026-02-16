
import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { SellItem } from "@/hooks/useSellItems";
import SellItemCard from "@/components/sellItems/SellItemCard";
import GameProfileSection from "@/components/profile/GameProfileSection";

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
  userId,
  displayProfile,
  sellItems,
  isProfileComplete
}) => {
  return (
    <Tabs defaultValue="game" className="w-full animate-fade-in">
      <TabsList className="w-full justify-start mb-6 bg-muted/50 border-b rounded-none h-auto p-0 space-x-4 md:space-x-6">
        <TabsTrigger 
          value="game" 
          className="py-3 px-2 md:px-4 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent bg-transparent transition-all hover:text-primary text-sm md:text-base"
        >
          Jogo
        </TabsTrigger>
        <TabsTrigger 
          value="sellItems" 
          className="py-3 px-2 md:px-4 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent bg-transparent transition-all hover:text-primary text-sm md:text-base"
        >
          À Venda ({sellItems.length})
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="game" className="mt-0 animate-fade-in">
        <GameProfileSection 
          userId={userId}
          userName={displayProfile.name}
        />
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
              <p className="text-muted-foreground">Este usuário não tem itens à venda no momento.</p>
            </CardContent>
          </Card>
        )}
      </TabsContent>
    </Tabs>
  );
};

export default UserProfileTabs;
