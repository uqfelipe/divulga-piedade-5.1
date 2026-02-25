export interface SellItem {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  images: string[] | null;
  category: string | null;
  item_type: string | null;
  location: string | null;
  seller_name: string | null;
  seller_avatar: string | null;
  seller_id: string | null;
  user_id: string | null;
  date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  whatsapp: string | null;
  is_sold?: boolean;
  city?: string[] | null;
}
