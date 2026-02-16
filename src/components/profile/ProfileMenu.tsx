import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Sun, Moon, User, HelpCircle } from "lucide-react";
import LogoutButton from "./LogoutButton";

interface ProfileMenuProps {
  theme: "light" | "dark" | "system";
  onThemeToggle: () => void;
  onEditProfile: () => void;
  onSupport: () => void;
  onLogout?: () => void;
}

const ProfileMenu: React.FC<ProfileMenuProps> = ({
  theme,
  onThemeToggle,
  onEditProfile,
  onSupport,
  onLogout,
}) => {
  const isDarkMode = theme === "dark";

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        {/* Modo escuro / claro */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            <span>Modo escuro</span>
          </div>
          <Switch checked={isDarkMode} onCheckedChange={onThemeToggle} />
        </div>

        {/* Botões de ação do perfil */}
        <div className="space-y-2">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={onEditProfile}
          >
            <User className="mr-2 h-5 w-5" />
            Editar perfil
          </Button>
          
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={onSupport}
          >
            <HelpCircle className="mr-2 h-5 w-5" />
            Ajuda e suporte
          </Button>
        </div>
        
        {/* Botão de logout */}
        <LogoutButton onLogout={onLogout} />
      </CardContent>
    </Card>
  );
};

export default ProfileMenu;