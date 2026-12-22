import { laufzeit, neueUhr, pausiereUhr, starteUhr, type Uhr } from '../logik/uhr'
import { useTexte } from '../sprache'
import { formatDauer } from './format'
import { SymbolPause, SymbolStart } from './symbole'

interface Props {
  uhr: Uhr
  jetzt: number
  setUhr: (uhr: Uhr) => void
}

/** Dauer der gesamten Übung, unabhängig von den Trupps */
export function Uebungsuhr({ uhr, jetzt, setUhr }: Props) {
  const t = useTexte()
  const laeuft = uhr.gestartetUm !== null
  const setzeZurueck = () => {
    if (laeuft && !confirm(t.frageUhrZurueck)) return
    setUhr(neueUhr())
  }

  return (
    <div className="uebungsuhr" role="group" aria-label={t.uebungszeit}>
      <span>
        {t.uebungszeit} <span className="zeit" role="timer">{formatDauer(laufzeit(uhr, jetzt))}</span>
      </span>
      <div className="knopfreihe">
        <button disabled={laeuft} onClick={() => setUhr(starteUhr(uhr, Date.now()))}>
          <SymbolStart /> {t.start}
        </button>
        <button disabled={!laeuft} onClick={() => setUhr(pausiereUhr(uhr, Date.now()))}>
          <SymbolPause /> {t.pause}
        </button>
        <button disabled={!laeuft && uhr.laufzeitMs === 0} onClick={setzeZurueck}>
          {t.zuruecksetzen}
        </button>
      </div>
    </div>
  )
}
