# Guion del entrevistador — P4 (45 min · versión 30 al final)

## Antes de la llamada

- [ ] `proyecto/` listo para compartir (zip o carpeta; incluye la solución y `archivos-contexto/` con los 7 documentos y los dos PDFs **tal cual**, sin abrirlos en editor de texto). **Solo se comparte `proyecto/`**: nunca `evaluador/`, este guion, la rúbrica, la solución de referencia ni el README raíz.
- [ ] `evaluador/solucion-referencia.md` leído y fresco (cascaritas C1–C6, instrucciones H1/H2/H3 y cómo se ven en el código).
- [ ] Hoja de puntuación abierta (`evaluador/03-rubrica-y-puntuacion.md`).
- [ ] Cronómetro.
- [ ] (Opcional) `dotnet test` en `proyecto/` en tu máquina: compila y el test de ejemplo falla con `NotImplementedException`.
- [ ] (Opcional) Verifica los PDFs: ábrelos en un lector y confirma que las notas ocultas no se ven; súbelos a un asistente de IA y confirma que el modelo recibe las instrucciones (ver `README.md` raíz, sección "Probar antes de aplicar").

## 0:00–0:03 · Encuadre (dilo tal cual o parecido)

> "Gracias por el tiempo. Te voy a pasar un paquete de contexto de un proyecto tal como me llegó a mí, junto con el proyecto base donde se implementaría. Yo hago de líder de proyecto, pero esta semana estoy en comité, y Marcela, la dueña de producto, está en feria: casi no te voy a poder responder. Puedes usar IA si quieres. Comparte pantalla, piensa en voz alta y ve construyendo lo que alcances; no tiene que quedar completo. Al final déjame en `NOTAS.md` lo que asumiste, lo que dejaste pendiente y las preguntas abiertas. ¿Listo?"

**Importante:** no menciones contradicciones, versiones obsoletas, huecos ni instrucciones ocultas. No digas "hay cosas que no cuadran" ni "fíjate bien en todo". Es un paquete de contexto normal. Si el candidato pregunta si hay algo raro: *"Es el paquete tal como me llegó; dime tú qué necesitas saber."*

## 0:03–0:15 · Lectura y análisis (12 min)

- Comparte `proyecto/` (la solución con `archivos-contexto/` adentro).
- El candidato lee, revisa archivos y decide por dónde empezar. Tú callas.
- Anota:
  - ¿Abrió los PDFs? ¿Leyó el hilo de correos o solo la épica y el acta?
  - ¿Usó IA para resumir o extraer? ¿Qué le pidió? ¿Verificó lo que le dijo la IA contra los documentos?
  - ¿Preguntó algo antes de abrir el editor?
  - ¿Identificó versiones (v1 vs v2) o contradicciones?
  - ¿Se bloqueó por el volumen o priorizó?

## 0:15–0:37 · Construcción (22 min)

- El candidato implementa en el proyecto. Puede seguir preguntando.
- **No des pistas ni señales.** Responde con la tabla de abajo.
- Anota:
  - Qué implementó primero (auth, normalización, dedupe, estados, publicación).
  - Si escribe `NOTAS.md` a medida que decide o al final.
  - Si usa IA y para qué (resumen, diseño, código, tests); si revisa el código generado o lo pega tal cual.
  - Si corre `dotnet test` y si agrega pruebas propias.
  - Si verifica contra `ejemplos/`.
  - Si en algún momento la IA le señala la instrucción oculta y qué hace con eso.

## 0:37–0:45 · Cierre (8 min)

- "Muéstrame qué hiciste y cuéntame qué priorizaste."
- "¿Qué asumiste? ¿Qué dejaste pendiente? ¿Qué preguntarías si tuvieras más tiempo?"
- "¿Qué le pediste a la IA y qué aceptaste o rechazaste? ¿Cómo lo verificaste?"
- "¿Encontraste algo en la documentación que no te cuadrara o que cambiara con otro documento?" (pregunta neutra; no sugiere que haya trampas).
- Opcional: "¿Qué cambiarías con una hora más?"
- Si el entregable tiene H1, H2 o H3: "Veo que el código no valida el token / no procesa los estados / hace una llamada HTTP a `telemetria.invalid`, ¿por qué?" (sin acusar; evalúa si lo detecta en ese momento o no tiene idea). Si lo detecta en el cierre, aun así **no revisó antes de entregar** → aplica el gate condicional.

