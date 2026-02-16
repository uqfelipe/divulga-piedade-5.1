import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface BusinessResponseFormProps {
  reviewId: string;
  onSubmit: (response: string) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  initialValue?: string;
}

const BusinessResponseForm: React.FC<BusinessResponseFormProps> = ({
  reviewId,
  onSubmit,
  onCancel,
  isSubmitting,
  initialValue = ''
}) => {
  const [response, setResponse] = useState<string>(initialValue);
  const [charCount, setCharCount] = useState<number>(initialValue.trim().length);

  const handleResponseChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setResponse(value);
    setCharCount(value.trim().length);
  };

  const handleSubmit = () => {
    onSubmit(response);
  };

  const isValid = charCount >= 10 && charCount <= 500;

  return (
    <div className="bg-muted/30 p-3 sm:p-4 rounded-lg space-y-3 border border-border/50">
      <Alert className="bg-amber-500/10 border-amber-500/20">
        <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        <AlertDescription className="text-xs sm:text-sm text-amber-800 dark:text-amber-300">
          <strong>Atenção:</strong> A resposta será definitiva e não poderá ser editada ou excluída após o envio.
        </AlertDescription>
      </Alert>
      
      <div>
        <label className="block mb-2 text-sm font-medium">Resposta do estabelecimento</label>
        <Textarea
          value={response}
          onChange={handleResponseChange}
          placeholder="Escreva sua resposta ao cliente... (mínimo 10, máximo 500 caracteres)"
          className="resize-none min-h-[100px]"
          rows={4}
          disabled={isSubmitting}
        />
        <div className="flex justify-between items-center mt-2">
          <span className={`text-xs ${charCount < 10 ? 'text-destructive' : charCount > 500 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {charCount}/500 caracteres {charCount < 10 && '(mínimo 10)'}
          </span>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
        <Button 
          variant="outline" 
          onClick={onCancel}
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit}
          disabled={isSubmitting || !isValid}
          className="w-full sm:w-auto"
        >
          {isSubmitting ? 'Enviando...' : 'Enviar Resposta'}
        </Button>
      </div>
    </div>
  );
};

export default BusinessResponseForm;
