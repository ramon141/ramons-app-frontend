export type TextPart = { text: string; match: boolean }

function fold(char: string) {
  return char
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/**
 * Divide `text` em trechos, marcando onde as palavras de `query` aparecem
 * (sem acento nem diferença de maiúsculas, como o backend busca).
 */
export function splitHighlight(text: string, query: string): TextPart[] {
  const words = query.split(/\s+/).map(fold).filter(Boolean)
  if (words.length === 0) return [{ text, match: false }]

  // texto sem acento + índice de cada caractere dele no texto original
  let folded = ''
  const origin: number[] = []
  Array.from(text).reduce((index, char) => {
    for (const piece of fold(char)) {
      folded += piece
      origin.push(index)
    }
    return index + char.length
  }, 0)

  const marked = new Array<boolean>(text.length).fill(false)
  for (const word of words) {
    let from = folded.indexOf(word)
    while (from !== -1) {
      const start = origin[from]
      const last = origin[from + word.length - 1]
      const end =
        last + String.fromCodePoint(text.codePointAt(last) ?? 0).length
      for (let i = start; i < end; i++) marked[i] = true
      from = folded.indexOf(word, from + 1)
    }
  }

  const parts: TextPart[] = []
  for (let i = 0; i < text.length; i++) {
    const last = parts.at(-1)
    if (last && last.match === marked[i]) last.text += text[i]
    else parts.push({ text: text[i], match: marked[i] })
  }
  return parts
}
