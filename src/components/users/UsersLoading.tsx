
import React from 'react';
import Header from '../../components/Header';
import BottomNavigation from '../../components/BottomNavigation';
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

const UsersLoading: React.FC = () => {
  return (
    <div className="min-h-screen pb-20">
      <Header title="Usuários" centerTitle showBackButton />
      <div className="max-w-lg mx-auto px-4 pt-6">
        <div className="grid grid-cols-3 gap-4">
          {Array(12).fill(0).map((_, i) => (
            <Card key={i} className="p-4 flex flex-col items-center">
              <Skeleton className="w-16 h-16 rounded-full mb-2" />
              <Skeleton className="h-4 w-20" />
            </Card>
          ))}
        </div>
      </div>
      <BottomNavigation />
    </div>
  );
};

export default UsersLoading;
