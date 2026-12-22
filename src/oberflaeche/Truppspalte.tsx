import { setzeTruppZurueck, type Trupp } from '../logik/trupp'
import { laufzeit } from '../logik/uhr'
import { useTexte } from '../sprache'
import { Einsatz } from './Einsatz'
import { formatDauer } from './format'

interface Props {
  trupp: Trupp
  jetzt: number
  aendere: (aktion: (trupp: Trupp) => Trupp) => void
}

export function Truppspalte({ trupp, jetzt, aendere }: Props) {
  const t = useTexte()
  const setzeZurueck = () => {
    if (trupp.phase === 'laeuft' && !confirm(t.frageTruppZurueck(trupp.funkrufname))) return
    aendere((t) => setzeTruppZurueck(t, Math.random))
  }

  return (
    <section className="trupp" aria-label={trupp.funkrufname}>
      <h2>
        {trupp.funkrufname} <small>· {t.staerke(trupp.mitglieder.length)}</small>
      </h2>
      <Einsatz trupp={trupp} jetzt={jetzt} aendere={aendere} />
      <div className="truppfuss">
        <span className="einsatzzeit">
          {t.einsatzzeit} <span className="zeit" role="timer">{formatDauer(laufzeit(trupp, jetzt))}</span>
        </span>
        <button
          disabled={trupp.phase === 'bereit'}
          title={t.neuerDurchgang}
          onClick={setzeZurueck}
        >
          {t.zuruecksetzen}
        </button>
      </div>
    </section>
  )
}
