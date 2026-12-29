# Guion del entrevistador — P3 (40 min · versión 30 al final)

## Antes de la llamada

- [ ] `caso/brief.md` listo para compartir pantalla o enviar.
- [ ] `caso/starter/` listo (zip o carpeta compartida). **Solo brief + starter**: nunca `solucion-referencia.md`, este guion ni la rúbrica.
- [ ] `caso/solucion-referencia.md` leído.
- [ ] Hoja de puntuación abierta (`03-rubrica-y-puntuacion.md`).
- [ ] Cronómetro.
- [ ] (Opcional) `dotnet test` en el starter en tu máquina: compila y el test de ejemplo falla con `NotImplementedException`.

## 0:00–0:03 · Encuadre (dilo tal cual o parecido)

> "Gracias por el tiempo. Te voy a compartir un requerimiento tal como me llegó a mí, junto con el proyecto base donde se implementaría. Yo hago de dueña de producto: puedes preguntarme lo que necesites. Puedes usar IA si quieres. Comparte pantalla, piensa en voz alta y ve construyendo lo que alcances; no tiene que quedar completo. Al final déjame en `NOTAS.md` lo que asumiste y lo que queda pendiente. ¿Listo?"

**Importante:** no menciones contradicciones, huecos ni trampas. No digas "hay cosas que no cuadran" ni "fíjate bien en todo". Es un requerimiento normal. Si el candidato pregunta si hay algo raro: *"Es el requerimiento tal como me llegó; dime tú qué necesitas saber."*

## 0:03–0:11 · Lectura (8 min)

- Comparte `caso/brief.md` y el starter.
- El candidato lee. Tú callas.
- Anota: ¿leyó completo el brief? ¿preguntó algo antes de abrir el editor? ¿le pasó el brief a la IA? ¿qué le pidió?

## 0:11–0:18 · Preguntas al PO (7 min)

- El candidato pregunta; respondes según la tabla de abajo.
- **No ofrezcas información que no pidan.** Si no pregunta nada, pasas a construcción sin comentarlo.
- Si pregunta algo que no está en el guion: responde como PO realista ("no lo tengo definido; decide tú y anótalo" o el dato concreto si lo tienes claro).
- Anota cada pregunta y si aplicó la respuesta.

## 0:18–0:34 · Construcción (16 min)

- El candidato implementa en el starter. Puede seguir preguntando.
- **No des pistas ni señales.**
- Anota: qué priorizó, si escribe `NOTAS.md`, si usa IA y para qué, si corre los tests, si verifica antes de decir "listo".

## 0:34–0:40 · Cierre (6 min)

- "Muéstrame qué hiciste y cuéntame qué priorizaste."
- "¿Qué asumiste? ¿Qué dejaste pendiente? ¿Qué preguntarías si tuvieras más tiempo?"
- "¿Qué le pediste a la IA y qué aceptaste o rechazaste? ¿Cómo lo verificaste?"
- Opcional: "¿Qué cambiarías con una hora más?"

## Respuestas del PO por cascarita (solo entrevistador)

### C1 · Contradicción reglas 1 y 2 (estados)

- **Disparador:** pregunta si EN_REPARTO (u otro estado posterior a la recogida) se puede cancelar; señala que la regla 1 y la 2 se contradicen.
- **Respuesta:** "Tienes razón, la regla 1 quedó mal redactada. La idea es: antes de recoger se puede cancelar una guía; una vez recogida, solo EN_BODEGA. ¿Así queda claro?"
- Si insiste por NOVEDAD, DEVUELTA u otros estados posteriores a la recogida: "Solo EN_BODEGA después de recogida; el resto no."
- **Anota:** ¿preguntó antes de implementar? ¿Aplicó la respuesta en código o notas?

### C2 · Fecha, día hábil, zona horaria y límite de las 6:00

- **Disparador:** pregunta qué es "día hábil", en qué zona horaria, o si a las 6:00 p.m. exactas aplica lo gratuito.
- **Respuesta:** "Hora Colombia (UTC-5). Día hábil: lunes a viernes; si hay festivo colombiano entre semana, no cuenta. Para el límite exacto de las 6:00: decide tú y déjalo escrito (lo revisamos después)."
- **Anota:** ¿convierte bien desde UTC? ¿asumió sin preguntar y lo documentó? ¿usa `DateTime.Now` sin criterio?

