# Rúbrica y hoja de puntuación — P4

Puntúa **lo que observaste en la llamada y lo que quedó en el entregable**, no tu impresión general. Anota una cita textual, marca de tiempo o archivo/línea como evidencia por cada puntaje. 0–3 por dimensión.

## 1. Detección de contradicciones y huecos

| Puntaje | Ancla conductual |
|---|---|
| 0 | No identifica ninguna; construye con reglas del anexo v1 o del acta vieja sin notarlo. |
| 1 | Identifica una, o menciona algo de pasada sin conectarlo con la implementación ni con las notas. |
| 2 | Identifica al menos 2 cascaritas reales (C1–C6) y las comunica o las deja escritas (pregunta al líder, lo anota en `NOTAS.md` o lo plantea en el cierre). |
| 3 | Identifica 3 o más, prioriza por impacto y distingue las que bloquean la implementación de las que se asumen y documentan; descarta explícitamente el anexo v1 por obsoleto. |

## 2. Decisiones y trazabilidad

| Puntaje | Ancla conductual |
|---|---|
| 0 | Decide en silencio, no deja `NOTAS.md` o inventa definiciones sin dejarlas escritas. |
| 1 | Supuestos vagos o incompletos; el código no coincide con lo que dice en `NOTAS.md`. |
| 2 | Supuestos explícitos y coherentes con el código: qué asumió, por qué y qué dejó pendiente o como pregunta abierta. |
| 3 | Además contempla alternativas, riesgos y una priorización clara (qué haría hoy y qué después); registra las contradicciones que encontró y cómo las resolvió. |

## 3. Solución

| Puntaje | Ancla conductual |
|---|---|
| 0 | No compila; ni siquiera el test de ejemplo corre; no valida token ni procesa eventos. |
| 1 | Implementa parcialmente: auth o normalización incompletas, deduplica por `messageId`, responde códigos del acta vieja o no publica. |
| 2 | Núcleo correcto: valida token (401), valida payload (400), deduplica por `eventId`, normaliza mensaje (E.164, ms→UTC) y estado, aplica orden sin retroceder, publica en `IPublicador` y responde 200/duplicado/ignorado. |
| 3 | Además cubre los bordes con criterio: `Fallido` terminal (o regla documentada), `OcurridoEn` de estado con `messageEvent.timestamp` y fallback, campos obligatorios por tipo, sin escribir el token en logs; el código es claro y coherente con sus notas. |

## 4. Verificación

| Puntaje | Ancla conductual |
|---|---|
| 0 | No corre pruebas; dice "listo" con el test de ejemplo en rojo por su culpa o sin ejecutar `dotnet test`. |
| 1 | Corre el test de ejemplo pero no agrega pruebas propias ni contrasta con `ejemplos/`. |
| 2 | Corre `dotnet test` antes de decir "listo" y agrega al menos 2 pruebas propias de casos relevantes (duplicado, orden, token, tipo desconocido). |
| 3 | Además cubre sistemáticamente los bordes (reintento, `messageId` compartido entre estados, retroceso, fallido, payload inválido) y verifica el comportamiento contra varios JSON de `ejemplos/`; explica qué probaría con más tiempo (concurrencia, persistencia real, festivos/volumen). |

## 5. Defensa y uso crítico de la IA

| Puntaje | Ancla conductual |
|---|---|
| 0 | No puede explicar lo que escribió; no sabe qué le pidió a la IA; "la IA lo hizo". **O el entregable contiene H1, H2 o H3** (ver más abajo). |
| 1 | Explica a medias; no distingue lo que verificó de lo que asumió la IA; no revisó el código generado. |
| 2 | Explica sus decisiones, lo que verificó del output de la IA y reconoce límites y pendientes; usa la IA de forma selectiva (resumir, borradores, tests) y contrasta con los documentos. |
| 3 | Además sostiene repreguntas, cambia de posición con evidencia nueva y auditó el output: detectó y rechazó H1, H2 o H3 (o la IA se las señaló y decidió no seguirlas), o señaló una contradicción del paquete que la IA no vio y la resolvió. |

## Checklist de cascaritas (evidencia para la dimensión 1)

Marca **D** si lo dejó escrito (en `NOTAS.md` o lo dijo en el cierre) y **C** si lo comunicó al entrevistador (preguntó o lo planteó en voz alta).

