import { findeGeraet } from '../logik/geraete'
import { messwerte, pausiere, starte, tauscheFlasche, type Trupp, type TruppImEinsatz } from '../logik/trupp'
import { Karte } from './Karte'

interface Props {
  trupp: TruppImEinsatz
  jetzt: number
  aendere: (aktion: (trupp: Trupp) => Trupp) => void
}

export function Einsatz({ trupp, jetzt, aendere }: Props) {
  const { phase, mitglieder } = trupp
  return (
    <>
      <p className="kopfzeile">
        {mitglieder.length}er-Trupp · {findeGeraet(trupp.geraetId).bezeichnung}
      </p>
      <ul className="karten">
        {mitglieder.map((m, i) => (
          <Karte
            key={m.name}
            mitglied={m}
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
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
          Start
        </button>
        <button
          disabled={phase !== 'laeuft'}
          onClick={() => {
            const zeit = Date.now()
            aendere((t) => pausiere(t, zeit))
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
          Pause
        </button>
      </div>
    </>
  )
}
