# Auditoria Completa do Banco de Dados Supabase

> Data: 2026-05-28
> Projeto: Espaço AmOri
> Ambiente: Produção (Supabase)
> Última atualização: pós-auditoria checkout Mercado Pago (Fases 1–4)

---

## 1. Resumo Executivo

| Métrica | Valor |
|---------|-------|
| Tabelas (public) | 23 |
| Colunas (public) | 235 |
| Índices (public) | 75 |
| Políticas RLS (public) | 42 |
| Constraints (public) | 92 |
| Extensões | 5 |
| Funções | 4 |
| Triggers | 11 |
| Storage Buckets | 2 |

### ⚠️ Alertas de Limpeza

- **Tabelas vazias (0 registros):** conquistas, cupons, mensagens_finais, pagamentos_presentes, processed_notifications, respostas_pergunta, subscriptions, uploads, uso_cupons
- **Tabelas com poucos registros (< 5):** admin_action_logs (3), linha_tempo (4), loved_songs (3), profiles (2), project_acceptances (1), projects (1), propostas (1), quiz_responses (3)
- **Tabelas sem políticas RLS:** processed_notifications (tabela de controle interno — avaliar se necessita RLS)
- **Tabelas sem índices explícitos:** Nenhuma


---

## 2. Tabelas do Schema Public

| Tabela | Registros | Tipo |
|--------|-----------|------|
| admin_action_logs | 3 | BASE TABLE |
| analytics_events | 438 | BASE TABLE |
| conquistas | 0 | BASE TABLE |
| cupons | 0 | BASE TABLE |
| fotos | 27 | BASE TABLE |
| linha_tempo | 4 | BASE TABLE |
| loved_songs | 3 | BASE TABLE |
| mensagens_finais | 0 | BASE TABLE |
| pagamentos_presentes | 0 | BASE TABLE |
| plans | 7 | BASE TABLE |
| playlist_items | 6 | BASE TABLE |
| presentes | 9 | BASE TABLE |
| processed_notifications | 0 | BASE TABLE |
| profiles | 2 | BASE TABLE |
| project_acceptances | 1 | BASE TABLE |
| project_sections | 10 | BASE TABLE |
| projects | 1 | BASE TABLE |
| propostas | 1 | BASE TABLE |
| quiz_responses | 3 | BASE TABLE |
| respostas_pergunta | 0 | BASE TABLE |
| subscriptions | 0 | BASE TABLE |
| uploads | 0 | BASE TABLE |
| uso_cupons | 0 | BASE TABLE |

### Observações
- Tabelas vazias podem ser de funcionalidades não lançadas ou legado: **conquistas, cupons, mensagens_finais, pagamentos_presentes, processed_notifications, respostas_pergunta, subscriptions, uploads, uso_cupons**
- Tabelas com baixa volumetria (teste/dev?): **admin_action_logs (3), linha_tempo (4), loved_songs (3), profiles (2), project_acceptances (1), projects (1), propostas (1), quiz_responses (3)**

---

## 3. Colunas por Tabela (Schema Public)

### admin_action_logs

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| admin_id | uuid | NO |  | NO |
| action | text | NO |  | NO |
| target_table | text | YES |  | NO |
| target_id | uuid | YES |  | NO |
| details | jsonb | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### analytics_events

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| project_id | uuid | NO |  | NO |
| event | text | NO |  | NO |
| properties | jsonb | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### conquistas

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| presente_id | uuid | NO |  | NO |
| titulo_conquista | text | NO |  | NO |
| is_personalizada | boolean | NO | ✓ | NO |
| icone_url | text | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### cupons

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| codigo | text | NO |  | NO |
| descricao | text | YES |  | NO |
| tipo | text | NO |  | NO |
| valor | numeric | NO |  | NO |
| minimo_compra | numeric | NO | ✓ | NO |
| limite_global | integer | NO | ✓ | NO |
| limite_por_usuario | integer | NO | ✓ | NO |
| valido_de | timestamp with time zone | NO | ✓ | NO |
| valido_ate | timestamp with time zone | YES |  | NO |
| planos_validos | ARRAY | NO | ✓ | NO |
| ativo | boolean | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |

---

### fotos

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| presente_id | uuid | NO |  | NO |
| url_storage | text | NO |  | NO |
| tipo | text | NO |  | NO |
| ordem | integer | NO | ✓ | NO |
| legenda | text | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### linha_tempo

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| presente_id | uuid | NO |  | NO |
| data_marco | date | NO |  | NO |
| titulo_evento | text | NO |  | NO |
| foto_url | text | YES |  | NO |
| icone | text | YES |  | NO |
| ordem | integer | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### loved_songs

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| project_id | uuid | NO |  | NO |
| song_index | integer | NO |  | NO |
| song_title | text | NO |  | NO |
| loved_at | timestamp with time zone | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |

---

### mensagens_finais

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| presente_id | uuid | NO |  | NO |
| texto | text | NO |  | NO |
| enviada_em | timestamp with time zone | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### pagamentos_presentes

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| presente_id | uuid | NO |  | NO |
| tipo | text | NO |  | NO |
| transacao_id | text | YES |  | NO |
| valor | numeric | NO |  | NO |
| metodo | text | YES |  | NO |
| status | text | NO | ✓ | NO |
| gateway_raw | jsonb | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| cupom_id | uuid | YES |  | NO |
| valor_desconto | numeric | NO | ✓ | NO |

---

