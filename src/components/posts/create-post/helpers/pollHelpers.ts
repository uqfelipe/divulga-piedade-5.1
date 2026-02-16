
import { toast } from "@/hooks/use-toast";

// Helper functions for poll option management
export const handleAddOption = (
  pollOptions: string[], 
  setPollOptions: React.Dispatch<React.SetStateAction<string[]>>
) => {
  if (pollOptions.length < 5) {
    setPollOptions([...pollOptions, '']);
  } else {
    toast({
      title: "Limite de opções",
      description: "Você pode adicionar no máximo 5 opções.",
      variant: "destructive"
    });
  }
};

export const handleRemoveOption = (
  index: number, 
  pollOptions: string[], 
  setPollOptions: React.Dispatch<React.SetStateAction<string[]>>
) => {
  if (pollOptions.length > 2) {
    const newOptions = [...pollOptions];
    newOptions.splice(index, 1);
    setPollOptions(newOptions);
  } else {
    toast({
      title: "Mínimo de opções",
      description: "Uma enquete precisa de pelo menos 2 opções.",
      variant: "destructive"
    });
  }
};

export const handleOptionChange = (
  index: number, 
  value: string, 
  pollOptions: string[], 
  setPollOptions: React.Dispatch<React.SetStateAction<string[]>>
) => {
  const newOptions = [...pollOptions];
  newOptions[index] = value;
  setPollOptions(newOptions);
};
