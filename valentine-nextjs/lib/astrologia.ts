// Calcula signo zodiacal a partir de MM-DD

const SIGNOS: { nome: string; emoji: string; inicio: [number, number]; fim: [number, number] }[] = [
  { nome: 'Capricórnio', emoji: '♑', inicio: [12, 22], fim: [1, 19] },
  { nome: 'Aquário',     emoji: '♒', inicio: [1, 20],  fim: [2, 18] },
  { nome: 'Peixes',      emoji: '♓', inicio: [2, 19],  fim: [3, 20] },
  { nome: 'Áries',       emoji: '♈', inicio: [3, 21],  fim: [4, 19] },
  { nome: 'Touro',       emoji: '♉', inicio: [4, 20],  fim: [5, 20] },
  { nome: 'Gêmeos',      emoji: '♊', inicio: [5, 21],  fim: [6, 20] },
  { nome: 'Câncer',      emoji: '♋', inicio: [6, 21],  fim: [7, 22] },
  { nome: 'Leão',        emoji: '♌', inicio: [7, 23],  fim: [8, 22] },
  { nome: 'Virgem',      emoji: '♍', inicio: [8, 23],  fim: [9, 22] },
  { nome: 'Libra',       emoji: '♎', inicio: [9, 23],  fim: [10, 22] },
  { nome: 'Escorpião',   emoji: '♏', inicio: [10, 23], fim: [11, 21] },
  { nome: 'Sagitário',   emoji: '♐', inicio: [11, 22], fim: [12, 21] },
]

export interface InfoSigno {
  nome: string
  emoji: string
}

// Dias máximos por mês (ano não bissexto — signo não depende de ano).
const DIAS_POR_MES = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

export function calcularSigno(nascDiaMes: string): InfoSigno | null {
  // Aceita MM-DD
  const match = nascDiaMes.match(/^(\d{2})-(\d{2})$/)
  if (!match) return null

  const mes = parseInt(match[1], 10)
  const dia = parseInt(match[2], 10)
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null
  if (dia > DIAS_POR_MES[mes]) return null

  for (const signo of SIGNOS) {
    const [mi, di] = signo.inicio
    const [mf, df] = signo.fim

    if (mi <= mf) {
      // intervalo normal (ex: Áries: 03-21 a 04-19)
      if ((mes === mi && dia >= di) || (mes === mf && dia <= df) || (mes > mi && mes < mf)) {
        return { nome: signo.nome, emoji: signo.emoji }
      }
    } else {
      // intervalo que cruza ano (ex: Capricórnio: 12-22 a 01-19)
      if ((mes === mi && dia >= di) || (mes === mf && dia <= df) || mes > mi || mes < mf) {
        return { nome: signo.nome, emoji: signo.emoji }
      }
    }
  }

  return null
}