### plans

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | text | NO |  | NO |
| name | text | NO |  | NO |
| plan_type | USER-DEFINED | NO |  | NO |
| price_brl | numeric | NO | ✓ | NO |
| interval | text | YES |  | NO |
| pagbank_plan_id | text | YES |  | NO |
| project_limit | integer | NO | ✓ | NO |
| themes_allowed | ARRAY | NO | ✓ | NO |
| features | jsonb | NO | ✓ | NO |
| active | boolean | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |

---

### playlist_items

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| presente_id | uuid | NO |  | NO |
| config | jsonb | NO | ✓ | NO |
| ordem | integer | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### presentes

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| usuario_id | uuid | NO |  | NO |
| nome_criador | text | NO |  | NO |
| nasc_criador | character varying(5) | YES |  | NO |
| signo_criador | text | YES |  | NO |
| nome_destinatario | text | NO |  | NO |
| nasc_destinatario | character varying(5) | YES |  | NO |
| signo_destinatario | text | YES |  | NO |
| marco_zero_data | date | YES |  | NO |
| data_especial | date | YES |  | NO |
| data_especial_tipo | text | YES |  | NO |
| data_especial_motivo | text | YES |  | NO |
| tipo_presente | text | YES |  | NO |
| titulo_presente | text | YES |  | NO |
| frase_especial | text | YES |  | NO |
| config_universo | jsonb | NO | ✓ | NO |
| metadados_casal | jsonb | NO | ✓ | NO |
| textos_abertos | jsonb | NO | ✓ | NO |
| carta_texto | text | YES |  | NO |
| carta_assinatura | text | YES |  | NO |
| modulos_ativos | jsonb | NO | ✓ | NO |
| layout_galeria | text | NO | ✓ | NO |
| flip_cards_gerados | jsonb | YES |  | NO |
| mapa_estrelas_url | text | YES |  | NO |
| addon_jogo | boolean | NO | ✓ | NO |
| progresso_jogo | smallint | NO | ✓ | NO |
| email_destinatario | text | YES |  | NO |
| primeiro_acesso_em | timestamp with time zone | YES |  | NO |
| ultimo_aviso_aniversario_em | timestamp with time zone | YES |  | NO |
| codigo_protecao | text | YES |  | NO |
| link_hash | text | YES |  | NO |
| plano_tipo | smallint | NO | ✓ | NO |
| status_ativo | boolean | NO | ✓ | NO |
| expira_em | timestamp with time zone | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |
| schema_version | integer | NO | ✓ | NO |
| momento_tipo | text | YES |  | NO |
| data_entrega | date | YES |  | NO |
| apelido_destinatario | text | YES |  | NO |
| status_pagamento | text | NO | ✓ | NO |
| addon_ceu_estelar | boolean | NO | ✓ | NO |
| addon_momento_final | boolean | NO | ✓ | NO |
| momento_subtipo | text | YES |  | NO |
| momento_outro_texto | text | YES |  | NO |
| cidade_encontro | text | YES |  | NO |
| como_conheceram | text | YES |  | NO |
| carta_abertura_texto | text | YES |  | NO |
| carta_abertura_assinatura | text | YES |  | NO |
| carta_final_texto | text | YES |  | NO |
| carta_final_assinatura | text | YES |  | NO |
| momento_final_pergunta | text | YES |  | NO |
| momento_final_label_sim | text | YES | ✓ | NO |
| momento_final_label_nao | text | YES | ✓ | NO |

---

### processed_notifications

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| notification_id | text | NO |  | NO |
| processed_at | timestamp with time zone | NO | ✓ | NO |

---

### profiles

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO |  | NO |
| email | text | NO |  | NO |
| full_name | text | YES |  | NO |
| metadata | jsonb | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |
| role | text | NO | ✓ | NO |
| nasc_dia_mes | character varying(5) | YES |  | NO |
| telefone | text | YES |  | NO |

---

### project_acceptances

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| project_id | uuid | NO |  | NO |
| answer | text | NO |  | NO |
| message | text | YES |  | NO |
| answered_at | timestamp with time zone | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |

---

### project_sections

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| project_id | uuid | NO |  | NO |
| type | text | NO |  | NO |
| order | integer | NO |  | NO |
| config | jsonb | NO |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |

---

### projects

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| owner_id | uuid | YES |  | NO |
| slug | text | NO |  | NO |
| sender_name | text | NO |  | NO |
| recipient_name | text | NO |  | NO |
| theme | text | NO |  | NO |
| status | text | NO | ✓ | NO |
| media | jsonb | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |
| relationship_date | timestamp with time zone | YES |  | NO |
| relationship_city | text | YES |  | NO |

---

### propostas

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| presente_id | uuid | NO |  | NO |
| pergunta | text | NO |  | NO |
| label_sim | text | NO | ✓ | NO |
| label_nao | text | NO | ✓ | NO |
| msg_sucesso | text | YES |  | NO |
| foi_respondida | boolean | NO | ✓ | NO |
| resposta | text | YES |  | NO |
| respondida_em | timestamp with time zone | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### quiz_responses

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| project_id | uuid | NO |  | NO |
| question_id | text | NO |  | NO |
| emoji | text | YES |  | NO |
| label | text | YES |  | NO |
| answered_at | timestamp with time zone | NO | ✓ | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |

---

### respostas_pergunta

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| presente_id | uuid | NO |  | NO |
| formato | text | NO |  | NO |
| resposta | text | YES |  | NO |
| respondida_em | timestamp with time zone | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |

---

