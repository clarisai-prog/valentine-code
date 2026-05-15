// Tipos do schema do banco. Idealmente gerados via `supabase gen types typescript`,
// mantidos manuais aqui para evitar dependência extra do CLI.
// IMPORTANTE: a propriedade `Relationships` é exigida pelo supabase-js 2.x para
// que os builders `.insert/.update` consigam inferir Row/Insert/Update corretamente.
// Sem ela o tipo cai em `never` e dispara TS2322 em runtime-safe inserts.

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          metadata: Json | null
          created_at: string
          updated_at: string | null
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string | null
        }
        Update: {
          email?: string
          full_name?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      plans: {
        Row: {
          id: string
          name: string
          plan_type: 'free' | 'pro' | 'gift'
          price_brl: number
          interval: 'free' | 'month' | 'year' | 'one_time' | null
          pagbank_plan_id: string | null
          project_limit: number
          themes_allowed: string[]
          features: Json
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          plan_type: 'free' | 'pro' | 'gift'
          price_brl?: number
          interval?: 'free' | 'month' | 'year' | 'one_time' | null
          pagbank_plan_id?: string | null
          project_limit?: number
          themes_allowed?: string[]
          features?: Json
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          plan_type?: 'free' | 'pro' | 'gift'
          price_brl?: number
          interval?: 'free' | 'month' | 'year' | 'one_time' | null
          pagbank_plan_id?: string | null
          project_limit?: number
          themes_allowed?: string[]
          features?: Json
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan_id: string
          status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'paused'
          pagbank_subscription_id: string | null
          pagbank_order_id: string | null
          pagbank_charge_id: string | null
          current_period_start: string | null
          current_period_end: string | null
          cancel_at_period_end: boolean
          canceled_at: string | null
          trial_end: string | null
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan_id: string
          status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'paused'
          pagbank_subscription_id?: string | null
          pagbank_order_id?: string | null
          pagbank_charge_id?: string | null
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          trial_end?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          plan_id?: string
          status?: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'paused'
          pagbank_subscription_id?: string | null
          pagbank_order_id?: string | null
          pagbank_charge_id?: string | null
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          trial_end?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          id: string
          owner_id: string | null
          slug: string
          sender_name: string
          recipient_name: string
          theme: 'rose' | 'purple' | 'sepia' | 'dark' | 'garden'
          status: 'draft' | 'published'
          media: Json
          relationship_date: string | null
          relationship_city: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id?: string | null
          slug: string
          sender_name: string
          recipient_name: string
          theme: 'rose' | 'purple' | 'sepia' | 'dark' | 'garden'
          status?: 'draft' | 'published'
          media?: Json
          relationship_date?: string | null
          relationship_city?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          owner_id?: string | null
          slug?: string
          sender_name?: string
          recipient_name?: string
          theme?: 'rose' | 'purple' | 'sepia' | 'dark' | 'garden'
          status?: 'draft' | 'published'
          media?: Json
          relationship_date?: string | null
          relationship_city?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_sections: {
        Row: {
          id: string
          project_id: string
          type:
            | 'typewriter_letter'
            | 'sealed_letter'
            | 'flip_cards'
            | 'playlist'
            | 'photo_gallery'
            | 'love_quiz'
            | 'harmony_meter'
            | 'yes_no_proposal'
            | 'relationship_timer'
            | 'timeline'
            | 'couple_wrapped'
            | 'achievements'
            | 'curiosities'
          order: number
          config: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          type:
            | 'typewriter_letter'
            | 'sealed_letter'
            | 'flip_cards'
            | 'playlist'
            | 'photo_gallery'
            | 'love_quiz'
            | 'harmony_meter'
            | 'yes_no_proposal'
            | 'relationship_timer'
            | 'timeline'
            | 'couple_wrapped'
            | 'achievements'
            | 'curiosities'
          order: number
          config: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          project_id?: string
          type?:
            | 'typewriter_letter'
            | 'sealed_letter'
            | 'flip_cards'
            | 'playlist'
            | 'photo_gallery'
            | 'love_quiz'
            | 'harmony_meter'
            | 'yes_no_proposal'
            | 'relationship_timer'
            | 'timeline'
            | 'couple_wrapped'
            | 'achievements'
            | 'curiosities'
          order?: number
          config?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          id: string
          project_id: string
          event: 'open' | 'complete' | 'time_spent' | 'step_reached'
          properties: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          event: 'open' | 'complete' | 'time_spent' | 'step_reached'
          properties?: Json | null
          created_at?: string
        }
        Update: {
          project_id?: string
          event?: 'open' | 'complete' | 'time_spent' | 'step_reached'
          properties?: Json | null
          created_at?: string
        }
        Relationships: []
      }
      project_acceptances: {
        Row: {
          id: string
          project_id: string
          answer: 'yes' | 'no'
          message: string | null
          answered_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          answer: 'yes' | 'no'
          message?: string | null
          answered_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          project_id?: string
          answer?: 'yes' | 'no'
          message?: string | null
          answered_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      loved_songs: {
        Row: {
          id: string
          project_id: string
          song_index: number
          song_title: string
          loved_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          song_index: number
          song_title: string
          loved_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          project_id?: string
          song_index?: number
          song_title?: string
          loved_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      quiz_responses: {
        Row: {
          id: string
          project_id: string
          question_id: string
          emoji: string | null
          label: string | null
          answered_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          question_id: string
          emoji?: string | null
          label?: string | null
          answered_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          project_id?: string
          question_id?: string
          emoji?: string | null
          label?: string | null
          answered_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      uploads: {
        Row: {
          id: string
          owner_id: string
          bucket: string
          path: string
          mime_type: string
          size: number
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          bucket: string
          path: string
          mime_type: string
          size: number
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          owner_id?: string
          bucket?: string
          path?: string
          mime_type?: string
          size?: number
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      get_user_plan: {
        Args: { p_user_id: string }
        Returns: string
      }
      get_active_project_count: {
        Args: { p_user_id: string }
        Returns: number
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
