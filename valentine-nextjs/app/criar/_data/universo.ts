// Tabelas da etapa "Universo" — antes inline no StepUniverso.

import type { UniversoId } from '@/lib/presente/wizardtypes'

export const UNIVERSO_DESCRICAO: Record<UniversoId, string> = {
  viagem: 'Para quem ama explorar o mundo',
  historias: 'Para os cinéfilos e leitores',
  gamer: 'Para quem vive no game',
  musica: 'Para quem tem uma trilha sonora',
  evolucao: 'Para os parceiros de evolução',
  futebol: 'Para a torcida que torce junta',
  pet: 'Para quem tem um amor de 4 patas',
  astros: 'Para quem crê nas estrelas',
  anime: 'Para os protagonistas do amor',
  motores: 'Para a dupla que acelera junto',
  agro: 'Para quem tem amor com raízes',
  fe: 'Para o amor guiado pela fé',
}

export const UNIVERSO_BG: Record<UniversoId, string> = {
  viagem: '#DFF0FB',
  historias: '#FDECD5',
  gamer: '#EAE4FC',
  musica: '#FDE4F2',
  evolucao: '#FFF0E0',
  futebol: '#E2F8EC',
  pet: '#FEF0E2',
  astros: '#E8E6FC',
  anime: '#FDE2F4',
  motores: '#F0F0F0',
  agro: '#F5ECD8',
  fe: '#E8EEF8',
}

// Universos selecionáveis no wizard — derivados das PRÓPRIAS tabelas do wizard
// (UNIVERSO_DESCRICAO/UNIVERSO_BG, que têm exatamente os 12 UniversoId válidos).
// Garante que a grade nunca mostre um universo sem descrição/cor. NÃO usar
// UNIVERSO_IDS de universos-dados (13 — inclui 'casamento', que é outro fluxo e
// não tem descrição/cor aqui → renderizava torto).
export const UNIVERSO_IDS_WIZARD = Object.keys(UNIVERSO_DESCRICAO) as UniversoId[]

export const PERSONALIDADES = [
  'Romântico(a)', 'Engraçado(a)', 'Protetor(a)', 'Aventureiro(a)',
  'Calmo(a)', 'Intenso(a)', 'Carinhoso(a)', 'Parceiro(a)',
]

export interface HobbyPrincipal {
  id: string
  label: string
  drill: string | null
  drillLabel: string | null
}

export const HOBBIES_PRINCIPAIS: HobbyPrincipal[] = [
  { id: 'futebol', label: '⚽ Futebol', drill: 'time_futebol', drillLabel: 'Qual time?' },
  { id: 'pet', label: '🐾 Pet', drill: 'nome_pet', drillLabel: 'Nome do pet?' },
  { id: 'gamer', label: '🎮 Games', drill: 'jogo_favorito', drillLabel: 'Jogo favorito?' },
  { id: 'anime', label: '🎌 Anime', drill: 'anime_favorito', drillLabel: 'Anime favorito?' },
  { id: 'motores', label: '🏎 Motores', drill: 'veiculo', drillLabel: 'Veículo dos sonhos?' },
  { id: 'historias', label: '📚 Livros', drill: 'titulo_livro', drillLabel: 'Livro favorito?' },
  { id: 'evolucao', label: '💪 Evolução', drill: null, drillLabel: null },
  { id: 'viagem', label: '✈️ Viagem', drill: 'lugar_viagem', drillLabel: 'Lugar dos sonhos?' },
  { id: 'musica', label: '🎵 Música', drill: 'artista_musical', drillLabel: 'Artista favorito?' },
  { id: 'fe', label: '🙏 Fé', drill: null, drillLabel: null },
  { id: 'astros', label: '⭐ Astros', drill: null, drillLabel: null },
  { id: 'agro', label: '🌾 Campo/Agro', drill: null, drillLabel: null },
]

export const ESTILOS_AMBIENTE = [
  { id: 'praia', emoji: '🏖', label: 'Praia' },
  { id: 'montanha', emoji: '🏔', label: 'Montanha' },
  { id: 'cidade', emoji: '🌆', label: 'Cidade' },
  { id: 'campo', emoji: '🌿', label: 'Campo' },
  { id: 'casa', emoji: '🏠', label: 'Em casa' },
  { id: 'viajando', emoji: '✈️', label: 'Viajando' },
]