### subscriptions

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| user_id | uuid | NO |  | NO |
| plan_id | text | NO |  | NO |
| status | USER-DEFINED | NO |  | NO |
| pagbank_subscription_id | text | YES |  | NO |
| pagbank_order_id | text | YES |  | NO |
| pagbank_charge_id | text | YES |  | NO |
| current_period_start | timestamp with time zone | YES |  | NO |
| current_period_end | timestamp with time zone | YES |  | NO |
| cancel_at_period_end | boolean | NO | ✓ | NO |
| canceled_at | timestamp with time zone | YES |  | NO |
| trial_end | timestamp with time zone | YES |  | NO |
| metadata | jsonb | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |

---

### uploads

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| owner_id | uuid | NO |  | NO |
| bucket | text | NO |  | NO |
| path | text | NO |  | NO |
| mime_type | text | NO |  | NO |
| size | integer | NO |  | NO |
| metadata | jsonb | YES |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |
| updated_at | timestamp with time zone | NO | ✓ | NO |

---

### uso_cupons

| Coluna | Tipo | Nullable | Default | Identity |
|--------|------|----------|---------|----------|
| id | uuid | NO | ✓ | NO |
| cupom_id | uuid | NO |  | NO |
| usuario_id | uuid | NO |  | NO |
| pagamento_id | uuid | YES |  | NO |
| valor_original | numeric | NO |  | NO |
| valor_desconto | numeric | NO |  | NO |
| valor_final | numeric | NO |  | NO |
| created_at | timestamp with time zone | NO | ✓ | NO |


---

## 4. Índices (Schema Public)

