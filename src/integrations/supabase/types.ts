export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      account_recovery: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string
          encoded_password: string
          id: string
          name: string
          user_id: string
          whatsapp: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email: string
          encoded_password: string
          id?: string
          name: string
          user_id: string
          whatsapp?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string
          encoded_password?: string
          id?: string
          name?: string
          user_id?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      advertisements: {
        Row: {
          active: boolean | null
          clicks: number | null
          created_at: string | null
          deleted_at: string | null
          expires_at: string | null
          id: number
          image_url: string | null
          link_url: string | null
          redirect_url: string | null
          title: string
          user_id: string | null
          views: number | null
          weight: number | null
        }
        Insert: {
          active?: boolean | null
          clicks?: number | null
          created_at?: string | null
          deleted_at?: string | null
          expires_at?: string | null
          id?: number
          image_url?: string | null
          link_url?: string | null
          redirect_url?: string | null
          title: string
          user_id?: string | null
          views?: number | null
          weight?: number | null
        }
        Update: {
          active?: boolean | null
          clicks?: number | null
          created_at?: string | null
          deleted_at?: string | null
          expires_at?: string | null
          id?: number
          image_url?: string | null
          link_url?: string | null
          redirect_url?: string | null
          title?: string
          user_id?: string | null
          views?: number | null
          weight?: number | null
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          allow_admin_access: boolean
          created_at: string | null
          free_listings_enabled: boolean
          game_enabled: boolean
          id: number
          maintenance_end_time: string | null
          maintenance_message: string | null
          maintenance_mode: boolean
          maintenance_title: string | null
          updated_at: string | null
        }
        Insert: {
          allow_admin_access?: boolean
          created_at?: string | null
          free_listings_enabled?: boolean
          game_enabled?: boolean
          id?: number
          maintenance_end_time?: string | null
          maintenance_message?: string | null
          maintenance_mode?: boolean
          maintenance_title?: string | null
          updated_at?: string | null
        }
        Update: {
          allow_admin_access?: boolean
          created_at?: string | null
          free_listings_enabled?: boolean
          game_enabled?: boolean
          id?: number
          maintenance_end_time?: string | null
          maintenance_message?: string | null
          maintenance_mode?: boolean
          maintenance_title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      bus_schedules: {
        Row: {
          active: boolean | null
          created_at: string | null
          destino: string | null
          horarios: Json | null
          id: string
          linha: string
          observacao: string | null
          ordem: number | null
          ponto_saida: string | null
        }
        Insert: {
          active?: boolean | null
          created_at?: string | null
          destino?: string | null
          horarios?: Json | null
          id?: string
          linha: string
          observacao?: string | null
          ordem?: number | null
          ponto_saida?: string | null
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          destino?: string | null
          horarios?: Json | null
          id?: string
          linha?: string
          observacao?: string | null
          ordem?: number | null
          ponto_saida?: string | null
        }
        Relationships: []
      }
      business_profiles: {
        Row: {
          accepts_card: boolean | null
          accepts_pix: boolean | null
          acesso_email: string | null
          address_city: string | null
          address_neighborhood: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          address_zip: string | null
          analytics: Json | null
          aprovado: boolean
          avatar_url: string | null
          business_id: number
          category: string | null
          cover_image: string | null
          created_at: string | null
          data_expirar: string | null
          delivery: boolean | null
          description: string | null
          email: string | null
          facebook: string | null
          fotos: Json | null
          instagram: string | null
          is_open: boolean | null
          name: string
          oculto: boolean | null
          opening_hours: Json | null
          payment_history: Json | null
          phone: string | null
          plano_contratado: string | null
          products: Json | null
          ratings: Json | null
          slug: string | null
          takeout: boolean | null
          user_id: string | null
          valor_assinatura: string | null
          website: string | null
          whatsapp: string | null
        }
        Insert: {
          accepts_card?: boolean | null
          accepts_pix?: boolean | null
          acesso_email?: string | null
          address_city?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          address_zip?: string | null
          analytics?: Json | null
          aprovado?: boolean
          avatar_url?: string | null
          business_id?: number
          category?: string | null
          cover_image?: string | null
          created_at?: string | null
          data_expirar?: string | null
          delivery?: boolean | null
          description?: string | null
          email?: string | null
          facebook?: string | null
          fotos?: Json | null
          instagram?: string | null
          is_open?: boolean | null
          name: string
          oculto?: boolean | null
          opening_hours?: Json | null
          payment_history?: Json | null
          phone?: string | null
          plano_contratado?: string | null
          products?: Json | null
          ratings?: Json | null
          slug?: string | null
          takeout?: boolean | null
          user_id?: string | null
          valor_assinatura?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          accepts_card?: boolean | null
          accepts_pix?: boolean | null
          acesso_email?: string | null
          address_city?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          address_zip?: string | null
          analytics?: Json | null
          aprovado?: boolean
          avatar_url?: string | null
          business_id?: number
          category?: string | null
          cover_image?: string | null
          created_at?: string | null
          data_expirar?: string | null
          delivery?: boolean | null
          description?: string | null
          email?: string | null
          facebook?: string | null
          fotos?: Json | null
          instagram?: string | null
          is_open?: boolean | null
          name?: string
          oculto?: boolean | null
          opening_hours?: Json | null
          payment_history?: Json | null
          phone?: string | null
          plano_contratado?: string | null
          products?: Json | null
          ratings?: Json | null
          slug?: string | null
          takeout?: boolean | null
          user_id?: string | null
          valor_assinatura?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      contact_categories: {
        Row: {
          active: boolean | null
          created_at: string | null
          icon_color: string | null
          icon_name: string
          id: number
          ordem: number | null
          titulo: string
        }
        Insert: {
          active?: boolean | null
          created_at?: string | null
          icon_color?: string | null
          icon_name?: string
          id?: number
          ordem?: number | null
          titulo: string
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          icon_color?: string | null
          icon_name?: string
          id?: number
          ordem?: number | null
          titulo?: string
        }
        Relationships: []
      }
      contacts: {
        Row: {
          active: boolean | null
          category_id: number | null
          created_at: string | null
          descricao: string | null
          icon_name: string | null
          id: string
          nome: string
          ordem: number | null
          telefone: string
          whatsapp: string | null
        }
        Insert: {
          active?: boolean | null
          category_id?: number | null
          created_at?: string | null
          descricao?: string | null
          icon_name?: string | null
          id?: string
          nome: string
          ordem?: number | null
          telefone: string
          whatsapp?: string | null
        }
        Update: {
          active?: boolean | null
          category_id?: number | null
          created_at?: string | null
          descricao?: string | null
          icon_name?: string | null
          id?: string
          nome?: string
          ordem?: number | null
          telefone?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      drivers: {
        Row: {
          acesso_email: string | null
          available: boolean | null
          avatar_url: string | null
          bio: string | null
          city: string | null
          cnh_photo: string | null
          cover_image: string | null
          cpf: string | null
          created_at: string | null
          expirado: string | null
          id: number
          name: string
          neighborhood: string | null
          number: string | null
          phone: string | null
          rating: number | null
          ratings: Json | null
          street: string | null
          total_deliveries: number | null
          user_id: string | null
          vehicle_brand: string | null
          vehicle_color: string | null
          vehicle_model: string | null
          vehicle_photo: string | null
          vehicle_plate: string | null
          vehicle_type: string | null
          vehicle_year: number | null
          whatsapp: string | null
          working_hours: Json | null
        }
        Insert: {
          acesso_email?: string | null
          available?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cnh_photo?: string | null
          cover_image?: string | null
          cpf?: string | null
          created_at?: string | null
          expirado?: string | null
          id: number
          name: string
          neighborhood?: string | null
          number?: string | null
          phone?: string | null
          rating?: number | null
          ratings?: Json | null
          street?: string | null
          total_deliveries?: number | null
          user_id?: string | null
          vehicle_brand?: string | null
          vehicle_color?: string | null
          vehicle_model?: string | null
          vehicle_photo?: string | null
          vehicle_plate?: string | null
          vehicle_type?: string | null
          vehicle_year?: number | null
          whatsapp?: string | null
          working_hours?: Json | null
        }
        Update: {
          acesso_email?: string | null
          available?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cnh_photo?: string | null
          cover_image?: string | null
          cpf?: string | null
          created_at?: string | null
          expirado?: string | null
          id?: number
          name?: string
          neighborhood?: string | null
          number?: string | null
          phone?: string | null
          rating?: number | null
          ratings?: Json | null
          street?: string | null
          total_deliveries?: number | null
          user_id?: string | null
          vehicle_brand?: string | null
          vehicle_color?: string | null
          vehicle_model?: string | null
          vehicle_photo?: string | null
          vehicle_plate?: string | null
          vehicle_type?: string | null
          vehicle_year?: number | null
          whatsapp?: string | null
          working_hours?: Json | null
        }
        Relationships: []
      }
      game_scores: {
        Row: {
          coins: number
          created_at: string
          id: string
          level: string
          oculta_game: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          coins?: number
          created_at?: string
          id?: string
          level?: string
          oculta_game?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          coins?: number
          created_at?: string
          id?: string
          level?: string
          oculta_game?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      news: {
        Row: {
          author_id: string | null
          created_at: string
          id: string
          image_url: string | null
          images: string[] | null
          is_active: boolean
          slug: string | null
          subtitulo: string | null
          summary: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          author_id?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          images?: string[] | null
          is_active?: boolean
          slug?: string | null
          subtitulo?: string | null
          summary?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          author_id?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          images?: string[] | null
          is_active?: boolean
          slug?: string | null
          subtitulo?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          can_delete: boolean | null
          created_at: string
          id: string
          message: string
          read: boolean
          related_id: string | null
          related_type: string | null
          title: string
          todos: boolean | null
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          can_delete?: boolean | null
          created_at?: string
          id?: string
          message: string
          read?: boolean
          related_id?: string | null
          related_type?: string | null
          title: string
          todos?: boolean | null
          type?: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          can_delete?: boolean | null
          created_at?: string
          id?: string
          message?: string
          read?: boolean
          related_id?: string | null
          related_type?: string | null
          title?: string
          todos?: boolean | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      pharmacy_shifts: {
        Row: {
          active: boolean | null
          banner: string | null
          created_at: string | null
          data_fim: string
          data_inicio: string
          farmacia_endereco: string | null
          farmacia_nome: string
          farmacia_telefone: string | null
          farmacia_whatsapp: string | null
          horario_abertura: string | null
          horario_fechamento: string | null
          id: string
        }
        Insert: {
          active?: boolean | null
          banner?: string | null
          created_at?: string | null
          data_fim: string
          data_inicio: string
          farmacia_endereco?: string | null
          farmacia_nome: string
          farmacia_telefone?: string | null
          farmacia_whatsapp?: string | null
          horario_abertura?: string | null
          horario_fechamento?: string | null
          id?: string
        }
        Update: {
          active?: boolean | null
          banner?: string | null
          created_at?: string | null
          data_fim?: string
          data_inicio?: string
          farmacia_endereco?: string | null
          farmacia_nome?: string
          farmacia_telefone?: string | null
          farmacia_whatsapp?: string | null
          horario_abertura?: string | null
          horario_fechamento?: string | null
          id?: string
        }
        Relationships: []
      }
      pinned_drivers: {
        Row: {
          created_at: string
          driver_id: number
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          driver_id: number
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          driver_id?: number
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      poll_votes: {
        Row: {
          created_at: string | null
          id: string
          option_index: number
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          option_index: number
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          option_index?: number
          post_id?: string
          user_id?: string
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      post_reactions: {
        Row: {
          created_at: string | null
          id: string
          post_id: string | null
          reaction_type: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id?: string | null
          reaction_type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string | null
          reaction_type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      post_reports: {
        Row: {
          created_at: string | null
          id: string
          post_id: string | null
          reason: string | null
          reporter_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id?: string | null
          reason?: string | null
          reporter_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string | null
          reason?: string | null
          reporter_id?: string | null
        }
        Relationships: []
      }
      posts: {
        Row: {
          author: string | null
          author_avatar: string | null
          author_name: string | null
          content: string | null
          created_at: string | null
          date: string | null
          has_poll: boolean | null
          id: string
          image: string | null
          is_hidden: boolean | null
          localiza_usuario: Json | null
          poll_options: string[] | null
          poll_question: string | null
          title: string
        }
        Insert: {
          author?: string | null
          author_avatar?: string | null
          author_name?: string | null
          content?: string | null
          created_at?: string | null
          date?: string | null
          has_poll?: boolean | null
          id?: string
          image?: string | null
          is_hidden?: boolean | null
          localiza_usuario?: Json | null
          poll_options?: string[] | null
          poll_question?: string | null
          title: string
        }
        Update: {
          author?: string | null
          author_avatar?: string | null
          author_name?: string | null
          content?: string | null
          created_at?: string | null
          date?: string | null
          has_poll?: boolean | null
          id?: string
          image?: string | null
          is_hidden?: boolean | null
          localiza_usuario?: Json | null
          poll_options?: string[] | null
          poll_question?: string | null
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          ban_image_url: string | null
          ban_reason: string | null
          banned_at: string | null
          bio: string | null
          birthday: string | null
          chave_pix: string | null
          city: string | null
          cover_url: string | null
          cpf: string | null
          created_at: string | null
          email: string | null
          funcao_user: string | null
          gender: string | null
          id: string
          instagram: string | null
          ip_rede: string | null
          is_banned: boolean | null
          is_hidden: boolean | null
          is_verified: boolean | null
          name: string
          name_changed: boolean | null
          neighborhood: string | null
          number: string | null
          relationship_status: string | null
          religion: string | null
          street: string | null
          theme_preference: string | null
          updated_at: string | null
          username: string | null
          verified_at: string | null
          verified_expires_at: string | null
          whatsapp: string | null
        }
        Insert: {
          avatar_url?: string | null
          ban_image_url?: string | null
          ban_reason?: string | null
          banned_at?: string | null
          bio?: string | null
          birthday?: string | null
          chave_pix?: string | null
          city?: string | null
          cover_url?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          funcao_user?: string | null
          gender?: string | null
          id: string
          instagram?: string | null
          ip_rede?: string | null
          is_banned?: boolean | null
          is_hidden?: boolean | null
          is_verified?: boolean | null
          name: string
          name_changed?: boolean | null
          neighborhood?: string | null
          number?: string | null
          relationship_status?: string | null
          religion?: string | null
          street?: string | null
          theme_preference?: string | null
          updated_at?: string | null
          username?: string | null
          verified_at?: string | null
          verified_expires_at?: string | null
          whatsapp?: string | null
        }
        Update: {
          avatar_url?: string | null
          ban_image_url?: string | null
          ban_reason?: string | null
          banned_at?: string | null
          bio?: string | null
          birthday?: string | null
          chave_pix?: string | null
          city?: string | null
          cover_url?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          funcao_user?: string | null
          gender?: string | null
          id?: string
          instagram?: string | null
          ip_rede?: string | null
          is_banned?: boolean | null
          is_hidden?: boolean | null
          is_verified?: boolean | null
          name?: string
          name_changed?: boolean | null
          neighborhood?: string | null
          number?: string | null
          relationship_status?: string | null
          religion?: string | null
          street?: string | null
          theme_preference?: string | null
          updated_at?: string | null
          username?: string | null
          verified_at?: string | null
          verified_expires_at?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      review_likes: {
        Row: {
          business_id: number
          created_at: string | null
          id: string
          reaction_type: string
          review_id: string
          user_id: string
        }
        Insert: {
          business_id: number
          created_at?: string | null
          id?: string
          reaction_type?: string
          review_id: string
          user_id: string
        }
        Update: {
          business_id?: number
          created_at?: string | null
          id?: string
          reaction_type?: string
          review_id?: string
          user_id?: string
        }
        Relationships: []
      }
      sell_item_payments: {
        Row: {
          amount: number
          copy_paste: string | null
          created_at: string
          id: string
          internal_transaction_id: string | null
          paid_at: string | null
          qr_code_base64: string | null
          qr_code_url: string | null
          sell_item_data: Json
          status: string
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          copy_paste?: string | null
          created_at?: string
          id?: string
          internal_transaction_id?: string | null
          paid_at?: string | null
          qr_code_base64?: string | null
          qr_code_url?: string | null
          sell_item_data: Json
          status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          copy_paste?: string | null
          created_at?: string
          id?: string
          internal_transaction_id?: string | null
          paid_at?: string | null
          qr_code_base64?: string | null
          qr_code_url?: string | null
          sell_item_data?: Json
          status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sell_item_reports: {
        Row: {
          created_at: string | null
          id: string
          reason: string | null
          reporter_id: string | null
          sell_item_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          reason?: string | null
          reporter_id?: string | null
          sell_item_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          reason?: string | null
          reporter_id?: string | null
          sell_item_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sell_item_reports_sell_item_id_fkey"
            columns: ["sell_item_id"]
            isOneToOne: false
            referencedRelation: "sell_items"
            referencedColumns: ["id"]
          },
        ]
      }
      sell_items: {
        Row: {
          category: string | null
          created_at: string | null
          date: string | null
          description: string | null
          id: string
          images: string[] | null
          is_active: boolean | null
          is_sold: boolean | null
          item_type: string | null
          location: string | null
          price: number | null
          seller_avatar: string | null
          seller_id: string | null
          seller_name: string | null
          title: string
          updated_at: string | null
          user_id: string | null
          whatsapp: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          is_sold?: boolean | null
          item_type?: string | null
          location?: string | null
          price?: number | null
          seller_avatar?: string | null
          seller_id?: string | null
          seller_name?: string | null
          title: string
          updated_at?: string | null
          user_id?: string | null
          whatsapp?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          is_sold?: boolean | null
          item_type?: string | null
          location?: string | null
          price?: number | null
          seller_avatar?: string | null
          seller_id?: string | null
          seller_name?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          active: boolean | null
          created_at: string | null
          description: string | null
          features: Json | null
          id: number
          name: string
          ordem: number | null
          price: number
          slug: string
        }
        Insert: {
          active?: boolean | null
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: number
          name: string
          ordem?: number | null
          price: number
          slug: string
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: number
          name?: string
          ordem?: number | null
          price?: number
          slug?: string
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          author: string | null
          author_avatar: string | null
          avatar_url: string | null
          content: string | null
          cover_image: string | null
          created_at: string | null
          date: string | null
          description: string | null
          has_poll: boolean | null
          id: string
          image: string | null
          item_id: string
          item_type: string
          location: string | null
          poll_options: string[] | null
          poll_question: string | null
          price: number | null
          seller: string | null
          title: string | null
          user_id: string | null
        }
        Insert: {
          author?: string | null
          author_avatar?: string | null
          avatar_url?: string | null
          content?: string | null
          cover_image?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          has_poll?: boolean | null
          id?: string
          image?: string | null
          item_id: string
          item_type: string
          location?: string | null
          poll_options?: string[] | null
          poll_question?: string | null
          price?: number | null
          seller?: string | null
          title?: string | null
          user_id?: string | null
        }
        Update: {
          author?: string | null
          author_avatar?: string | null
          avatar_url?: string | null
          content?: string | null
          cover_image?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          has_poll?: boolean | null
          id?: string
          image?: string | null
          item_id?: string
          item_type?: string
          location?: string | null
          poll_options?: string[] | null
          poll_question?: string | null
          price?: number | null
          seller?: string | null
          title?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      whatsapp_verification_codes: {
        Row: {
          attempts: number
          code: string
          created_at: string
          expires_at: string
          id: string
          phone: string
          verified: boolean
        }
        Insert: {
          attempts?: number
          code: string
          created_at?: string
          expires_at?: string
          id?: string
          phone: string
          verified?: boolean
        }
        Update: {
          attempts?: number
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
          verified?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      business_profiles_public: {
        Row: {
          accepts_card: boolean | null
          accepts_pix: boolean | null
          address_city: string | null
          address_neighborhood: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          address_zip: string | null
          avatar_url: string | null
          business_id: number | null
          category: string | null
          cover_image: string | null
          created_at: string | null
          delivery: boolean | null
          description: string | null
          facebook: string | null
          fotos: Json | null
          instagram: string | null
          is_open: boolean | null
          name: string | null
          oculto: boolean | null
          opening_hours: Json | null
          phone: string | null
          products: Json | null
          ratings: Json | null
          slug: string | null
          takeout: boolean | null
          user_id: string | null
          website: string | null
          whatsapp: string | null
        }
        Insert: {
          accepts_card?: boolean | null
          accepts_pix?: boolean | null
          address_city?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          address_zip?: string | null
          avatar_url?: string | null
          business_id?: number | null
          category?: string | null
          cover_image?: string | null
          created_at?: string | null
          delivery?: boolean | null
          description?: string | null
          facebook?: string | null
          fotos?: Json | null
          instagram?: string | null
          is_open?: boolean | null
          name?: string | null
          oculto?: boolean | null
          opening_hours?: Json | null
          phone?: string | null
          products?: Json | null
          ratings?: Json | null
          slug?: string | null
          takeout?: boolean | null
          user_id?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          accepts_card?: boolean | null
          accepts_pix?: boolean | null
          address_city?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          address_zip?: string | null
          avatar_url?: string | null
          business_id?: number | null
          category?: string | null
          cover_image?: string | null
          created_at?: string | null
          delivery?: boolean | null
          description?: string | null
          facebook?: string | null
          fotos?: Json | null
          instagram?: string | null
          is_open?: boolean | null
          name?: string | null
          oculto?: boolean | null
          opening_hours?: Json | null
          phone?: string | null
          products?: Json | null
          ratings?: Json | null
          slug?: string | null
          takeout?: boolean | null
          user_id?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      drivers_public: {
        Row: {
          available: boolean | null
          avatar_url: string | null
          bio: string | null
          city: string | null
          cover_image: string | null
          created_at: string | null
          id: number | null
          name: string | null
          neighborhood: string | null
          phone: string | null
          rating: number | null
          ratings: Json | null
          total_deliveries: number | null
          user_id: string | null
          vehicle_brand: string | null
          vehicle_color: string | null
          vehicle_model: string | null
          vehicle_photo: string | null
          vehicle_plate: string | null
          vehicle_type: string | null
          vehicle_year: number | null
          whatsapp: string | null
          working_hours: Json | null
        }
        Insert: {
          available?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cover_image?: string | null
          created_at?: string | null
          id?: number | null
          name?: string | null
          neighborhood?: string | null
          phone?: string | null
          rating?: number | null
          ratings?: Json | null
          total_deliveries?: number | null
          user_id?: string | null
          vehicle_brand?: string | null
          vehicle_color?: string | null
          vehicle_model?: string | null
          vehicle_photo?: string | null
          vehicle_plate?: string | null
          vehicle_type?: string | null
          vehicle_year?: number | null
          whatsapp?: string | null
          working_hours?: Json | null
        }
        Update: {
          available?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cover_image?: string | null
          created_at?: string | null
          id?: number | null
          name?: string | null
          neighborhood?: string | null
          phone?: string | null
          rating?: number | null
          ratings?: Json | null
          total_deliveries?: number | null
          user_id?: string | null
          vehicle_brand?: string | null
          vehicle_color?: string | null
          vehicle_model?: string | null
          vehicle_photo?: string | null
          vehicle_plate?: string | null
          vehicle_type?: string | null
          vehicle_year?: number | null
          whatsapp?: string | null
          working_hours?: Json | null
        }
        Relationships: []
      }
      notifications_with_user: {
        Row: {
          action_url: string | null
          can_delete: boolean | null
          created_at: string | null
          id: string | null
          message: string | null
          read: boolean | null
          related_id: string | null
          related_type: string | null
          title: string | null
          todos: boolean | null
          type: string | null
          user_avatar: string | null
          user_id: string | null
          user_name: string | null
          user_username: string | null
        }
        Relationships: []
      }
      profiles_public: {
        Row: {
          avatar_url: string | null
          bio: string | null
          city: string | null
          cover_url: string | null
          created_at: string | null
          funcao_user: string | null
          id: string | null
          is_hidden: boolean | null
          is_verified: boolean | null
          name: string | null
          neighborhood: string | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cover_url?: string | null
          created_at?: string | null
          funcao_user?: string | null
          id?: string | null
          is_hidden?: boolean | null
          is_verified?: boolean | null
          name?: string | null
          neighborhood?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          cover_url?: string | null
          created_at?: string | null
          funcao_user?: string | null
          id?: string | null
          is_hidden?: boolean | null
          is_verified?: boolean | null
          name?: string | null
          neighborhood?: string | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_admin_by_email: { Args: { user_email: string }; Returns: undefined }
      add_business_rating: {
        Args: {
          p_business_id: number
          p_comment?: string
          p_rating: number
          p_user_id: string
        }
        Returns: undefined
      }
      add_driver_rating: {
        Args: {
          p_comment?: string
          p_driver_id: number
          p_rating: number
          p_user_id: string
        }
        Returns: undefined
      }
      add_payment_record: {
        Args: {
          p_amount: number
          p_business_id: number
          p_expires_at?: string
          p_method: string
          p_paid_at?: string
          p_plan_name: string
          p_plan_type: string
          p_receipt_image_url?: string
          p_status: string
          p_user_email?: string
          p_user_id?: string
          p_user_name?: string
        }
        Returns: undefined
      }
      can_edit_business: { Args: { p_business_id: number }; Returns: boolean }
      can_edit_driver: { Args: { p_driver_id: number }; Returns: boolean }
      check_user_vote: {
        Args: { post_id_param: string; user_id_param: string }
        Returns: number
      }
      create_notification: {
        Args: {
          p_action_url?: string
          p_message: string
          p_related_id?: string
          p_related_type?: string
          p_title: string
          p_type?: string
          p_user_id: string
        }
        Returns: string
      }
      delete_business_rating: {
        Args: { p_business_id: number; p_user_id: string }
        Returns: undefined
      }
      delete_business_review_response: {
        Args: { p_business_id: number; p_review_id: string }
        Returns: undefined
      }
      delete_driver_rating: {
        Args: { p_driver_id: number; p_user_id: string }
        Returns: undefined
      }
      delete_payment_record: {
        Args: { p_business_id: number; p_payment_id: string }
        Returns: boolean
      }
      fetch_public_profiles: {
        Args: never
        Returns: {
          avatar_url: string
          bio: string
          city: string
          cover_url: string
          created_at: string
          funcao_user: string
          id: string
          is_hidden: boolean
          is_verified: boolean
          name: string
          neighborhood: string
          username: string
        }[]
      }
      generate_business_slug: {
        Args: { p_business_id: number; p_business_name: string }
        Returns: string
      }
      generate_news_slug: {
        Args: { p_news_id: string; p_title: string }
        Returns: string
      }
      generate_username_from_name: {
        Args: { full_name: string; user_id: string }
        Returns: string
      }
      get_all_payments: {
        Args: never
        Returns: {
          amount: number
          business_id: number
          business_name: string
          business_slug: string
          created_at: string
          expires_at: string
          paid_at: string
          payment_id: string
          payment_method: string
          plan: string
          rejection_reason: string
          reviewed_by: string
          status: string
          user_email: string
          user_id: string
          user_name: string
        }[]
      }
      get_game_ranking: {
        Args: { limit_count?: number }
        Returns: {
          coins: number
          is_verified: boolean
          level: string
          player_avatar: string
          player_name: string
          player_username: string
          updated_at: string
          user_id: string
        }[]
      }
      get_my_business_sensitive_data: {
        Args: { p_business_id: number }
        Returns: Json
      }
      get_my_role: {
        Args: never
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_my_sensitive_profile_data: { Args: never; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_ad_clicks: { Args: { ad_id: number }; Returns: undefined }
      increment_ad_views: { Args: { ad_id: number }; Returns: undefined }
      insert_poll_vote: {
        Args: {
          option_index_param: number
          post_id_param: string
          user_id_param: string
        }
        Returns: undefined
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_admin_or_moderator: { Args: { _user_id: string }; Returns: boolean }
      is_moderator: { Args: { _user_id: string }; Returns: boolean }
      is_user_banned: { Args: { user_id: string }; Returns: boolean }
      is_user_jornalista: { Args: { user_id: string }; Returns: boolean }
      is_user_verified: { Args: { user_id: string }; Returns: boolean }
      is_username_available: {
        Args: { check_username: string; current_user_id?: string }
        Returns: boolean
      }
      respond_to_business_review: {
        Args: { p_business_id: number; p_response: string; p_review_id: string }
        Returns: undefined
      }
      update_business_review_response: {
        Args: { p_business_id: number; p_response: string; p_review_id: string }
        Returns: undefined
      }
      update_payment_status: {
        Args: {
          p_business_id: number
          p_expires_at?: string
          p_paid_at?: string
          p_payment_id: string
          p_rejection_reason?: string
          p_reviewed_by?: string
          p_status: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
