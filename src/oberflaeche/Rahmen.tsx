/** Überschrift und Seitenende, gemeinsam für die Übung und die Szenario-Seite */
import { alleTexte, sprachen, useSprachwechsel, useTexte, type Sprache } from '../sprache'

/** Rechtliche Angaben des jeweiligen Betreibers, beim Bauen gesetzt (siehe docs/Bereitstellung.md) */
const rechtliches = [
  { schluessel: 'impressum', url: import.meta.env.VITE_IMPRESSUM_URL },
  { schluessel: 'datenschutz', url: import.meta.env.VITE_DATENSCHUTZ_URL },
] as const

export function Titel({ zusatz }: { zusatz?: string }) {
  const t = useTexte()
  return (
    <h1 className="titel">
      ATrSim2 <small>{zusatz ?? t.untertitel}</small>
    </h1>
  )
}

export function Fuss({ uebungLink = false }: { uebungLink?: boolean }) {
  const t = useTexte()
  const waehle = useSprachwechsel()
  const links = [
    uebungLink ? { text: t.zurUebung, url: './', extern: false } : { text: t.uebungsszenario, url: './szenario.html', extern: false },
    ...rechtliches.filter((l) => l.url).map((l) => ({ text: t[l.schluessel], url: l.url!, extern: true })),
  ]
  return (
    <footer className="fuss">
      ATrSim2 {t.version} {__APP_VERSION__}
      {links.map((link) => (
        <span key={link.url}>
          {' · '}
          <a href={link.url} {...(link.extern ? { target: '_blank', rel: 'noopener' } : {})}>
            {link.text}
          </a>
        </span>
      ))}
      {' · '}
      <select
        className="sprachwahl"
        aria-label={t.sprachwahl}
        value={t.sprache}
        onChange={(e) => waehle(e.target.value as Sprache)}
      >
        {sprachen.map((s) => (
          <option key={s} value={s} lang={s}>
            {alleTexte[s].name}
          </option>
        ))}
      </select>
    </footer>
  )
}