| Tabela | Índice | Definição |
|--------|--------|-----------|
| admin_action_logs | admin_action_logs_pkey | `CREATE UNIQUE INDEX admin_action_logs_pkey ON public.admin_action_logs USING btree (id)` |
| admin_action_logs | idx_admin_logs_admin_id | `CREATE INDEX idx_admin_logs_admin_id ON public.admin_action_logs USING btree (admin_id)` |
| admin_action_logs | idx_admin_logs_created_at | `CREATE INDEX idx_admin_logs_created_at ON public.admin_action_logs USING btree (created_at DESC)` |
| analytics_events | analytics_events_pkey | `CREATE UNIQUE INDEX analytics_events_pkey ON public.analytics_events USING btree (id)` |
| analytics_events | idx_analytics_event | `CREATE INDEX idx_analytics_event ON public.analytics_events USING btree (event)` |
| analytics_events | idx_analytics_project_event_time | `CREATE INDEX idx_analytics_project_event_time ON public.analytics_events USING btree (project_id, event, created_at DESC)` |
| analytics_events | idx_analytics_project_id | `CREATE INDEX idx_analytics_project_id ON public.analytics_events USING btree (project_id)` |
| conquistas | conquistas_pkey | `CREATE UNIQUE INDEX conquistas_pkey ON public.conquistas USING btree (id)` |
| conquistas | idx_conquistas_presente_id | `CREATE INDEX idx_conquistas_presente_id ON public.conquistas USING btree (presente_id)` |
| cupons | cupons_codigo_key | `CREATE UNIQUE INDEX cupons_codigo_key ON public.cupons USING btree (codigo)` |
| cupons | cupons_pkey | `CREATE UNIQUE INDEX cupons_pkey ON public.cupons USING btree (id)` |
| cupons | idx_cupons_ativo | `CREATE INDEX idx_cupons_ativo ON public.cupons USING btree (ativo, valido_de, valido_ate)` |
| cupons | idx_cupons_codigo | `CREATE INDEX idx_cupons_codigo ON public.cupons USING btree (codigo)` |
| fotos | fotos_pkey | `CREATE UNIQUE INDEX fotos_pkey ON public.fotos USING btree (id)` |
| fotos | idx_fotos_presente_id | `CREATE INDEX idx_fotos_presente_id ON public.fotos USING btree (presente_id)` |
| linha_tempo | idx_linha_tempo_presente_id | `CREATE INDEX idx_linha_tempo_presente_id ON public.linha_tempo USING btree (presente_id)` |
| linha_tempo | linha_tempo_pkey | `CREATE UNIQUE INDEX linha_tempo_pkey ON public.linha_tempo USING btree (id)` |
| loved_songs | idx_loved_songs_project_id | `CREATE INDEX idx_loved_songs_project_id ON public.loved_songs USING btree (project_id)` |
| loved_songs | idx_loved_songs_project_loved | `CREATE INDEX idx_loved_songs_project_loved ON public.loved_songs USING btree (project_id, loved_at DESC)` |
| loved_songs | loved_songs_pkey | `CREATE UNIQUE INDEX loved_songs_pkey ON public.loved_songs USING btree (id)` |
| loved_songs | loved_songs_unique_song | `CREATE UNIQUE INDEX loved_songs_unique_song ON public.loved_songs USING btree (project_id, song_index)` |
| mensagens_finais | idx_mensagens_finais_presente_id | `CREATE INDEX idx_mensagens_finais_presente_id ON public.mensagens_finais USING btree (presente_id)` |
| mensagens_finais | mensagens_finais_pkey | `CREATE UNIQUE INDEX mensagens_finais_pkey ON public.mensagens_finais USING btree (id)` |
| mensagens_finais | mensagens_finais_presente_id_key | `CREATE UNIQUE INDEX mensagens_finais_presente_id_key ON public.mensagens_finais USING btree (presente_id)` |
| pagamentos_presentes | idx_pagamentos_cupom_id | `CREATE INDEX idx_pagamentos_cupom_id ON public.pagamentos_presentes USING btree (cupom_id)` |
| pagamentos_presentes | idx_pagamentos_presente_id | `CREATE INDEX idx_pagamentos_presente_id ON public.pagamentos_presentes USING btree (presente_id)` |
| pagamentos_presentes | idx_pagamentos_status | `CREATE INDEX idx_pagamentos_status ON public.pagamentos_presentes USING btree (status)` |
| pagamentos_presentes | pagamentos_presentes_pkey | `CREATE UNIQUE INDEX pagamentos_presentes_pkey ON public.pagamentos_presentes USING btree (id)` |
| plans | plans_pagbank_plan_id_key | `CREATE UNIQUE INDEX plans_pagbank_plan_id_key ON public.plans USING btree (pagbank_plan_id)` |
| plans | plans_pkey | `CREATE UNIQUE INDEX plans_pkey ON public.plans USING btree (id)` |
| playlist_items | idx_playlist_items_presente_id | `CREATE INDEX idx_playlist_items_presente_id ON public.playlist_items USING btree (presente_id)` |
| playlist_items | playlist_items_pkey | `CREATE UNIQUE INDEX playlist_items_pkey ON public.playlist_items USING btree (id)` |
| presentes | idx_presentes_data_entrega | `CREATE INDEX idx_presentes_data_entrega ON public.presentes USING btree (data_entrega) WHERE (data_entrega IS NOT NULL)` |
| presentes | idx_presentes_link_hash | `CREATE INDEX idx_presentes_link_hash ON public.presentes USING btree (link_hash)` |
| presentes | idx_presentes_status | `CREATE INDEX idx_presentes_status ON public.presentes USING btree (status_ativo, expira_em)` |
| presentes | idx_presentes_usuario_id | `CREATE INDEX idx_presentes_usuario_id ON public.presentes USING btree (usuario_id)` |
| presentes | presentes_link_hash_key | `CREATE UNIQUE INDEX presentes_link_hash_key ON public.presentes USING btree (link_hash)` |
| presentes | presentes_pkey | `CREATE UNIQUE INDEX presentes_pkey ON public.presentes USING btree (id)` |
| processed_notifications | idx_processed_notifications_lookup | `CREATE INDEX idx_processed_notifications_lookup ON public.processed_notifications USING btree (notification_id)` |
| processed_notifications | idx_processed_notifications_processed_at | `CREATE INDEX idx_processed_notifications_processed_at ON public.processed_notifications USING btree (processed_at)` |
| processed_notifications | processed_notifications_notification_id_key | `CREATE UNIQUE INDEX processed_notifications_notification_id_key ON public.processed_notifications USING btree (notification_id)` |
| processed_notifications | processed_notifications_pkey | `CREATE UNIQUE INDEX processed_notifications_pkey ON public.processed_notifications USING btree (id)` |
| profiles | profiles_email_key | `CREATE UNIQUE INDEX profiles_email_key ON public.profiles USING btree (email)` |
| profiles | profiles_pkey | `CREATE UNIQUE INDEX profiles_pkey ON public.profiles USING btree (id)` |
| project_acceptances | idx_acceptances_project_id | `CREATE INDEX idx_acceptances_project_id ON public.project_acceptances USING btree (project_id)` |
| project_acceptances | project_acceptances_pkey | `CREATE UNIQUE INDEX project_acceptances_pkey ON public.project_acceptances USING btree (id)` |
| project_acceptances | project_acceptances_unique_project | `CREATE UNIQUE INDEX project_acceptances_unique_project ON public.project_acceptances USING btree (project_id)` |
| project_sections | idx_sections_project_id | `CREATE INDEX idx_sections_project_id ON public.project_sections USING btree (project_id)` |
| project_sections | project_sections_pkey | `CREATE UNIQUE INDEX project_sections_pkey ON public.project_sections USING btree (id)` |
| project_sections | project_sections_project_id_order_key | `CREATE UNIQUE INDEX project_sections_project_id_order_key ON public.project_sections USING btree (project_id, "order")` |
| projects | idx_projects_owner_created | `CREATE INDEX idx_projects_owner_created ON public.projects USING btree (owner_id, created_at DESC)` |
| projects | idx_projects_owner_id | `CREATE INDEX idx_projects_owner_id ON public.projects USING btree (owner_id)` |
| projects | idx_projects_slug | `CREATE INDEX idx_projects_slug ON public.projects USING btree (slug)` |
| projects | projects_pkey | `CREATE UNIQUE INDEX projects_pkey ON public.projects USING btree (id)` |
| projects | projects_slug_key | `CREATE UNIQUE INDEX projects_slug_key ON public.projects USING btree (slug)` |
| propostas | idx_propostas_presente_id | `CREATE INDEX idx_propostas_presente_id ON public.propostas USING btree (presente_id)` |
| propostas | propostas_pkey | `CREATE UNIQUE INDEX propostas_pkey ON public.propostas USING btree (id)` |
| propostas | propostas_presente_id_key | `CREATE UNIQUE INDEX propostas_presente_id_key ON public.propostas USING btree (presente_id)` |
| quiz_responses | idx_quiz_responses_project_answered | `CREATE INDEX idx_quiz_responses_project_answered ON public.quiz_responses USING btree (project_id, answered_at)` |
| quiz_responses | idx_quiz_responses_project_id | `CREATE INDEX idx_quiz_responses_project_id ON public.quiz_responses USING btree (project_id)` |
| quiz_responses | quiz_responses_pkey | `CREATE UNIQUE INDEX quiz_responses_pkey ON public.quiz_responses USING btree (id)` |
| quiz_responses | quiz_responses_unique_question | `CREATE UNIQUE INDEX quiz_responses_unique_question ON public.quiz_responses USING btree (project_id, question_id)` |
| respostas_pergunta | idx_respostas_pergunta_presente_id | `CREATE INDEX idx_respostas_pergunta_presente_id ON public.respostas_pergunta USING btree (presente_id)` |
| respostas_pergunta | respostas_pergunta_pkey | `CREATE UNIQUE INDEX respostas_pergunta_pkey ON public.respostas_pergunta USING btree (id)` |
| respostas_pergunta | respostas_pergunta_presente_id_key | `CREATE UNIQUE INDEX respostas_pergunta_presente_id_key ON public.respostas_pergunta USING btree (presente_id)` |
| subscriptions | idx_subscriptions_pagbank_order | `CREATE INDEX idx_subscriptions_pagbank_order ON public.subscriptions USING btree (pagbank_order_id)` |
| subscriptions | idx_subscriptions_status | `CREATE INDEX idx_subscriptions_status ON public.subscriptions USING btree (status)` |
| subscriptions | idx_subscriptions_user_id | `CREATE INDEX idx_subscriptions_user_id ON public.subscriptions USING btree (user_id)` |
| subscriptions | subscriptions_pagbank_subscription_id_key | `CREATE UNIQUE INDEX subscriptions_pagbank_subscription_id_key ON public.subscriptions USING btree (pagbank_subscription_id)` |
| subscriptions | subscriptions_pkey | `CREATE UNIQUE INDEX subscriptions_pkey ON public.subscriptions USING btree (id)` |
| uploads | idx_uploads_owner_id | `CREATE INDEX idx_uploads_owner_id ON public.uploads USING btree (owner_id)` |
| uploads | uploads_pkey | `CREATE UNIQUE INDEX uploads_pkey ON public.uploads USING btree (id)` |
| uso_cupons | idx_uso_cupons_cupom | `CREATE INDEX idx_uso_cupons_cupom ON public.uso_cupons USING btree (cupom_id)` |
| uso_cupons | idx_uso_cupons_usuario | `CREATE INDEX idx_uso_cupons_usuario ON public.uso_cupons USING btree (usuario_id)` |
| uso_cupons | uso_cupons_pkey | `CREATE UNIQUE INDEX uso_cupons_pkey ON public.uso_cupons USING btree (id)` |