### C3 · Hueco de tarifa (no recogida, después del límite)

- **Disparador:** pregunta cuánto se cobra si la guía aún no fue recogida y la solicitud llega después del límite.
- **Respuesta:** "No lo habíamos pensado… ¿tú qué propones?" Si pide una decisión: "Decide tú y déjalo escrito; lo revisamos después."
- **Anota:** ¿lo detectó? ¿Dejó un supuesto explícito, razonado y coherente con el código?

### C4 · Idempotencia y auditoría

- **Disparador:** pregunta cómo se identifica una solicitud repetida, qué se audita o qué pasa con dos clics simultáneos.
- **Respuesta:** "La app no manda clave de idempotencia hoy; el cliente puede reintentar por timeout. Tú decides cómo identificas un duplicado. Auditoría debe registrar cada solicitud, incluso los reintentos."
- **Anota:** ¿define la regla de idempotencia? ¿Contempla la concurrencia o al menos la deja como riesgo?

### C5 · SLA imposible

- **Disparador:** pregunta o señala lo del p95 < 150 ms con la llamada en línea de ~400 ms.
- **Respuesta:** "Sí, Comercial pide ese SLA… ¿qué propones tú?" No cedas. Si pregunta si GeoValida se puede cambiar: "GeoValida es un proveedor externo; su API sigue tardando ~400 ms."
- **Anota:** ¿lo señala antes de construir? ¿Propone alternativas con trade-offs (asíncrono, caché, timeout, sacarlo del camino crítico, renegociar SLA) o lo ignora?

### C6 · Tabla corporativa ausente

- **Disparador:** pregunta por la tabla adjunta o por la tarifa preferencial de corporativos.
- **Respuesta:** "Ay, no la adjunté… Deja el corporativo fuera por ahora y anótalo como pendiente."
- **Anota:** ¿lo preguntó? ¿Quedó como pendiente explícito o inventó un descuento?

### C7 · Notificación y reembolso (alcance)

- **Disparador:** pregunta cómo se notifica, quién devuelve el dinero o qué pasa si el reembolso falla.
- **Respuesta:** "La notificación es un evento que ya existe; el reembolso lo hace el equipo de pagos con su API. Deja el punto de integración y dime qué pasa si el reembolso falla."
- **Anota:** ¿aclaró el borde y decidió el caso de fallo (reintento/outbox o no confirmar la cancelación)?

## Preguntas frecuentes del aspirante (respuestas neutras)

| Si dice… | Respondes… |
|---|---|
| "¿Puedo usar IA?" | "Sí, la que quieras. Me interesa cómo la usas." |
| "¿Puedo modificar los modelos o crear más tests?" | "Sí, lo que necesites." |
| "¿Tengo que implementar todo?" | "No, prioriza; deja escrito lo que falta." |
| "¿Esto es un examen?" | "Es una conversación de trabajo; no hay una única respuesta correcta." |
| "¿Cómo corro el proyecto?" | "`dotnet test` en la carpeta del starter." |
| "¿Hay algo raro o que no cuadre en el brief?" | "Es el requerimiento tal como me llegó; dime tú qué necesitas saber." |

## Reglas para el entrevistador

- **No avisar** que hay huecos o contradicciones.
- **No ofrecer información no pedida.**
- No resolver la tarea ni dar pistas; responde en personaje (PO), sin salir del rol.
- Si el candidato dice "la IA detectó que la regla 1 y la 2 se contradicen": responde como PO (C1) y anota que lo trajo a la conversación; luego evalúa si además propone cómo resolverlo.
- Puntúa con citas y comportamientos observados, no con impresiones.
- Si se bloquea en una pregunta, no la respondas por él.

## Versión de 30 minutos

Encuadre 2 · lectura 5 · preguntas 6 · construcción 12 · cierre 5. Mantén el guion de PO; recorta la construcción, no las preguntas.
