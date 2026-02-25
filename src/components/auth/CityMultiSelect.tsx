import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { MapPin } from "lucide-react";

const AVAILABLE_CITIES = ["Piedade de Caratinga", "Caratinga", "Pederneira"] as const;

interface CityMultiSelectProps {
  value: string[];
  onChange: (cities: string[]) => void;
  disabled?: boolean;
  error?: boolean;
}

const CityMultiSelect = ({ value, onChange, disabled, error }: CityMultiSelectProps) => {
  const toggleCity = (city: string) => {
    if (value.includes(city)) {
      onChange(value.filter((c) => c !== city));
    } else {
      onChange([...value, city]);
    }
  };

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-sm font-medium">
        <MapPin className="h-4 w-4 text-primary" />
        Cidade <span className="text-destructive">*</span>
      </Label>
      <div className={`space-y-2 rounded-xl border p-3 ${error ? 'border-destructive' : 'border-input'}`}>
        {AVAILABLE_CITIES.map((city) => (
          <label
            key={city}
            className="flex items-center gap-3 cursor-pointer py-1 px-1 rounded-lg hover:bg-accent/50 transition-colors"
          >
            <Checkbox
              checked={value.includes(city)}
              onCheckedChange={() => toggleCity(city)}
              disabled={disabled}
            />
            <span className="text-sm text-foreground">{city}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="text-xs text-destructive">Selecione pelo menos uma cidade.</p>
      )}
    </div>
  );
};

export default CityMultiSelect;
