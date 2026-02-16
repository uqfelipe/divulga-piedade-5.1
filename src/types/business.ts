export interface BusinessReview {
  id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
  response?: string;
  response_date?: string;
  likes_count?: number;
  user_has_liked?: boolean;
}

export interface BusinessRatings {
  average: number;
  count: number;
  reviews: BusinessReview[];
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  images?: string[];
  description?: string;
  category?: string;
  in_stock?: boolean;
  on_promotion?: boolean;
  original_price?: number;
  created_at?: string;
}

export interface BusinessProfile {
  business_id: number;
  user_id?: string;
  name: string;
  slug?: string;
  avatar_url?: string;
  cover_image?: string;
  category: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  instagram?: string;
  facebook?: string;
  fotos?: any;
  address_street: string;
  address_number: string;
  address_neighborhood: string;
  address_city: string;
  address_state: string;
  address_zip: string;
  opening_hours: any;
  delivery: boolean;
  takeout: boolean;
  accepts_card: boolean;
  accepts_pix: boolean;
  is_open: boolean;
  products: Product[];
  ratings: BusinessRatings;
}