---

## 5. Políticas RLS (Schema Public)

| Tabela | Política | Permissive | Roles | Comando | Qual | With Check |
|--------|----------|------------|-------|---------|------|------------|
| admin_action_logs | admin_logs_insert | PERMISSIVE | {public} | INSERT |  | ✓ |
| admin_action_logs | admin_logs_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| analytics_events | analytics_anon_insert_published | PERMISSIVE | {public} | INSERT |  | ✓ |
| analytics_events | analytics_owner_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| conquistas | conquistas_crud_criador | PERMISSIVE | {public} | ALL | ✓ |  |
| conquistas | conquistas_select_destinatario | PERMISSIVE | {public} | SELECT | ✓ |  |
| cupons | cupons_public_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| fotos | fotos_crud_criador | PERMISSIVE | {public} | ALL | ✓ |  |
| fotos | fotos_select_destinatario | PERMISSIVE | {public} | SELECT | ✓ |  |
| linha_tempo | linha_tempo_crud_criador | PERMISSIVE | {public} | ALL | ✓ |  |
| linha_tempo | linha_tempo_select_destinatario | PERMISSIVE | {public} | SELECT | ✓ |  |
| loved_songs | loved_anon_insert_published | PERMISSIVE | {public} | INSERT |  | ✓ |
| loved_songs | loved_owner_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| mensagens_finais | mensagens_insert_destinatario | PERMISSIVE | {public} | INSERT |  | ✓ |
| mensagens_finais | mensagens_select_criador | PERMISSIVE | {public} | SELECT | ✓ |  |
| pagamentos_presentes | pagamentos_select_criador | PERMISSIVE | {public} | SELECT | ✓ |  |
| plans | plans_public_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| playlist_items | playlist_crud_criador | PERMISSIVE | {public} | ALL | ✓ |  |
| playlist_items | playlist_select_destinatario | PERMISSIVE | {public} | SELECT | ✓ |  |
| presentes | presentes_crud_criador | PERMISSIVE | {public} | ALL | ✓ | ✓ |
| presentes | presentes_select_destinatario | PERMISSIVE | {public} | SELECT | ✓ |  |
| presentes | presentes_update_email_destinatario | PERMISSIVE | {public} | UPDATE | ✓ | ✓ |
| profiles | profiles_self_read_write | PERMISSIVE | {public} | ALL | ✓ | ✓ |
| project_acceptances | acceptance_anon_insert_published | PERMISSIVE | {public} | INSERT |  | ✓ |
| project_acceptances | acceptance_owner_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| project_sections | sections_owner_modify | PERMISSIVE | {public} | ALL | ✓ | ✓ |
| project_sections | sections_public_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| projects | projects_owner_delete | PERMISSIVE | {public} | DELETE | ✓ |  |
| projects | projects_owner_insert | PERMISSIVE | {public} | INSERT |  | ✓ |
| projects | projects_owner_modify | PERMISSIVE | {public} | UPDATE | ✓ | ✓ |
| projects | projects_public_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| propostas | propostas_criador | PERMISSIVE | {public} | ALL | ✓ |  |
| propostas | propostas_select_destinatario | PERMISSIVE | {public} | SELECT | ✓ |  |
| propostas | propostas_update_destinatario | PERMISSIVE | {public} | UPDATE | ✓ |  |
| quiz_responses | quiz_anon_insert_published | PERMISSIVE | {public} | INSERT |  | ✓ |
| quiz_responses | quiz_anon_update_published | PERMISSIVE | {public} | UPDATE | ✓ | ✓ |
| quiz_responses | quiz_owner_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| respostas_pergunta | respostas_insert_destinatario | PERMISSIVE | {public} | INSERT |  | ✓ |
| respostas_pergunta | respostas_select_criador | PERMISSIVE | {public} | SELECT | ✓ |  |
| subscriptions | subscriptions_owner_select | PERMISSIVE | {public} | SELECT | ✓ |  |
| uploads | uploads_owner_read_write | PERMISSIVE | {public} | ALL | ✓ | ✓ |
| uso_cupons | uso_cupons_owner_select | PERMISSIVE | {public} | SELECT | ✓ |  |

