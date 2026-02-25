import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { useCity, AVAILABLE_CITIES, type AvailableCity } from '@/contexts/CityContext';

const SelectCity: React.FC = () => {
  const { setSelectedCity } = useCity();
  const navigate = useNavigate();

  const handleSelect = (city: AvailableCity) => {
    setSelectedCity(city);
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <MapPin className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Selecione sua cidade</h1>
        <p className="text-muted-foreground mt-2 text-sm">Escolha a cidade para ver o conteúdo local</p>
      </motion.div>

      <div className="w-full max-w-sm space-y-3">
        {AVAILABLE_CITIES.map((city, i) => (
          <motion.button
            key={city}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.1 }}
            onClick={() => handleSelect(city)}
            className="w-full flex items-center gap-4 p-4 rounded-2xl border border-border bg-card hover:bg-accent hover:border-primary/40 transition-all duration-200 shadow-sm hover:shadow-md group"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <span className="text-base font-semibold text-foreground">{city}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default SelectCity;
