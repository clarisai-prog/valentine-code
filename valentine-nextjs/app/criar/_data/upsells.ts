// Tabela dos 3 upsells (add-ons opcionais). Fase 4: extraída do antigo
// StepExpansoes, que mostrava os 3 numa tela só. Agora cada um aparece
// contextualmente (Céu Estelar + Momento Final no Universo; Jornada na
// Construção) e dissolvemos o StepExpansoes.
//
// As chaves batem com os campos de WizardData (`addon_<key>`); a coluna DB da
// Jornada é `addon_jogo` (o PATCH /api/presentes/[id] mapeia addon_jornada→addon_jogo).

import { ADDON_PRECOS } from '@/lib/presente/presenteConfig'

export type UpsellKey = 'jornada' | 'ceu_estelar' | 'momento_final'

export interface UpsellMeta {
  key: UpsellKey
  emoji: string
  titulo: string
  preco: number
  /** Fala do Ori que apresenta o add-on (copy reaproveitada do StepExpansoes). */
  ori: string
}

export const UPSELLS: Record<UpsellKey, UpsellMeta> = {
  jornada: {
    key: 'jornada',
    emoji: '🎮',
    titulo: 'Jornada Jogável',
    preco: ADDON_PRECOS.jornada,
    ori: 'Também posso transformar essa história em uma jornada jogável… onde cada fase desbloqueia pedaços da sua mensagem.',
  },
  ceu_estelar: {
    key: 'ceu_estelar',
    emoji: '🌠',
    titulo: 'Céu do Primeiro Encontro',
    preco: ADDON_PRECOS.ceu_estelar,
    ori: 'Posso mostrar exatamente como estava o céu na noite em que tudo começou.',
  },
  momento_final: {
    key: 'momento_final',
    emoji: '💍',
    titulo: 'Momento Final',
    preco: ADDON_PRECOS.momento_final,
    ori: 'E se essa experiência terminasse com uma pergunta impossível de esquecer?',
  },
}

// Sugere a pergunta do Momento Final a partir do tipo de momento escolhido.
export function gerarPerguntaDefault(momentoTipo: string, subtipo: string, nome: string): string {
  if (momentoTipo === 'pedido_especial') {
    if (subtipo === 'namoro') return nome ? `Quer namorar comigo, ${nome}?` : 'Quer namorar comigo?'
    if (subtipo === 'casamento') return nome ? `${nome}, quer casar comigo?` : 'Quer casar comigo?'
    if (subtipo === 'desculpas') return 'Me perdoa?'
    if (subtipo === 'reconciliacao') return 'Quer tentar de novo?'
    return nome ? `Tenho algo importante para te perguntar, ${nome}…` : 'Tenho algo importante para te perguntar…'
  }
  if (momentoTipo === 'comemorar_data') {
    return nome ? `${nome}, quer celebrar comigo para sempre?` : 'Quer celebrar comigo para sempre?'
  }
  return nome ? `Tenho uma surpresa para você, ${nome}…` : 'Tenho uma surpresa para você…'
}