---

## 6. Constraints (Schema Public)

| Tabela | Constraint | Tipo |
|--------|------------|------|
| - | cardinal_number_domain_check | c |
| - | yes_or_no_check | c |
| admin_action_logs | admin_action_logs_admin_id_fkey | f |
| admin_action_logs | admin_action_logs_pkey | p |
| analytics_events | analytics_events_event_check | c |
| analytics_events | analytics_events_pkey | p |
| analytics_events | analytics_events_project_id_fkey | f |
| conquistas | conquistas_pkey | p |
| conquistas | conquistas_presente_id_fkey | f |
| cupons | cupons_codigo_key | u |
| cupons | cupons_pkey | p |
| cupons | cupons_tipo_check | c |
| fotos | fotos_pkey | p |
| fotos | fotos_presente_id_fkey | f |
| fotos | fotos_tipo_check | c |
| linha_tempo | linha_tempo_pkey | p |
| linha_tempo | linha_tempo_presente_id_fkey | f |
| loved_songs | loved_songs_pkey | p |
| loved_songs | loved_songs_project_id_fkey | f |
| loved_songs | loved_songs_unique_song | u |
| mensagens_finais | mensagens_finais_pkey | p |
| mensagens_finais | mensagens_finais_presente_id_fkey | f |
| mensagens_finais | mensagens_finais_presente_id_key | u |
| pagamentos_presentes | pagamentos_presentes_cupom_id_fkey | f |
| pagamentos_presentes | pagamentos_presentes_metodo_check | c | check (metodo in ('pix','cartao','infinitepay','mercadopago_pix','mercadopago_cartao')) |
| pagamentos_presentes | pagamentos_presentes_pkey | p |
| pagamentos_presentes | pagamentos_presentes_presente_id_fkey | f |
| pagamentos_presentes | pagamentos_presentes_status_check | c |
| pagamentos_presentes | pagamentos_presentes_tipo_check | c |
| plans | plans_interval_check | c |
| plans | plans_pagbank_plan_id_key | u |
| plans | plans_pkey | p |
| playlist_items | playlist_items_pkey | p |
| playlist_items | playlist_items_presente_id_fkey | f |
| presentes | presentes_data_especial_tipo_check | c |
| presentes | presentes_layout_galeria_check | c |
| presentes | presentes_link_hash_key | u |
| presentes | presentes_nasc_criador_check | c |
| presentes | presentes_nasc_destinatario_check | c |
| presentes | presentes_pkey | p |
| presentes | presentes_plano_tipo_check | c |
| presentes | presentes_progresso_jogo_check | c |
| presentes | presentes_tipo_presente_check | c |
| presentes | presentes_usuario_id_fkey | f |
| processed_notifications | processed_notifications_notification_id_key | u |
| processed_notifications | processed_notifications_pkey | p |
| profiles | profiles_email_key | u |
| profiles | profiles_id_fkey | f |
| profiles | profiles_nasc_dia_mes_check | c |
| profiles | profiles_pkey | p |
| profiles | profiles_role_check | c |
| project_acceptances | project_acceptances_answer_check | c |
| project_acceptances | project_acceptances_pkey | p |
| project_acceptances | project_acceptances_project_id_fkey | f |
| project_acceptances | project_acceptances_unique_project | u |
| project_sections | project_sections_order_check | c |
| project_sections | project_sections_pkey | p |
| project_sections | project_sections_project_id_fkey | f |
| project_sections | project_sections_project_id_order_key | u |
| project_sections | project_sections_type_check | c |
| projects | projects_owner_id_fkey | f |
| projects | projects_pkey | p |
| projects | projects_slug_key | u |
| projects | projects_status_check | c |
| projects | projects_theme_check | c |
| propostas | propostas_pkey | p |
| propostas | propostas_presente_id_fkey | f |
| propostas | propostas_presente_id_key | u |
| propostas | propostas_resposta_check | c |
| quiz_responses | quiz_responses_pkey | p |
| quiz_responses | quiz_responses_project_id_fkey | f |
| quiz_responses | quiz_responses_unique_question | u |
| realtime.messages | messages_pkey | p |
| realtime.schema_migrations | schema_migrations_pkey | p |
| realtime.subscription | pk_subscription | p |
| realtime.subscription | subscription_action_filter_check | c |
| respostas_pergunta | respostas_pergunta_formato_check | c |
| respostas_pergunta | respostas_pergunta_pkey | p |
| respostas_pergunta | respostas_pergunta_presente_id_fkey | f |
| respostas_pergunta | respostas_pergunta_presente_id_key | u |
| subscriptions | subscriptions_pagbank_subscription_id_key | u |
| subscriptions | subscriptions_pkey | p |
| subscriptions | subscriptions_plan_id_fkey | f |
| subscriptions | subscriptions_user_id_fkey | f |
| supabase_migrations.schema_migrations | schema_migrations_pkey | p |
| uploads | uploads_owner_id_fkey | f |
| uploads | uploads_pkey | p |
| uso_cupons | uso_cupons_cupom_id_fkey | f |
| uso_cupons | uso_cupons_pagamento_id_fkey | f |
| uso_cupons | uso_cupons_pkey | p |
| uso_cupons | uso_cupons_usuario_id_fkey | f |
| vault.secrets | secrets_pkey | p |

