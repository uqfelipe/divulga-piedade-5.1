import ElegantAlert from "@/components/common/ElegantAlert";

interface DeleteAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  loading: boolean;
}

export const DeleteAccountDialog = ({
  open,
  onOpenChange,
  onConfirm,
  loading,
}: DeleteAccountDialogProps) => {
  return (
    <ElegantAlert
      isOpen={open}
      onClose={() => onOpenChange(false)}
      onConfirm={onConfirm}
      type="error"
      title="Excluir conta permanentemente?"
      message="Esta ação não pode ser desfeita! Ao confirmar, sua conta será excluída permanentemente e você será desconectado imediatamente. Seus dados incluindo posts, comentários e perfil serão removidos. Você não poderá mais fazer login com este email, a menos que crie uma nova conta."
      confirmText="Sim, excluir minha conta"
      cancelText="Cancelar"
      isLoading={loading}
    />
  );
};
