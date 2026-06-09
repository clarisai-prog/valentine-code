/**
 * Config neutra do mapa de estrelas (estado-0): tema base do céu, cores da
 * Conexão e densidade. Era por-universo (tabela `universo_mapa_config` + admin),
 * aposentado na refatoração estado-zero — personalização futura entra por aqui.
 */
import type { SkyThemeName } from './skyTheme'

export interface MapaConfig {
  /** tema base do céu (fundo/estrelas/aro) */
  tema: SkyThemeName
  /** cor da figura do criador na Conexão */
  corCriador: string
  /** cor da figura do destinatário na Conexão */
  corDestinatario: string
  /** teto de magnitude no digital (densidade leve) */
  magDigital: number
  /** teto de magnitude na impressão (densidade rica) */
  magImpressao: number
}

export const MAPA_CONFIG: MapaConfig = {
  tema: 'noite',
  corCriador: '#8FB4E8',
  corDestinatario: '#E8973A',
  magDigital: 6.5,
  magImpressao: 8,
}
