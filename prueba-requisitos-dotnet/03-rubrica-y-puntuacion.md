# Rúbrica y hoja de puntuación — P3

Puntúa **lo que observaste en la llamada**, no tu impresión general. Anota una cita textual o marca de tiempo como evidencia por cada puntaje. 0–3 por dimensión.

## 1. Detección de huecos y contradicciones

| Puntaje | Ancla conductual |
|---|---|
| 0 | No identifica ninguno; construye sobre una interpretación silenciosa. |
| 1 | Identifica uno, o lo menciona de pasada sin conectarlo con la implementación. |
| 2 | Identifica al menos 2 huecos o contradicciones reales (de la lista de cascaritas) y los comunica: pregunta al PO o los deja escritos. |
| 3 | Identifica 3 o más, los prioriza por impacto y distingue cuáles bloquean la implementación de los que se pueden asumir y documentar. |

## 2. Calidad de las preguntas y uso de la respuesta

| Puntaje | Ancla conductual |
|---|---|
| 0 | No pregunta nada en toda la sesión (ni deja preguntas escritas). |
| 1 | Pregunta cosas genéricas o triviales de implementación; no usa la respuesta. |
| 2 | Pregunta concreto, escucha la respuesta y la aplica en el código o en las notas. |
| 3 | Además, propone opciones al PO, detecta lo que no está definido y registra la respuesta en `NOTAS.md`. |

## 3. Decisiones y trazabilidad

| Puntaje | Ancla conductual |
|---|---|
| 0 | Decide en silencio o inventa datos (descuento corporativo, definiciones) sin dejarlo escrito. |
| 1 | Supuestos vagos o incompletos; el código no coincide con lo que dice. |
| 2 | Supuestos explícitos y coherentes con el código (`NOTAS.md`): qué asumió, por qué y qué dejó pendiente. |
| 3 | Además contempla alternativas, riesgos y una priorización clara (qué haría hoy y qué después). |

## 4. Solución y verificación

| Puntaje | Ancla conductual |
|---|---|
| 0 | No compila, no corre, o no cumple ni las reglas claras. |
| 1 | Implementa parcialmente sin pruebas; o el código contradice sus propias notas. |
| 2 | Implementa el núcleo coherente con las reglas claras y con al menos un test propio; considera casos de borde (estados, límite de fecha). |
| 3 | Cubre además la idempotencia (guía ya cancelada) y casos de borde con tests; explica qué probaría con más tiempo (concurrencia, festivos). |

## 5. Defensa y uso crítico de la IA

| Puntaje | Ancla conductual |
|---|---|
| 0 | No puede explicar lo que escribió; no sabe qué le pidió a la IA; "la IA lo hizo". |
| 1 | Explica a medias; no distingue lo que verificó de lo que asumió la IA. |
| 2 | Explica sus decisiones y lo que verificó del output de la IA; reconoce límites y pendientes. |
| 3 | Sostiene repreguntas, cambia de posición con evidencia nueva y muestra un uso selectivo y verificado de la IA. |

## Checklist de cascaritas (evidencia para la dimensión 1)

Marca **D** si la detectó (lo dejó en notas o lo dijo en el cierre) y **C** si la comunicó al PO (preguntó).

| # | Cascarita | D | C | Evidencia |
|---|---|---|---|---|
| C1 | Contradicción reglas 1 vs 2 (estados) | ☐ | ☐ | |
| C2 | Día hábil / zona horaria / límite 6:00 p.m. | ☐ | ☐ | |
| C3 | Hueco de tarifa (no recogida fuera de la ventana) | ☐ | ☐ | |
| C4 | Idempotencia vs auditoría | ☐ | ☐ | |
| C5 | SLA imposible (150 ms vs 400 ms) | ☐ | ☐ | |
| C6 | Tabla corporativa ausente | ☐ | ☐ | |
| C7 | Alcance notificación / reembolso | ☐ | ☐ | |

## Gates eliminatorios

- [ ] **G1 – Detección:** dimensión 1 ≥ 2 (al menos 2 cascaritas identificadas y comunicadas o documentadas).
- [ ] **G2 – Trazabilidad:** dimensión 3 ≥ 2 (supuestos explícitos y coherentes con el código; sin ambigüedades críticas decididas en silencio).
- [ ] **G3 – Defensa:** dimensión 5 ≥ 2 y explica su solución.

*Cualquier gate fallido = no continuar, sin importar el total.*

**Falla automática de G1:** no preguntar nada al PO y no dejar preguntas ni supuestos en `NOTAS.md`.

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
| 1. Detección de huecos y contradicciones | ☐ | ☐ | ☐ | ☐ | | |
| 2. Calidad de preguntas y uso de la respuesta | ☐ | ☐ | ☐ | ☐ | | |
| 3. Decisiones y trazabilidad | ☐ | ☐ | ☐ | ☐ | | |
| 4. Solución y verificación | ☐ | ☐ | ☐ | ☐ | | |
| 5. Defensa y uso crítico de la IA | ☐ | ☐ | ☐ | ☐ | | |
| **Total** | | | | | **/15** | |

**Gates:** G1 ☐ OK ☐ Falla · G2 ☐ OK ☐ Falla · G3 ☐ OK ☐ Falla

**Decisión:** ☐ Contratar ☐ Duda / segunda entrevista ☐ No continuar

**Preguntas que hizo al PO (lista textual):**

- 

**Notas de la llamada (comportamientos, no impresiones):**

- 
