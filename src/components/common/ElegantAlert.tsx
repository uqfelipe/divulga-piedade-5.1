import { motion, AnimatePresence } from "framer-motion";
import { X, Check, AlertTriangle, XCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

type AlertType = "success" | "error" | "warning" | "info" | "confirm";

interface ElegantAlertProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  type?: AlertType;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  showCancel?: boolean;
  showDontShowAgain?: boolean;
  onDontShowAgainChange?: (checked: boolean) => void;
}

const iconConfig = {
  success: {
    icon: Check,
    bgColor: "bg-emerald-500/10",
    iconColor: "text-emerald-500",
    ringColor: "ring-emerald-500/20",
  },
  error: {
    icon: XCircle,
    bgColor: "bg-red-500/10",
    iconColor: "text-red-500",
    ringColor: "ring-red-500/20",
  },
  warning: {
    icon: AlertTriangle,
    bgColor: "bg-amber-500/10",
    iconColor: "text-amber-500",
    ringColor: "ring-amber-500/20",
  },
  info: {
    icon: Info,
    bgColor: "bg-blue-500/10",
    iconColor: "text-blue-500",
    ringColor: "ring-blue-500/20",
  },
  confirm: {
    icon: AlertTriangle,
    bgColor: "bg-amber-500/10",
    iconColor: "text-amber-500",
    ringColor: "ring-amber-500/20",
  },
};

const ElegantAlert = ({
  isOpen,
  onClose,
  onConfirm,
  type = "info",
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  isLoading = false,
  showCancel = true,
  showDontShowAgain = false,
  onDontShowAgainChange,
}: ElegantAlertProps) => {
  const config = iconConfig[type];
  const IconComponent = config.icon;

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    } else {
      onClose();
    }
  };

  const getButtonStyle = () => {
    switch (type) {
      case "error":
        return "bg-red-500 hover:bg-red-600 text-white";
      case "warning":
      case "confirm":
        return "bg-amber-500 hover:bg-amber-600 text-white";
      case "success":
        return "bg-emerald-500 hover:bg-emerald-600 text-white";
      default:
        return "bg-primary hover:bg-primary/90 text-primary-foreground";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={!isLoading ? onClose : undefined}
          />

          {/* Alert Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ 
              type: "spring", 
              damping: 20, 
              stiffness: 300,
            }}
            className="fixed left-4 right-4 top-6 z-50 mx-auto max-w-sm sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
          >
            <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-background shadow-2xl">
              {/* Close button */}
              <button
                onClick={onClose}
                disabled={isLoading}
                className="absolute right-3 top-3 p-1.5 rounded-full hover:bg-muted transition-colors disabled:opacity-50"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>

              {/* Content */}
              <div className="p-6 pt-8 text-center">
                {/* Animated Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    type: "spring", 
                    damping: 12, 
                    stiffness: 200,
                    delay: 0.1 
                  }}
                  className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${config.bgColor} ring-4 ${config.ringColor}`}
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 400 }}
                  >
                    <IconComponent className={`h-8 w-8 ${config.iconColor}`} strokeWidth={2.5} />
                  </motion.div>
                </motion.div>

                {/* Title */}
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="text-xl font-semibold text-foreground mb-2"
                >
                  {title}
                </motion.h3>

                {/* Message */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-sm text-muted-foreground leading-relaxed px-2"
                >
                {message}
                </motion.p>

                {showDontShowAgain && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22 }}
                    className="flex items-center justify-center gap-2 mt-4"
                  >
                    <Checkbox
                      id="dont-show-again"
                      onCheckedChange={(checked) => onDontShowAgainChange?.(checked === true)}
                    />
                    <label
                      htmlFor="dont-show-again"
                      className="text-sm text-muted-foreground cursor-pointer select-none"
                    >
                      Não mostrar novamente
                    </label>
                  </motion.div>
                )}
              </div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="flex gap-3 p-4 pt-2"
              >
                {showCancel && (
                  <Button
                    variant="outline"
                    onClick={onClose}
                    disabled={isLoading}
                    className="flex-1 rounded-xl h-11 font-medium"
                  >
                    {cancelText}
                  </Button>
                )}
                <Button
                  onClick={handleConfirm}
                  disabled={isLoading}
                  className={`flex-1 rounded-xl h-11 font-medium transition-all duration-200 ${getButtonStyle()} ${!showCancel ? 'w-full' : ''}`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </motion.div>
                      Processando...
                    </span>
                  ) : (
                    confirmText
                  )}
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ElegantAlert;
