import { neuerTrupp, type Trupp } from '../logik/trupp'
import { Auswahl } from './Auswahl'
import { Einsatz } from './Einsatz'

interface Props {
  nummer: number
  trupp: Trupp
  jetzt: number
  vergebeneNamen: string[]
  aendere: (aktion: (trupp: Trupp) => Trupp) => void
}

export function Truppspalte({ nummer, trupp, jetzt, vergebeneNamen, aendere }: Props) {
  const setzeZurueck = () => {
    if (trupp.phase === 'laeuft' && !confirm(`Trupp ${nummer} läuft noch. Wirklich zurücksetzen?`)) return
    aendere(neuerTrupp)
  }

  return (
    <section className="trupp" aria-label={`Trupp ${nummer}`}>
      <h2>Trupp {nummer}</h2>
      {trupp.phase === 'auswahl' ? (
        <Auswahl trupp={trupp} nummer={nummer} vergebeneNamen={vergebeneNamen} aendere={aendere} />
      ) : (
        <Einsatz trupp={trupp} jetzt={jetzt} aendere={aendere} />
      )}
      <button className="zuruecksetzen" disabled={trupp.phase === 'auswahl'} onClick={setzeZurueck}>
        Zurücksetzen
      </button>
    </section>
  )
}
