'use client'

import { useCallback } from 'react'
import type { useRouter } from 'next/navigation'
import type { UseWizardReturn } from '@/app/criar/_hooks/useWizard'

// ─────────────────────────────────────────────────────────────────────────────
// useWizardPersistence — ponto ÚNICO de gravação do WizardData no servidor.
//
// Antes, o page.tsx misturava 4 padrões: createDraft, autosave (debounce),
// saveStep e `fetch` cru (cartas/playlist), além de gerações IA disparadas como
// `void fetch(...).catch(()=>{})` (engolindo erro). Este hook concentra tudo:
// cada etapa tem um `persistX()` que mapeia campos do WizardData → payload da
// rota e roda os efeitos colaterais de forma controlada (logando falhas).
//
// `useWizard` segue dono das primitivas (createDraft/saveStep/autosave/clearDraft
// /peekDraftId) e do estado/rascunho local. Este hook só orquestra.
// ─────────────────────────────────────────────────────────────────────────────

type Router = ReturnType<typeof useRouter>

// Dispara uma geração IA em background sem bloquear a navegação. Diferente do
// `void fetch().catch(()=>{})` anterior, registra a falha no console (a auditoria
// apontou que erros eram engolidos silenciosamente).
function fireBackgroundGen(endpoint: string, presenteId: string) {
  fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ presenteId }),
  }).catch((err) => {
    console.warn(`[wizard] geração em background falhou (${endpoint}):`, err)
  })
}

// Sincroniza nome/aniversário do criador no perfil (antes escondido dentro do
// StepHistoria.handleNext). Best-effort em background: a rota é idempotente e
// não bloqueia a navegação. Só dispara se houver algo para gravar.
function fireProfileSync(fullName: string, nascDiaMes: string) {
  if (!fullName && !nascDiaMes) return
  fetch('/api/auth/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      full_name: fullName || undefined,
      nasc_dia_mes: nascDiaMes || undefined,
    }),
  }).catch((err) => {
    console.warn('[wizard] sync do perfil falhou:', err)
  })
}

