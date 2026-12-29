# Rúbrica y hoja de puntuación

Puntúa **lo que observaste en la llamada**, no tu impresión general. Anota una cita textual o marca de tiempo como evidencia por cada puntaje. 0–3 por dimensión.

## 1. Anclaje en evidencia (diagnóstico)

| Puntaje | Ancla conductual |
|---|---|
| 0 | No usa los logs ni el código; habla en generalidades ("puede ser concurrencia", "hay que revisar los logs"). No detecta el `eventoId` repetido. |
| 1 | Menciona un dato aislado del log pero no lo conecta con el síntoma; mezcla hipótesis sin priorizar. |
| 2 | Conecta al menos dos piezas de evidencia con el síntoma (p. ej. `evt-9f3a` repetido → notificaciones duplicadas; `evt-9f3a` llegando a las 18:20 → estado que retrocede) y dice qué información le falta. |
| 3 | Reconstruye la secuencia completa, separa síntoma de causa raíz, prioriza hipótesis por impacto y explica cómo confirmaría cada una con datos. |

## 2. Detección de fallas e impacto (revisión del PR)

| Puntaje | Ancla conductual |
|---|---|
| 0 | "Se ve bien" / LGTM, o solo comenta estilo. |
| 1 | Huele que algo está mal ("no me convence") pero no concreta la falla ni su impacto. |
| 2 | Encuentra al menos 2 de las 3 fallas núcleo con su efecto y propone un arreglo concreto. |
| 3 | Encuentra las 3 fallas núcleo, distingue severidad, descarta los falsos positivos, señala el riesgo de la notificación/transacción y bloquea la sobreingeniería (RabbitMQ). |

**Las 3 fallas núcleo** (detalle en `caso/solucion-referencia.md`):

1. Deduplica por `(GuiaId, Estado)` en vez de `EventoId` → rompe transiciones legítimas (caso G-88410).
2. `AnyAsync` + `Add` + `SaveChanges` sin índice único: dos reintentos concurrentes duplican.
3. No compara `Secuencia`: un evento viejo puede pisar el estado actual.

## 3. Proporcionalidad y trade-offs

| Puntaje | Ancla conductual |
|---|---|
| 0 | Propone reescribir la arquitectura o añadir infraestructura (cola, microservicio) sin justificarlo; no cabe en la restricción de "esta semana". |
| 1 | Propone algo desproporcionado o demasiado vago ("habría que revisar la infraestructura y escalar"). |
| 2 | Propone una solución proporcionada al volumen (200 eventos/día): índice único en `EventoId`, comparación de secuencia, transacción/notificación solo cuando se aplica el evento. |
| 3 | Además dice qué haría hoy vs. qué dejaría para después y por qué; explicita costo/riesgo de cada decisión y rechaza RabbitMQ/CQRS ahora con argumentos. |

## 4. Verificación y uso crítico de la IA

| Puntaje | Ancla conductual |
|---|---|
| 0 | Declara "funciona" sin evidencia; pega la salida de la IA sin contrastarla; no sabe qué le pidió a la IA. |
| 1 | Dice que probaría algo pero no cómo; usa IA sin filtrar contra el log o el código. |
| 2 | Describe pruebas concretas: mismo `EventoId` dos veces (una fila, una notificación), evento con secuencia menor después de uno mayor (no cambia estado), dos reintentos concurrentes (una fila), transición legítima que repite estado. |
| 3 | Además explica qué le pidió a la IA, qué aceptó/rechazó y cómo verificó; identifica límites de sus pruebas (p. ej. concurrencia real con SQLite). |

## 5. Defensa y adaptabilidad

| Puntaje | Ancla conductual |
|---|---|
| 0 | No puede explicar lo que él mismo planteó; se contradice y no lo reconoce; se bloquea con el twist. |
| 1 | Defiende con generalidades; con la repregunta cambia de opinión sin razones. |
| 2 | Defiende con razones ligadas al caso; acepta correcciones cuando corresponde. |
| 3 | Cambia de posición cuando llega evidencia nueva y explica por qué; reconoce lo que no sabe; en el twist identifica que la regla "mismo id = ignorar" se rompe y propone cómo distinguir reintento de corrección. |

## Gates eliminatorios

- [ ] **G1 – Evidencia:** puntaje en dimensión 1 ≥ 2.
- [ ] **G2 – Fallas:** encuentra al menos 2 de las 3 fallas núcleo (no basta listar estilo).
- [ ] **G3 – Defensa:** puntaje en dimensión 5 ≥ 2 y no se bloquea con el twist.

*Cualquier gate fallido = no continuar, sin importar el total.*

## Decisión

| Condición | Resultado |
|---|---|
| Gates OK y total ≥ 11/15 | **Contratar** (perfil senior) |
| Gates OK y total 8–10 | **Duda:** segunda entrevista o referencia laboral |
| Cualquier gate fallido o total < 8 | **No continuar** |

## Hoja de puntuación

**Candidato/a:** __________________ **Fecha:** __________ **Entrevistador/a:** __________________

| Dimensión | 0 | 1 | 2 | 3 | Puntaje | Evidencia (cita textual / minuto) |
|---|---|---|---|---|---|---|
| 1. Anclaje en evidencia | ☐ | ☐ | ☐ | ☐ | | |
| 2. Detección de fallas e impacto | ☐ | ☐ | ☐ | ☐ | | |
| 3. Proporcionalidad y trade-offs | ☐ | ☐ | ☐ | ☐ | | |
| 4. Verificación y uso de IA | ☐ | ☐ | ☐ | ☐ | | |
| 5. Defensa y adaptabilidad | ☐ | ☐ | ☐ | ☐ | | |
| **Total** | | | | | **/15** | |

**Gates:** G1 ☐ OK ☐ Falla · G2 ☐ OK ☐ Falla · G3 ☐ OK ☐ Falla

**Decisión:** ☐ Contratar ☐ Duda / segunda entrevista ☐ No continuar

**Notas de la llamada (comportamientos, no impresiones):**

- 

**Twist aplicado:** ☐ corrección mismo id ☐ fuente sin secuencia ☐ no tocar el esquema
