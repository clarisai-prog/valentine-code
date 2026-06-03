/**
 * Perfil do casal (família D) para os PROMPTS de IA.
 *
 * Extrai personalidades/hobbies/estilo de `metadados_casal` e traduz os ids
 * (hobbies/estilo) para rótulos legíveis usando o catálogo do wizard. Usado só
 * em rotas server-side (gerar-linha-do-tempo, sugestao-carta, gerar-destino) —
 * NÃO importar no `normalize` (evita puxar o catálogo p/ o bundle da experiência).
 */
import { HOBBIES_PRINCIPAIS, ESTILOS_AMBIENTE } from '@/app/criar/_data/universo'

export interface PerfilCasal {
  personalidades: string[]
  hobbies: string[] // ids
  estiloAmbiente: string // id
}

export function extrairPerfilCasal(metadados: unknown): PerfilCasal {
  const m = (metadados && typeof metadados === 'object' ? metadados : {}) as Record<string, unknown>
  const arr = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => String(x)).filter(Boolean) : [])
  return {
    personalidades: arr(m.personalidades),
    hobbies: arr(m.hobbies),
    estiloAmbiente: typeof m.estilo_ambiente === 'string' ? m.estilo_ambiente : '',
  }
}

// '⚽ Futebol' → 'Futebol' (tira emoji/símbolo do início)
const limpaLabel = (label: string) => label.replace(/^[^\p{L}]+/u, '').trim()
const hobbyLabel = (id: string) => {
  const h = HOBBIES_PRINCIPAIS.find((x) => x.id === id)
  return h ? limpaLabel(h.label) : id
}
const estiloLabel = (id: string) => ESTILOS_AMBIENTE.find((x) => x.id === id)?.label ?? id

/**
 * Linhas de contexto p/ injetar no prompt. Vazio quando não há perfil — nesse
 * caso o prompt fica como antes (nada quebra). Junte com '\n'.
 */
export function perfilParaPrompt(metadados: unknown): string[] {
  const p = extrairPerfilCasal(metadados)
  const linhas: string[] = []
  if (p.personalidades.length) linhas.push(`Personalidades do casal: ${p.personalidades.join(', ')}`)
  if (p.hobbies.length) linhas.push(`Interesses e hobbies: ${p.hobbies.map(hobbyLabel).join(', ')}`)
  if (p.estiloAmbiente) linhas.push(`Estilo/ambiente do casal: ${estiloLabel(p.estiloAmbiente)}`)
  return linhas
}
