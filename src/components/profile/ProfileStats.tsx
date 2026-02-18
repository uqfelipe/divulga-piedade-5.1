import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, ShoppingBag } from "lucide-react";

interface ProfileStatsProps {
  postsCount: number;
  sellItemsCount: number;
}

const ProfileStats: React.FC<ProfileStatsProps> = ({ 
  postsCount, 
  sellItemsCount, 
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
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 -mt-4 mb-6 animate-fade-in">
      {stats.map((stat, index) => (
        <Card 
          key={stat.label} 
          className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <CardContent className="p-3">
            <div className="flex flex-col items-center text-center">
              <div className={`bg-gradient-to-br ${stat.gradient} p-1.5 rounded-full mb-1.5`}>
                <stat.icon className="w-3.5 h-3.5 text-white" />
              </div>
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ProfileStats;
