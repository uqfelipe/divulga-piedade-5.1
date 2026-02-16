import { useState, useCallback } from "react";

type AlertType = "success" | "error" | "warning" | "info" | "confirm";

interface AlertOptions {
  type?: AlertType;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
  onConfirm?: () => void | Promise<void>;
  onClose?: () => void;
}

interface AlertState extends AlertOptions {
  isOpen: boolean;
  isLoading: boolean;
}

export const useElegantAlert = () => {
  const [alertState, setAlertState] = useState<AlertState>({
    isOpen: false,
    isLoading: false,
    type: "info",
    title: "",
    message: "",
  });

  const showAlert = useCallback((options: AlertOptions) => {
    setAlertState({
      isOpen: true,
      isLoading: false,
      type: options.type || "info",
      title: options.title,
      message: options.message,
      confirmText: options.confirmText,
      cancelText: options.cancelText,
      showCancel: options.showCancel ?? true,
      onConfirm: options.onConfirm,
      onClose: options.onClose,
    });
  }, []);

  const closeAlert = useCallback(() => {
    alertState.onClose?.();
    setAlertState(prev => ({ ...prev, isOpen: false, isLoading: false }));
  }, [alertState.onClose]);

  const handleConfirm = useCallback(async () => {
    if (alertState.onConfirm) {
      setAlertState(prev => ({ ...prev, isLoading: true }));
      try {
        await alertState.onConfirm();
        setAlertState(prev => ({ ...prev, isOpen: false, isLoading: false }));
      } catch (error) {
        setAlertState(prev => ({ ...prev, isLoading: false }));
      }
    } else {
      closeAlert();
    }
  }, [alertState.onConfirm, closeAlert]);

  // Shorthand methods
  const success = useCallback((title: string, message: string, options?: Partial<AlertOptions>) => {
    showAlert({ type: "success", title, message, showCancel: false, confirmText: "OK", ...options });
  }, [showAlert]);

  const error = useCallback((title: string, message: string, options?: Partial<AlertOptions>) => {
    showAlert({ type: "error", title, message, showCancel: false, confirmText: "OK", ...options });
  }, [showAlert]);

  const warning = useCallback((title: string, message: string, options?: Partial<AlertOptions>) => {
    showAlert({ type: "warning", title, message, showCancel: false, confirmText: "OK", ...options });
  }, [showAlert]);

  const info = useCallback((title: string, message: string, options?: Partial<AlertOptions>) => {
    showAlert({ type: "info", title, message, showCancel: false, confirmText: "OK", ...options });
  }, [showAlert]);

  const confirm = useCallback((title: string, message: string, onConfirm: () => void | Promise<void>, options?: Partial<AlertOptions>) => {
    showAlert({ type: "confirm", title, message, onConfirm, showCancel: true, confirmText: "Confirmar", cancelText: "Cancelar", ...options });
  }, [showAlert]);

  return {
    alertState,
    showAlert,
    closeAlert,
    handleConfirm,
    // Shorthand methods
    success,
    error,
    warning,
    info,
    confirm,
  };
};
