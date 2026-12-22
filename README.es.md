# ATrSim2

[Deutsch](README.md) · [English](README.en.md) · [Français](README.fr.md) · **Español**

Simulación de equipos con equipo de respiración autónomo (ERA) para formación y ejercicios, por ejemplo para el control
de ERA. Cada persona consume aire y la presión de la botella baja en tiempo real. ATrSim2 funciona en el navegador en
móvil, tableta y PC, se puede instalar como aplicación y después funciona también sin conexión.

**Solo para formación y ejercicios.** En línea en **https://atrsim2.keko-service.de**

![Seis equipos en intervención](docs/bild-einsatz.png)

## Funciones

- Hasta nueve equipos a la vez (tres vehículos, cada uno con un panel de control para tres equipos), de 2 o 3
  personas, con indicativos y nombres reales o aleatorios
- Tipos de equipo: 200 bar con 2 botellas, 300 bar con 6 l de acero o 6,8 l de composite, 1 o 2 botellas
- Cada persona tiene su propio consumo de aire entre 0,80 y 1,30 l/s, derivado de mediciones en bomberos
- La presión inicial varía como en la práctica. Algunas botellas están llenas de menos a propósito, sin aviso: los
  participantes deben detectarlo por sí mismos y cambiar la botella.
- Inicio, pausa y tiempo de intervención por equipo, además de un reloj del ejercicio. Arranca con el primer equipo si
  aún no está en marcha. «Reiniciar todo» pone todos los equipos y el reloj a 0, y en la preparación todas las entradas.
- Página «Escenario de ejercicio»: crea un prompt para la IA que elijáis, que lo convierte en fichas de guion: un
  control de ERA por vehículo (accesos paralelos), hasta tres equipos por vehículo, un cronograma para la duración del
  ejercicio, incidencias y, opcionalmente, una emergencia de ERA (Mayday). ATrSim2 no envía nada a ninguna IA.
- Interfaz y prompt del escenario en alemán, inglés, francés y español, seleccionables con el menú de banderas junto
  al título.
- Sin registro, sin servidor, sin cookies. Las entradas se quedan en la pestaña del navegador y nunca se transmiten.
  Solo un idioma elegido expresamente se guarda en el navegador (`localStorage`).
- La dirección oficial cuenta las visitas con el contador propio de KeKo, sin cookies y sin guardar direcciones IP
  (solo se notifica «abierta», «ejercicio iniciado», «nuevo ejercicio», «página de escenario abierta»). Las versiones
  compiladas por uno mismo no cuentan nada.

El modelo de cálculo, las hipótesis y las fuentes están en [docs/Konzept.md](docs/Konzept.md), los cambios por versión
en [CHANGELOG.md](CHANGELOG.md) (en alemán).

## Desarrollo

Requiere Node en la versión indicada en `.nvmrc`.

```
npm ci
npm run dev     # servidor de desarrollo
npm test        # pruebas unitarias
npm run build   # sitio final en dist/
```

La lógica de cálculo está en `src/logik` sin dependencia de la interfaz, los límites en `src/logik/konfiguration.ts`,
los tipos de equipo en `src/logik/geraete.ts` y las traducciones en `src/sprache/`. Para la publicación, ver
[docs/Bereitstellung.md](docs/Bereitstellung.md) (en alemán).

## Alojarlo uno mismo

Cualquiera puede ejecutar ATrSim2 por su cuenta. La aplicación consta solo de archivos estáticos y no necesita ningún
servicio en el servidor. Cómo compilarla y poner vuestros propios enlaces al aviso legal y a la política de privacidad
se describe en [docs/Bereitstellung.md](docs/Bereitstellung.md#selbst-hosten) (en alemán).

## Licencia

[MIT](LICENSE) · KeKo-Service · [Aviso legal](https://keko-service.de/impressum/) ·
[Privacidad](https://keko-service.de/datenschutz/) (en alemán; válidos para la versión en atrsim2.keko-service.de)
