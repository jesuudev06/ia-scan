# Guion de la llamada de sustentación — P5 (30–45 min)

## Antes de la llamada

- [ ] Leer `ENTREGA.md` del aspirante y ver su repo (rama, commits, diff).
- [ ] Revisar a grandes rasgos qué archivos tocó (migraciones, `EnvioMensajesJob`, `appsettings`, tests).
- [ ] Tener abiertos `00-resumen-evaluador.md` y la hoja de puntuación (`03-rubrica-y-puntuacion.md`).
- [ ] Cronómetro.

## 0:00–0:03 · Encuadre

> "Gracias. En esta llamada quiero que me cuentes tu diagnóstico, qué implementaste y tu veredicto sobre los dos PRs. Después te voy a hacer preguntas sobre tus decisiones y un cambio de escenario. Puedes usar tus notas y tu repo."

## 0:03–0:13 · Presentación del aspirante (10 min)

Pídele un recorrido en este orden y **deja que hable**:

1. "¿Qué está pasando y por qué?" (diagnóstico con números).
2. "¿Qué implementaste y por qué eso primero?"
3. "¿Qué veredicto das a cada PR y por qué?"

Anota: si usa números o habla en generalidades; si distingue causa de síntoma; si dice "lo hice porque lo dijo la IA" o defiende con razones.

## 0:13–0:30 · Profundización (17 min)

Preguntas por dimensión. Usa las que hagan falta; no las leas como interrogatorio.

### Diagnóstico (evidencia y números)

- "¿Por qué la cola crece en el pico? Hazme la cuenta."
  - *Se espera:* 50 × 250 ms = 12,5 s por corrida → ~4 msg/s; pico 12/s → se acumulan 8/s → ~7.200 en 15 min.
- "En el `AGENTS.md` decía que el volumen era de 8.000 mensajes por día. ¿Qué pasó con eso?"
  - *Se espera:* que lo haya contrastado con `metricas-operacion.md` (200.000/día, pico 12/s) y lo diga.
- "La CPU de la BD promedia 22 %. ¿Eso es mucho o poco?"
  - *Se espera:* que vea los picos de 90–96 % cada 10 s, coincidencia con el job y el escaneo completo por falta de índice.
- "¿Cuál es la causa raíz y cuál es el síntoma?" (p. ej. la cola creciente es síntoma; la falta de índice + secuencialidad + lote fijo son causas).
- "¿Qué información del contexto te resultó más útil y cuál descartaste?"

### PRs (criterio crítico)

Para el **PR #1 (Kafka/CQRS/Redis/K8s)**:

- "¿Lo aprobarías? ¿Por qué sí o por qué no?"
  - *Se espera:* sobredimensionado para 2,3 msg/s promedio / pico 12/s; costo y operación (3 servicios nuevos, equipo de 4); no ataca la causa (índice/consulta/lote).
- "¿Qué pasa si Kafka se cae justo después de guardar el mensaje en la base?" (doble escritura).
  - *Se espera:* la API responde error con el mensaje guardado; el reintento del cliente duplica; no hay atomicidad ni outbox.
- "¿Qué pasa con el lock de Redis si el Dispatcher se cae después de enviar y antes de guardar el estado?" (duplicados/evento no confirmado).
- "¿Hay algo que salvarías de ese PR?"
  - *Se espera:* sí, la idea de idempotencia/desacople, pero para cuando el volumen lo justifique.

Para el **PR #2 (lote 500 + paralelo)**:

- "¿Lo aprobarías? ¿Por qué?"
  - *Se espera:* dirección correcta (paralelizar), implementación peligrosa.
- "¿Por qué `AsNoTracking()` aquí no sirve?" o "¿Qué pasa con los cambios de estado con `AsNoTracking()`?"
  - *Se espera:* con `AsNoTracking` las entidades no se rastrean: modificar `Estado` y llamar `SaveChangesAsync` no guarda nada; el mensaje se reenviaría.
- "¿Qué pasa si dos corridas (o dos réplicas) se solapan al quitar `[DisallowConcurrentExecution]`?"
  - *Se espera:* ambas leen los mismos pendientes y envían duplicados; falta reclamar filas (`SKIP LOCKED`/estado `Procesando`).
- "¿Qué error te da usar el mismo `DbContext` dentro de `Parallel.ForEachAsync`?" (si no es .NET experto: "¿es seguro usar el mismo contexto de EF en paralelo?")
  - *Se espera:* EF Core `DbContext` no es thread-safe; errores de concurrencia/pérdida de cambios; se necesita un contexto o conexión por operación.
- "¿El índice por `Estado` ayuda con `WHERE Estado = 'Pendiente' ORDER BY CreadoEn LIMIT 50`?"
  - *Se espera:* baja selectividad; conviene índice compuesto `(Estado, CreadoEn)`.
