// Tabelas da etapa "O Momento" — antes inline no StepMomento.
// Os ícones são componentes lucide (sem JSX aqui); o step os renderiza.

import {
  Mail, Diamond, HeartCrack, Handshake, Gift, Pencil,
  CalendarHeart, Calendar, Cake, Heart, Plane, MapPin, Sparkles,
  type LucideIcon,
} from 'lucide-react'
import type { MomentoTipo, MomentoSubtipoPedido, MomentoSubtipoData } from '@/lib/presente/wizardtypes'

export interface OpcaoMomento {
  id: MomentoTipo
  icon: LucideIcon
  label: string
  desc: string
}

export interface SubOpcao {
  id: string
  icon: LucideIcon
  label: string
}

export const OPCOES_PRINCIPAIS: OpcaoMomento[] = [
  { id: 'pedido_especial', icon: Heart, label: 'Pedido especial', desc: 'Namoro, casamento, desculpas, reconciliação…' },
  { id: 'comemorar_data', icon: CalendarHeart, label: 'Comemorar uma data', desc: 'Aniversário, mêsversário, Dia dos Namorados…' },
  { id: 'outro', icon: Sparkles, label: 'Outro momento', desc: 'Conta rapidamente o que torna isso especial' },
]

export const SUB_PEDIDO: { id: MomentoSubtipoPedido; icon: LucideIcon; label: string }[] = [
  { id: 'namoro', icon: Mail, label: 'Pedido de namoro' },
  { id: 'casamento', icon: Diamond, label: 'Proposta de casamento' },
  { id: 'desculpas', icon: HeartCrack, label: 'Pedido de desculpas' },
  { id: 'reconciliacao', icon: Handshake, label: 'Reconciliação' },
  { id: 'surpresa', icon: Gift, label: 'Surpresa especial' },
  { id: 'outro', icon: Pencil, label: 'Outro' },
]

export const SUB_DATA: { id: MomentoSubtipoData; icon: LucideIcon; label: string }[] = [
  { id: 'aniversario_namoro', icon: CalendarHeart, label: 'Aniversário de namoro' },
  { id: 'mesversario', icon: Calendar, label: 'Mêsversário' },
  { id: 'aniversario_pessoa', icon: Cake, label: 'Aniversário dela(dele)' },
  { id: 'dia_namorados', icon: Heart, label: 'Dia dos Namorados' },
  { id: 'primeira_viagem', icon: Plane, label: 'Primeira viagem juntos' },
  { id: 'data_especial', icon: MapPin, label: 'Data especial do casal' },
  { id: 'outro', icon: Pencil, label: 'Outra data' },
]

// Reação da Ori (apresentadora) conforme o tipo de momento escolhido.
export function oriReacaoMomento(tipo: MomentoTipo | ''): string {
  switch (tipo) {
    case 'pedido_especial':
      return 'Entendi… então isso aqui precisa ser inesquecível.'
    case 'comemorar_data':
      return 'Que lindo! Qual capítulo da história de vocês a gente vai celebrar?'
    case 'outro':
      return 'Me conta rapidamente o que torna esse momento tão importante.'
    default:
      return 'Esse presente é pra celebrar algo especial… ou pra marcar um momento importante?'
  }
}
