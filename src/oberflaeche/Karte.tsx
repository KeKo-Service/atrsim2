import type { Messwerte, Mitglied } from '../logik/trupp'
import { formatGanz, formatZweiStellen } from './format'

interface Props {
  mitglied: Mitglied
  werte: Messwerte
  aktiv: boolean
  tauschMoeglich: boolean
  onTausch: () => void
}

export function Karte({ mitglied, werte, aktiv, tauschMoeglich, onTausch }: Props) {
  return (
    <li className={aktiv ? 'karte aktiv' : 'karte'}>
      <div className="name">
        {mitglied.funktion}: {mitglied.name}
      </div>
      <div className="werte">
        <span className="druck">{formatGanz(werte.druck)} bar</span>
        <span>Q: {formatZweiStellen(mitglied.verbrauch)} l/s</span>
        <span>
          <span className="beschriftung">Luft: </span>
          {formatGanz(werte.luft)} l
        </span>
      </div>
      <div className="balken" aria-hidden="true">
        <div style={{ width: `${werte.fuellstand * 100}%` }} />
      </div>
      <button
        className="tausch"
        disabled={!tauschMoeglich}
        aria-label={`Flasche tauschen: ${mitglied.name}`}
        title="Flasche tauschen"
        onClick={onTausch}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17.65 6.35A8 8 0 1 0 19.73 14h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4z" />
        </svg>
      </button>
    </li>
  )
}
