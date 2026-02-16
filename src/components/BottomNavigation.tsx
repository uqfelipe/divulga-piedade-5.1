import React, { useState } from 'react';
import { Home, Heart, Store, Tag, Newspaper, ChevronUp, Car, Compass, Star, Layers, FileText, Bus, Book } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const [isNewsMenuOpen, setIsNewsMenuOpen] = useState(false);
  const [isPostMenuOpen, setIsPostMenuOpen] = useState(false);
  const [isCommerceMenuOpen, setIsCommerceMenuOpen] = useState(false);
  const [isServicesMenuOpen, setIsServicesMenuOpen] = useState(false);
  const isNewsActive = ['/news', '/essencial'].includes(location.pathname);
  const isPostActive = ['/posts', '/sell-items'].includes(location.pathname);
  const isCommerceActive = ['/businesses', '/services', '/favorites'].includes(location.pathname);
  const isServicesActive = location.pathname.startsWith('/drivers') || location.pathname === '/horarios-onibus';
  const EssencialIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 8v-2a2 2 0 0 1 2 -2h2" />
      <path d="M4 16v2a2 2 0 0 0 2 2h2" />
      <path d="M16 4h2a2 2 0 0 1 2 2v2" />
      <path d="M16 20h2a2 2 0 0 0 2 -2v-2" />
      <path d="M8 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
      <path d="M16 16l-2.5 -2.5" />
    </svg>
  );

  const newsMenuItems = [{
    to: '/news',
    label: 'Notícias',
    icon: Newspaper
  }, {
    to: '/essencial',
    label: 'Essencial',
    icon: EssencialIcon
  }];
  const postMenuItems = [{
    to: '/posts',
    label: 'Postagem',
    icon: FileText
  }, {
    to: '/sell-items',
    label: 'Divulgação',
    icon: Tag
  }];
  const FavoritesIcon = ({ className }: { className?: string }) => (
    <svg height="24" width="24" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" className={className}>
      <path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM104,184H64a8,8,0,0,1,0-16h40a8,8,0,0,1,0,16ZM56,128a8,8,0,0,1,8-8H96a8,8,0,0,1,0,16H64A8,8,0,0,1,56,128Zm105.79,57.58a4,4,0,0,1-3.58,0C156.65,184.8,120,166.17,120,140a22,22,0,0,1,40-12.64A22,22,0,0,1,200,140C200,166.17,163.35,184.8,161.79,185.58ZM192,88H64a8,8,0,0,1,0-16H192a8,8,0,0,1,0,16Z"/>
    </svg>
  );

  const CommerceIcon = ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M2.97659 10.5146V15.009C2.97659 17.8339 2.97659 19.2463 3.85624 20.1239C4.73588 21.0015 6.15165 21.0015 8.98318 21.0015H12.9876" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M6.98148 17.0066H10.9859" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M18.4941 13.5107C20.4292 13.5107 21.998 15.0464 21.998 16.9408C21.998 19.0836 19.8799 20.1371 18.8695 21.7433C18.6542 22.0857 18.3496 22.0857 18.1187 21.7433C17.0768 20.1981 14.9903 19.0389 14.9903 16.9408C14.9903 15.0464 16.559 13.5107 18.4941 13.5107Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M18.4942 17.0066H18.5032" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M17.7957 2.00254L6.14986 2.03002C4.41169 1.94542 3.96603 3.2116 3.96603 3.83056C3.96603 4.38414 3.89058 5.19117 2.82527 6.70798C1.75996 8.22478 1.84001 8.67537 2.44074 9.72544C2.93931 10.5969 4.20744 10.9374 4.86865 10.9946C6.96886 11.0398 7.99068 9.32381 7.99068 8.1178C9.03254 11.1481 11.9956 11.1481 13.3158 10.8016C14.6386 10.4545 15.7717 9.2118 16.0391 8.1178C16.195 9.47735 16.6682 10.2707 18.0663 10.8158C19.5145 11.3805 20.7599 10.5174 21.3848 9.9642C22.0097 9.41096 22.4107 8.18278 21.2968 6.83288C20.5286 5.90195 20.2084 5.02494 20.1033 4.11599C20.0423 3.58931 19.9888 3.02336 19.5972 2.66323C19.0248 2.13691 18.2036 1.97722 17.7957 2.00254Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const commerceMenuItems = [{
    to: '/favorites',
    label: 'Favoritos',
    icon: FavoritesIcon
  }, {
    to: '/businesses',
    label: 'Comércios',
    icon: CommerceIcon
  }];
  const CarIcon = ({ className }: { className?: string }) => (
    <svg height="24" width="24" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" className={className}>
      <path d="M184,176h40v24a8,8,0,0,1-8,8H192a8,8,0,0,1-8-8ZM32,200a8,8,0,0,0,8,8H64a8,8,0,0,0,8-8V176H32ZM194.3,60a8,8,0,0,0-6.94-4H68.64a8,8,0,0,0-6.94,4L32,112H224Z" opacity="0.2"/>
      <path d="M240,104H228.64L201.25,56.06A16,16,0,0,0,187.36,48H165.42l-12-29.94A15.93,15.93,0,0,0,138.58,8H117.42a15.93,15.93,0,0,0-14.86,10.06L90.58,48H68.64a16,16,0,0,0-13.89,8.06L27.36,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM117.42,24h21.16l9.6,24H107.82ZM68.64,64H187.36l22.85,40H45.79ZM64,200H40V184H64Zm128,0V184h24v16Zm24-32H40V120H216ZM56,144a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,144Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,144Z"/>
    </svg>
  );

  const BusIcon = ({ className }: { className?: string }) => (
    <svg stroke="currentColor" fill="currentColor" height="24" width="24" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={className}>
      <path d="M16.5,4V8.25L19.36,9.94L18.61,11.16L15,9V4H16.5M16,13C17.36,13 18.54,12.5 19.5,11.53C20.5,10.56 21,9.39 21,8C21,6.64 20.5,5.46 19.5,4.5C18.54,3.5 17.36,3 16,3C14.61,3 13.44,3.5 12.47,4.5C11.5,5.46 11,6.64 11,8C11,9.39 11.5,10.56 12.47,11.53C13.44,12.5 14.61,13 16,13M13.5,19C13.94,19 14.3,18.84 14.58,18.54C14.86,18.24 15,17.89 15,17.5C15,17.08 14.86,16.73 14.58,16.43C14.3,16.13 13.94,16 13.5,16C13.06,16 12.7,16.13 12.42,16.43C12.14,16.73 12,17.08 12,17.5C12,17.89 12.14,18.24 12.42,18.54C12.7,18.84 13.06,19 13.5,19M3,13H11.11C9.7,11.64 9,10 9,8H3V13M4.5,19C4.94,19 5.3,18.84 5.58,18.54C5.86,18.24 6,17.89 6,17.5C6,17.08 5.86,16.73 5.58,16.43C5.3,16.13 4.94,16 4.5,16C4.06,16 3.7,16.13 3.42,16.43C3.14,16.73 3,17.08 3,17.5C3,17.89 3.14,18.24 3.42,18.54C3.7,18.84 4.06,19 4.5,19M16,1C17.92,1 19.58,1.67 20.95,3.05C22.33,4.42 23,6.08 23,8C23,9.77 22.44,11.29 21.28,12.59C20.13,13.88 18.7,14.66 17,14.91V18C17,18.84 16.67,19.58 16,20.2V22C16,22.27 15.89,22.5 15.7,22.71C15.5,22.91 15.28,23 15,23H14C13.73,23 13.5,22.91 13.29,22.71C13.09,22.5 13,22.27 13,22V21H5V22C5,22.27 4.91,22.5 4.71,22.71C4.5,22.91 4.27,23 4,23H3C2.72,23 2.5,22.91 2.3,22.71C2.11,22.5 2,22.27 2,22V20.2C1.33,19.58 1,18.84 1,18V8C1,6.42 1.67,5.35 3.05,4.8C4.42,4.26 6.41,4 9,4C9.13,4 9.33,4 9.61,4C9.89,4 10.09,4.03 10.22,4.03C11.63,2 13.55,1 16,1Z" />
    </svg>
  );

  const ServicesIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M14.916 11.707a3 3 0 1 0 -2.916 2.293" />
      <path d="M11.991 21.485a1.994 1.994 0 0 1 -1.404 -.585l-4.244 -4.243a8 8 0 1 1 13.651 -5.351" />
      <path d="M18 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
      <path d="M20.2 20.2l1.8 1.8" />
    </svg>
  );

  const servicesMenuItems = [{
    to: '/drivers/all',
    label: 'Motoristas',
    icon: CarIcon
  }, {
    to: '/horarios-onibus',
    label: 'Ônibus',
    icon: BusIcon
  }];
  return <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-50" aria-label="Navegação principal">
      <div className="flex justify-around items-center h-16 px-2 max-w-lg mx-auto">
        {/* Menu Postagem com Popover */}
        <Popover open={isPostMenuOpen} onOpenChange={setIsPostMenuOpen}>
          <PopoverTrigger asChild>
            <button className={`flex flex-col items-center justify-center relative ${isPostActive ? 'text-divulga' : 'text-muted-foreground'}`} aria-label="Menu de publicações" aria-expanded={isPostMenuOpen}>
              <div className="relative">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <path d="M9 18h3" />
                  <path d="M19 22v-6" />
                  <path d="M22 19l-3 -3l-3 3" />
                  <path d="M13.5 21h-6.5a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v7" />
                </svg>
                <ChevronUp className={`w-3 h-3 absolute -top-1 -right-2 transition-transform duration-200 ${isPostMenuOpen ? 'rotate-180' : ''}`} />
              </div>
              <span className="text-xs mt-1">Publicar </span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2 bg-background border-border shadow-lg" side="top" sideOffset={12} align="center">
            <div className="flex flex-col gap-1">
              {postMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return <Link key={item.to} to={item.to} onClick={() => setIsPostMenuOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive ? 'bg-divulga/10 text-divulga' : 'hover:bg-muted text-foreground'}`}>
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>;
            })}
            </div>
          </PopoverContent>
        </Popover>
        
        {/* Menu Notícias com Popover */}
        <Popover open={isNewsMenuOpen} onOpenChange={setIsNewsMenuOpen}>
          <PopoverTrigger asChild>
            <button className={`flex flex-col items-center justify-center relative ${isNewsActive ? 'text-divulga' : 'text-muted-foreground'}`} aria-label="Menu essencial e notícias" aria-expanded={isNewsMenuOpen}>
              <div className="relative">
                <EssencialIcon className="w-6 h-6" />
                <ChevronUp className={`w-3 h-3 absolute -top-1 -right-2 transition-transform duration-200 ${isNewsMenuOpen ? 'rotate-180' : ''}`} />
              </div>
              <span className="text-xs mt-1">Essencial</span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2 bg-background border-border shadow-lg" side="top" sideOffset={12} align="center">
            <div className="flex flex-col gap-1">
              {newsMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return <Link key={item.to} to={item.to} onClick={() => setIsNewsMenuOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive ? 'bg-divulga/10 text-divulga' : 'hover:bg-muted text-foreground'}`}>
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>;
            })}
            </div>
          </PopoverContent>
        </Popover>

        {/* Botão Início simples - no meio */}
        <Link to="/" className={`flex flex-col items-center justify-center ${location.pathname === '/' ? 'text-divulga' : 'text-muted-foreground'}`} aria-label="Página inicial">
          <svg stroke="currentColor" width="24" height="24" viewBox="0 0 24 24" strokeWidth="2.5" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
            <path d="M10 18V15C10 13.8954 10.8954 13 12 13V13C13.1046 13 14 13.8954 14 15V18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 8L11.7317 3.13416C11.9006 3.04971 12.0994 3.0497 12.2683 3.13416L22 8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M20 11V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V11" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-xs mt-1">Início</span>
        </Link>

        {/* Menu Serviços (Motoristas e Contatos) com Popover */}
        <Popover open={isServicesMenuOpen} onOpenChange={setIsServicesMenuOpen}>
          <PopoverTrigger asChild>
            <button className={`flex flex-col items-center justify-center relative ${isServicesActive ? 'text-divulga' : 'text-muted-foreground'}`} aria-label="Menu de serviços" aria-expanded={isServicesMenuOpen}>
              <div className="relative">
                <ServicesIcon className="w-6 h-6" />
                <ChevronUp className={`w-3 h-3 absolute -top-1 -right-2 transition-transform duration-200 ${isServicesMenuOpen ? 'rotate-180' : ''}`} />
              </div>
              <span className="text-xs mt-1">Serviços</span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2 bg-background border-border shadow-lg" side="top" sideOffset={12} align="center">
            <div className="flex flex-col gap-1">
              {servicesMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return <Link key={item.to} to={item.to} onClick={() => setIsServicesMenuOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive ? 'bg-divulga/10 text-divulga' : 'hover:bg-muted text-foreground'}`}>
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>;
            })}
            </div>
          </PopoverContent>
        </Popover>

        {/* Menu Comércios com Popover */}
        <Popover open={isCommerceMenuOpen} onOpenChange={setIsCommerceMenuOpen}>
          <PopoverTrigger asChild>
            <button className={`flex flex-col items-center justify-center relative ${isCommerceActive ? 'text-divulga' : 'text-muted-foreground'}`} aria-label="Menu de comércios" aria-expanded={isCommerceMenuOpen}>
              <div className="relative">
                <CommerceIcon className="w-6 h-6" />
                <ChevronUp className={`w-3 h-3 absolute -top-1 -right-2 transition-transform duration-200 ${isCommerceMenuOpen ? 'rotate-180' : ''}`} />
              </div>
              <span className="text-xs mt-1">Comércios</span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-2 bg-background border-border shadow-lg" side="top" sideOffset={12} align="center">
            <div className="flex flex-col gap-1">
              {commerceMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return <Link key={item.to} to={item.to} onClick={() => setIsCommerceMenuOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive ? 'bg-divulga/10 text-divulga' : 'hover:bg-muted text-foreground'}`}>
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>;
            })}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </nav>;
};
export default BottomNavigation;