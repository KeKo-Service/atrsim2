import type { PromptTexte } from '../logik/szenario'
import { liste } from './liste'

/** English: no national standard named; the fire service's own BA and radio rules apply */
export const promptEn: PromptTexte = {
  objekte: {
    gemischt: 'A different building on each card',
    wohnhaus: 'Residential building (apartments, stairwell)',
    keller: 'Basement fire',
    tiefgarage: 'Underground car park',
    halle: 'Commercial building or warehouse',
    werkstatt: 'Workshop with gas cylinders',
    buero: 'Office building',
    schule: 'School or nursery',
    landwirtschaft: 'Farm',
  },
  schwierigkeiten: { leicht: 'easy', mittel: 'medium', anspruchsvoll: 'demanding' },
  funkregeln: {
    niedrigsterDruck: 'Report at least the lowest pressure in the team',
    alleNamen: 'Give all names when booking in and out',
  },
  schwerpunkte: {
    druck: 'Pressure checks and turnaround pressure',
    lage: 'Situation reports and radio discipline',
    rettung: 'Rescue and casualty search',
    gefahrstoffe: 'Gas cylinders and other hazardous materials',
    funkabbruch: 'Loss of radio contact with a team',
    abloesung: 'Relief of a team and handover of an open task',
    undeutlich: 'Unclear or missing messages',
  },
  fahrzeug: (n) => `Vehicle ${n}`,
  trupp: (n) => `Team ${n}`,
  fahrzeugZeile: (bezeichnung, ef, asue, trupps) =>
    `${bezeichnung}: ${ef ? `unit leader “${ef}”` : 'the unit leader'} ${
      asue
        ? `has handed BA control to “${asue}” (e.g. a crew member or the pump operator)`
        : 'runs BA control personally'
    }; teams: ${trupps.length > 0 ? trupps.join(', ') : 'none'}`,

  abschnitte: (k) => {
    const kopf = k.feuerwehr ? `${k.feuerwehr} / SCRIPT / CARD 01` : 'SCRIPT / CARD 01'
    const umfang = k.zweiSeiten ? 'at most two A4 pages' : 'one A4 page'
    return [
      `You are an experienced breathing apparatus (BA) instructor in a fire service. Create ${k.eineKarte ? 'one script card' : `${k.karten} script cards`} for exercises in which we mainly practise BA control (BA entry control and monitoring) and radio communication. ${k.eineKarte ? 'The card should' : 'The cards should'} be realistic but fun: clear tasks, surprising injects and plenty of opportunity to use the radio.`,

      `Setting:
- Building: ${k.objekt ?? (k.eineKarte ? 'your choice, true to everyday incidents' : 'a different building and situation on each card (e.g. basement, workshop, flat, warehouse, office building)')}
- Difficulty: ${k.schwierigkeit}
- Vehicles and teams:
${liste(k.fahrzeugzeilen, '  ')}${
        k.mehrereFahrzeuge
          ? `
- Each vehicle has its own BA control and its own access to the building (parallel lines of attack). The teams book in and out with the BA control of their vehicle. This way all BA control points are on the radio at the same time; messages should alternate and occasionally overlap. One vehicle arrives first, the other follows.`
          : ''
      }
- All teams run at the same time in ATrSim2. Individual teams may still be committed later (book in, wait at the access point, go in when cleared).
- Focus:
${liste(k.schwerpunkte, '  ')}${k.besonderheiten ? `\n- Special conditions: ${k.besonderheiten}` : ''}`,

      `No real air is used. The teams read their pressures from the ATrSim2 simulation (pressure per person in real time, the team stops at 0 bar). So do not prescribe pressure values; write “report app pressure” instead. Injects may refer to pressures (e.g. “when a set drops below 150 bar …”).`,

      `Radio: All call signs are on the fireground channel (e.g. direct mode/simplex or TETRA DMO), not on the channel to the control room. If the unit leader runs BA control personally, the teams call him or her by call sign. If BA control has been handed over, the teams book in and out with BA control by its call sign, and BA control asks for pressures and keeps the record; situation reports, objective and withdrawal go to the unit leader. Where local procedures differ, state the rule you used in the notes line of the card.`,

      `Radio rules for the exercise:
${liste([...k.funkregeln, 'Standard phrasing “… from …, over”, short and complete messages'])}`,

      `Follow the breathing apparatus and radio procedures of our fire service. Where countries or services usually differ, state the rule you assumed instead of inventing one. Include:
- Booking in with BA control before entry, “started up” at the access point, advancing with app pressure
- Situation report on reaching the objective and when anything unusual happens
- Turnaround pressure: leave enough air for the way out plus a safety margin (e.g. at least twice the amount used on the way in); the team reports starting the withdrawal to the unit leader
- Return to the access point and booking out; BA control records pressures and times`,

      `Space: Each card must fit completely on ${umfang} in portrait format, with no overflow. That matters more than detail. Therefore:
- table rows in note form, about ten words per row at most
- situation in no more than two short sentences; tasks, order of arrival with access points and notes line one line each
- fixed blocks below the table one line each
- about ${k.zweiSeiten ? 40 : 26} table rows at most; fewer injects rather than a second page
- small font (9 to 10 pt), narrow margins, no blank lines
- If it does not fit, shorten it before you output it.`,

      `Layout of each card:
1. Header “${kopf}” (numbered consecutively), with a short title below
2. Situation in no more than two short sentences
3. Tasks of all teams in one line
4. Order of arrival (which vehicle first, which team is committed later) and the access points${k.mehrereFahrzeuge ? ' per vehicle' : ''}
5. Notes line: ${k.mehrereFahrzeuge ? 'own BA control per vehicle, ' : ''}time from first booking in, number of teams, radio rule of the exercise
6. Timeline with one time column: minutes from the first booking in (+0, +1, …); after about ${k.dauer} minutes all teams are back. If a team runs low on air earlier in ATrSim2, BA control reacts as required. Then ${k.mehrereFahrzeuge ? 'one column per vehicle, headed with the vehicle and the call sign the teams report to' : 'one column for BA control, headed with the call sign the teams report to'}. Each row names the sender (team, unit leader or exercise control) and briefly what is reported or done, e.g. “Started up at access point. Advance and report app pressure.” or “Both back at access point. Give all names.” Every team goes through: booking in, started up, advancing, objective reached with situation and app pressure, withdrawal, return and booking out. Injects by exercise control are separate rows in the column of the BA control concerned.
7. Fixed blocks below the table:
   - “At 1/3 and 2/3 of the expected working time of each team: the responsible BA control radios the team: ‘Pressure check, report lowest pressure, over.’ The team reads the values in ATrSim2. BA control acknowledges and records time and values.”
   - “As required: react immediately to early withdrawal, loss of radio contact or emergency, and shift the following rows in time.”
   - “Optional radio prompt from the incident commander” with a suitable message, e.g. “BA control, which teams are committed and where were they last reported?”
8. Footer: basis (the BA rules of the fire service) and the page number`,

      `Ideas for injects${k.eineKarte ? '' : ', spread over the cards, each card with its own focus'}: gas cylinder found, missing person found, connecting door between the lines of attack (both teams can hear each other), smoke spreads to another area, locked door, loss of radio contact with deployment of the emergency team, relief with handover of the open task to the other vehicle, deliberately unclear pressure report, additional check task for a team that is still inside.`,

      k.mayday
        ? `Build a BA emergency into ${k.eineKarte ? 'the card' : 'exactly one card'}:
- Row for exercise control: announce it beforehand as part of the exercise and give the emergency to the team discreetly.
- The team sends the distress call: “Mayday, Mayday, Mayday, this is [call sign], [location], [situation], Mayday, over”.
- Expected: acknowledgement by the unit leader, radio discipline of the other teams, deployment of the emergency team (a replacement is made ready), withdrawal or halt of the other teams as required, record by BA control (time, last location and pressure), updates until the rescue.
- The exercise must remain recognisable as an exercise for everyone at all times and must not put anyone in real danger.`
        : `Do not build in a BA emergency (Mayday).`,

      k.anhang
        ? `After the cards, add once: model radio messages for the most important reports using the call signs above (teams, unit leader, BA control), a short observation sheet for exercise control (what to look for in BA control and radio use) and questions for the debrief. The appendix is at most one A4 page.`
        : '',

      k.druck
        ? `Reply in English. Output the whole script as one continuous, print-ready document: ${k.eineKarte ? 'the card' : `all cards in order, each on ${k.zweiSeiten ? 'at most two A4 pages of its own' : 'an A4 page of its own'} (portrait, page break between cards)`}${k.anhang ? ', followed by the appendix' : ''}. There are no separate versions for exercise control and teams: everyone may see the whole script, including the injects of exercise control. If you can create files, produce the script as a PDF or Word document; otherwise output it so that it can be printed directly (tables, clear page breaks). If we use US Letter instead of A4, the same limits apply.`
        : `Reply in English. Output each card as a table that fits on ${umfang} when printed. If you can create files, also produce a PDF with one card per page.`,
    ]
  },
}
