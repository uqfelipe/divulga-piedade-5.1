
import React, { useState, useEffect } from 'react';
import { 
  Store, 
  Phone, 
  Car, 
  Utensils, 
  Briefcase, 
  Heart,
  Scissors, 
  HardHat, 
  BookOpen, 
  Leaf, 
  Truck,
  ShoppingBag, 
  HomeIcon,
  Music,
  Camera,
  Stethoscope,
  Gavel,
  Wrench,
  PenTool,
  Award,
  Search
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BottomNavigation from '@/components/BottomNavigation';
import { useSEO } from '@/hooks/useSEO';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

interface ServiceCategoryProps {
  icon: React.ReactNode;
  label: string;
  count?: number;
  onClick?: () => void;
  index: number;
}

const ServiceCategory: React.FC<ServiceCategoryProps> = ({ icon, label, count, onClick, index }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
      className="flex flex-col items-center p-3 cursor-pointer transition-all hover:scale-105"
      onClick={onClick}
    >
      <div className="w-18 h-18 rounded-2xl bg-gradient-to-br from-vtrini-light to-vtrini-cyan/20 flex items-center justify-center mb-3 text-vtrini shadow-md relative p-5">
        {icon}
        {count && (
          <Badge 
            className="absolute -top-2 -right-2 bg-vtrini-cyan text-white font-bold shadow-sm border border-white/20 text-xs"
          >
            {count}
          </Badge>
        )}
      </div>
      <span className="text-xs font-medium text-center mt-1">{label}</span>
    </motion.div>
  );
};

const AllServices: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState<string>('');

  useSEO({
    title: 'Todos os Serviços',
    description: 'Encontre todos os serviços disponíveis em Caratinga, Minas Gerais. Comércio local, alimentação, saúde, beleza, construção, educação e muito mais.',
    keywords: 'serviços caratinga, comércio local, alimentação, saúde, beleza, construção, educação, caratinga minas gerais',
    url: '/all-services',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [filteredCategories, setFilteredCategories] = useState<any[]>([]);

  // Service categories data
  const serviceCategories = [
    { icon: <Store className="w-8 h-8" />, label: "Comércio Local", count: 42 },
    { icon: <Phone className="w-8 h-8" />, label: "Telecomunicações", count: 15 },
    { icon: <Car className="w-8 h-8" />, label: "Transportes", count: 28 },
    { icon: <Utensils className="w-8 h-8" />, label: "Alimentação", count: 36 },
    { icon: <Briefcase className="w-8 h-8" />, label: "Serviços Empresariais", count: 19 },
    { icon: <Heart className="w-8 h-8" />, label: "Saúde e Bem-estar", count: 31 },
    { icon: <Scissors className="w-8 h-8" />, label: "Beleza", count: 27 },
    { icon: <HardHat className="w-8 h-8" />, label: "Construção", count: 24 },
    { icon: <BookOpen className="w-8 h-8" />, label: "Educação", count: 18 },
    { icon: <Leaf className="w-8 h-8" />, label: "Agricultura", count: 14 },
    { icon: <Truck className="w-8 h-8" />, label: "Entregas", count: 22 },
    { icon: <ShoppingBag className="w-8 h-8" />, label: "Compras", count: 45 }
  ];

  // Additional categories
  const additionalCategories = [
    { icon: <HomeIcon className="w-8 h-8" />, label: "Imóveis", count: 20 },
    { icon: <Music className="w-8 h-8" />, label: "Entretenimento", count: 29 },
    { icon: <Camera className="w-8 h-8" />, label: "Fotografia", count: 16 },
    { icon: <Stethoscope className="w-8 h-8" />, label: "Saúde Animal", count: 12 },
    { icon: <Gavel className="w-8 h-8" />, label: "Advocacia", count: 9 },
    { icon: <Wrench className="w-8 h-8" />, label: "Manutenção", count: 33 },
    { icon: <PenTool className="w-8 h-8" />, label: "Design", count: 17 },
    { icon: <Award className="w-8 h-8" />, label: "Eventos", count: 21 }
  ];

  // Combine categories
  const allCategories = [...serviceCategories, ...additionalCategories];

  useEffect(() => {
    // Initialize with all categories and set loading state
    setFilteredCategories(allCategories);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Filter categories based on search term
    if (searchTerm) {
      const filtered = allCategories.filter(category => 
        category.label.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCategories(filtered);
    } else {
      setFilteredCategories(allCategories);
    }
  }, [searchTerm]);

  const handleCategoryClick = (category: string) => {
    // For future implementation: navigate to category specific page
    // navigate(`/category/${category}`);
    // navigate(`/category/${category}`);
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-white to-vtrini-light/20 dark:from-slate-950 dark:to-slate-900">
      <Header title="Todos os Serviços" showBackButton />
      
      <main className="flex-1 px-4 pb-20 pt-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <SearchBar 
            placeholder="Buscar serviços..." 
            onSearch={handleSearch} 
            className="mb-6"
          />
          
          <div className="relative">
            {isLoading ? (
              <div className="grid grid-cols-3 gap-4">
                {[...Array(6)].map((_, index) => (
                  <div key={index} className="flex flex-col items-center p-3">
                    <div className="w-18 h-18 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse mb-3 p-5"></div>
                    <div className="h-3 w-16 bg-gray-200 dark:bg-gray-800 animate-pulse mt-1 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-4">
                  {filteredCategories.map((category, index) => (
                    <ServiceCategory 
                      key={index}
                      icon={category.icon}
                      label={category.label}
                      count={category.count}
                      onClick={() => handleCategoryClick(category.label)}
                      index={index}
                    />
                  ))}
                </div>

                {filteredCategories.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="text-center mt-16 py-10 px-6 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm shadow-sm"
                  >
                    <div className="text-vtrini mb-2">
                      <Search className="w-10 h-10 mx-auto opacity-70" />
                    </div>
                    <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Nenhum serviço encontrado</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Tente uma busca diferente</p>
                  </motion.div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </main>
      
      <BottomNavigation />
    </div>
  );
};

export default AllServices;