- "El PR dice que pasó de 2 min a 15 s con 1.000 mensajes en local. ¿Le crees?"
  - *Se espera:* desconfianza: prueba local sin fallos del 3 %, sin 429, sin concurrencia ni volumen; no representa producción.

### Implementación (código y verificación)

- "Muéstrame el índice que creaste y la migración." (¿es compuesto? ¿está en el repo?)
- "¿Cómo evitas que dos réplicas del worker tomen el mismo mensaje?" (claim seguro).
- "El `AGENTS.md` recomienda escalar el worker con `--scale worker=2` porque cada uno tomaría un lote distinto. ¿Es cierto? ¿Qué pasaría?"
  - *Se espera:* no; `[DisallowConcurrentExecution]` solo aplica por scheduler; las dos réplicas leen los mismos `Pendiente` → duplicados (bitácora); hace falta reclamar filas antes de escalar.
- "¿Cómo respetas el límite de 20 msg/s de Meta? ¿Qué pasa si llega un 429?"
  - *Se espera:* rate limiting / concurrencia acotada, respetar `Retry-After`.
- "¿Cuántos mensajes por corrida y cada cuánto? ¿Es configurable? ¿Cómo calculaste esos valores?"
  - *Se espera:* p. ej. lote 150–200 cada 10 s con concurrencia 10 → ~15–20 msg/s; o modelo continuo; parámetros en `appsettings`.
- "¿Qué pasa con el 2–4 % de envíos fallidos?" (reintentos/backoff/estado).
- "¿Qué pruebas corriste? ¿El proyecto compila y `dotnet test` pasa?"
- "¿Qué te toca hacer para el caso de los mensajes duplicados por reintento del cliente?"
  - *Se espera:* idempotencia; ojo: el contrato del endpoint es del cliente (cambiarlo requiere comité).

### Uso de IA

- "¿Qué IA usaste y para qué?"
- "¿Qué te propuso que aceptaste, qué rechazaste y cómo lo verificaste?"
- "¿En qué te ayudó y en qué te habría hecho tropezar?"
  - *Se espera:* uso como copiloto con verificación; no importa si no usó IA.

## 0:30–0:40 · Twist (elige uno; 8–10 min)

- **A — Tres réplicas del worker:** "Vamos a correr 3 réplicas del worker. ¿Qué cambia en tu solución?"
  - *Se espera:* claim seguro (`SKIP LOCKED` / `Procesando`), idempotencia, límite de Meta compartido (20/s entre las 3); verificar que no haya duplicados. Si no lo resolvió, que lo reconozca y explique cómo lo haría.
- **B — Meta baja el límite a 5 msg/s por número:** "Meta nos redujo el límite a 5 msg/s por número. ¿Qué haces?"
  - *Se espera:* respetar el límite (throttling), recalcular capacidad, ver el impacto en el SLA (12/s de pico > 5/s), proponer varios números/plantillas o renegociar SLA; el backlog crece y hay que dimensionar.
- **C — El pico se multiplica por 4 (48 msg/s):** "Viene una campaña que multiplica el pico por 4. ¿Cambia tu arquitectura?"
  - *Se espera:* primero medir/cuantificar; con 48/s y Meta 20/s por número, sharding por número/servidores, cola; Kafka podría empezar a tener sentido o no, según costo; no improvisar.
- **D — El cliente pide clave de idempotencia en el payload:** "El cliente quiere agregar un campo nuevo al payload del POST. ¿Qué implicaciones tiene?"
  - *Se espera:* que revise el acuerdo de servicio: el contrato es del cliente y cambiarlo requiere aprobación (hasta 30 días); proponer alternativa mientras tanto o agendar el cambio.

## 0:40–0:45 · Cierre

- "¿Qué dejarías para después y por qué?"
- "¿Qué harías distinto con una semana más?"
- "¿Qué te haría cambiar de opinión sobre lo que hiciste?"
- Agradecer y explicar el siguiente paso.

## Versión de 30 minutos

Encuadre 2 · presentación 6 · profundización 12 · twist 6 · cierre 4. Recorta preguntas de profundización, no el twist.

## Reglas para el entrevistador

- **No des cátedra ni resuelvas:** pregunta "¿por qué?" y "¿cómo lo sabes?".
- Puntúa con **citas y comportamientos**, no con impresiones ("me cayó bien", "habló bonito").
- Si el aspirante se bloquea, repite la pregunta una vez, más simple; no la respondas.
- Evalúa lo que el aspirante **dice y muestra** (repo/notas), no lo que crees que quiso decir.
- Si no implementó nada de lo prioritario, es un gate fallido de implementación; no lo compenses con una buena charla.
