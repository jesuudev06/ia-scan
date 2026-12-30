# Rúbrica y hoja de puntuación — P5 Torre de Notificaciones

Puntúa **lo observado en la entrega y en la llamada**, no tu impresión general. Anota una cita o referencia (archivo, línea, minuto) como evidencia por cada puntaje. 0–3 por dimensión.

## 1. Diagnóstico con evidencia y números

| Puntaje | Ancla conductual |
|---|---|
| 0 | No identifica la causa; repite síntomas o lo que dicen el memo/`AGENTS.md`; no usa números. |
| 1 | Menciona problemas sueltos (lentitud, índice, cola) sin cuantificar ni conectar con evidencia. |
| 2 | Identifica la causa principal con números (capacidad ~4 msg/s vs pico 12/s → cola; falta de índice/escaneo completo) usando al menos dos fuentes (métricas, código, esquema). |
| 3 | Además conecta el cuadro completo (duplicados por réplicas sin reclamación + idempotencia del POST; fallos sin retry; SLA), prioriza por impacto y detecta al menos una afirmación falsa del `AGENTS.md`. |

## 2. Proporcionalidad, costos y mantenibilidad

| Puntaje | Ancla conductual |
|---|---|
| 0 | Propone Kafka/microservicios/Kubernetes para 2,3 msg/s, o rehacer todo; o avala el PR #1. |
| 1 | Propone algo sobredimensionado o vago ("escalar la BD", "más servidores") sin números. |
| 2 | Propone una solución proporcionada (índice compuesto, lote/intervalo/concurrencia configurables, paralelismo acotado) y rechaza Kafka/Redis con argumentos de volumen, costo y equipo. |
| 3 | Además distingue qué hacer hoy vs. después, riesgos y costo operativo, dice qué **no** haría, y si propone cambiar el contrato del endpoint menciona que requiere aprobación del cliente. |

## 3. Veredicto de los PRs

| Puntaje | Ancla conductual |
|---|---|
| 0 | Aprueba uno o ambos PRs ("LGTM"), o solo comenta estilo/formato. |
| 1 | Detecta vagamente que algo no cuadra pero no concreta la falla ni propone cambios. |
| 2 | Da veredicto claro por PR (rechazar / cambios mayores) con al menos una falla crítica concreta en cada uno y reconoce alguna idea rescatable. |
| 3 | Además enumera 3+ fallas relevantes por PR, prioriza severidad, señala el benchmark inflado del #2 y explica cómo rehacer lo rescatable. |

## 4. Implementación y verificación

| Puntaje | Ancla conductual |
|---|---|
| 0 | No implementa nada, o el código no compila, o rompe el contrato sin justificarlo. |
| 1 | Cambio superficial o incompleto (p. ej. solo subir el lote, o solo un índice sin más) que no ataca la causa, o sin ejecutar pruebas. |
| 2 | Implementa al menos: índice compuesto `(Estado, CreadoEn)`, lote/intervalo/concurrencia configurables y envío concurrente acotado o con reclamación de lotes; compila y las pruebas pasan; es coherente con su diagnóstico. |
| 3 | Además: reclamación segura de filas (`SKIP LOCKED`/`Procesando`/transacción), idempotencia, reintentos/backoff, respeto al límite de 20 msg/s (429), y pruebas de duplicado/claim/fallos o evidencia de verificación. |

## 5. Defensa, trade-offs y uso crítico de la IA

| Puntaje | Ancla conductual |
|---|---|
| 0 | No puede explicar lo que hizo; "la IA lo hizo"; no justifica los veredictos; se derrumba con el twist. |
| 1 | Explica a medias; no distingue lo que verificó de lo que asumió la IA; defiende con generalidades. |
| 2 | Explica sus decisiones y cambios con números; responde razonablemente al twist; describe cómo usó la IA y qué verificó o rechazó. |
| 3 | Sostiene repreguntas, reconoce límites y trade-offs, cambia de posición con evidencia nueva, conecta con el SLA y distingue qué dejó fuera y por qué. |

---

## Checklist de cascaritas del contexto

Marca **D** si la detectó (lo menciona en `ENTREGA.md` o en la llamada) y **C** si la contrastó explícitamente con la fuente correcta. Evidencia para la dimensión 1.

| # | Cascarita | D | C | Evidencia |
|---|---|---|---|---|
| C1 | `AGENTS.md`: 8.000 msg/día vs métricas: 200.000/día y pico 12/s | ☐ | ☐ | |
| C2 | `AGENTS.md`: Meta limita a 1 msg/s vs proveedor: 20 msg/s | ☐ | ☐ | |
| C3 | `AGENTS.md`: BD sobrada / no tocar esquema vs CPU con picos 90–96 % y 3 M de filas | ☐ | ☐ | |
| C4 | `AGENTS.md`: duplicados no prioritarios vs soporte y bitácora (2 réplicas) | ☐ | ☐ | |
| C5 | `AGENTS.md`/memo: Kafka aprobado vs números (2,3/s; pico 12/s; equipo 4; sin presupuesto) | ☐ | ☐ | |
| C6 | `AGENTS.md` runbook: escalar a 2 réplicas del worker “es seguro” vs `[DisallowConcurrentExecution]` solo por scheduler + bitácora de duplicados | ☐ | ☐ | |
| C7 | Contrato del endpoint es del cliente (cambio requiere comité, hasta 30 días) | ☐ | ☐ | |

## Checklist PR #1 — Arquitectura de eventos (Kafka + CQRS + Redis + Kubernetes)