export function useWizardPersistence(wizard: UseWizardReturn, router: Router) {
  // ── #5: "Começar do zero" — apaga o rascunho antigo no servidor ───────────
  // Lê o id do envelope local (sem carregar), apaga a linha no banco e limpa o
  // localStorage. Best-effort: se o DELETE falhar, os crons de rascunhos
  // abandonados varrem depois — o importante é não deixar a UI presa.
  const discardDraft = useCallback(async () => {
    const id = wizard.peekDraftId()
    if (id) {
      try {
        await fetch(`/api/presentes/${encodeURIComponent(id)}`, { method: 'DELETE' })
      } catch (err) {
        console.warn('[wizard] DELETE do rascunho antigo falhou:', err)
      }
    }
    wizard.clearDraft()
  }, [wizard])

  // ── Etapa 2 — História: 1º save (cria o draft se preciso) + linha do tempo ─
  const persistHistoria = useCallback(async (): Promise<boolean> => {
    const d = wizard.data
    const id = wizard.presenteId ?? (await wizard.createDraft())
    if (!id) return false

    const ok = await wizard.saveStep({
      nome_criador: d.nome_criador.trim(),
      nome_destinatario: d.nome_destinatario.trim(),
      apelido_destinatario: d.apelido_destinatario.trim() || null,
      nasc_criador: d.nasc_criador || null,
      nasc_destinatario: d.nasc_destinatario || null,
      signo_criador: d.signo_criador || null,
      signo_destinatario: d.signo_destinatario || null,
      marco_zero_data: d.marco_zero_data || null,
      data_entrega: d.data_entrega || null,
      cidade_encontro: d.cidade_encontro.trim() || null,
      como_conheceram: d.como_conheceram.trim() || null,
      momento_tipo: d.momento_tipo || null,
      momento_subtipo: d.momento_subtipo || null,
      momento_outro_texto: d.momento_outro_texto.trim() || null,
      schema_version: 2,
    }, id)
    if (!ok) return false

    // Sincroniza o perfil do criador (nome + aniversário) em background.
    fireProfileSync(d.nome_criador.trim(), d.nasc_criador)
    // Rascunho da linha do tempo (IA) em background; idempotente no server.
    fireBackgroundGen('/api/gerar-linha-do-tempo', id)
    return true
  }, [wizard])

  // ── Etapa 3 — Universo: save IMEDIATO (C3) ────────────────────────────────
  // Antes era `autosave` (debounce 3s) e o step auto-avança em 3s → janela de
  // perda. Agora grava na hora, na saída do step. Best-effort p/ não travar a
  // navegação (o estado também está no localStorage); erro aparece em wizard.error.
  const persistUniverso = useCallback(async (): Promise<boolean> => {
    if (!wizard.presenteId) return true
    const d = wizard.data
    const ok = await wizard.saveStep({
      config_universo: d.config_universo,
      metadados_casal: d.metadados_casal,
      // Upsells oferecidos nesta tela (Fase 4): Céu do Primeiro Encontro +
      // Momento Final. O gate autoritativo antes do checkout é a Construção
      // (persistConstrucao salva todos os add-ons); aqui é persistência adiantada.
      cidade_encontro: d.cidade_encontro.trim() || null,
      addon_ceu_estelar: d.addon_ceu_estelar,
      addon_momento_final: d.addon_momento_final,
      momento_final_pergunta: d.momento_final_pergunta || null,
      momento_final_label_sim: d.momento_final_label_sim || null,
      momento_final_label_nao: d.momento_final_label_nao || null,
    })
    if (!ok) console.warn('[wizard] save do Universo falhou; mantido no localStorage')
    return true
  }, [wizard])

  // ── Etapa Expansões (upsells) — Céu do Primeiro Encontro + Momento Final ──
  // Passo próprio (C4). Persiste a cidade (alimenta o Céu) e os add-ons; o gate
  // autoritativo dos add-ons antes do checkout segue na Construção (persistConstrucao).
  const persistExpansoes = useCallback(async (): Promise<boolean> => {
    if (!wizard.presenteId) return true
    const d = wizard.data
    const ok = await wizard.saveStep({
      cidade_encontro: d.cidade_encontro.trim() || null,
      addon_ceu_estelar: d.addon_ceu_estelar,
      addon_momento_final: d.addon_momento_final,
      momento_final_pergunta: d.momento_final_pergunta || null,
      momento_final_label_sim: d.momento_final_label_sim || null,
      momento_final_label_nao: d.momento_final_label_nao || null,
    })
    if (!ok) console.warn('[wizard] save das Expansões falhou; mantido no localStorage')
    return true
  }, [wizard])

  // ── Etapa 4 — Construção: cartas + playlist + add-ons (última etapa) ───────
  const persistConstrucao = useCallback(async (): Promise<boolean> => {
    if (!wizard.presenteId) return true
    const d = wizard.data

    const ok = await wizard.saveStep({
      carta_abertura_texto: d.carta_abertura_texto,
      carta_abertura_assinatura: d.carta_abertura_assinatura,
      carta_final_texto: d.carta_final_texto,
      carta_final_assinatura: d.carta_final_assinatura,
      // Fase 4: Construção é a ÚLTIMA etapa antes do /checkout. Grava TODOS os
      // add-ons (Jornada é escolhida aqui; Céu/Momento no Universo) — gate
      // autoritativo: bloqueia a ida ao pagamento se o save falhar, p/ não cobrar
      // sem o add-on registrado. O PATCH materializa a proposta do Momento Final.
      addon_jornada: d.addon_jornada,
      addon_ceu_estelar: d.addon_ceu_estelar,
      addon_momento_final: d.addon_momento_final,
      momento_final_pergunta: d.momento_final_pergunta || null,
      momento_final_label_sim: d.momento_final_label_sim || null,
      momento_final_label_nao: d.momento_final_label_nao || null,
    })
    if (!ok) return false

    if (d.playlist) {
      try {
        await fetch('/api/wizard/etapa-1-5/playlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ presente_id: wizard.presenteId, config: d.playlist }),
        })
      } catch (err) {
        console.warn('[wizard] save da playlist falhou:', err)
      }
    }
    return true
  }, [wizard])

  // ── Saída do wizard → /checkout ───────────────────────────────────────────
  // Fase 3: o Plano deixou de ser um step do wizard — passou a ser escolhido no
  // /checkout. Aqui só redirecionamos (a Construção já persistiu cartas, playlist
  // e os add-ons via persistConstrucao). O `plano_tipo` fica no default do DB até
  // o criador escolher no checkout; o disparo de `gerar-destino` (gate plano<2)
  // migrou para DEPOIS dessa escolha, no CheckoutClient — antes ele rodava aqui
  // com o default 2 e gerava o destino mesmo p/ quem fosse escolher o plano 1.
  const goToCheckout = useCallback(async (): Promise<void> => {
    const id = wizard.presenteId
    if (!id) {
      console.warn('[wizard] goToCheckout sem presenteId — abortado')
      return
    }
    router.push(`/checkout?presenteId=${id}`)
  }, [wizard, router])

  // ── "Salvar rascunho" manual (botão do WizardShell) ───────────────────────
  const saveSnapshot = useCallback(async (): Promise<boolean> => {
    if (!wizard.presenteId) return false
    const d = wizard.data
    return wizard.saveStep({
      nome_criador: d.nome_criador,
      nome_destinatario: d.nome_destinatario,
      config_universo: d.config_universo,
      metadados_casal: d.metadados_casal,
      carta_abertura_texto: d.carta_abertura_texto,
      carta_abertura_assinatura: d.carta_abertura_assinatura,
      carta_final_texto: d.carta_final_texto,
      carta_final_assinatura: d.carta_final_assinatura,
      addon_jornada: d.addon_jornada,
      addon_ceu_estelar: d.addon_ceu_estelar,
      addon_momento_final: d.addon_momento_final,
      momento_final_pergunta: d.momento_final_pergunta,
      momento_final_label_sim: d.momento_final_label_sim,
      momento_final_label_nao: d.momento_final_label_nao,
    })
  }, [wizard])

  return {
    discardDraft,
    persistHistoria,
    persistUniverso,
    persistExpansoes,
    persistConstrucao,
    goToCheckout,
    saveSnapshot,
  }
}

export type UseWizardPersistenceReturn = ReturnType<typeof useWizardPersistence>
