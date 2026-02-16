
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type FieldType = "text" | "email" | "textarea";

interface ProfileFieldProps {
  id: string;
  label: string;
  value: string;
  type?: FieldType;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  minLength?: number;
  rows?: number;
  onChange: (value: string) => void;
  onBlur?: () => void;
  validate?: (value: string) => string | null;
  masked?: boolean;
  maskedValue?: string;
}

const ProfileField: React.FC<ProfileFieldProps> = ({
  id,
  label,
  value,
  type = "text",
  placeholder,
  required = false,
  disabled = false,
  readOnly = false,
  maxLength,
  minLength,
  rows = 4,
  onChange,
  onBlur,
  validate,
  masked = false,
  maskedValue,
}) => {
  const [error, setError] = useState<string | null>(null);
  
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const newValue = e.target.value;
    onChange(newValue);
    
    // Clear error when user types
    if (error) {
      setError(null);
    }
  };
  
  const handleBlur = () => {
    // Validate on blur if validate function is provided
    if (validate) {
      const validationError = validate(value);
      setError(validationError);
    }
    
    if (onBlur) {
      onBlur();
    }
  };

  // Se o campo estiver mascarado, usamos o maskedValue
  const displayValue = masked && maskedValue ? maskedValue : value;
  
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="flex items-center">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      
      {type === "textarea" ? (
        <Textarea 
          id={id}
          value={displayValue}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
            }
          }}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          minLength={minLength}
          rows={rows}
          required={required}
          autoComplete="off"
          tabIndex={0}
          className={`resize-none pointer-events-auto cursor-text ${error ? "border-red-500" : ""} ${readOnly ? "bg-gray-100 cursor-not-allowed" : ""}`}
        />
      ) : (
        <Input 
          id={id}
          type={type}
          value={displayValue}
          onChange={handleChange}
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          minLength={minLength}
          required={required}
          autoComplete={type === 'email' ? 'email' : type === 'text' ? 'on' : 'off'}
          tabIndex={0}
          className={`pointer-events-auto cursor-text ${error ? "border-red-500" : ""} ${readOnly ? "bg-gray-100 cursor-not-allowed" : ""}`}
        />
      )}
      
      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
};

export default ProfileField;
