const ganz = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0, useGrouping: false })
const zweiStellen = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatGanz = (wert: number) => ganz.format(wert)
export const formatZweiStellen = (wert: number) => zweiStellen.format(wert)
