const ganz = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0, useGrouping: false })
const zweiStellen = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 12:34, ab einer Stunde 1:02:03 */
export function formatDauer(ms: number): string {
  const sekunden = Math.floor(ms / 1000)
  const zweistellig = (wert: number) => String(wert).padStart(2, '0')
  const stunden = Math.floor(sekunden / 3600)
  const rest = `${zweistellig(Math.floor(sekunden / 60) % 60)}:${zweistellig(sekunden % 60)}`
  return stunden > 0 ? `${stunden}:${rest}` : rest
}

export const formatGanz = (wert: number) => ganz.format(wert)
export const formatZweiStellen = (wert: number) => zweiStellen.format(wert)
