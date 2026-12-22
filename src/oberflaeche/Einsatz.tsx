import { messwerte, pausiere, starte, tauscheFlasche, type Trupp } from '../logik/trupp'
import { useTexte } from '../sprache'
import { Karte } from './Karte'
import { SymbolPause, SymbolStart } from './symbole'

interface Props {
  trupp: Trupp
  jetzt: number
  aendere: (aktion: (trupp: Trupp) => Trupp) => void
}

export function Einsatz({ trupp, jetzt, aendere }: Props) {
  const t = useTexte()
  const { phase, mitglieder } = trupp
  return (
    <>
      <ul className="karten">
        {mitglieder.map((m, i) => (
          <Karte
            key={i}
            mitglied={m}
            funktion={i === 0 ? t.truppfuehrer : t.truppmitglied}
            werte={messwerte(trupp, m, jetzt)}
            // Rot heißt nur: einsatzbereit bzw. Zeit läuft. Es sagt nichts über den Druck aus.
            aktiv={phase === 'bereit' || phase === 'laeuft'}
            tauschMoeglich={phase === 'bereit'}
            onTausch={() => aendere((t) => tauscheFlasche(t, i, Math.random))}
          />
        ))}
      </ul>
      <div className="knopfreihe">
        <button
          disabled={phase !== 'bereit' && phase !== 'pause'}
          onClick={() => {
            const zeit = Date.now()
            aendere((t) => starte(t, zeit))
          }}
        >
          <SymbolStart /> {t.start}
        </button>
        <button
          disabled={phase !== 'laeuft'}
          onClick={() => {
            const zeit = Date.now()
            aendere((t) => pausiere(t, zeit))
          }}
        >
          <SymbolPause /> {t.pause}
        </button>
      </div>
    </>
  )
}
