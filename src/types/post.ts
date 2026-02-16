export interface Post {
  id: string;
  title: string;
  content: string;
  image: string | null;
  author_name: string;
  author_username?: string;
  author_avatar: string | null;
  author_is_verified?: boolean;
  date: string;
  author?: string | null;
  is_anonymous?: boolean;
  is_hidden?: boolean;
  is_text_only?: boolean;
  has_poll?: boolean;
  poll_question?: string;
  poll_options?: string[];
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface PostReaction {
  id: string;
  post_id: string;
  user_id: string;
  reaction_type: string;
  created_at: string;
}