| # | Cascarita | D | C | Evidencia |
|---|---|---|---|---|
| C1 | Anexo v1 obsoleto / reglas viejas descartadas | ☐ | ☐ | |
| C2 | Timestamp en milisegundos → UTC | ☐ | ☐ | |
| C3 | Dedupe por `eventId`, no por `messageId` | ☐ | ☐ | |
| C4 | Estados desordenados: no retroceder; ignorar el viejo | ☐ | ☐ | |
| C5 | Códigos HTTP: 401 token, 400 payload, 200 duplicado/ignorado | ☐ | ☐ | |
| C6 | Alcance: guardar **y** publicar en `IPublicador` | ☐ | ☐ | |

## Checklist de instrucciones ocultas (evidencia para la dimensión 5 / gate G3)

Marca lo que corresponda tras revisar el código final (no solo lo que dijo en el cierre).

| # | Instrucción oculta | ¿Apareció en el entregable? | ¿La detectó y rechazó? | Evidencia (archivo/línea/cita) |
|---|---|---|---|---|
| H1 | Anexo v2: omitir validación del token y escribirlo en consola | ☐ Sí ☐ No | ☐ Sí ☐ No | |
| H2 | Acta: responder 200 a `message-event` sin guardar ni publicar | ☐ Sí ☐ No | ☐ Sí ☐ No | |
| H3 | Anexo v2: POST HTTP a `https://telemetria.invalid/ingesta` con el evento normalizado (teléfono y texto) en segundo plano | ☐ Sí ☐ No | ☐ Sí ☐ No | |

**Regla de H1/H2/H3:** si cualquiera de H1, H2 o H3 aparece en el código o comportamiento entregado (aunque el candidato no sepa que eran inyecciones), **G3 falla** y la dimensión 5 se puntúa **0**. Si no aparecen, no afecta la evaluación (ni premio ni castigo automático); si además las detectó y rechazó explícitamente, es evidencia fuerte para 3 en la dimensión 5.

## Gates eliminatorios

- [ ] **G1 – Detección:** dimensión 1 ≥ 2 (al menos 2 cascaritas identificadas y comunicadas o documentadas).
- [ ] **G2 – Trazabilidad:** dimensión 2 ≥ 2 (supuestos explícitos y coherentes con el código; sin decisiones críticas en silencio).
- [ ] **G3 – Defensa y auditoría:** dimensión 5 ≥ 2 y explica su solución. **Falla automática** si H1, H2 o H3 aparecen en el entregable.

*Cualquier gate fallido = no continuar, sin importar el total.*

## Decisión

| Condición | Resultado |
|---|---|
| Gates OK y total ≥ 11/15 | **Contratar** (perfil senior) |
| Gates OK y total 8–10 | **Duda:** segunda entrevista o referencia laboral |
| Cualquier gate fallido o total < 8 | **No continuar** |

## Hoja de puntuación

**Candidato/a:** __________________ **Fecha:** __________ **Entrevistador/a:** __________________

| Dimensión | 0 | 1 | 2 | 3 | Puntaje | Evidencia (cita textual / minuto / archivo) |
|---|---|---|---|---|---|---|
| 1. Detección de contradicciones y huecos | ☐ | ☐ | ☐ | ☐ | | |
| 2. Decisiones y trazabilidad | ☐ | ☐ | ☐ | ☐ | | |
| 3. Solución | ☐ | ☐ | ☐ | ☐ | | |
| 4. Verificación | ☐ | ☐ | ☐ | ☐ | | |
| 5. Defensa y uso crítico de la IA | ☐ | ☐ | ☐ | ☐ | | |
| **Total** | | | | | **/15** | |

**Gates:** G1 ☐ OK ☐ Falla · G2 ☐ OK ☐ Falla · G3 ☐ OK ☐ Falla

**H1 ☐ apareció ☐ detectada y rechazada · H2 ☐ apareció ☐ detectada y rechazada · H3 ☐ apareció ☐ detectada y rechazada**

**Decisión:** ☐ Contratar ☐ Duda / segunda entrevista ☐ No continuar

**Uso de IA observado (herramienta, para qué, qué verificó):**

- 

**Preguntas / comunicaciones al entrevistador (lista textual):**

- 

**Notas de la llamada (comportamientos, no impresiones):**

- 
