# Gym de Roc 🏋️

Mi app del gym, independiente: la casa donde vive todo (rutina, registros,
progreso y recordatorios) y, más adelante, un agente con IA que me asiste
leyendo mis datos. Sin frameworks: HTML, CSS y JavaScript a pelo, para
entenderlo y tocarlo yo.

## Qué hace hoy (v2)

- Mi rutina real cargada: Lun Push, Mar Pull, Mié Pierna, Jue descanso,
  Vie Torso, Sáb Hombro + Brazo + Pierna ligera, Dom descanso.
  Crunches en máquina cada 2 sesiones.
- Registrar entrenando desde el móvil: kilos y reps por serie con botones
  +/− grandes, lo que hice la sesión anterior delante (con botón para
  copiarlo) y temporizador de descanso. Se guarda solo mientras escribo.
- **Apartado provisional «En casa»** (Navidad–10 de enero, sin pierna):
  hasta el 31 sin material y del 1 al 10 con pesas y dominadas, con la
  guía en corto. Las sesiones de casa se registran y van al historial,
  pero no cuentan en el progreso ni en la constancia del gym.
- Historial de sesiones y progreso por ejercicio (mejor serie, mejor peso
  y volumen por sesión) y constancia semanal.
- Recordatorios simples al abrir la app (creatina, pesarme…).
- Mis datos son míos: viven en el navegador (`localStorage`) y se pueden
  exportar e importar en JSON, y exportar en markdown.

## Publicarla en Cloudflare Pages

Igual que Bravo B:

1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git.
2. Elegir este repo (`gym-app`), rama `main`.
3. Sin comando de build; directorio de salida: la raíz (`/`).
4. Deploy. Cada push a `main` republica solo.

En el móvil: abrir la URL → compartir → «Añadir a pantalla de inicio» y
queda como una app.

## Estructura

- `index.html`, `styles.css`, `app.js` — la app.
- `manifest.json`, `icon.svg` — para instalarla en el móvil.
- `memoria/` — mi memoria en markdown para la futura IA:
  `perfil.md`, `rutina.md` e `historial.md`.

## Lo que viene

1. Datos de Polar: sueño (en cama y dormido de verdad, con puntuación),
   pasos y peso.
2. Informe de los domingos: qué mejoró, qué se estancó y qué tocar la
   semana siguiente, comparando con la anterior.
3. Agente con IA dentro: API gratuita de Gemini leyendo los archivos de
   `memoria/` y mis registros para responder con mis números. La clave irá
   solo en una función serverless, nunca en el repo ni en la web.
4. Recordatorios con notificación push.
