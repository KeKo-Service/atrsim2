import { geraete } from '../logik/geraete'
import {
  aenderePlan, MAX_TRUPPS, setzeName, wuerfleAlleNamen, wuerfleTruppNamen, type Planung, type TruppPlan,
} from '../logik/planung'
import { useTexte } from '../sprache'

interface Props {
  planung: Planung
  setPlanung: (planung: Planung) => void
  onStart: () => void
}

/** Einrichtung der Übung: Anzahl Trupps, Flaschentyp, dann je Trupp Funkrufname, Stärke und Namen */
export function Einrichtung({ planung, setPlanung, onStart }: Props) {
  const t = useTexte()
  const { anzahl, geraetId } = planung
  return (
    <main className="einrichtung">
      <section className="schritt beschreibung">
        {t.beschreibung.map((absatz, i) => (
          <p key={i} className="erklaerung">
            {absatz}
          </p>
        ))}
      </section>

      <section className="schritt">
        <h2>{t.schrittAnzahl}</h2>
        <div className="knopfreihe anzahl">
          {Array.from({ length: MAX_TRUPPS }, (_, i) => i + 1).map((n) => (
            <button key={n} aria-pressed={anzahl === n} onClick={() => setPlanung({ ...planung, anzahl: n })}>
              {n}
            </button>
          ))}
        </div>
      </section>

      <fieldset className="schritt geraeteart">
        <legend>{t.schrittFlaschen}</legend>
        {geraete.map((g) => (
          <label key={g.id}>
            <input
              type="radio"
              name="geraet"
              checked={geraetId === g.id}
              onChange={() => setPlanung({ ...planung, geraetId: g.id })}
            />
            {t.geraet(g)}
          </label>
        ))}
      </fieldset>

      {anzahl !== null && (
        <section className="schritt">
          <div className="schritt-kopf">
            <h2>{t.schrittTrupps}</h2>
            <button onClick={() => setPlanung(wuerfleAlleNamen(planung, Math.random))}>{t.alleNamenZufaellig}</button>
          </div>
          <div className="plaene">
            {planung.trupps.slice(0, anzahl).map((plan, i) => (
              <Plan
                key={i}
                nummer={i + 1}
                plan={plan}
                aendere={(aenderung) => setPlanung(aenderePlan(planung, i, aenderung))}
                setzeName={(position, name) => setPlanung(setzeName(planung, i, position, name))}
                wuerfle={() => setPlanung(wuerfleTruppNamen(planung, i, Math.random))}
              />
            ))}
          </div>
        </section>
      )}

      <button className="haupt uebung-starten" disabled={anzahl === null || geraetId === null} onClick={onStart}>
        {t.uebungStarten}
      </button>
    </main>
  )
}

interface PlanProps {
  nummer: number
  plan: TruppPlan
  aendere: (aenderung: Partial<TruppPlan>) => void
  setzeName: (position: number, name: string) => void
  wuerfle: () => void
}

function Plan({ nummer, plan, aendere, setzeName, wuerfle }: PlanProps) {
  const t = useTexte()
  return (
    <fieldset className="plan">
      <legend>{t.trupp(nummer)}</legend>
      <label className="feld">
        {t.funkrufname}
        <input
          type="text"
          value={plan.funkrufname}
          maxLength={30}
          placeholder={t.trupp(nummer)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => aendere({ funkrufname: e.target.value })}
        />
      </label>
      <div className="knopfreihe">
        {([2, 3] as const).map((staerke) => (
          <button key={staerke} aria-pressed={plan.staerke === staerke} onClick={() => aendere({ staerke })}>
            {t.staerke(staerke)}
          </button>
        ))}
      </div>
      {plan.namen.slice(0, plan.staerke).map((name, k) => (
        <label key={k} className="feld">
          {k === 0 ? t.truppfuehrer : t.truppmitglied}
          <input
            type="text"
            value={name}
            maxLength={40}
            placeholder={t.zufaelligVergeben}
            autoComplete="off"
            onFocus={(e) => e.target.select()}
            onChange={(e) => setzeName(k, e.target.value)}
          />
        </label>
      ))}
      <button onClick={wuerfle}>{t.zufallsnamen}</button>
    </fieldset>
  )
}
