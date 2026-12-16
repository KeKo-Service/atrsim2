import { findeGeraet } from '../logik/geraete'
import { messwerte, pausiere, starte, tauscheFlasche, type Trupp, type TruppImEinsatz } from '../logik/trupp'
import { Karte } from './Karte'
import { SymbolPause, SymbolStart } from './symbole'

interface Props {
  trupp: TruppImEinsatz
  jetzt: number
  aendere: (aktion: (trupp: Trupp) => Trupp) => void
}

export function Einsatz({ trupp, jetzt, aendere }: Props) {
  const { phase, mitglieder } = trupp
  return (
    <>
      <p className="kopfzeile">{findeGeraet(trupp.geraetId).bezeichnung}</p>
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
          <SymbolStart /> Start
        </button>
        <button
          disabled={phase !== 'laeuft'}
          onClick={() => {
            const zeit = Date.now()
            aendere((t) => pausiere(t, zeit))
          }}
        >
          <SymbolPause /> Pause
        </button>
      </div>
    </>
  )
}
