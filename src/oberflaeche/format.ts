const ganz = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0, useGrouping: false })

/** 12:34, ab einer Stunde 1:02:03 */
export function formatDauer(ms: number): string {
  const sekunden = Math.floor(ms / 1000)
  const zweistellig = (wert: number) => String(wert).padStart(2, '0')
  const stunden = Math.floor(sekunden / 3600)
  const rest = `${zweistellig(Math.floor(sekunden / 60) % 60)}:${zweistellig(sekunden % 60)}`
  return stunden > 0 ? `${stunden}:${rest}` : rest
}

export const formatGanz = (wert: number) => ganz.format(wert)
const zweiStellen = new Map<string, Intl.NumberFormat>()
/** Zwei Nachkommastellen im Zahlenformat der Sprache (0,95 bzw. 0.95) */
export function formatZweiStellen(wert: number, locale = 'de-DE'): string {
  let format = zweiStellen.get(locale)
  if (!format) {
    format = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    zweiStellen.set(locale, format)
  }
  return format.format(wert)
}