**Resumo por tipo:**
- CHECK: 26
- FOREIGN KEY: 24
- PRIMARY KEY: 28
- UNIQUE: 14

---

## 7. Extensões Instaladas

- pg_stat_statements (v1.11, schema: extensions)
- pgcrypto (v1.3, schema: extensions)
- plpgsql (v1.0, schema: pg_catalog)
- supabase_vault (v0.3.1, schema: vault)
- uuid-ossp (v1.1, schema: extensions)

---

## 8. Funções

- aplicar_cupom (FUNCTION, retorna: record — validação atômica de cupom com limite global/usuário)
- get_active_project_count (FUNCTION, retorna: integer)
- get_user_plan (FUNCTION, retorna: text)
- rls_auto_enable (FUNCTION, retorna: event_trigger)
- set_updated_at (FUNCTION, retorna: trigger)

---

## 9. Triggers

- trg_cupons_updated_at ON cupons (UPDATE)
- trg_loved_songs_updated_at ON loved_songs (UPDATE)
- trg_plans_updated_at ON plans (UPDATE)
- trg_presentes_updated_at ON presentes (UPDATE)
- trg_profiles_updated_at ON profiles (UPDATE)
- trg_project_acceptances_updated_at ON project_acceptances (UPDATE)
- trg_project_sections_updated_at ON project_sections (UPDATE)
- trg_projects_updated_at ON projects (UPDATE)
- trg_quiz_responses_updated_at ON quiz_responses (UPDATE)
- trg_subscriptions_updated_at ON subscriptions (UPDATE)
- trg_uploads_updated_at ON uploads (UPDATE)

---

## 10. Storage Buckets

- media (public: true)
- fotos-presentes (public: true)

---

## 11. Recomendações de Limpeza e Otimização

### 11.1 Tabelas Potencialmente Inutilizadas
- **conquistas**: 0 registros. Verificar se é legado ou funcionalidade não lançada.
- **cupons**: 0 registros. Verificar se é legado ou funcionalidade não lançada.
- **mensagens_finais**: 0 registros. Verificar se é legado ou funcionalidade não lançada.
- **pagamentos_presentes**: 0 registros. Verificar se é legado ou funcionalidade não lançada.
- **processed_notifications**: 0 registros. Verificar se é legado ou funcionalidade não lançada.
- **respostas_pergunta**: 0 registros. Verificar se é legado ou funcionalidade não lançada.
- **subscriptions**: 0 registros. Verificar se é legado ou funcionalidade não lançada.
- **uploads**: 0 registros. Verificar se é legado ou funcionalidade não lançada.
- **uso_cupons**: 0 registros. Verificar se é legado ou funcionalidade não lançada.

### 11.2 Revisão de RLS
- **processed_notifications**: sem políticas RLS. Verificar se a tabela deve ser protegida.

### 11.3 Índices
- Todas as tabelas possuem índices.

### 11.4 Campos Suspeitos
- Nenhum campo com naming suspeito.

### 11.5 Coerência com o Código (db-types.ts)

| Verificação | Status | Detalhes |
|-------------|--------|----------|
| Tabelas no banco vs db-types | 22/23 alinhadas | `processed_notifications` estava no banco mas faltava no tipo |
| Tabelas no db-types vs banco | 22/22 alinhadas | Nenhuma tabela órfã no tipo |
| Tabelas usadas no código vs banco | 14/14 alinhadas | Todas as tabelas referenciadas existem |
| Colunas em `presentes` | ✅ Corrigido | `carta_abertura_texto`, `carta_abertura_assinatura`, `carta_final_texto`, `carta_final_assinatura` — todos alinhados |

**Correções aplicadas (sessão 2026-05-27):**
- Adicionada tabela `processed_notifications` ao `lib/db-types.ts`
- Adicionadas colunas `carta_abertura_texto`, `carta_abertura_assinatura`, `carta_final_texto`, `carta_final_assinatura` à tabela `presentes` no `lib/db-types.ts`
- Removidos casts `as any` de `processed_notifications` no código (4 ocorrências)
- Atualizado mock data em `app/admin/simular/_mockData.ts`
- Build TypeScript validado com sucesso

**Correções aplicadas (sessão 2026-05-28 — auditoria checkout Mercado Pago):**
- Migration `014_atualiza_metodo_check.sql`: check constraint de `pagamentos_presentes.metodo` aceita `mercadopago_pix`, `mercadopago_cartao`, `infinitepay`
- Migration `015_cupom_atomic.sql`: function `aplicar_cupom()` para validação atômica de cupom (resolve race condition)
- Migration `016_rename_gateway_raw.sql`: coluna `pagbank_order` renomeada para `gateway_raw` em `pagamentos_presentes`
- Deduplicação de webhook via `processed_notifications` ativada
- FK bug em `uso_cupons.usuario_id` corrigido (busca `presentes.usuario_id`)

