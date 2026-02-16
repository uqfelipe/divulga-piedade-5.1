import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type SortOption = 'recent' | 'useful' | 'highest' | 'lowest';

interface RatingsSortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

export function RatingsSortDropdown({ value, onChange }: RatingsSortDropdownProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full sm:w-[180px]">
        <SelectValue placeholder="Ordenar por" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="recent">Mais recentes</SelectItem>
        <SelectItem value="useful">Mais úteis</SelectItem>
        <SelectItem value="highest">Maior nota</SelectItem>
        <SelectItem value="lowest">Menor nota</SelectItem>
      </SelectContent>
    </Select>
  );
}
