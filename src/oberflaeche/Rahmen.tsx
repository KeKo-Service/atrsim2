/** Überschrift und Seitenende, gemeinsam für die Übung und die Szenario-Seite */

/** Rechtliche Angaben des jeweiligen Betreibers, beim Bauen gesetzt (siehe docs/Bereitstellung.md) */
const rechtliches = [
  { text: 'Impressum', url: import.meta.env.VITE_IMPRESSUM_URL },
  { text: 'Datenschutz', url: import.meta.env.VITE_DATENSCHUTZ_URL },
].filter((link) => link.url)

export function Titel({ zusatz }: { zusatz?: string }) {
  return (
    <h1 className="titel">
      ATrSim2 <small>{zusatz ?? 'nur für Ausbildung und Übung'}</small>
    </h1>
  )
}

export function Fuss({ uebungLink = false }: { uebungLink?: boolean }) {
  const links = [
    uebungLink ? { text: 'Zur Übung', url: './', extern: false } : { text: 'Übungsszenario', url: './szenario.html', extern: false },
    ...rechtliches.map((l) => ({ ...l, extern: true })),
  ]
  return (
    <footer className="fuss">
      ATrSim2 Version {__APP_VERSION__}
      {links.map((link) => (
        <span key={link.text}>
          {' · '}
          <a href={link.url} {...(link.extern ? { target: '_blank', rel: 'noopener' } : {})}>
            {link.text}
          </a>
        </span>
      ))}
    </footer>
  )
}