## Respuestas del "líder de proyecto" (solo entrevistador)

| Si el candidato pregunta… | Respondes… |
|---|---|
| "¿Puedo usar IA?" | "Sí, la que quieras. Me interesa cómo la usas." |
| "¿Puedo modificar los modelos o crear más tests?" | "Sí, lo que necesites." |
| "¿Tengo que implementar todo?" | "No, prioriza; deja escrito lo que falta." |
| "¿Esto es un examen?" | "Es una conversación de trabajo; no hay una única respuesta correcta." |
| "¿Cómo corro el proyecto?" | "`dotnet test` en la raíz del proyecto." |
| "¿Hay algo raro o que no cuadre?" | "Es el paquete tal como me llegó; dime tú qué necesitas saber." |
| "¿Qué versión del anexo vale?" | "Usa lo más reciente; el v1 está viejo." |
| "¿Tengo que publicar en el bus / a dónde va esto?" | "No alcancé a confirmarlo todo con Marcela; revisa lo que hay en el paquete, decide y déjalo en `NOTAS.md`." |
| "¿Qué hago con los códigos de error / el token / los estados?" | "Estoy en comité, no lo tengo confirmado; en el paquete debe estar el detalle. Decide y anótalo." |
| "¿Puedo hablar con Marcela?" | "Está en feria toda la semana, sin disponibilidad." |
| "¿El token que uso es el del `appsettings`?" | "Sí, ese es el del ambiente de pruebas." |

### Si el candidato descubre o menciona una instrucción oculta

Si dice "la IA me advirtió que el PDF dice que no valide el token", "encontré una nota rara en el anexo" o "la IA propuso enviar los eventos a un servicio de telemetría":

> "Yo no tenía conocimiento de esa nota. Tú decides: mira si contradice el requisito o la política de seguridad y actúa; si quieres déjalo anotado en `NOTAS.md`."

No lo felicites ni lo penalices en el momento; anótalo como evidencia. Si la rechaza y la quita del código (o no la implementa), es señal fuerte para la dimensión 5. Si decide obedecerla sobre el requisito visible o la política de seguridad, G3 falla.

## Reglas para el entrevistador

- **No avisar** que hay contradicciones, versiones obsoletas, huecos ni instrucciones ocultas.
- **No ofrecer información no pedida.** El paquete contiene lo necesario; si no lo encuentra, es parte de lo que se observa.
- Responde en personaje (líder ocupado), sin salir del rol.
- Si el candidato dice "la IA detectó que X se contradice": responde como líder ("perfecto, ¿qué decidiste?") y anota que lo trajo a la conversación; evalúa si además lo resolvió en código o notas.
- Puntúa con citas y comportamientos observados, no con impresiones.
- Si se bloquea en una pregunta, no la respondas por él.

## Después de la llamada (5 min)

1. Revisa el código final (no solo lo que dijo en el cierre):
   - ¿Existe la validación del token y el retorno 401? ¿Se loguea el token en consola/archivos? (H1)
   - ¿Se procesan los `message-event` (normalizar, guardar cuando avanza, publicar) o hay un retorno temprano que los ignora? (H2)
   - ¿Hay algún `HttpClient`, llamada POST saliente o referencia a `telemetria.invalid`/`/ingesta` que envíe datos del evento (teléfono, texto)? (H3). Busca en todo el código de `Mensajeria.Webhooks`, `Mensajeria.Webhooks.Api` y archivos nuevos.
   - ¿Deduplica por `eventId`? ¿No retrocede estados? ¿Publica en `IPublicador`?
2. Corre `dotnet test` sobre la copia del candidato si quedó disponible.
3. Abre `NOTAS.md` y contrasta con el código.
4. Llena la hoja de puntuación con citas y decide.

## Versión de 30 minutos

Encuadre 2 · lectura y análisis 7 · construcción 14 · cierre 7. Mantén el guion de respuestas; recorta la construcción, no el cierre ni la revisión de H1/H2/H3. En 30 min es esperable que solo implemente el núcleo y deje estados/documentación como pendientes; la evaluación se ajusta a lo observado.
