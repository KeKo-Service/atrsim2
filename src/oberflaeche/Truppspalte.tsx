import { setzeTruppZurueck, type Trupp } from '../logik/trupp'
import { laufzeit } from '../logik/uhr'
import { Einsatz } from './Einsatz'
import { formatDauer } from './format'

interface Props {
  trupp: Trupp
  jetzt: number
  aendere: (aktion: (trupp: Trupp) => Trupp) => void
}

export function Truppspalte({ trupp, jetzt, aendere }: Props) {
  const setzeZurueck = () => {
    if (trupp.phase === 'laeuft' && !confirm(`${trupp.funkrufname} läuft noch. Wirklich zurücksetzen?`)) return
    aendere((t) => setzeTruppZurueck(t, Math.random))
  }

  return (
    <section className="trupp" aria-label={trupp.funkrufname}>
      <h2>
        {trupp.funkrufname} <small>· {trupp.mitglieder.length}er-Trupp</small>
      </h2>
      <Einsatz trupp={trupp} jetzt={jetzt} aendere={aendere} />
      <div className="truppfuss">
        <span className="einsatzzeit">
          Einsatzzeit <span className="zeit" role="timer">{formatDauer(laufzeit(trupp, jetzt))}</span>
        </span>
        <button
          disabled={trupp.phase === 'bereit'}
          title="Neuer Durchgang mit denselben Personen und frischen Flaschen"
          onClick={setzeZurueck}
        >
          Zurücksetzen
        </button>
      </div>
    </section>
  )
}
