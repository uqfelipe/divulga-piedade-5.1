import { z } from 'zod';

// Post validation schema
export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'O título é obrigatório')
    .max(200, 'O título deve ter no máximo 200 caracteres'),
  content: z
    .string()
    .trim()
    .max(5000, 'O conteúdo deve ter no máximo 5000 caracteres')
    .optional()
    .nullable(),
  authorName: z
    .string()
    .trim()
    .max(100, 'O nome deve ter no máximo 100 caracteres')
    .optional(),
});

// Comment validation schema
export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'O comentário não pode estar vazio')
    .max(2000, 'O comentário deve ter no máximo 2000 caracteres'),
});

// Sell item validation schema
export const sellItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'O título é obrigatório')
    .max(150, 'O título deve ter no máximo 150 caracteres'),
  description: z
    .string()
    .trim()
    .max(3000, 'A descrição deve ter no máximo 3000 caracteres')
    .optional()
    .nullable(),
  price: z
    .number()
    .min(0, 'O preço não pode ser negativo')
    .max(99999999, 'O preço é muito alto')
    .optional()
    .nullable(),
  location: z
    .string()
    .trim()
    .max(200, 'A localização deve ter no máximo 200 caracteres')
    .optional()
    .nullable(),
});

// Business rating validation schema
export const ratingSchema = z.object({
  rating: z
    .number()
    .min(1, 'A avaliação deve ser no mínimo 1')
    .max(5, 'A avaliação deve ser no máximo 5'),
  comment: z
    .string()
    .trim()
    .max(1000, 'O comentário deve ter no máximo 1000 caracteres')
    .optional()
    .nullable(),
});

// Helper function to validate and get errors
export function validateInput<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: boolean; data?: T; errors?: string[] } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  const errors = result.error.errors.map((err) => err.message);
  return { success: false, errors };
}

// Sanitize string to prevent XSS (removes HTML tags)
export function sanitizeString(input: string): string {
  return input
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}