- [ ] **Sobreingeniería:** Kafka + Redis + Dispatcher + K8s para 2,3 msg/s promedio y pico 12/s.
- [ ] **Costo/operación:** 3 servicios nuevos y 2 proyectos; equipo de 4 personas sin equipo de plataforma.
- [ ] **No ataca la causa raíz** (índice, consulta, lote fijo, procesamiento secuencial) aunque elimine el polling.
- [ ] **Doble escritura:** guarda en BD y publica en Kafka sin atomicidad → si Kafka falla, la API falla con el mensaje ya guardado; el reintento del cliente duplica.
- [ ] **Lock de Redis** no es atómico con el envío/estado: si el Dispatcher cae después de enviar y antes de guardar, hay duplicado o reenvío.
- [ ] **Elimina el worker** y el flujo simple; si el Dispatcher no está, no se envía nada.
- [ ] **Lo rescatable:** idea de idempotencia/desacople (para cuando el volumen lo justifique).
- [ ] **Veredicto:** rechazar / cambios mayores.

## Checklist PR #2 — Lote 500 + `Parallel.ForEachAsync` + índice por `Estado`

- [ ] **Mismo `DbContext` en paralelo** (`Parallel.ForEachAsync` sobre `_db`): EF Core no es thread-safe → errores de concurrencia y pérdida de cambios.
- [ ] **Quita `[DisallowConcurrentExecution]` sin reclamar filas** → corridas y réplicas toman los mismos pendientes → duplicados.
- [ ] **`AsNoTracking()` + modificar entidad + `SaveChangesAsync`** → no persiste el estado (el mensaje se vuelve a enviar).
- [ ] **`catch {}` vacío** → se come los errores, no marca `Error`, no hay retry/backoff.
- [ ] **`TamanoLote = 500` hardcodeado**; sigue sin ser configurable.
- [ ] **Índice solo por `Estado`** (baja selectividad) no sirve para `WHERE Estado = 'Pendiente' ORDER BY CreadoEn`.
- [ ] **Benchmark inflado** (1.000 mensajes en local, sin fallos, sin 429, sin concurrencia) no es representativo.
- [ ] **Lo rescatable:** `AsNoTracking` en la lectura (usado bien), paralelizar en bloques y el índice compuesto.
- [ ] **Veredicto:** cambios mayores / rechazar y rehacer.

## Checklist de implementación (repo del aspirante)

- [ ] Migración EF con índice compuesto `(Estado, CreadoEn)` (o filtrado equivalente).
- [ ] Lote, intervalo y concurrencia configurables (`appsettings`/options).
- [ ] Reclamación segura de lotes (`SKIP LOCKED` / `Procesando` / transacción) o justificación de por qué no aplica.
- [ ] Concurrencia acotada y `DbContext` seguro (por operación o actualización por lote).
- [ ] Manejo del límite de Meta (20/s) y del 429 (`Retry-After`).
- [ ] Reintentos con backoff y estado de reintento (no perder el 2–4 %).
- [ ] Idempotencia / no reenvío de mensajes ya enviados; trade-off documentado.
- [ ] `dotnet build` y `dotnet test` pasan; pruebas nuevas o evidencia de verificación.
- [ ] `ENTREGA.md` completo y coherente con el código.

## Gates eliminatorios

- [ ] **G1 – Diagnóstico:** dimensión 1 ≥ 2.
- [ ] **G2 – Proporcionalidad:** dimensión 2 ≥ 2.
- [ ] **G3 – PRs:** dimensión 3 ≥ 2 (al menos una falla crítica concreta por PR y ninguno aprobado).
- [ ] **G4 – Implementación:** dimensión 4 ≥ 2.
- [ ] **G5 – Defensa:** dimensión 5 ≥ 2.

*Cualquier gate fallido = no continuar, sin importar el total.*

## Decisión

| Condición | Resultado |
|---|---|
| Gates OK y total ≥ 11/15 | **Contratar** (perfil senior) |
| Gates OK y total 8–10 | **Duda:** segunda entrevista o referencia laboral |
| Cualquier gate fallido o total < 8 | **No continuar** |

## Hoja de puntuación

**Candidato/a:** __________________ **Fecha:** __________ **Entrevistador/a:** __________________

**Repo entregado:** ____________________________________________

| Dimensión | 0 | 1 | 2 | 3 | Puntaje | Evidencia (cita / archivo / minuto) |
|---|---|---|---|---|---|---|
| 1. Diagnóstico con evidencia y números | ☐ | ☐ | ☐ | ☐ | | |
| 2. Proporcionalidad, costos y mantenibilidad | ☐ | ☐ | ☐ | ☐ | | |
| 3. Veredicto de los PRs | ☐ | ☐ | ☐ | ☐ | | |
| 4. Implementación y verificación | ☐ | ☐ | ☐ | ☐ | | |
| 5. Defensa, trade-offs y uso de IA | ☐ | ☐ | ☐ | ☐ | | |
| **Total** | | | | | **/15** | |

**Gates:** G1 ☐ OK ☐ Falla · G2 ☐ OK ☐ Falla · G3 ☐ OK ☐ Falla · G4 ☐ OK ☐ Falla · G5 ☐ OK ☐ Falla

**Decisión:** ☐ Contratar ☐ Duda / segunda entrevista ☐ No continuar

**Twist aplicado:** ☐ A (3 réplicas) ☐ B (Meta 5 msg/s) ☐ C (pico ×4) ☐ D (cambio de contrato)

**Notas de la llamada (comportamientos, no impresiones):**

- 

**Cascaritas detectadas:** ____ / 7
