import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, ShoppingBag, Coins } from "lucide-react";

interface ProfileStatsProps {
  postsCount: number;
  sellItemsCount: number;
  gameCoins: number;
}

const ProfileStats: React.FC<ProfileStatsProps> = ({ 
  postsCount, 
  sellItemsCount, 
  gameCoins 
}) => {
  const stats = [
    {
      label: "Publicações",
      value: postsCount,
      icon: FileText,
      gradient: "from-blue-500 to-blue-600",
    },
    {
      label: "À Venda",
      value: sellItemsCount,
      icon: ShoppingBag,
      gradient: "from-green-500 to-green-600",
    },
    {
      label: "Moedas",
      value: gameCoins,
      icon: Coins,
      gradient: "from-yellow-500 to-yellow-600",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 md:gap-4 -mt-4 mb-6 animate-fade-in">
      {stats.map((stat, index) => (
        <Card 
          key={stat.label} 
          className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col items-center text-center">
              <div className={`bg-gradient-to-br ${stat.gradient} p-2 md:p-3 rounded-full mb-2 md:mb-3`}>
                <stat.icon className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
              <p className="text-xl md:text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">{stat.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ProfileStats;
