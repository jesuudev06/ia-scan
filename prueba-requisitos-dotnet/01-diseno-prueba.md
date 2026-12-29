# P3 — El requerimiento tal como llega

**Versión:** 1.0 · **Duración:** 40 min (mínimo 30) · **Modalidad:** videollamada con pantalla compartida

## 1. El problema que resuelve

Buscamos perfiles senior que analicen antes de construir. Con IA al alcance, el riesgo es el candidato que recibe un requerimiento y se lo pasa tal cual a la IA: entrega algo que "parece" completo sin revisar lo que se pidió, sin detectar lo que falta ni lo que se contradice, y sin poder defender sus decisiones.

## 2. La idea en una frase

> Se le entrega un requerimiento real —con los huecos y contradicciones que tienen los requerimientos reales— sin avisarle. El entrevistador hace de dueño de producto y solo responde lo que le preguntan. Se evalúa qué hace el candidato con lo que encuentra.

## 3. Cómo funciona (40 min)

| Bloque | Min | Qué pasa |
|---|---|---|
| Encuadre | 3 | Se explica la dinámica: requerimiento, PO disponible, IA permitida, no hace falta terminar todo |
| Lectura | 8 | El aspirante lee el brief en pantalla y el starter. El entrevistador calla |
| Preguntas al PO | 7 | El aspirante pregunta; el PO responde según guion. Si no pregunta, no se le ofrecen los huecos |
| Construcción | 16 | Implementa en el starter (.NET 8 + xUnit) lo que alcance, con tests y `NOTAS.md` |
| Cierre | 6 | Muestra lo hecho, qué asumió, qué dejó pendiente y qué le pidió a la IA |

**Material del aspirante:** `caso/brief.md` (el requerimiento) y `caso/starter/` (proyecto .NET 8 con modelos, `CancelacionService` vacío, un test de ejemplo y `NOTAS.md`).

## 4. Las cascaritas escondidas (solo entrevistador)

1. Contradicción entre la regla 1 (cualquier estado no ENTREGADO) y la 2 (después de recogida, solo EN_BODEGA).
2. "Día hábil", zona horaria y límite exacto de las 6:00 p.m.
3. Hueco de tarifa: guía no recogida cancelada después del límite (no está definido).
4. Idempotencia vs auditoría: qué es "dos veces", qué se audita y qué pasa con dos clics simultáneos.
5. SLA imposible: p95 < 150 ms con una validación en línea de ~400 ms.
6. La "tabla adjunta" de tarifa corporativa no existe.
7. Alcance oculto: notificar y reembolsar; ¿qué pasa si el reembolso falla?

Detalle de respuestas del PO: `02-guion-entrevistador.md`. Interpretación esperada: `caso/solucion-referencia.md`.

## 5. Qué mide

| Dimensión | Qué observa | Señal de senior | Señal de alerta |
|---|---|---|---|
| 1. Detección de huecos y contradicciones | ¿Ve lo que no cuadra o falta? | Identifica 3+ y prioriza | Construye sobre una interpretación silenciosa |
| 2. Preguntas y uso de la respuesta | ¿Pregunta concreto y aplica lo respondido? | Pregunta antes de codificar, propone, registra | No pregunta nada en toda la sesión |
| 3. Decisiones y trazabilidad | ¿Los supuestos quedan escritos y son coherentes con el código? | NOTAS claras, alternativas y pendientes | Inventa datos o decide en silencio |
| 4. Solución y verificación | ¿Lo construido cumple y está probado? | Núcleo + tests de borde | No compila, no prueba, contradice sus notas |
| 5. Defensa y uso de IA | ¿Explica y sostiene lo que entregó? | Sabe qué verificó de la IA y qué rechazó | "La IA lo hizo", no puede explicar |

## 6. Decisión

**Gates eliminatorios:** G1 detecta y comunica al menos 2 huecos · G2 supuestos explícitos y coherentes con el código · G3 explica y defiende su solución.

**Puntaje:** 5 dimensiones × 0–3 = 15. Gates OK + ≥11 = contratar; 8–10 = duda; <8 o gate fallido = no continuar.

## 7. Por qué funciona

- **No se avisa que hay huecos.** El brief es un requerimiento normal; preguntar, aclarar y declarar supuestos es el comportamiento esperado de un senior, no una adivinanza.
- **Da igual si la IA señala la cascarita.** Se puntúa qué hizo con ella: si la trajo a la conversación, la decidió y la documentó, suma; si la ignoró o reenvió la pregunta cruda sin decidir, no.
- **El caso es específico y concreto** (fechas, estados, tarifas, SLA, pagos): la respuesta genérica de un LLM no cumple ni detecta los conflictos del contexto.
- **Hay evidencia conductual:** las preguntas que hace, lo que escribe en `NOTAS.md`, el código y la defensa.
- **Es objetivo:** mismo brief, mismo guion de PO, rúbrica con anclas y checklist de cascaritas.

## 8. Lo que no es

- No es detección de IA ni prohibición: la IA es bienvenida; se evalúa el criterio con el que se usa.
- No es un acertijo: los huecos son los típicos de un requerimiento real.
- No es trivia de C# ni examen de memoria.
- No exige terminar todo el código: se evalúa el proceso y las decisiones.

## 9. Operación

1. **Piloto** con un colega (senior y mid) para calibrar tiempos y anclas.
2. **Mismo brief y mismo guion de PO** para todos; si el candidato no pregunta, no se le ofrecen los huecos.
3. **No compartir** `02-guion`, `03-rubrica` ni `caso/solucion-referencia.md` con el aspirante.
4. Puntuar en los 5 minutos siguientes a la llamada, con citas.
5. **Límites:** 40 min es una muestra; se mitiga con gates y, si hay dudas, una segunda conversación.
