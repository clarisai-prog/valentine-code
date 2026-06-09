// Pele nova: ícone de linha (Lucide) por universo — substitui o emoji placeholder
// do UniverseCard antigo por um símbolo editorial monocromático. Só apresentação;
// os DADOS (nome/descrição/ids) seguem vindo das tabelas reusadas, intocadas.
import {
  Plane, Clapperboard, Gamepad2, Music2, Dumbbell, Goal,
  PawPrint, Sparkles, Star, Car, Wheat, Cross, Heart,
  type LucideIcon,
} from 'lucide-react'
import type { UniversoId } from '@/lib/presente/wizardtypes'

export const UNIVERSO_ICONE: Record<UniversoId, LucideIcon> = {
  viagem: Plane,
  historias: Clapperboard,
  gamer: Gamepad2,
  musica: Music2,
  evolucao: Dumbbell,
  futebol: Goal,
  pet: PawPrint,
  astros: Sparkles,
  anime: Star,
  motores: Car,
  agro: Wheat,
  fe: Cross,
}

// Fallback defensivo (ex.: 'casamento', outro fluxo) — nunca quebra a grade.
export const iconeDoUniverso = (id: string): LucideIcon =>
  (UNIVERSO_ICONE as Record<string, LucideIcon>)[id] ?? Heart