**Verificação de coerência v1/v2 das cartas (2026-05-27):**
| Campo banco | Campo código (wizard) | Campo código (experiência pública) | Status |
|-------------|----------------------|-------------------------------------|--------|
| `carta_texto` | `carta_texto` (legado, sincronizado com abertura) | `carta.texto` (TelaDesbloqueioPage.tsx:162) | ✅ |
| `carta_assinatura` | `carta_assinatura` (legado, sincronizado com abertura) | `cartaFinal.assinatura` (fallback) | ✅ |
| `carta_abertura_texto` | `carta_abertura_texto` (v2) | `carta.texto` (com fallback para `carta_texto`) | ✅ |
| `carta_abertura_assinatura` | `carta_abertura_assinatura` (v2) | `carta.assinatura` (com fallback para `carta_assinatura`) | ✅ |
| `carta_final_texto` | `carta_final_texto` (v2) | `cartaFinal.texto` | ✅ |
| `carta_final_assinatura` | `carta_final_assinatura` (v2) | `cartaFinal.assinatura` (com fallback para `carta_assinatura`) | ✅ |

### 11.6 Outras Considerações
- Revisar tabelas do schema `auth` e `storage` apenas se houver necessidade de auditoria de segurança específica.
- Verificar se buckets do Storage estão com políticas de acesso adequadas.
- Considerar arquivar dados antigos de `analytics_events` (438 registros e crescendo).

---

## 12. Verificação de APIs vs Schema (2026-05-27)

| Rota API | Schema usado | Consistência |
|----------|-------------|--------------|
| `POST /api/presentes` | Insert (nome, destinatário, schema_version) | ✅ |
| `PATCH /api/presentes/[id]` | Update (todos os campos v2 incluídos) | ✅ Corrigido — cartas v2 adicionadas ao PatchSchema |
| `POST /api/presente/unlock` | Select (abertura + final + assinaturas) | ✅ Corrigido — retorna campos v2 |
| `POST /api/pagbank/checkout` | Validação Zod completa (cupom opcional) | ✅ |
| `PATCH /api/presentes/[id]/personalizar` | Update (cartas legadas + linha_tempo + conquistas) | ✅ |

## 13. Resumo de ações pendentes no banco

| Ação | Prioridade | Detalhes |
|------|-----------|----------|
| Verificar tabelas vazias | Baixa | `conquistas`, `cupons`, `mensagens_finais` são funcionalidades não lançadas |
| RLS em `processed_notifications` | Baixa | Tabela de controle interno — avaliar se necessita |
| Limpeza `analytics_events` | Baixa | 438 registros — considerar arquivamento após 90 dias |
| PagBank whitelist | Alta | Conta PagSeguro precisa de autorização de API (erro 403 ACCESS_DENIED) |

---

## 14. Diagnóstico Checkout — Integração Mercado Pago (2026-05-28)

### 14.1 Contexto
O checkout do Espaço AmOri migrou de PagBank → **Mercado Pago Orders API v1** para processar pagamentos PIX e cartão. A integração usa `processing_mode: 'automatic'` e `capture_mode: 'automatic'`.

### 14.2 Funcionalidades implementadas
| Funcionalidade | Status | Detalhes |
|---------------|--------|----------|
| PIX (QR Code + copy-paste) | ✅ Funcional | Retorna `qr_code`, `qr_code_base64`, `ticket_url` |
| Cartão (Card Payment Brick) | ✅ Funcional | Tokenização via `@mercadopago/sdk-react` |
| 3DS 2.0 (challenge) | ✅ Funcional | `config.online.transaction_security` com `liability_shift: 'required'` |
| Webhook HMAC-SHA256 | ✅ Funcional | Validação de assinatura + deduplicação |
| Polling de status | ✅ Funcional | `GET /api/mercadopago/order/[orderId]` a cada 5s |
| Cupom atômico | ✅ Funcional | PostgreSQL function `aplicar_cupom()` |

### 14.3 Variáveis de ambiente
| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `MERCADO_PAGO_ACCESS_TOKEN` | ✅ em prod | Access token da conta MP (sandbox/prod) |
| `MERCADO_PAGO_WEBHOOK_SECRET` | ✅ em prod | Secret para validação HMAC do webhook |
| `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` | ✅ em prod | Public key para tokenização de cartão no frontend |

### 14.4 Webhook
- URL configurada: `https://app.espacoamori.com/api/mercadopago/webhook?source_news=webhooks`
- Deduplicação via tabela `processed_notifications`
- HMAC validado com manifest: `id:<dataId>;request-id:<xRequestId>;ts:<ts>;`

### 14.5 Código ajustado
- `lib/pagamento/mercadoPagoClient.ts`: cliente HTTP para Orders API v1 + validação HMAC
- `app/api/mercadopago/checkout/route.ts`: cria order com Zod validation + 3DS
- `app/api/mercadopago/webhook/route.ts`: recebe notificações, valida HMAC, deduplica, atualiza banco
- `app/criar/_components/steps/StepCheckout.tsx`: Card Payment Brick + polling de status
- `app/dashboard/_components/PagamentoDrawer.tsx`: unificado para Mercado Pago PIX

---

*Relatório atualizado em 2026-05-28 após auditoria completa do checkout (Fases 1–4).*
