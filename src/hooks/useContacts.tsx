import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface Contact {
  id: string;
  nome: string;
  telefone: string;
  whatsapp: string | null;
  descricao: string | null;
  icon_name: string;
  ordem: number;
  category_id: number;
}

interface ContactCategory {
  id: number;
  titulo: string;
  icon_name: string;
  icon_color: string;
  ordem: number;
  contacts: Contact[];
}

export const useContacts = () => {
  return useQuery({
    queryKey: ['contacts'],
    queryFn: async (): Promise<ContactCategory[]> => {
      // Fetch categories
      const { data: categories, error: catError } = await supabase
        .from('contact_categories')
        .select('*')
        .order('ordem', { ascending: true });

      if (catError) throw catError;

      // Fetch contacts
      const { data: contacts, error: conError } = await supabase
        .from('contacts')
        .select('*')
        .order('ordem', { ascending: true });

      if (conError) throw conError;

      // Group contacts by category
      const result: ContactCategory[] = (categories || []).map((cat) => ({
        id: cat.id,
        titulo: cat.titulo,
        icon_name: cat.icon_name,
        icon_color: cat.icon_color || 'text-blue-500',
        ordem: cat.ordem || 0,
        contacts: (contacts || [])
          .filter((c) => c.category_id === cat.id)
          .map((c) => ({
            id: c.id,
            nome: c.nome,
            telefone: c.telefone,
            whatsapp: c.whatsapp,
            descricao: c.descricao,
            icon_name: c.icon_name || 'Phone',
            ordem: c.ordem || 0,
            category_id: c.category_id,
          })),
      }));

      return result;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
