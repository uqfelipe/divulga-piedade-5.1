
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export const usePasswordActions = () => {
  const { toast } = useToast();
  
  // Password change dialog state
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);

  const handlePasswordChange = () => {
    setPasswordDialogOpen(true);
  };

  return {
    passwordDialogOpen,
    setPasswordDialogOpen,
    handlePasswordChange
  };
};
