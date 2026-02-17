import { z } from 'zod';

// Lista de DDDs válidos no Brasil
const VALID_DDDS = [
  11, 12, 13, 14, 15, 16, 17, 18, 19, // SP
  21, 22, 24, // RJ
  27, 28, // ES
  31, 32, 33, 34, 35, 37, 38, // MG
  41, 42, 43, 44, 45, 46, // PR
  47, 48, 49, // SC
  51, 53, 54, 55, // RS
  61, // DF
  62, 64, // GO
  63, // TO
  65, 66, // MT
  67, // MS
  68, // AC
  69, // RO
  71, 73, 74, 75, 77, // BA
  79, // SE
  81, 87, // PE
  82, // AL
  83, // PB
  84, // RN
  85, 88, // CE
  86, 89, // PI
  91, 93, 94, // PA
  92, 97, // AM
  95, // RR
  96, // AP
  98, 99, // MA
];

/**
 * Formata número de telefone brasileiro com máscara
 * @param value - Número sem formatação
 * @returns Número formatado: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
 */
export const formatPhoneNumber = (value: string): string => {
  // Remove tudo que não é número
  const numbers = value.replace(/\D/g, '');
  
  // Limita a 11 dígitos
  const limited = numbers.slice(0, 11);
  
  // Aplica máscara baseado no tamanho
  if (limited.length <= 2) {
    return limited;
  } else if (limited.length <= 6) {
    return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
  } else if (limited.length <= 10) {
    // Celular antigo (8 dígitos) ou fixo
    return `(${limited.slice(0, 2)}) ${limited.slice(2, 6)}-${limited.slice(6)}`;
  } else {
    // Celular novo (9 dígitos)
    return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(7)}`;
  }
};

/**
 * Remove formatação do telefone, deixando apenas números
 */
export const unformatPhoneNumber = (value: string): string => {
  return value.replace(/\D/g, '');
};

/**
 * Valida DDD brasileiro
 */
const isValidDDD = (ddd: number): boolean => {
  return VALID_DDDS.includes(ddd);
};

/**
 * Schema Zod para validação de telefone brasileiro
 */
export const phoneSchema = z.string().superRefine((val, ctx) => {
  // Permite vazio (campo opcional)
  if (!val || val.trim() === '') {
    return;
  }
  
  const numbers = unformatPhoneNumber(val);
  
  // Verifica comprimento mínimo
  if (numbers.length < 10) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Telefone deve ter pelo menos 10 dígitos (DDD + número)',
    });
    return;
  }
  
  // Verifica comprimento máximo
  if (numbers.length > 11) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Telefone não pode ter mais de 11 dígitos',
    });
    return;
  }
  
  // Valida DDD
  const ddd = parseInt(numbers.slice(0, 2), 10);
  if (!isValidDDD(ddd)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `DDD ${ddd} inválido. Verifique o código da sua região`,
    });
    return;
  }
  
  // Valida formato do número
  if (numbers.length === 10) {
    // Fixo: 8 dígitos
    const firstDigit = parseInt(numbers[2], 10);
    if (firstDigit < 2 || firstDigit > 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Número de telefone fixo inválido',
      });
    }
  } else if (numbers.length === 11) {
    // Celular: 9 dígitos começando com 9
    const firstDigit = parseInt(numbers[2], 10);
    if (firstDigit !== 9) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Número de celular deve começar com 9',
      });
    }
  }
});

/**
 * Schema Zod para validação de WhatsApp (mesmo formato que telefone)
 */
export const whatsappSchema = phoneSchema;

/**
 * Schema Zod para validação de telefone obrigatório (não permite vazio)
 */
export const phoneSchemaRequired = z.string().superRefine((val, ctx) => {
  if (!val || val.trim() === '') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'WhatsApp é obrigatório',
    });
    return;
  }

  const numbers = unformatPhoneNumber(val);

  if (numbers.length < 10) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Telefone deve ter pelo menos 10 dígitos (DDD + número)',
    });
    return;
  }

  if (numbers.length > 11) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Telefone não pode ter mais de 11 dígitos',
    });
    return;
  }

  const ddd = parseInt(numbers.slice(0, 2), 10);
  if (!isValidDDD(ddd)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `DDD ${ddd} inválido. Verifique o código da sua região`,
    });
    return;
  }

  if (numbers.length === 10) {
    const firstDigit = parseInt(numbers[2], 10);
    if (firstDigit < 2 || firstDigit > 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Número de telefone fixo inválido',
      });
    }
  } else if (numbers.length === 11) {
    const firstDigit = parseInt(numbers[2], 10);
    if (firstDigit !== 9) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Número de celular deve começar com 9',
      });
    }
  }
});

/**
 * Valida se o telefone está correto (retorna mensagem de erro ou null)
 */
export const validatePhone = (value: string): string | null => {
  try {
    phoneSchema.parse(value);
    return null;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return error.errors[0]?.message || 'Telefone inválido';
    }
    return 'Telefone inválido';
  }
};

/**
 * Valida se o WhatsApp está correto (retorna mensagem de erro ou null)
 */
export const validateWhatsApp = (value: string): string | null => {
  try {
    whatsappSchema.parse(value);
    return null;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return error.errors[0]?.message || 'WhatsApp inválido';
    }
    return 'WhatsApp inválido';
  }
};
