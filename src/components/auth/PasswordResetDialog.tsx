
import React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import PasswordResetForm from "./PasswordResetForm";

interface PasswordResetDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PasswordResetDialog = ({ isOpen, onOpenChange }: PasswordResetDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="link" className="text-blue-600 hover:underline">
          Esqueceu sua senha?
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Redefinir senha</DialogTitle>
          <DialogDescription>
            Digite seu email para receber um link com botão de redefinição
          </DialogDescription>
        </DialogHeader>
        <PasswordResetForm />
      </DialogContent>
    </Dialog>
  );
};
