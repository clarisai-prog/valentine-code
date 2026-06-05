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
          interval: 'month' | 'year' | 'one_time' | 'free'
          features: Json
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          plan_type: 'free' | 'pro' | 'gift'
          price_brl?: number
          interval?: 'month' | 'year' | 'one_time' | 'free'
          features?: Json
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          plan_type?: 'free' | 'pro' | 'gift'
          price_brl?: number
          interval?: 'month' | 'year' | 'one_time' | 'free'
          features?: Json
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      planos: {
        Row: {
          tipo: number
          nome: string
          preco: number
          limite_fotos: number
          limite_playlist: number
          validade_meses: number
          ativo: boolean
          ordem: number
          updated_at: string
        }
        Insert: {
          tipo: number
          nome: string
          preco: number
          limite_fotos: number
          limite_playlist: number
          validade_meses: number
          ativo?: boolean
          ordem?: number
          updated_at?: string
        }
        Update: {
          tipo?: number
          nome?: string
          preco?: number
          limite_fotos?: number
          limite_playlist?: number
          validade_meses?: number
          ativo?: boolean
          ordem?: number
          updated_at?: string
        }
        Relationships: []
      }
      recursos: {
        Row: {
          key: string
          nome: string
          preco_upsell: number
          descricao: string | null
        }
        Insert: {
          key: string
          nome: string
          preco_upsell?: number
          descricao?: string | null
        }
        Update: {
          key?: string
          nome?: string
          preco_upsell?: number
          descricao?: string | null
        }
        Relationships: []
      }
      plano_recursos: {
        Row: {
          plano_tipo: number
          recurso: string
          modo: 'off' | 'incluido' | 'upsell'
        }
        Insert: {
          plano_tipo: number
          recurso: string
          modo?: 'off' | 'incluido' | 'upsell'
        }
        Update: {
          plano_tipo?: number
          recurso?: string
          modo?: 'off' | 'incluido' | 'upsell'
        }
        Relationships: []
      }
      presente_addons: {
        Row: {
          presente_id: string
          recurso: string
        }
        Insert: {
          presente_id: string
          recurso: string
        }
        Update: {
          presente_id?: string
          recurso?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan_id: string
          status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'paused'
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
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          trial_end?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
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
          preview_aprovado_em: string | null
          destino_resultado: Json | null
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
          preview_aprovado_em?: string | null
          destino_resultado?: Json | null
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
          preview_aprovado_em?: string | null
          destino_resultado?: Json | null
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
          data_foto: string | null
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          url_storage: string
          tipo: 'capa' | 'playlist' | 'galeria'
          ordem?: number
          legenda?: string | null
          data_foto?: string | null
          created_at?: string
        }
        Update: {
          url_storage?: string
          tipo?: 'capa' | 'playlist' | 'galeria'
          ordem?: number
          legenda?: string | null
          data_foto?: string | null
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
          tipo: 'plano' | 'addon_jogo' | 'upgrade'
          plano_destino: number | null
          transacao_id: string | null
          valor: number
          metodo: 'pix' | 'cartao' | 'infinitepay' | 'mercadopago_pix' | 'mercadopago_cartao' | null
          status: 'pendente' | 'aprovado' | 'falhou'
          gateway_raw: Json | null
          cupom_id: string | null
          valor_desconto: number
          mp_payment_id: number | null
          status_detail: string | null
          payment_method_id: string | null
          payment_type_id: string | null
          transaction_amount: number | null
          net_received_amount: number | null
          total_paid_amount: number | null
          installments: number | null
          installment_amount: number | null
          date_approved: string | null
          money_release_date: string | null
          money_release_status: 'pending' | 'released' | 'blocked' | null
          payer_email: string | null
          payer_document: string | null
          payer_name: string | null
          qr_code: string | null
          ticket_url: string | null
          live_mode: boolean | null
          created_at: string
        }
        Insert: {
          id?: string
          presente_id: string
          tipo: 'plano' | 'addon_jogo' | 'upgrade'
          plano_destino?: number | null
          transacao_id?: string | null
          valor: number
          metodo?: 'pix' | 'cartao' | 'infinitepay' | 'mercadopago_pix' | 'mercadopago_cartao' | null
          status?: 'pendente' | 'aprovado' | 'falhou'
          gateway_raw?: Json | null
          cupom_id?: string | null
          valor_desconto?: number
          mp_payment_id?: number | null
          status_detail?: string | null
          payment_method_id?: string | null
          payment_type_id?: string | null
          transaction_amount?: number | null
          net_received_amount?: number | null
          total_paid_amount?: number | null
          installments?: number | null
          installment_amount?: number | null
          date_approved?: string | null
          money_release_date?: string | null
          money_release_status?: 'pending' | 'released' | 'blocked' | null
          payer_email?: string | null
          payer_document?: string | null
          payer_name?: string | null
          qr_code?: string | null
          ticket_url?: string | null
          live_mode?: boolean | null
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
          mp_payment_id?: number | null
          status_detail?: string | null
          payment_method_id?: string | null
          payment_type_id?: string | null
          transaction_amount?: number | null
          net_received_amount?: number | null
          total_paid_amount?: number | null
          installments?: number | null
          installment_amount?: number | null
          date_approved?: string | null
          money_release_date?: string | null
          money_release_status?: 'pending' | 'released' | 'blocked' | null
          payer_email?: string | null
          payer_document?: string | null
          payer_name?: string | null
          qr_code?: string | null
          ticket_url?: string | null
          live_mode?: boolean | null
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
      solicitacoes_usuario: {
        Row: {
          id: string
          pagamento_id: string
          usuario_id: string
          tipo: 'cancelamento' | 'reembolso'
          motivo: string | null
          status: 'pendente' | 'aprovado' | 'rejeitado'
          resolved_at: string | null
          resolved_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          pagamento_id: string
          usuario_id: string
          tipo: 'cancelamento' | 'reembolso'
          motivo?: string | null
          status?: 'pendente' | 'aprovado' | 'rejeitado'
          resolved_at?: string | null
          resolved_by?: string | null
          created_at?: string
        }
        Update: {
          pagamento_id?: string
          usuario_id?: string
          tipo?: 'cancelamento' | 'reembolso'
          motivo?: string | null
          status?: 'pendente' | 'aprovado' | 'rejeitado'
          resolved_at?: string | null
          resolved_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'solicitacoes_usuario_pagamento_id_fkey'
            columns: ['pagamento_id']
            isOneToOne: false
            referencedRelation: 'pagamentos_presentes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'solicitacoes_usuario_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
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
      universo_mapa_config: {
        Row: {
          universo: string
          tema: string
          cor_criador: string
          cor_destinatario: string
          mag_digital: number
          mag_impressao: number
          updated_at: string
        }
        Insert: {
          universo: string
          tema?: string
          cor_criador?: string
          cor_destinatario?: string
          mag_digital?: number
          mag_impressao?: number
          updated_at?: string
        }
        Update: {
          tema?: string
          cor_criador?: string
          cor_destinatario?: string
          mag_digital?: number
          mag_impressao?: number
          updated_at?: string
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
      processar_webhook_mp: {
        Args: {
          p_notification_id: string
          p_order_id: string
          p_payment_id: string
          p_novo_status: string
        }
        Returns: {
          result: string
          pagamento_id: string | null
          presente_id: string | null
        }[]
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
