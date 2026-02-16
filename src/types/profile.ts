export interface Profile {
  id: string;
  name: string | null;
  username: string | null;
  email: string | null;
  avatar_url: string | null;
  bio: string | null;
  whatsapp: string | null;
  instagram: string | null;
  cpf: string | null;
  birthday: string | null;
  gender: string | null;
  relationship_status: string | null;
  religion: string | null;
  street: string | null;
  number: string | null;
  neighborhood: string | null;
  city: string | null;
  chave_pix: string | null;
  cover_url: string | null;
  is_hidden: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  name_changed?: boolean;
}

export interface ProfileEnrichmentData {
  id: string;
  username: string | null;
  name: string | null;
  avatar_url: string | null;
  is_verified: boolean;
}
