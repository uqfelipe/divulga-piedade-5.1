import React, { useState } from 'react';
import { ArrowLeft, BellDot, User, LogOut, HelpCircle, Store, Shield, Trash2, MapPin } from 'lucide-react';
import { useUserRole } from '@/hooks/useUserRole';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from './ThemeProvider';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from './ui/badge';
import { useNotifications } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useUserAvatar } from '@/hooks/useUserAvatar';
import { useHasStore } from '@/hooks/useHasStore';
import defaultAvatarImg from '@/assets/default-avatar.png';
import { useCity, AVAILABLE_CITIES } from '@/contexts/CityContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface HeaderProps {
  userName?: string;
  avatarUrl?: string;
  showProfileButton?: boolean;
  showLogoutButton?: boolean;
  showBackButton?: boolean;
  backTo?: string;
  title?: string;
  centerTitle?: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  userName, 
  avatarUrl, 
  showProfileButton = true,
  showLogoutButton = false,
  showBackButton = false,
  backTo,
  title = "Divulga Piedade",
  centerTitle = false
}) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { notifications, unreadCount, deleteNotification } = useNotifications();
  const { avatarUrl: profileAvatar } = useUserAvatar(user?.id);
  const { isAdmin } = useUserRole();
  const { hasBusiness } = useHasStore();
  const { selectedCity, setSelectedCity } = useCity();
  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  
  const displayName = userName || user?.name || 'Usuário';
  const userEmail = user?.email || '';
  const displayAvatar = user 
    ? (avatarUrl || profileAvatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(displayName) + '&background=random')
    : defaultAvatarImg;
  
  const handleProfileClick = () => {
    navigate('/profile');
  };
  
  const handleLogout = async () => {
    await signOut();
  };

  const handleTitleClick = () => {
    navigate('/');
  };
  
  const handleBackClick = () => {
    if (backTo) {
      navigate(backTo);
      return;
    }
    
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };
  
  const navigateToNotifications = () => {
    navigate('/notifications');
  };
  
  const latestNotifications = notifications.slice(0, 3);
  
  return (
    <header className="flex justify-between items-center py-2.5 px-4 bg-background/95 backdrop-blur-sm sticky top-0 z-10 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] dark:border-b dark:border-border/50">
      <div className={`flex items-center ${centerTitle ? 'w-16' : ''}`}>
        {showBackButton && (
          <Button variant="ghost" size="icon" onClick={handleBackClick} className="mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        )}
        {!centerTitle && (
          <div className="flex items-center gap-2">
            <div className="font-extrabold text-lg md:text-xl text-primary cursor-pointer transition-colors hover:text-primary/80 whitespace-nowrap tracking-tight" onClick={handleTitleClick}>
              {title}
            </div>
            {selectedCity && (
              <Dialog open={cityDialogOpen} onOpenChange={setCityDialogOpen}>
                <DialogTrigger asChild>
                  <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors bg-accent/60 rounded-full px-2.5 py-1">
                    <MapPin className="w-3 h-3" />
                    <span className="max-w-[100px] truncate">{selectedCity}</span>
                  </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-xs">
                  <DialogHeader>
                    <DialogTitle>Trocar cidade</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-2 pt-2">
                    {AVAILABLE_CITIES.map((city) => (
                      <button
                        key={city}
                        onClick={() => { setSelectedCity(city); setCityDialogOpen(false); }}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                          city === selectedCity 
                            ? 'border-primary bg-primary/10 text-primary font-semibold' 
                            : 'border-border hover:border-primary/40 hover:bg-accent'
                        }`}
                      >
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{city}</span>
                      </button>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        )}
      </div>
      
      {centerTitle && (
        <div className="flex-1 text-center">
          <div className="font-extrabold text-lg md:text-xl text-primary cursor-pointer transition-colors hover:text-primary/80 whitespace-nowrap inline-block tracking-tight" onClick={handleTitleClick}>
            {title}
          </div>
        </div>
      )}
      
      <div className="flex items-center gap-2 md:gap-4 justify-end">
        {user && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full bg-accent/60" aria-label="Notificações">
                <BellDot className="w-5 h-5" />
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-primary text-white">
                    <span className="text-xs">{unreadCount}</span>
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-0" align="end">
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold">Notificações</h3>
              </div>
              <div className="py-2">
                {latestNotifications.length > 0 ? (
                  latestNotifications.map((notification) => (
                    <div key={notification.id} className="group px-4 py-2 hover:bg-accent transition-colors cursor-pointer flex gap-3 items-start relative" onClick={navigateToNotifications}>
                      <div className="mt-1 bg-primary/10 p-2 rounded-full">
                        <BellDot className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 pr-6">
                        <p className="text-sm font-medium">{notification.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: ptBR })}
                        </p>
                        {!notification.read && <div className="mt-1 w-2 h-2 bg-primary rounded-full" />}
                      </div>
                      {notification.can_delete !== false && (
                        <button
                          className="absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-destructive transition-opacity"
                          onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
                          title="Remover notificação"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhuma notificação</div>
                )}
              </div>
              <div className="p-2 border-t border-border">
                <Button variant="ghost" size="sm" className="w-full text-xs" onClick={navigateToNotifications}>Ver todas as notificações</Button>
              </div>
            </PopoverContent>
          </Popover>
        )}
        
        <ThemeToggle />
        
        {showProfileButton && (
          user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer ring-2 ring-primary/30 w-10 h-10 md:w-12 md:h-12 hover:scale-105 hover:ring-primary/50 transition-all">
                  <AvatarImage src={displayAvatar} alt={displayName} onError={(e) => { const target = e.target as HTMLImageElement; target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(displayName) + '&background=random'; }} />
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">{displayName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-background">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{displayName}</p>
                    <p className="text-xs leading-none text-muted-foreground">{userEmail}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleProfileClick} className="cursor-pointer"><User className="mr-2 h-4 w-4" />Perfil</DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/gerenciar-loja')} className="cursor-pointer"><Store className="mr-2 h-4 w-4" />{hasBusiness ? 'Gerenciar Comércio' : 'Criar Comércio'}</DropdownMenuItem>
                {isAdmin && <DropdownMenuItem onClick={() => navigate('/admin')} className="cursor-pointer"><Shield className="mr-2 h-4 w-4" />Painel Admin</DropdownMenuItem>}
                <DropdownMenuItem onClick={() => window.open('https://wa.me/5533999653956?text=Olá! Preciso de suporte.', '_blank')} className="cursor-pointer"><HelpCircle className="mr-2 h-4 w-4" />Suporte</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600 dark:text-red-400 dark:focus:text-red-400"><LogOut className="mr-2 h-4 w-4" />Sair</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" onClick={() => navigate('/login')} className="rounded-full px-5 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm">
              <User className="mr-2 h-4 w-4" />
              Entrar
            </Button>
          )
        )}
      </div>
    </header>
  );
};

export default Header;