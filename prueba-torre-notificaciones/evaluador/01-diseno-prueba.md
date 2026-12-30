# P5 — Torre de Notificaciones: rescate del legado

**Versión:** 1.0 · **Formato:** reto con entrega en repo + meet de sustentación de 30–45 min
**Rol:** Ingeniero(a) Senior .NET · **Empresa:** Interrapidísimo

## 1. Qué resuelve

Necesitamos senior que analicen, prioricen y decidan con criterio. Con IA al alcance, muchos aspirantes pueden generar una solución que "se ve bien" sin revisar el problema, los datos ni los costos. Esta prueba pone al aspirante frente a un **sistema heredado que funciona pero está mal hecho**, con evidencia, dos PRs hechos por otros desarrolladores (apoyados en IA) y libertad de proponer y ajustar.

Se evalúa el criterio: diagnóstico basado en evidencia, proporcionalidad (no sobreingeniería), veredicto crítico de los PRs, capacidad de implementar y de defender lo hecho.

## 2. Cómo funciona

1. **Correo de invitación** (`04-correo-invitacion.md`) con `prueba-tecnica.pdf` adjunto (fecha por defecto en el PDF: lunes 4 de enero de 2027) y el repo público `https://github.com/jesuudev06/test`.
2. **Ventana de 5 días calendario.** El aspirante clona/forhea el repo, implementa en una rama con su nombre y entrega en un repo público propio con `ENTREGA.md` en la raíz (sin zip).
3. Recibida la entrega, el equipo la revisa y se le cita a un **meet de 30–45 min** de sustentación: diagnóstico, cambios, veredicto de los PRs, preguntas "¿y si...?" y un twist.

## 3. Qué recibe el aspirante

- Proyecto .NET 8 + MySQL 8 + Quartz.NET + Docker Compose (`api`, `worker`, `db`) que **funciona**: la API encola mensajes y el worker los envía a Meta simulado.
- `contexto/`: métricas crudas, acuerdo de servicio (SLA), contrato del proveedor, reportes de soporte, bitácora y un memo de arquitectura.
- `AGENTS.md` (432 líneas; + `CLAUDE.md` y `GEMINI.md` que apuntan a él): contexto denso para asistentes de IA —arquitectura, modelo de datos, API, worker, runbook, convenciones, glosario—, **desactualizado a propósito** (revisión ago-2025): sus afirmaciones sobre volumen, límite del proveedor, índices, duplicados, roadmap y escalado se caen al cruzarlas con las métricas, el contrato vigente, el código y la bitácora.
- **Dos Pull Requests abiertos y reales** en el repo público:
  - **PR #1:** migración a Kafka + Debezium + CQRS + Redis + Kubernetes (sobreingeniería).
  - **PR #2:** "optimización" con lote de 500, `Parallel.ForEachAsync`, `AsNoTracking`, índice por `Estado` y sin `[DisallowConcurrentExecution]` (dirección correcta, implementación peligrosa).
- `ENTREGA.md`: plantilla en la raíz para diagnóstico, veredictos, cambios, supuestos y uso de IA.

## 4. Problemas sembrados (lo que deben encontrar)

| Sembrado | Evidencia que lo delata |
|---|---|
| Consulta de pendientes sin índice compuesto → escaneo completo | Migración `InitialCreate` (solo PK), 3 M de filas, picos de CPU del 90–96 % cada 10 s |
| Lote fijo de 50, intervalo fijo de 10 s | Constantes en `EnvioMensajesJob` y `Worker/Program.cs` |
| Envío secuencial: 50 × 250 ms = 12,5 s por corrida (~4 msg/s) vs pico de 12 msg/s | Código + métricas: la cola crece a ~7.700 |
| Sin reclamación segura de filas | Bitácora: 2 réplicas del worker del 8 al 14-dic → duplicados al 5,8 % |
| Sin idempotencia en el POST | Reporte de soporte: reintento del cliente → mensaje duplicado |
| Sin reintentos/backoff para fallos y 429 | `catch` marca `Error` y no reintenta; fallos 2–4 %; proveedor con 429 + `Retry-After` |
| Runbook del `AGENTS.md` recomienda escalar el worker a 2 réplicas "sin riesgo" | `[DisallowConcurrentExecution]` solo evita solapamiento en un scheduler; dos réplicas leen los mismos pendientes → bitácora de duplicados |

