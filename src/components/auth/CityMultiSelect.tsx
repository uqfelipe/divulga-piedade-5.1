import { useState, useRef, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { MapPin, ChevronDown, Check } from "lucide-react";

const AVAILABLE_CITIES = ["Piedade de Caratinga", "Caratinga", "Pederneira"] as const;

interface CityMultiSelectProps {
  value: string[];
  onChange: (cities: string[]) => void;
  disabled?: boolean;
  error?: boolean;
  label?: string;
  maxSelection?: number;
}

const CityMultiSelect = ({ value, onChange, disabled, error, label, maxSelection }: CityMultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const toggleCity = (city: string) => {
    if (value.includes(city)) {
      onChange(value.filter((c) => c !== city));
    } else if (maxSelection === 1) {
      onChange([city]);
    } else {
      onChange([...value, city]);
    }
  };

  const buttonLabel = value.length === 0
    ? "Selecione sua(s) cidade(s)"
    : value.length <= 2
      ? value.join(", ")
      : `${value.length} cidades selecionadas`;

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-sm font-medium">
        <MapPin className="h-4 w-4 text-primary" />
        {label || "Cidade"} <span className="text-destructive">*</span>
      </Label>
      <div ref={ref} className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen(!open)}
          className={`flex items-center justify-between w-full h-12 rounded-xl border px-3 text-sm transition-colors bg-background hover:bg-accent/50 disabled:cursor-not-allowed disabled:opacity-50 ${error ? 'border-destructive' : 'border-input'} ${open ? 'ring-2 ring-ring' : ''}`}
        >
          <span className={value.length === 0 ? "text-muted-foreground" : "text-foreground truncate"}>
            {buttonLabel}
          </span>
          <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="absolute z-50 mt-1 w-full rounded-xl border border-border bg-popover shadow-md py-1 animate-in fade-in-0 zoom-in-95">
            {AVAILABLE_CITIES.map((city) => {
              const selected = value.includes(city);
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => toggleCity(city)}
                  className="flex items-center gap-3 w-full px-3 py-2.5 text-sm hover:bg-accent transition-colors text-left"
                >
                  <div className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${selected ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground/40'}`}>
                    {selected && <Check className="h-3 w-3" />}
                  </div>
                  <span className="text-foreground">{city}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-destructive">Selecione pelo menos uma cidade.</p>
      )}
    </div>
  );
};

export default CityMultiSelect;
