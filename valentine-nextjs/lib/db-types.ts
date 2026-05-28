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
          telefone: string | null
          role: 'user' | 'admin'
          metadata: Json | null
          nasc_dia_mes: string | null
          created_at: string
          updated_at: string | null
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          telefone?: string | null
          role?: 'user' | 'admin'
          metadata?: Json | null
          nasc_dia_mes?: string | null
          created_at?: string
          updated_at?: string | null
        }
        Update: {
          email?: string
          full_name?: string | null
          telefone?: string | null
          role?: 'user' | 'admin'
          metadata?: Json | null
          nasc_dia_mes?: string | null
          created_at?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      admin_action_logs: {
        Row: {
          id: string
          admin_id: string
          action: string
          target_table: string | null
          target_id: string | null
          details: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          admin_id: string
          action: string
          target_table?: string | null
          target_id?: string | null
          details?: Json | null
          created_at?: string
        }
        Update: {
          action?: string
          target_table?: string | null
          target_id?: string | null
          details?: Json | null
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
      // ──────────────── Espaço AmOri — novas tabelas ────────────────
      presentes: {
        Row: {
          id: string
          usuario_id: string
          nome_criador: string
          nasc_criador: string | null
          signo_criador: string | null
          nome_destinatario: string
          nasc_destinatario: string | null
          signo_destinatario: string | null
          marco_zero_data: string | null
          data_especial: string | null
          data_especial_tipo: 'tornamos_casal' | 'aniversario_casamento' | 'data_especial' | 'pedido_namoro' | 'pedido_casamento' | null
          data_especial_motivo: string | null
          tipo_presente: 'relacionamento' | 'pedido_surpresa' | null
          titulo_presente: string | null
          frase_especial: string | null
          config_universo: Json
          metadados_casal: Json
          textos_abertos: Json
          carta_texto: string | null
          carta_assinatura: string | null
          carta_abertura_texto: string | null
          carta_abertura_assinatura: string | null
          modulos_ativos: Json
          // layout_galeria removido — funcionalidade descontinuada
          flip_cards_gerados: Json | null
          mapa_estrelas_url: string | null
          addon_jogo: boolean
          progresso_jogo: number
          email_destinatario: string | null
          primeiro_acesso_em: string | null
          ultimo_aviso_aniversario_em: string | null
          codigo_protecao: string | null
          link_hash: string | null
          plano_tipo: 1 | 2 | 3
          status_ativo: boolean
          expira_em: string | null
          created_at: string
          updated_at: string
          // v2 campos
          schema_version: number
          momento_tipo: string | null
          momento_subtipo: string | null
          momento_outro_texto: string | null
          data_entrega: string | null
          apelido_destinatario: string | null
          cidade_encontro: string | null
          como_conheceram: string | null
          carta_final_texto: string | null
          carta_final_assinatura: string | null
          addon_ceu_estelar: boolean
          addon_momento_final: boolean
          momento_final_pergunta: string | null
          momento_final_label_sim: string | null
          momento_final_label_nao: string | null
          status_pagamento: string
        }
        Insert: {
          id?: string
          usuario_id: string
          nome_criador: string
          nasc_criador?: string | null
          signo_criador?: string | null
          nome_destinatario: string
          nasc_destinatario?: string | null
          signo_destinatario?: string | null
          marco_zero_data?: string | null
          data_especial?: string | null
          data_especial_tipo?: 'tornamos_casal' | 'aniversario_casamento' | 'data_especial' | 'pedido_namoro' | 'pedido_casamento' | null
          data_especial_motivo?: string | null
          tipo_presente?: 'relacionamento' | 'pedido_surpresa' | null
          titulo_presente?: string | null
          frase_especial?: string | null
          config_universo?: Json
          metadados_casal?: Json
          textos_abertos?: Json
          carta_texto?: string | null
          carta_assinatura?: string | null
          carta_abertura_texto?: string | null
          carta_abertura_assinatura?: string | null
          modulos_ativos?: Json
          // layout_galeria removido — funcionalidade descontinuada
          flip_cards_gerados?: Json | null
          mapa_estrelas_url?: string | null
          addon_jogo?: boolean
          progresso_jogo?: number
          email_destinatario?: string | null
          primeiro_acesso_em?: string | null
          ultimo_aviso_aniversario_em?: string | null
          codigo_protecao?: string | null
          link_hash?: string | null
          plano_tipo?: 1 | 2 | 3
          status_ativo?: boolean
          expira_em?: string | null
          created_at?: string
          updated_at?: string
          // v2 campos
          schema_version?: number
          momento_tipo?: string | null
          momento_subtipo?: string | null
          momento_outro_texto?: string | null
          data_entrega?: string | null
          apelido_destinatario?: string | null
          cidade_encontro?: string | null
          como_conheceram?: string | null
          carta_final_texto?: string | null
          carta_final_assinatura?: string | null
          addon_ceu_estelar?: boolean
          addon_momento_final?: boolean
          momento_final_pergunta?: string | null
          momento_final_label_sim?: string | null
          momento_final_label_nao?: string | null
          status_pagamento?: string
        }
        Update: {
          nome_criador?: string
          nasc_criador?: string | null
          signo_criador?: string | null
          nome_destinatario?: string
          nasc_destinatario?: string | null
          signo_destinatario?: string | null
          marco_zero_data?: string | null
          data_especial?: string | null
          data_especial_tipo?: 'tornamos_casal' | 'aniversario_casamento' | 'data_especial' | 'pedido_namoro' | 'pedido_casamento' | null
          data_especial_motivo?: string | null
          tipo_presente?: 'relacionamento' | 'pedido_surpresa' | null
          titulo_presente?: string | null
          frase_especial?: string | null
          config_universo?: Json
          metadados_casal?: Json
          textos_abertos?: Json
          carta_texto?: string | null
          carta_assinatura?: string | null
          carta_abertura_texto?: string | null
          carta_abertura_assinatura?: string | null
          modulos_ativos?: Json
          // layout_galeria removido — funcionalidade descontinuada
          flip_cards_gerados?: Json | null
          mapa_estrelas_url?: string | null
          addon_jogo?: boolean
          progresso_jogo?: number
          email_destinatario?: string | null
          primeiro_acesso_em?: string | null
          ultimo_aviso_aniversario_em?: string | null
          codigo_protecao?: string | null
          link_hash?: string | null
          plano_tipo?: 1 | 2 | 3
          status_ativo?: boolean
          expira_em?: string | null
          created_at?: string
          updated_at?: string
          // v2 campos
          schema_version?: number
          momento_tipo?: string | null
          momento_subtipo?: string | null
          momento_outro_texto?: string | null
          data_entrega?: string | null
          apelido_destinatario?: string | null
          cidade_encontro?: string | null
          como_conheceram?: string | null
          carta_final_texto?: string | null
          carta_final_assinatura?: string | null
          addon_ceu_estelar?: boolean
          addon_momento_final?: boolean
          momento_final_pergunta?: string | null
          momento_final_label_sim?: string | null
          momento_final_label_nao?: string | null
          status_pagamento?: string
        }
        Relationships: []
      }
      fotos: {
        Row: {
          id: string
          presente_id: string
          url_storage: string
          tipo: 'capa' | 'playlist' | 'galeria'
          ordem: number
          legenda: string | null
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          url_storage: string
          tipo: 'capa' | 'playlist' | 'galeria'
          ordem?: number
          legenda?: string | null
          created_at?: string
        }
        Update: {
          url_storage?: string
          tipo?: 'capa' | 'playlist' | 'galeria'
          ordem?: number
          legenda?: string | null
        }
        Relationships: []
      }
      playlist_items: {
        Row: {
          id: string
          presente_id: string
          config: Json
          ordem: number
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          config?: Json
          ordem?: number
          created_at?: string
        }
        Update: {
          config?: Json
          ordem?: number
        }
        Relationships: []
      }
      linha_tempo: {
        Row: {
          id: string
          presente_id: string
          data_marco: string
          titulo_evento: string
          foto_url: string | null
          icone: string | null
          ordem: number
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          data_marco: string
          titulo_evento: string
          foto_url?: string | null
          icone?: string | null
          ordem?: number
          created_at?: string
        }
        Update: {
          data_marco?: string
          titulo_evento?: string
          foto_url?: string | null
          icone?: string | null
          ordem?: number
        }
        Relationships: []
      }
      conquistas: {
        Row: {
          id: string
          presente_id: string
          titulo_conquista: string
          is_personalizada: boolean
          icone_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          titulo_conquista: string
          is_personalizada?: boolean
          icone_url?: string | null
          created_at?: string
        }
        Update: {
          titulo_conquista?: string
          is_personalizada?: boolean
          icone_url?: string | null
        }
        Relationships: []
      }
      propostas: {
        Row: {
          id: string
          presente_id: string
          pergunta: string
          label_sim: string
          label_nao: string
          msg_sucesso: string | null
          foi_respondida: boolean
          resposta: 'sim' | 'nao' | null
          respondida_em: string | null
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          pergunta: string
          label_sim?: string
          label_nao?: string
          msg_sucesso?: string | null
          foi_respondida?: boolean
          resposta?: 'sim' | 'nao' | null
          respondida_em?: string | null
          created_at?: string
        }
        Update: {
          pergunta?: string
          label_sim?: string
          label_nao?: string
          msg_sucesso?: string | null
          foi_respondida?: boolean
          resposta?: 'sim' | 'nao' | null
          respondida_em?: string | null
        }
        Relationships: []
      }
      respostas_pergunta: {
        Row: {
          id: string
          presente_id: string
          formato: 'sim_nao' | 'texto_livre' | 'multipla_escolha'
          resposta: string | null
          respondida_em: string | null
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          formato: 'sim_nao' | 'texto_livre' | 'multipla_escolha'
          resposta?: string | null
          respondida_em?: string | null
          created_at?: string
        }
        Update: {
          resposta?: string | null
          respondida_em?: string | null
        }
        Relationships: []
      }
      mensagens_finais: {
        Row: {
          id: string
          presente_id: string
          texto: string
          enviada_em: string
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          texto: string
          enviada_em?: string
          created_at?: string
        }
        Update: {
          texto?: string
          enviada_em?: string
        }
        Relationships: []
      }
      pagamentos_presentes: {
        Row: {
          id: string
          presente_id: string
          tipo: 'plano' | 'addon_jogo'
          transacao_id: string | null
          valor: number
          metodo: 'pix' | 'cartao' | 'infinitepay' | 'mercadopago_pix' | 'mercadopago_cartao' | null
          status: 'pendente' | 'aprovado' | 'falhou'
          gateway_raw: Json | null
          cupom_id: string | null
          valor_desconto: number
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          tipo: 'plano' | 'addon_jogo'
          transacao_id?: string | null
          valor: number
          metodo?: 'pix' | 'cartao' | 'infinitepay' | 'mercadopago_pix' | 'mercadopago_cartao' | null
          status?: 'pendente' | 'aprovado' | 'falhou'
          gateway_raw?: Json | null
          cupom_id?: string | null
          valor_desconto?: number
          created_at?: string
        }
        Update: {
          transacao_id?: string | null
          valor?: number
          metodo?: 'pix' | 'cartao' | 'infinitepay' | 'mercadopago_pix' | 'mercadopago_cartao' | null
          status?: 'pendente' | 'aprovado' | 'falhou'
          gateway_raw?: Json | null
          cupom_id?: string | null
          valor_desconto?: number
        }
        Relationships: []
      }
      cupons: {
        Row: {
          id: string
          codigo: string
          descricao: string | null
          tipo: 'percentual' | 'fixo'
          valor: number
          minimo_compra: number
          limite_global: number
          limite_por_usuario: number
          valido_de: string
          valido_ate: string | null
          planos_validos: string[]
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          codigo: string
          descricao?: string | null
          tipo: 'percentual' | 'fixo'
          valor: number
          minimo_compra?: number
          limite_global?: number
          limite_por_usuario?: number
          valido_de?: string
          valido_ate?: string | null
          planos_validos?: string[]
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          codigo?: string
          descricao?: string | null
          tipo?: 'percentual' | 'fixo'
          valor?: number
          minimo_compra?: number
          limite_global?: number
          limite_por_usuario?: number
          valido_de?: string
          valido_ate?: string | null
          planos_validos?: string[]
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      uso_cupons: {
        Row: {
          id: string
          cupom_id: string
          usuario_id: string
          pagamento_id: string | null
          valor_original: number
          valor_desconto: number
          valor_final: number
          created_at: string
        }
        Insert: {
          id?: string
          cupom_id: string
          usuario_id: string
          pagamento_id?: string | null
          valor_original: number
          valor_desconto: number
          valor_final: number
          created_at?: string
        }
        Update: {
          cupom_id?: string
          usuario_id?: string
          pagamento_id?: string | null
          valor_original?: number
          valor_desconto?: number
          valor_final?: number
          created_at?: string
        }
        Relationships: []
      }
      processed_notifications: {
        Row: {
          id: string
          notification_id: string
          processed_at: string
        }
        Insert: {
          id?: string
          notification_id: string
          processed_at?: string
        }
        Update: {
          notification_id?: string
          processed_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      aplicar_cupom: {
        Args: {
          p_codigo: string
          p_valor_original: number
          p_plano_tipo: number
          p_usuario_id: string
        }
        Returns: Record<string, unknown>[]
      }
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
