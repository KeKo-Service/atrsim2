import { geraete } from '../logik/geraete'
import { waehleGeraet, waehleStaerke, weiter, type Trupp, type TruppInAuswahl } from '../logik/trupp'

interface Props {
  nummer: number
  trupp: TruppInAuswahl
  vergebeneNamen: string[]
  aendere: (aktion: (trupp: Trupp) => Trupp) => void
}

export function Auswahl({ nummer, trupp, vergebeneNamen, aendere }: Props) {
  return (
    <>
      <div className="knopfreihe">
        {([2, 3] as const).map((staerke) => (
          <button
            key={staerke}
            aria-pressed={trupp.staerke === staerke}
            onClick={() => aendere((t) => waehleStaerke(t, staerke))}
          >
            {staerke}er-Trupp
          </button>
        ))}
      </div>
      <fieldset className="geraeteart" disabled={trupp.staerke === null}>
        <legend>Geräteart</legend>
        {geraete.map((g) => (
          <label key={g.id}>
            <input
              type="radio"
              name={`geraet-${nummer}`}
              checked={trupp.geraetId === g.id}
              onChange={() => aendere((t) => waehleGeraet(t, g.id))}
            />
            {g.bezeichnung}
          </label>
        ))}
      </fieldset>
      <button
        className="haupt"
        disabled={trupp.geraetId === null}
        onClick={() => aendere((t) => weiter(t, vergebeneNamen, Math.random))}
      >
        Weiter
      </button>
    </>
  )
}
