/**
 * Padronização de títulos do YouTube — fonte única, server-side e testável.
 *
 * Portado do protótipo da usuária (mockups/referencia-youtube-music-search.html),
 * que rodava no client. Aqui vira lib pura (sem DOM, sem fetch) pra ser usada
 * pela route /api/youtube/search e coberta por teste unitário.
 *
 * Objetivo: tirar o lixo de marketing ("(Official Video)", "[Lyrics]", "VEVO",
 * " - Topic", "feat.") e, quando o título vem no formato "Artista - Música",
 * separar artista e título.
 */

const SUFFIXES_TO_REMOVE: RegExp[] = [
  /\s*\(official\s*(music\s*)?video\)/gi,
  /\s*\(official\s*audio\)/gi,
  /\s*\(official\s*lyric\s*video\)/gi,
  /\s*\(lyrics?\)/gi,
  /\s*\(legendado\)/gi,
  /\s*\(tradução\)/gi,
  /\s*\(live\)/gi,
  /\s*\(acoustic\)/gi,
  /\s*\(cover\)/gi,
  /\s*\(remix\)/gi,
  /\s*\(visualizer\)/gi,
  /\s*\(hd\)/gi,
  /\s*\(4k\)/gi,
  /\s*\(1080p\)/gi,
  /\s*\(720p\)/gi,
  /\s*\[official\s*(music\s*)?video\]/gi,
  /\s*\[official\s*audio\]/gi,
  /\s*\[official\s*lyric\s*video\]/gi,
  /\s*\[lyrics?\]/gi,
  /\s*\[legendado\]/gi,
  /\s*\[tradução\]/gi,
  /\s*\[live\]/gi,
  /\s*\[acoustic\]/gi,
  /\s*\[cover\]/gi,
  /\s*\[remix\]/gi,
  /\s*\[visualizer\]/gi,
  /\s*\[hd\]/gi,
  /\s*\[4k\]/gi,
]

const PREFIXES_TO_REMOVE: RegExp[] = [
  /^\s*official\s*:\s*/i,
  /^\s*official\s*video\s*-\s*/i,
  /^\s*official\s*audio\s*-\s*/i,
  /^\s*music\s*video\s*-\s*/i,
  /^\s*lyric\s*video\s*-\s*/i,
  /^\s*audio\s*-\s*/i,
  /^\s*video\s*-\s*/i,
]

// Sufixos de canal — " - Topic" (auto-gerado), "VEVO", "Official", etc.
const ARTIST_SUFFIXES = [' - Topic', 'VEVO', 'Official', 'Oficial', 'Music', 'Musica'] as const

/** Remove " - Topic"/"VEVO"/"Official"… do fim do nome do canal. */
export function cleanChannelName(channel: string): string {
  let cleaned = channel
  for (const suffix of ARTIST_SUFFIXES) {
    // Escapa o sufixo (tem "-" e espaço) e tolera espaço antes do sufixo.
    const esc = suffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    cleaned = cleaned.replace(new RegExp(`\\s*${esc}\\s*$`, 'i'), '')
  }
  return cleaned.trim()
}

export interface CleanedTitle {
  /** Título limpo (sem sufixos de marketing). */
  titulo: string
  /** Artista inferido (canal limpo ou parte "Artista -" do título). */
  artista: string
  /** true se algo foi efetivamente padronizado. */
  cleaned: boolean
}

/**
 * Limpa o título cru + nome do canal num par { titulo, artista }.
 * - Remove sufixos/prefixos de marketing.
 * - Se o título for "Artista - Música" e o canal bater com "Artista", separa.
 * - Limpa o nome do canal.
 */
export function cleanTitle(rawTitle: string, channelTitle: string): CleanedTitle {
  let title = rawTitle
  let artist = channelTitle

  for (const regex of SUFFIXES_TO_REMOVE) title = title.replace(regex, '')
  for (const regex of PREFIXES_TO_REMOVE) title = title.replace(regex, '')

  // "Artista - Título" → separa quando o canal confirma o artista.
  const dashMatch = title.match(/^(.+?)\s*[-–—]\s*(.+)$/)
  if (dashMatch) {
    const possibleArtist = dashMatch[1].trim()
    const possibleTitle = dashMatch[2].trim()
    const cleanChannel = cleanChannelName(channelTitle)
    const a = possibleArtist.toLowerCase()
    const c = cleanChannel.toLowerCase()
    if (c && (c.includes(a) || a.includes(c))) {
      artist = cleanChannel
      title = possibleTitle
    }
  }

  artist = cleanChannelName(artist)
  title = title.replace(/\s{2,}/g, ' ').trim()
  artist = artist.trim()

  const cleaned = title !== rawTitle || artist !== channelTitle
  return { titulo: title, artista: artist, cleaned }
}
