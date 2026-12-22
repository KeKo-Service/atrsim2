import type { PromptTexte } from '../logik/szenario'
import { liste } from './liste'

/** Español: sin norma nacional concreta; rigen las normas ERA y de radio del propio servicio */
export const promptEs: PromptTexte = {
  objekte: {
    gemischt: 'Un edificio distinto en cada ficha',
    wohnhaus: 'Edificio de viviendas (pisos, caja de escalera)',
    keller: 'Incendio en sótano',
    tiefgarage: 'Aparcamiento subterráneo',
    halle: 'Nave comercial o almacén',
    werkstatt: 'Taller con botellas de gas',
    buero: 'Edificio de oficinas',
    schule: 'Colegio o guardería',
    landwirtschaft: 'Explotación agrícola',
  },
  schwierigkeiten: { leicht: 'fácil', mittel: 'media', anspruchsvoll: 'exigente' },
  funkregeln: {
    niedrigsterDruck: 'Comunicar al menos la presión más baja del equipo',
    alleNamen: 'Decir todos los nombres al entrar y al salir',
  },
  schwerpunkte: {
    druck: 'Controles de presión y presión de retirada',
    lage: 'Informes de situación y disciplina de radio',
    rettung: 'Rescate y búsqueda de víctimas',
    gefahrstoffe: 'Botellas de gas y otras mercancías peligrosas',
    funkabbruch: 'Pérdida de contacto por radio con un equipo',
    abloesung: 'Relevo y traspaso de una tarea abierta',
    undeutlich: 'Mensajes confusos o que faltan',
  },
  fahrzeug: (n) => `Vehículo ${n}`,
  trupp: (n) => `Equipo ${n}`,
  fahrzeugZeile: (bezeichnung, ef, asue, trupps) =>
    `${bezeichnung}: ${ef ? `jefe de dotación «${ef}»` : 'el jefe de dotación'} ${
      asue
        ? `ha delegado el control de ERA en «${asue}» (p. ej. un bombero o el conductor)`
        : 'lleva él mismo el control de ERA'
    }; equipos: ${trupps.length > 0 ? trupps.join(', ') : 'ninguno'}`,

  abschnitte: (k) => {
    const kopf = k.feuerwehr ? `${k.feuerwehr} / GUION / FICHA 01` : 'GUION / FICHA 01'
    const umfang = k.zweiSeiten ? 'dos páginas A4 como máximo' : 'una página A4'
    return [
      `Eres instructora o instructor con experiencia en equipos de respiración autónomos (ERA) de un servicio de bomberos. Crea ${k.eineKarte ? 'una ficha de guion' : `${k.karten} fichas de guion`} para ejercicios en los que practicamos sobre todo el control de ERA (control de entrada y vigilancia) y las comunicaciones por radio. ${k.eineKarte ? 'La ficha debe ser realista pero divertida' : 'Las fichas deben ser realistas pero divertidas'}: tareas claras, incidencias sorprendentes y muchas ocasiones para usar la radio.`,

      `Marco:
- Edificio: ${k.objekt ?? (k.eineKarte ? 'a elegir, cercano a la realidad cotidiana' : 'un edificio y una situación distintos en cada ficha (p. ej. sótano, taller, vivienda, almacén, oficinas)')}
- Dificultad: ${k.schwierigkeit}
- Vehículos y equipos:
${liste(k.fahrzeugzeilen, '  ')}${
        k.mehrereFahrzeuge
          ? `
- Cada vehículo tiene su propio control de ERA y su propio acceso al edificio (ataques en paralelo). Los equipos se registran al entrar y al salir en el control de ERA de su vehículo. Así todos los controles de ERA hablan por radio a la vez; los mensajes deben alternarse y a veces solaparse. Un vehículo llega primero y el otro después.`
          : ''
      }
- Todos los equipos funcionan a la vez en ATrSim2. Aun así, algunos equipos pueden incorporarse más tarde (registrarse, esperar en el acceso, entrar tras la autorización).
- Temas:
${liste(k.schwerpunkte, '  ')}${k.besonderheiten ? `\n- Particularidades: ${k.besonderheiten}` : ''}`,

      `El aire no se consume de verdad. Los equipos leen sus presiones en la simulación ATrSim2 (presión por persona en tiempo real; el equipo se detiene a 0 bar). Por eso no indiques valores de presión; escribe «comunicar presión de la app». Las incidencias pueden referirse a presiones (p. ej. «si un equipo baja de 150 bar …»).`,

      `Radio: todos los indicativos están en el canal de la intervención (p. ej. modo directo/símplex o TETRA DMO), no en el de la central. Si el jefe de dotación lleva él mismo el control de ERA, los equipos lo llaman por su indicativo. Si lo ha delegado, los equipos se registran al entrar y al salir en el control de ERA por su indicativo, y este pide las presiones y las anota; los informes de situación, el objetivo y la retirada van al jefe de dotación. Si las normas locales son distintas, indica la regla elegida en la línea de observaciones de la ficha.`,

      `Normas de radio del ejercicio:
${liste([...k.funkregeln, 'Fórmula «… de …, cambio», mensajes cortos y completos'])}`,

      `Sigue las normas de ERA y los procedimientos de radio de nuestro servicio. Donde los países o servicios suelan diferir, indica la regla que has supuesto en lugar de inventarla. Ten en cuenta:
- registro en el control de ERA antes de entrar, «conectados» en el acceso, avance con la presión de la app
- informe de situación al llegar al objetivo y ante cualquier imprevisto
- presión de retirada: dejar aire suficiente para salir con un margen de seguridad (p. ej. al menos el doble de lo consumido a la ida); el equipo comunica el inicio de la retirada al jefe de dotación
- regreso al acceso y registro de salida; el control de ERA anota presiones y horas`,

      `Espacio: cada ficha debe caber completa en ${umfang} en vertical, sin desbordarse. Eso es más importante que el detalle. Por tanto:
- filas de la tabla en estilo telegráfico, unas diez palabras por fila como máximo
- situación en dos frases cortas como máximo; tareas, orden de llegada con accesos y línea de observaciones en una línea cada una
- bloques fijos bajo la tabla en una línea cada uno
- unas ${k.zweiSeiten ? 40 : 26} filas de tabla como máximo; mejor menos incidencias que una segunda página
- letra pequeña (9 a 10 pt), márgenes estrechos, sin líneas en blanco
- Si no cabe, acórtala antes de entregarla.`,

      `Estructura de cada ficha:
1. Encabezado «${kopf}» (numeración correlativa), con un título breve debajo
2. Situación en dos frases cortas como máximo
3. Tareas de todos los equipos en una línea
4. Orden de llegada (qué vehículo primero, qué equipo se incorpora más tarde) y los accesos${k.mehrereFahrzeuge ? ' por vehículo' : ''}
5. Línea de observaciones: ${k.mehrereFahrzeuge ? 'control de ERA propio por vehículo, ' : ''}tiempo desde el primer registro, número de equipos, norma de radio del ejercicio
6. Cronograma con una columna de tiempo: minutos desde el primer registro (+0, +1, …); tras unos ${k.dauer} minutos todos los equipos han vuelto. Si a un equipo se le acaba antes el aire en ATrSim2, el control de ERA reacciona según la situación. Después ${k.mehrereFahrzeuge ? 'una columna por vehículo, con el vehículo y el indicativo ante el que se registran los equipos en la cabecera' : 'una columna para el control de ERA, con el indicativo ante el que se registran los equipos en la cabecera'}. Cada fila indica el emisor (equipo, jefe de dotación o dirección del ejercicio) y brevemente lo que se comunica o hace, p. ej. «Conectados en el acceso. Avanzar y comunicar presión de la app.» o «Ambos de vuelta en el acceso. Decir todos los nombres.» Cada equipo pasa por: registro, conectados, avance, objetivo alcanzado con situación y presión de la app, retirada, regreso y registro de salida. Las incidencias de la dirección del ejercicio son filas propias en la columna del control de ERA afectado.
7. Bloques fijos bajo la tabla:
   - «A 1/3 y 2/3 del tiempo de trabajo previsto de cada equipo: el control de ERA responsable llama al equipo: ‹Control de presión, comuniquen la presión más baja, cambio.› El equipo lee los valores en ATrSim2. El control de ERA confirma y anota hora y valores.»
   - «Según la situación: ante una retirada temprana, pérdida de contacto o emergencia, reaccionar de inmediato y desplazar las filas siguientes.»
   - «Impulso de radio opcional del mando» con un mensaje adecuado, p. ej. «Control de ERA, ¿qué equipos están dentro y dónde se comunicaron por última vez?»
8. Pie de página: base (normas de ERA del servicio) y número de página`,

      `Ideas de incidencias${k.eineKarte ? '' : ', repartidas entre las fichas, cada ficha con su propio tema'}: botella de gas encontrada, persona desaparecida encontrada, puerta de comunicación entre los ataques (ambos equipos se oyen), el humo pasa a otra zona, puerta cerrada con llave, pérdida de contacto por radio con intervención del equipo de seguridad, relevo con traspaso de la tarea abierta al otro vehículo, presión comunicada a propósito de forma confusa, tarea de control adicional para un equipo que sigue dentro.`,

      k.mayday
        ? `Incluye una emergencia ERA en ${k.eineKarte ? 'la ficha' : 'exactamente una ficha'}:
- Fila de la dirección del ejercicio: anunciarla antes como parte del ejercicio y entregar la emergencia al equipo de forma discreta.
- El equipo lanza la llamada de socorro: «Mayday, Mayday, Mayday, aquí [indicativo], [ubicación], [situación], Mayday, cambio».
- Se espera: acuse de recibo del jefe de dotación, disciplina de radio de los demás equipos, intervención del equipo de seguridad (se prepara otro de reserva), retirada o parada de los demás equipos según la situación, registro por el control de ERA (hora, última ubicación y presión), informes hasta el rescate.
- El ejercicio debe seguir siendo reconocible como ejercicio para todos en todo momento y no debe poner a nadie en peligro real.`
        : `No incluyas ninguna emergencia ERA (Mayday).`,

      k.anhang
        ? `Añade una vez después de las fichas: mensajes de radio modelo para los avisos más importantes con los indicativos de arriba (equipos, jefe de dotación, control de ERA), una breve hoja de observación para la dirección del ejercicio (en qué fijarse en el control de ERA y la radio) y preguntas para el análisis posterior. El anexo ocupa como máximo una página A4.`
        : '',

      k.druck
        ? `Responde en español. Entrega todo el guion como un único documento continuo listo para imprimir: ${k.eineKarte ? 'la ficha' : `todas las fichas en orden, cada una en ${k.zweiSeiten ? 'dos páginas A4 propias como máximo' : 'su propia página A4'} (vertical, salto de página entre fichas)`}${k.anhang ? ', y después el anexo' : ''}. No hay versiones separadas para la dirección del ejercicio y los equipos: todos pueden ver el guion completo, incluidas las incidencias de la dirección. Si puedes crear archivos, genera el guion como PDF o documento de Word; si no, preséntalo de forma que se pueda imprimir directamente (tablas, saltos de página claros).`
        : `Responde en español. Presenta cada ficha como una tabla que quepa en ${umfang} al imprimirla. Si puedes crear archivos, genera además un PDF con una ficha por página.`,
    ]
  },
}