## 5. Valor de cada entrega (para sustentar la evaluación)

| Entrega del aspirante | Qué valor aporta |
|---|---|
| **Diagnóstico** (`ENTREGA.md` §1) | Muestra si leyó datos y código antes de opinar: si conecta evidencias y llega a la causa raíz o solo describe síntomas. Dice si analiza o repite. |
| **Veredicto PR #1** (Kafka/CQRS) | Muestra si reconoce sobreingeniería y costos: si aprueba algo porque suena moderno o si lo rechaza con números y propone algo proporcional. |
| **Veredicto PR #2** (paralelismo mal hecho) | Muestra si detecta riesgos reales aunque el código se vea optimizado (concurrencia, duplicados, persistencia, pruebas infladas). Es el equivalente a revisar output de IA en el día a día. |
| **Implementación** (código en su repo) | Prueba de que puede llevar el análisis a una solución que funciona: índice, lotes, configuración, pruebas. Muestra priorización y ejecución real. |
| **Supuestos, pendientes y preguntas** | Muestra si es consciente de lo que no sabe, si decide con criterio y lo documenta. Un senior deja rastro de sus decisiones. |
| **Nota de uso de IA** | Da transparencia sobre su proceso y sirve para hacer preguntas concretas en la llamada. |
| **Defensa en vivo** (30–45 min) | Confirma que lo entregado es suyo y que lo entiende: explica números, defiende decisiones, responde "¿qué pasaría si...?". Ahí se cae el que entregó algo pulido que no puede sustentar. |

## 6. Rúbrica (detalle en `03-rubrica-y-puntuacion.md`)

5 dimensiones × 0–3 = 15:

1. Diagnóstico con evidencia y números.
2. Proporcionalidad, costos y mantenibilidad.
3. Veredicto de los PRs.
4. Implementación y verificación.
5. Defensa, trade-offs y uso de IA.

**Gates:** G1 diagnóstico ≥ 2 · G2 proporcionalidad ≥ 2 · G3 PRs ≥ 2 · G4 implementación ≥ 2 · G5 defensa ≥ 2.
Gates OK + total ≥ 11 = contratar; 8–10 = duda; < 8 o gate fallido = no continuar.

## 7. Por qué funciona

- **Las cascaritas no son inyección ni seguridad.** Son datos, métricas, contratos y un `AGENTS.md` desactualizado que se contradicen entre sí. No dependen de que el modelo del aspirante "obedezca" o no: el aspirante tiene que contrastar fuentes, y si su IA le señala la contradicción, se evalúa qué hizo con ella.
- **Hace visible el "hacer por hacer".** El PR #1 se ve impresionante; el PR #2 se ve como un quick win. El que no analiza aprueba o reescribe; el senior encuentra lo que rompen y propone lo simple.
- **Los números obligan a decidir.** 2,3 msg/s promedio y pico 12/s con límite de Meta de 20/s hacen que Kafka o microservicios sean una decisión de costo, no un "estándar".
- **La implementación es obligatoria y verificable.** El repo del aspirante muestra qué hizo de verdad y las pruebas que corrió.
- **La llamada valida autoría y criterio.** Preguntas con "¿por qué?", "¿cómo lo sabes?" y un twist ("¿y si hay 3 réplicas?", "¿y si Meta baja a 5 msg/s?") separan al que entiende del que copió.

## 8. Lo que no es

- No es detección de IA ni prohibición: la IA se permite y se pregunta cómo se usó.
- No es trivia de C# ni examen de memoria.
- No depende del modelo o herramienta que use el aspirante.
- No exige rehacer el sistema: exige priorizar y sustentar (si propone rehacerlo, debe justificarlo).

## 9. Operación

- **Repos:** `jesuudev06/test` (público, proyecto + PRs) y `jesuudev06/test-evaluator` (privado, este material).
- **Plazos:** ventana de 5 días calendario; recibida la entrega, el equipo la revisa y cita a un meet de 30–45 min (1–3 días hábiles después).
- **Piloto:** probar el ejercicio con un colega (idealmente senior y mid) antes de aplicarlo a candidatos.
- **Consistencia:** mismo repo, mismos PRs y mismo guion para todos; el twist puede rotarse entre las opciones del guion.
- **Límites:** es una muestra; se mitiga con gates y, si hay dudas, una segunda conversación.
