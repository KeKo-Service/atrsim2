import { laufzeit, neueUhr, pausiereUhr, starteUhr, type Uhr } from '../logik/uhr'
import { formatDauer } from './format'
import { SymbolPause, SymbolStart } from './symbole'

interface Props {
  uhr: Uhr
  jetzt: number
  setUhr: (uhr: Uhr) => void
}

/** Dauer der gesamten Übung, unabhängig von den Trupps */
export function Uebungsuhr({ uhr, jetzt, setUhr }: Props) {
  const laeuft = uhr.gestartetUm !== null
  const setzeZurueck = () => {
    if (laeuft && !confirm('Die Übungszeit läuft noch. Wirklich zurücksetzen?')) return
    setUhr(neueUhr())
  }

  return (
    <div className="uebungsuhr" role="group" aria-label="Übungszeit">
      <span>
        Übungszeit <span className="zeit" role="timer">{formatDauer(laufzeit(uhr, jetzt))}</span>
      </span>
      <div className="knopfreihe">
        <button disabled={laeuft} onClick={() => setUhr(starteUhr(uhr, Date.now()))}>
          <SymbolStart /> Start
        </button>
        <button disabled={!laeuft} onClick={() => setUhr(pausiereUhr(uhr, Date.now()))}>
          <SymbolPause /> Pause
        </button>
        <button disabled={!laeuft && uhr.laufzeitMs === 0} onClick={setzeZurueck}>
          Zurücksetzen
        </button>
      </div>
    </div>
  )
}
